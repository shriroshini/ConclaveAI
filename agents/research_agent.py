"""
agents/research_agent.py

A genuine agent — not a prompt wrapper.

Loop:
  1. Perceive  — observe topic + what has been found so far
  2. Decide    — ask LLM: search more OR stop?
  3. Act       — call web_search tool with chosen query
  4. Observe   — read real results, add to findings
  5. Repeat until agent decides it has enough OR max iterations reached
  6. Synthesise — LLM turns real evidence into structured report
"""
import json
import re
import logging
from memory.shared_state import SharedState
from utils.llm_client import call_llm
from prompts import research_prompt
from tools.web_search import search

log = logging.getLogger(__name__)

MAX_ITERATIONS  = 3
REQUIRED_FIELDS = ["topic", "background", "problemStatement", "keyFacts",
                   "stakeholders", "currentChallenges", "researchSummary"]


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
    if not state.topic or not state.topic.strip():
        raise ValueError("Research Agent received an empty topic.")

    topic = state.topic.strip()
    log.info("Research Agent started — topic: %s", topic)
    state.log("Research Agent: starting web research loop")

    all_findings: list[dict] = []   # everything the agent has collected
    iteration = 0

    # ── Agent loop ──────────────────────────────────────────────────────────
    while iteration < MAX_ITERATIONS:
        iteration += 1
        log.info("Agent loop — iteration %d/%d", iteration, MAX_ITERATIONS)

        # 1. PERCEIVE + DECIDE — agent observes findings so far, decides next action
        decision_prompt = research_prompt.decide_searches(topic, all_findings, iteration)
        raw_decision = call_llm(decision_prompt)

        try:
            decision = _parse_json(raw_decision)
        except Exception as exc:
            log.warning("Decision parse failed: %s — defaulting to stop", exc)
            break

        action = decision.get("action", "stop")
        reason = decision.get("reason", "")
        log.info("Agent decision: %s — %s", action, reason)
        state.log(f"Research Agent [{iteration}]: decided to {action} — {reason}")

        if action == "stop":
            log.info("Agent satisfied with findings — stopping search loop")
            break

        # 2. ACT — call the real web search tool
        query = decision.get("query", "").strip()
        if not query:
            log.warning("Agent returned empty query — stopping")
            break

        log.info("Agent calling web search tool: '%s'", query)
        state.log(f"Research Agent [{iteration}]: searching → {query}")
        results = search(query, max_results=5)

        # 3. OBSERVE — read results, store in findings memory
        top_snippets = " | ".join(r["snippet"][:120] for r in results[:3] if r.get("snippet"))
        all_findings.append({
            "query":        query,
            "result_count": len(results),
            "top_snippets": top_snippets,
            "results":      results,
        })

        log.info("Agent observed %d results for query '%s'", len(results), query)
        state.log(f"Research Agent [{iteration}]: found {len(results)} results")

        # If no results at all, agent should stop on next iteration naturally
        if not results:
            log.warning("No results returned — agent will reassess next iteration")

    # ── Synthesise ───────────────────────────────────────────────────────────
    if not all_findings:
        # Fallback: agent found nothing from web, synthesise from LLM knowledge
        log.warning("No web findings — falling back to LLM knowledge synthesis")
        state.log("Research Agent: no web results — synthesising from model knowledge")
        all_findings = [{
            "query": topic,
            "result_count": 0,
            "top_snippets": "",
            "results": [{"title": "", "url": "", "snippet": ""}],
        }]

    log.info("Agent synthesising report from %d searches", len(all_findings))
    state.log(f"Research Agent: synthesising report from {len(all_findings)} searches")

    synth_prompt = research_prompt.synthesise(topic, all_findings)

    last_error = None
    for attempt in (1, 2):
        raw = call_llm(synth_prompt)
        try:
            data = _parse_json(raw)
        except json.JSONDecodeError as exc:
            last_error = f"Invalid JSON: {exc}"
            log.warning("Synthesis attempt %d failed: %s", attempt, last_error)
            continue

        errors = _validate(data)
        if errors:
            last_error = f"Validation failed: {errors}"
            log.warning("Synthesis attempt %d validation: %s", attempt, last_error)
            continue

        # Attach sources so the report shows where data came from
        if "sources" not in data:
            data["sources"] = [
                r["url"] for f in all_findings for r in f["results"] if r.get("url")
            ][:8]

        state.research = data
        log.info("Research Agent finished — %d searches, %d sources",
                 len(all_findings), len(data.get("sources", [])))
        state.log(f"Research Agent: completed — {len(data.get('sources', []))} sources cited")
        return state

    raise RuntimeError(f"Research Agent synthesis failed after 2 attempts. Last error: {last_error}")
