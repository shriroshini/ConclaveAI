"""
agents/debate_agent.py

A genuine agent — not a prompt wrapper.

Loop:
  1. Perceive  — read research from shared memory
  2. Act       — generate initial arguments
  3. Observe   — critique the arguments for quality
  4. Decide    — are arguments strong enough? if weak → improve, if strong → stop
  5. Act       — improve weak arguments
  6. Observe   — final quality check
  Max 2 improvement cycles.
"""
import json
import re
import logging
from memory.shared_state import SharedState
from utils.llm_client import call_llm
from prompts import debate_prompt

log = logging.getLogger(__name__)

MAX_IMPROVEMENT_CYCLES = 2
REQUIRED_FIELDS = ["argumentsFor", "argumentsAgainst", "benefits", "risks",
                   "potentialChallenges", "suggestedImprovements", "overallAnalysis"]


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
        raise ValueError("Debate Agent received empty research. Cannot proceed.")

    log.info("Debate Agent started")
    state.log("Debate Agent: generating initial arguments from research")

    # ── Step 1: PERCEIVE + ACT — generate first draft of arguments ──────────
    raw = call_llm(debate_prompt.generate_arguments(state.research))
    arguments = _parse_json(raw)
    log.info("Debate Agent: initial arguments generated")
    state.log("Debate Agent: initial arguments generated")

    # ── Agent loop — critique → decide → improve ─────────────────────────────
    for cycle in range(1, MAX_IMPROVEMENT_CYCLES + 1):

        # OBSERVE — critique the current arguments
        log.info("Debate Agent: critiquing arguments (cycle %d)", cycle)
        state.log(f"Debate Agent [{cycle}]: critiquing argument quality")
        raw_critique = call_llm(debate_prompt.critique_arguments(state.research, arguments))

        try:
            critique = _parse_json(raw_critique)
        except Exception as exc:
            log.warning("Critique parse failed: %s — accepting current arguments", exc)
            break

        quality  = critique.get("quality", "weak")
        verdict  = critique.get("verdict", "")
        weak     = critique.get("weak_arguments", [])
        missing  = critique.get("missing_angles", [])

        log.info("Debate Agent critique: quality=%s — %s", quality, verdict)
        state.log(f"Debate Agent [{cycle}]: quality={quality} — {verdict}")

        # DECIDE — strong enough? stop. weak? improve.
        if quality == "strong" and not weak and not missing:
            log.info("Debate Agent: arguments are strong — stopping improvement loop")
            state.log(f"Debate Agent [{cycle}]: arguments are strong — no revision needed")
            break

        # ACT — improve weak arguments
        log.info("Debate Agent: improving weak arguments (cycle %d)", cycle)
        state.log(f"Debate Agent [{cycle}]: improving {len(weak)} weak argument(s)")
        raw_improved = call_llm(debate_prompt.improve_arguments(state.research, arguments, critique))

        try:
            improved = _parse_json(raw_improved)
            arguments = improved  # replace with improved version
            log.info("Debate Agent: arguments improved in cycle %d", cycle)
            state.log(f"Debate Agent [{cycle}]: arguments revised and improved")
        except Exception as exc:
            log.warning("Improvement parse failed: %s — keeping previous arguments", exc)
            break

    # ── Validate final arguments ─────────────────────────────────────────────
    errors = _validate(arguments)
    if errors:
        raise RuntimeError(f"Debate Agent final validation failed: {errors}")

    state.debate = arguments
    log.info("Debate Agent completed")
    state.log("Debate Agent: completed — balanced analysis ready")
    return state
