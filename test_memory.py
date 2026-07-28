"""
Phase 8 – Task 9: Memory & Session Isolation Tests
Run: python test_memory.py
"""
from memory.session_store import (
    create_session, get_session, update_session,
    archive_session, clear_session, list_sessions,
)
from memory.shared_state import SharedState


def test_session_isolation():
    """Two sessions must never share data."""
    id_a = create_session("Universal Basic Income")
    id_b = create_session("Carbon Tax Policy")

    update_session(id_a, {"research": {"finding": "UBI data"}})
    update_session(id_b, {"research": {"finding": "Carbon data"}})

    a = get_session(id_a)
    b = get_session(id_b)

    assert a["research"]["finding"] == "UBI data",   "Session A research corrupted"
    assert b["research"]["finding"] == "Carbon data", "Session B research corrupted"
    assert a["topic"] != b["topic"],                  "Topics leaked between sessions"
    assert a["sessionId"] != b["sessionId"],          "Session IDs collided"
    print("✅ test_session_isolation passed")

    clear_session(id_a)
    clear_session(id_b)


def test_agents_write_own_section_only():
    """Each agent writes only its own key; others remain untouched."""
    state = SharedState(session_id="test-001", topic="Drug Pricing Reform")

    # Research agent writes
    state.research = {"background": "High drug costs..."}
    assert state.debate == {} and state.bill == {}, "Research agent polluted other sections"

    # Debate agent writes
    state.debate = {"argumentsFor": ["Reduces costs"]}
    assert state.research != {} and state.bill == {}, "Debate agent polluted other sections"

    # Bill agent writes
    state.bill = {"executiveSummary": "This bill aims to..."}
    assert state.research != {} and state.debate != {}, "Bill agent polluted other sections"

    print("✅ test_agents_write_own_section_only passed")


def test_logs_are_accurate():
    """Logs must record events in order with timestamps."""
    state = SharedState(session_id="test-002", topic="Education Reform")
    state.log("Research started")
    state.log("Research completed")
    state.log("Debate started")

    assert len(state.logs) == 3, "Log count mismatch"
    assert state.logs[0]["message"] == "Research started"
    assert state.logs[2]["message"] == "Debate started"
    for entry in state.logs:
        assert "time" in entry and entry["time"], "Log entry missing timestamp"
    print("✅ test_logs_are_accurate passed")


def test_error_memory():
    """Errors must be recorded without crashing the session."""
    state = SharedState(session_id="test-003", topic="Climate Policy")
    state.log_error("Debate Agent", "LLM Timeout")

    assert len(state.error_log) == 1
    assert state.error_log[0]["agent"] == "Debate Agent"
    assert state.error_log[0]["status"] == "Failed"
    assert state.error_log[0]["reason"] == "LLM Timeout"
    print("✅ test_error_memory passed")


def test_memory_clears_correctly():
    """Cleared session must not appear in the store."""
    sid = create_session("Housing Policy")
    assert get_session(sid) is not None, "Session not created"
    clear_session(sid)
    assert get_session(sid) is None, "Session still exists after clear"
    print("✅ test_memory_clears_correctly passed")


def test_archive_does_not_delete():
    """Archived session must still be retrievable."""
    sid = create_session("Immigration Reform")
    archive_session(sid)
    s = get_session(sid)
    assert s is not None,              "Archived session was deleted"
    assert s["workflowStatus"] == "archived", "Archive status not set"
    clear_session(sid)
    print("✅ test_archive_does_not_delete passed")


def test_no_data_leak_after_clear():
    """After clearing session A, session B must be unaffected."""
    id_a = create_session("Topic A")
    id_b = create_session("Topic B")
    update_session(id_a, {"bill": {"draft": "Bill A"}})
    update_session(id_b, {"bill": {"draft": "Bill B"}})

    clear_session(id_a)

    assert get_session(id_a) is None,                        "Session A not cleared"
    assert get_session(id_b)["bill"]["draft"] == "Bill B",   "Session B data lost after A cleared"
    clear_session(id_b)
    print("✅ test_no_data_leak_after_clear passed")


if __name__ == "__main__":
    print("\n── Phase 8 Memory Tests ──\n")
    test_session_isolation()
    test_agents_write_own_section_only()
    test_logs_are_accurate()
    test_error_memory()
    test_memory_clears_correctly()
    test_archive_does_not_delete()
    test_no_data_leak_after_clear()
    print("\n✅ All Phase 8 memory tests passed.\n")
