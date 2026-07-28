import uuid
from datetime import datetime
from typing import Optional

# In-memory session registry: session_id -> session dict
_sessions: dict[str, dict] = {}


def create_session(topic: str) -> str:
    """Create a new session, return its ID."""
    session_id = str(uuid.uuid4())
    _sessions[session_id] = {
        "sessionId":      session_id,
        "topic":          topic,
        "research":       {},
        "debate":         {},
        "bill":           {},
        "workflowStatus": "waiting",
        "currentAgent":   "",
        "logs":           [],
        "executionTime":  {},
        "errorLog":       [],
        "createdAt":      datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "finishedAt":     "",
    }
    return session_id


def get_session(session_id: str) -> Optional[dict]:
    return _sessions.get(session_id)


def update_session(session_id: str, data: dict):
    """Merge data into an existing session."""
    if session_id in _sessions:
        _sessions[session_id].update(data)


def archive_session(session_id: str):
    """Mark session as archived — data preserved but flagged inactive."""
    if session_id in _sessions:
        _sessions[session_id]["workflowStatus"] = "archived"


def clear_session(session_id: str):
    """Remove session from memory entirely."""
    _sessions.pop(session_id, None)


def list_sessions() -> list[dict]:
    """Return summary of all sessions."""
    return [
        {
            "sessionId":      s["sessionId"],
            "topic":          s["topic"],
            "workflowStatus": s["workflowStatus"],
            "createdAt":      s["createdAt"],
        }
        for s in _sessions.values()
    ]
