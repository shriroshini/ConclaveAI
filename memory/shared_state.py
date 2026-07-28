from dataclasses import dataclass, field
from datetime import datetime


def _now() -> str:
    return datetime.now().strftime("%H:%M:%S")


@dataclass
class SharedState:
    session_id:    str   = ""
    topic:         str   = ""
    research:      dict  = field(default_factory=dict)
    debate:        dict  = field(default_factory=dict)
    bill:          dict  = field(default_factory=dict)
    current_agent: str   = ""
    status:        str   = "waiting"   # waiting | researching | debating | drafting | completed | error
    logs:          list  = field(default_factory=list)
    agent_timings: dict  = field(default_factory=dict)
    error_log:     list  = field(default_factory=list)
    started_at:    str   = ""
    finished_at:   str   = ""

    def log(self, message: str):
        self.logs.append({"time": _now(), "message": message})

    def log_error(self, agent: str, reason: str):
        self.error_log.append({"agent": agent, "status": "Failed", "reason": reason, "time": _now()})

    def to_dict(self) -> dict:
        return {
            "sessionId":     self.session_id,
            "topic":         self.topic,
            "research":      self.research,
            "debate":        self.debate,
            "bill":          self.bill,
            "current_agent": self.current_agent,
            "status":        self.status,
            "logs":          self.logs,
            "agent_timings": self.agent_timings,
            "error_log":     self.error_log,
            "started_at":    self.started_at,
            "finished_at":   self.finished_at,
        }
