import logging
import time
from datetime import datetime
from memory.shared_state import SharedState
from memory.session_store import create_session, update_session, archive_session
import agents.research_agent as research_agent
import agents.debate_agent   as debate_agent
import agents.bill_agent     as bill_agent

logging.basicConfig(format="%(asctime)s  %(message)s", datefmt="%H:%M:%S", level=logging.INFO)
log = logging.getLogger(__name__)

# Live state for SSE /status endpoint
_live_state: dict = {}


def get_live_state() -> dict:
    return _live_state


def _sync(state: SharedState):
    """Push current state to live state and session store."""
    d = state.to_dict()
    _live_state.update(d)
    update_session(state.session_id, {
        "research":       state.research,
        "debate":         state.debate,
        "bill":           state.bill,
        "workflowStatus": state.status,
        "currentAgent":   state.current_agent,
        "logs":           state.logs,
        "executionTime":  state.agent_timings,
        "errorLog":       state.error_log,
        "finishedAt":     state.finished_at,
    })


def _validate(topic: str) -> str | None:
    if not topic or not topic.strip():
        return "Topic cannot be empty."
    if len(topic.strip()) < 10:
        return "Topic is too short to be meaningful."
    return None


def _run_agent(agent_module, state: SharedState, agent_name: str) -> SharedState:
    state.log(f"{agent_name} started")
    state.agent_timings[agent_name] = {
        "start": datetime.now().strftime("%H:%M:%S"),
        "end": None,
        "duration": None
    }
    _sync(state)

    t0 = time.time()
    last_error = None

    for attempt in (1, 2):
        try:
            log.info("%s started (attempt %d)", agent_name, attempt)
            state = agent_module.run(state)
            duration = round(time.time() - t0, 1)
            state.agent_timings[agent_name]["end"]      = datetime.now().strftime("%H:%M:%S")
            state.agent_timings[agent_name]["duration"] = duration
            state.log(f"{agent_name} completed in {duration}s")
            log.info("%s completed in %ss", agent_name, duration)
            _sync(state)
            return state
        except Exception as exc:
            last_error = str(exc)
            log.warning("%s failed on attempt %d: %s", agent_name, attempt, exc)
            if attempt == 1:
                state.log(f"{agent_name} failed — retrying...")
                _sync(state)

    # Both attempts failed
    duration = round(time.time() - t0, 1)
    state.agent_timings[agent_name]["end"]      = datetime.now().strftime("%H:%M:%S")
    state.agent_timings[agent_name]["duration"] = duration
    state.log_error(agent_name, last_error)
    state.log(f"{agent_name} failed after retry: {last_error}")
    _sync(state)
    raise RuntimeError(f"{agent_name} failed after retry: {last_error}")


def run_pipeline(topic: str) -> dict:
    global _live_state

    # 1. Validate input
    error = _validate(topic)
    if error:
        return {"status": "error", "error": error}

    # 2. Create session — every run gets its own isolated session
    session_id = create_session(topic.strip())
    log.info("Session created — id: %s", session_id)

    # 3. Initialise shared state linked to this session
    state = SharedState(
        session_id=session_id,
        topic=topic.strip(),
        status="waiting",
        started_at=datetime.now().strftime("%H:%M:%S")
    )
    state.log("Workflow started")
    _live_state = state.to_dict()
    _sync(state)
    log.info("Workflow started — topic: %s", state.topic)

    try:
        # 4. Research Agent
        state.status        = "researching"
        state.current_agent = "Research Agent"
        state.log("Sending topic to Research Agent...")
        _sync(state)
        state = _run_agent(research_agent, state, "Research Agent")

        # 5. Debate Agent — receives research via shared state
        state.status        = "debating"
        state.current_agent = "Debate Agent"
        state.log("Research complete — sending data to Debate Agent...")
        _sync(state)
        state = _run_agent(debate_agent, state, "Debate Agent")

        # 6. Bill Agent — receives research + debate via shared state
        state.status        = "drafting"
        state.current_agent = "Bill Agent"
        state.log("Debate complete — sending analysis to Bill Agent...")
        _sync(state)
        state = _run_agent(bill_agent, state, "Bill Agent")

        # 7. Complete
        state.status        = "completed"
        state.current_agent = ""
        state.finished_at   = datetime.now().strftime("%H:%M:%S")
        state.log("Workflow completed successfully")
        _sync(state)
        archive_session(session_id)
        log.info("Workflow completed — session archived: %s", session_id)
        return state.to_dict()

    except RuntimeError as exc:
        state.status        = "error"
        state.current_agent = ""
        state.finished_at   = datetime.now().strftime("%H:%M:%S")
        state.log(f"Workflow stopped: {exc}")
        _sync(state)
        archive_session(session_id)
        log.error("Workflow stopped: %s", exc)
        return {"status": "error", "error": str(exc), "partial": state.to_dict()}
