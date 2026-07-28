# ConclaveAI — Project Definition

## What is it?
ConclaveAI is a multi-agent parliamentary assistant that analyses policy topics using three specialised AI agents: Research, Debate, and Bill Draft.

## Who uses it?
- Students
- Researchers
- Government officials
- Citizens

## Problem it solves
People find it difficult to analyse public policies objectively.
ConclaveAI automates research, debate, and policy drafting in a structured pipeline.

## Expected Input
A plain-text policy topic.
Example: "Should India ban single-use plastics?"

## Expected Output
Research Summary → Debate (Pros/Cons/Risks) → Policy Draft → Final Report

---

## Architecture

```
User
 ↓
Frontend (React)
 ↓
API Layer (FastAPI)
 ↓
Orchestrator
 ↙        ↘        ↘
Research   Debate   Bill Draft
Agent      Agent    Agent
 ↘        ↙        ↙
     Shared State (memory/)
 ↓
Frontend (Final Report)
```

The user NEVER talks directly to any agent.
Everything flows through the Orchestrator.

---

## Agent Responsibilities

### Research Agent
- Input:  topic (string)
- Output: { topic, summary, facts[], issues[] }
- Job:    Find facts, identify issues, give background

### Debate Agent
- Input:  research output JSON
- Output: { pros[], cons[], risks[] }
- Job:    Generate balanced pros, cons, and risks

### Bill Draft Agent
- Input:  research + debate output JSON
- Output: { title, preamble, clauses[], recommendations[] }
- Job:    Draft a structured policy document

---

## Communication Format (JSON between agents)

```json
{
  "topic": "",
  "research": { "summary": "", "facts": [], "issues": [] },
  "debate":   { "pros": [], "cons": [], "risks": [] },
  "draft":    { "title": "", "preamble": "", "clauses": [], "recommendations": [] }
}
```

---

## Technology Stack

| Layer      | Technology        |
|------------|-------------------|
| Frontend   | React             |
| Backend    | FastAPI (Python)  |
| LLM        | Google Gemini     |
| Framework  | Custom Orchestrator (no heavy framework) |
| Deployment | Localhost (Phase 1) |
| Database   | None (Phase 1)    |
