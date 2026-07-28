import json


def decide_searches(topic: str, findings_so_far: list[dict], iteration: int) -> str:
    """
    Prompt the agent to decide what to search next — or stop.
    The agent observes what it has found so far and decides its next action.
    """
    context = ""
    if findings_so_far:
        context = f"\n\nSearches completed so far ({len(findings_so_far)}):\n"
        for f in findings_so_far:
            context += f"  Query: {f['query']}\n  Results: {f['result_count']} results found\n  Key snippets: {f['top_snippets'][:300]}\n\n"

    return f"""You are a research agent deciding your next action.

Topic: {topic}
Iteration: {iteration}/3{context}

Decide what to do next. You must return ONLY a valid JSON object:

If you need more information, return:
{{
  "action": "search",
  "query": "your specific search query here",
  "reason": "why you need this information"
}}

If you have enough information to write a complete research report, return:
{{
  "action": "stop",
  "reason": "why you have enough information"
}}

Rules:
- Maximum 3 searches allowed
- After iteration 3 you MUST stop
- Each query must be different and specific
- Focus on facts, statistics, policy context, stakeholders"""


def synthesise(topic: str, all_findings: list[dict]) -> str:
    """
    Prompt the agent to synthesise all real web evidence into a structured report.
    """
    evidence_block = ""
    for i, f in enumerate(all_findings, 1):
        evidence_block += f"\n--- Search {i}: {f['query']} ---\n"
        for r in f["results"]:
            evidence_block += f"Source: {r['url']}\nTitle: {r['title']}\nSnippet: {r['snippet']}\n\n"

    return f"""You are a policy research analyst. Synthesise the real web evidence below into a structured research report.
Use ONLY information from the evidence provided. Do not invent facts.
Return ONLY a valid JSON object with no markdown, no code fences, no extra text.

Topic: {topic}

Evidence collected from web searches:
{evidence_block}

Return exactly this JSON structure:
{{
  "topic": "{topic}",
  "background": "2-3 sentence factual background based on the evidence.",
  "problemStatement": "A clear, neutral statement of the core policy problem from the evidence.",
  "keyFacts": [
    "Specific fact or statistic from evidence 1",
    "Specific fact or statistic from evidence 2",
    "Specific fact or statistic from evidence 3",
    "Specific fact or statistic from evidence 4",
    "Specific fact or statistic from evidence 5"
  ],
  "stakeholders": [
    "Stakeholder group 1 identified in evidence",
    "Stakeholder group 2 identified in evidence",
    "Stakeholder group 3 identified in evidence"
  ],
  "currentChallenges": [
    "Challenge 1 from evidence",
    "Challenge 2 from evidence",
    "Challenge 3 from evidence"
  ],
  "researchSummary": "A neutral 2-3 sentence summary based solely on the evidence collected.",
  "sources": {json.dumps([r["url"] for f in all_findings for r in f["results"] if r.get("url")][:8])}
}}"""
