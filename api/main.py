import asyncio
import json
from concurrent.futures import ThreadPoolExecutor

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from orchestrator.orchestrator import run_pipeline, get_live_state
from memory.session_store import get_session, clear_session, list_sessions

app = FastAPI(title="ConclaveAI")
_executor = ThreadPoolExecutor(max_workers=4)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class TopicRequest(BaseModel):
    topic: str


@app.get("/")
def health():
    return {"status": "ok"}


@app.get("/status")
async def status_stream():
    """SSE — streams live workflow state every 500ms until completed or error."""
    async def event_generator():
        while True:
            state = get_live_state()
            yield f"data: {json.dumps(state)}\n\n"
            await asyncio.sleep(0.5)
            if state.get("status") in ("completed", "error"):
                yield f"data: {json.dumps(state)}\n\n"
                break

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@app.post("/analyse")
async def analyse(req: TopicRequest):
    loop = asyncio.get_event_loop()
    result = await loop.run_in_executor(_executor, run_pipeline, req.topic)
    if result.get("status") == "error" and "partial" not in result:
        raise HTTPException(status_code=400, detail=result["error"])
    return result


@app.get("/sessions")
def sessions():
    """List all sessions with their status."""
    return list_sessions()


@app.get("/session/{session_id}")
def session_detail(session_id: str):
    """Retrieve full data for a specific session."""
    s = get_session(session_id)
    if not s:
        raise HTTPException(status_code=404, detail="Session not found.")
    return s


@app.delete("/session/{session_id}")
def session_delete(session_id: str):
    """Clear a session from memory."""
    s = get_session(session_id)
    if not s:
        raise HTTPException(status_code=404, detail="Session not found.")
    clear_session(session_id)
    return {"message": f"Session {session_id} cleared."}
