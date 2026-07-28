"""
agents/bill_agent.py

A genuine agent — not a prompt wrapper.

Loop:
  1. Perceive  — read research + debate from shared memory
  2. Act       — draft initial bill
  3. Observe   — gap-check: does the bill address all risks and challenges?
  4. Decide    — complete? stop. gaps found? revise.
  5. Act       — revise bill to fill gaps
  6. Observe   — final gap check
  Max 2 revision cycles.
"""
import json
import re
import logging
from memory.shared_state import SharedState
from utils.llm_client import call_llm
from prompts import bill_prompt

log = logging.getLogger(__name__)

MAX_REVISION_CYCLES = 2
REQUIRED_FIELDS = ["executiveSummary", "policyObjectives", "policyDraft",
                   "implementationPlan", "expectedOutcomes", "finalRecommendation", "conclusion"]


def _parse_json(raw: str) -> dict:
    text = re.sub(r"^```(?:json)?\s*", "", raw.strip())
    text = re.sub(r"\s*```$", "", text).strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", text, re.DOTALL)
        if match:
            return json.loads(match.group())
        raise


def _validate(data: dict) -> list[str]:
    return [
        f"{'Missing' if f not in data else 'Empty'} field: {f}"
        for f in REQUIRED_FIELDS
        if f not in data or not data[f]
    ]


def run(state: SharedState) -> SharedState:
    if not state.research:
        raise ValueError("Bill Agent received empty research. Cannot proceed.")
    if not state.debate:
        raise ValueError("Bill Agent received empty debate. Cannot proceed.")

    log.info("Bill Agent started")
    state.log("Bill Agent: drafting initial policy bill")

    # ── Step 1: PERCEIVE + ACT — produce first bill draft ───────────────────
    raw = call_llm(bill_prompt.draft_bill(state.research, state.debate))
    bill = _parse_json(raw)
    log.info("Bill Agent: initial draft produced")
    state.log("Bill Agent: initial draft produced")

    # ── Agent loop — gap-check → decide → revise ─────────────────────────────
    for cycle in range(1, MAX_REVISION_CYCLES + 1):

        # OBSERVE — check if bill covers all risks and challenges
        log.info("Bill Agent: checking for gaps (cycle %d)", cycle)
        state.log(f"Bill Agent [{cycle}]: checking bill covers all research risks and debate points")
        raw_gaps = call_llm(bill_prompt.check_gaps(state.research, state.debate, bill))

        try:
            gaps = _parse_json(raw_gaps)
        except Exception as exc:
            log.warning("Gap check parse failed: %s — accepting current draft", exc)
            break

        quality          = gaps.get("quality", "incomplete")
        unaddressed      = gaps.get("unaddressed_risks", [])
        missing_obj      = gaps.get("missing_objectives", [])
        verdict          = gaps.get("verdict", "")

        log.info("Bill Agent gap check: quality=%s — %s", quality, verdict)
        state.log(f"Bill Agent [{cycle}]: quality={quality} — {verdict}")

        # DECIDE — complete? stop. gaps? revise.
        if quality == "complete" and not unaddressed and not missing_obj:
            log.info("Bill Agent: bill is complete — stopping revision loop")
            state.log(f"Bill Agent [{cycle}]: bill is complete — no revision needed")
            break

        # ACT — revise bill to fill gaps
        total_gaps = len(unaddressed) + len(missing_obj)
        log.info("Bill Agent: revising bill — %d gap(s) found (cycle %d)", total_gaps, cycle)
        state.log(f"Bill Agent [{cycle}]: revising bill — {total_gaps} gap(s) found")
        raw_revised = call_llm(bill_prompt.revise_bill(state.research, state.debate, bill, gaps))

        try:
            revised = _parse_json(raw_revised)
            bill = revised  # replace with revised version
            log.info("Bill Agent: bill revised in cycle %d", cycle)
            state.log(f"Bill Agent [{cycle}]: bill revised and improved")
        except Exception as exc:
            log.warning("Revision parse failed: %s — keeping previous draft", exc)
            break

    # ── Validate final bill ──────────────────────────────────────────────────
    errors = _validate(bill)
    if errors:
        raise RuntimeError(f"Bill Agent final validation failed: {errors}")

    state.bill = bill
    log.info("Bill Agent completed")
    state.log("Bill Agent: completed — final policy bill ready")
    return state
