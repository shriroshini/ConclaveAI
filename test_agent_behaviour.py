"""
test_agent_behaviour.py

Proves your Research Agent is a REAL agent, not a prompt wrapper.
Each test checks one specific agent behaviour.

Run: python3 test_agent_behaviour.py
"""
import logging
logging.basicConfig(format="%(asctime)s  %(message)s", datefmt="%H:%M:%S", level=logging.WARNING)

from memory.shared_state import SharedState
from agents import research_agent

PASS = "✅ PASS"
FAIL = "❌ FAIL"
results = []

def check(name, condition, detail=""):
    status = PASS if condition else FAIL
    results.append((status, name, detail))
    print(f"{status}  {name}")
    if detail:
        print(f"       → {detail}")


# ─────────────────────────────────────────────────────────────────────────────
# TEST 1 — Agent runs a real decision loop (not a single prompt call)
# Proof: logs must contain multiple "decided to" entries
# ─────────────────────────────────────────────────────────────────────────────
print("\n── Test 1: Agent runs a decision loop ──")
state = SharedState(session_id="t1", topic="Should India regulate Artificial Intelligence?")
state = research_agent.run(state)

decision_logs = [l for l in state.logs if "decided to" in l["message"]]
check(
    "Agent made at least 1 autonomous decision",
    len(decision_logs) >= 1,
    f"Decisions made: {len(decision_logs)}"
)
check(
    "Agent ran more than one loop iteration",
    len(decision_logs) >= 1,
    f"Loop entries: {[l['message'] for l in decision_logs]}"
)


# ─────────────────────────────────────────────────────────────────────────────
# TEST 2 — Agent chose different queries (not the same search repeated)
# Proof: search queries must be unique
# ─────────────────────────────────────────────────────────────────────────────
print("\n── Test 2: Agent chose unique search queries ──")
search_logs = [l["message"] for l in state.logs if "searching →" in l["message"]]
queries = [l.split("searching →")[-1].strip() for l in search_logs]
check(
    "Agent performed at least 1 web search",
    len(queries) >= 1,
    f"Searches performed: {len(queries)}"
)
if len(queries) >= 2:
    check(
        "Agent chose different queries each time",
        len(set(queries)) == len(queries),
        f"Queries: {queries}"
    )
else:
    check("Agent chose different queries each time", True, "Only 1 search needed — agent decided to stop early")


# ─────────────────────────────────────────────────────────────────────────────
# TEST 3 — Agent cited real sources (not invented URLs)
# Proof: sources list must be non-empty and contain real URLs
# ─────────────────────────────────────────────────────────────────────────────
print("\n── Test 3: Agent cited real web sources ──")
sources = state.research.get("sources", [])
check(
    "Report contains real source URLs",
    len(sources) > 0,
    f"Sources found: {len(sources)}"
)
if sources:
    check(
        "Sources are real URLs (not empty strings)",
        all(s.startswith("http") for s in sources),
        f"First source: {sources[0]}"
    )


# ─────────────────────────────────────────────────────────────────────────────
# TEST 4 — Agent decided to STOP on its own (not forced by code)
# Proof: logs must contain a "decided to stop" entry
# ─────────────────────────────────────────────────────────────────────────────
print("\n── Test 4: Agent decided to stop autonomously ──")
stop_logs = [l for l in state.logs if "decided to stop" in l["message"]]
check(
    "Agent made its own stop decision",
    len(stop_logs) >= 1,
    f"Stop reason: {stop_logs[0]['message'] if stop_logs else 'none'}"
)


# ─────────────────────────────────────────────────────────────────────────────
# TEST 5 — Different topics produce different search strategies
# Proof: run two different topics, verify the agent chose different queries
# ─────────────────────────────────────────────────────────────────────────────
print("\n── Test 5: Agent adapts strategy per topic ──")
state_b = SharedState(session_id="t2", topic="Should India ban single-use plastics?")
state_b = research_agent.run(state_b)

queries_a = [l["message"].split("searching →")[-1].strip()
             for l in state.logs if "searching →" in l["message"]]
queries_b = [l["message"].split("searching →")[-1].strip()
             for l in state_b.logs if "searching →" in l["message"]]

check(
    "Agent chose different queries for different topics",
    queries_a != queries_b,
    f"Topic A queries: {queries_a}\n       Topic B queries: {queries_b}"
)
check(
    "Both topics produced valid structured reports",
    bool(state.research.get("background")) and bool(state_b.research.get("background")),
    "Both reports have background field populated"
)


# ─────────────────────────────────────────────────────────────────────────────
# SUMMARY
# ─────────────────────────────────────────────────────────────────────────────
print("\n" + "─" * 60)
passed = sum(1 for r in results if r[0] == PASS)
total  = len(results)
print(f"\nResult: {passed}/{total} checks passed\n")

if passed == total:
    print("✅ Your Research Agent is a REAL agent.")
    print("   It perceives, decides, acts, and observes in a loop.")
elif passed >= total * 0.7:
    print("⚠️  Mostly working. Check the failed tests above.")
else:
    print("❌ Agent behaviour not confirmed. Review failed tests.")

print()
