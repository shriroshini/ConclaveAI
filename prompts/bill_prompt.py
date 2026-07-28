import json


def draft_bill(research: dict, debate: dict) -> str:
    return f"""You are a legislative drafting expert.
Using the research and debate analysis below, produce an initial policy bill draft.
Return ONLY a valid JSON object.

Research:
{json.dumps(research, indent=2)}

Debate Analysis:
{json.dumps(debate, indent=2)}

Return exactly this structure:
{{
  "executiveSummary": "A concise 2-3 sentence summary.",
  "policyObjectives": ["Objective 1", "Objective 2", "Objective 3"],
  "policyDraft": "A formal 3-4 sentence draft of the proposed policy.",
  "implementationPlan": ["Step 1", "Step 2", "Step 3", "Step 4"],
  "expectedOutcomes": ["Outcome 1", "Outcome 2", "Outcome 3"],
  "finalRecommendation": "A clear, objective final recommendation.",
  "conclusion": "A 2-3 sentence conclusion."
}}"""


def check_gaps(research: dict, debate: dict, bill: dict) -> str:
    return f"""You are a legislative quality reviewer.
Check whether the bill draft below adequately addresses all key points from the research and debate.
Return ONLY a valid JSON object.

Research key challenges:
{json.dumps(research.get('currentChallenges', []))}

Debate risks that must be addressed:
{json.dumps(debate.get('risks', []))}

Debate suggested improvements that must be reflected:
{json.dumps(debate.get('suggestedImprovements', []))}

Bill draft to review:
{json.dumps(bill, indent=2)}

Return exactly this structure:
{{
  "quality": "complete" or "incomplete",
  "unaddressed_risks": ["risks from debate not covered in the bill, or empty list"],
  "missing_objectives": ["important objectives missing from the bill, or empty list"],
  "verdict": "one sentence assessment of whether the bill is ready"
}}"""


def revise_bill(research: dict, debate: dict, bill: dict, gaps: dict) -> str:
    return f"""You are a legislative drafting expert.
Revise the bill draft to address all identified gaps.
Every risk from the debate must be mitigated. Every missing objective must be added.
Return ONLY a valid JSON object.

Research:
{json.dumps(research, indent=2)}

Debate Analysis:
{json.dumps(debate, indent=2)}

Original bill draft:
{json.dumps(bill, indent=2)}

Gaps identified:
{json.dumps(gaps, indent=2)}

Return exactly this structure:
{{
  "executiveSummary": "Revised concise 2-3 sentence summary.",
  "policyObjectives": ["Revised objective 1", "Revised objective 2", "Revised objective 3", "Revised objective 4"],
  "policyDraft": "Revised formal 3-4 sentence draft addressing all gaps.",
  "implementationPlan": ["Revised step 1", "Revised step 2", "Revised step 3", "Revised step 4"],
  "expectedOutcomes": ["Revised outcome 1", "Revised outcome 2", "Revised outcome 3"],
  "finalRecommendation": "A revised, comprehensive final recommendation.",
  "conclusion": "A revised 2-3 sentence conclusion."
}}"""
