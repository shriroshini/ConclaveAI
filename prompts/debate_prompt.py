import json


def generate_arguments(research: dict) -> str:
    return f"""You are a senior parliamentary policy analyst.
Using the research below, generate an initial set of arguments for and against the proposal.
Return ONLY a valid JSON object.

Research:
{json.dumps(research, indent=2)}

Return exactly this structure:
{{
  "argumentsFor": ["Argument 1", "Argument 2", "Argument 3"],
  "argumentsAgainst": ["Argument 1", "Argument 2", "Argument 3"],
  "benefits": ["Benefit 1", "Benefit 2", "Benefit 3"],
  "risks": ["Risk 1", "Risk 2", "Risk 3"],
  "potentialChallenges": ["Challenge 1", "Challenge 2", "Challenge 3"],
  "suggestedImprovements": ["Improvement 1", "Improvement 2", "Improvement 3"],
  "overallAnalysis": "A balanced 2-3 sentence analysis."
}}"""


def critique_arguments(research: dict, arguments: dict) -> str:
    return f"""You are a strict debate quality reviewer.
Evaluate the arguments below against the research evidence.
Identify which arguments are weak, vague, or unsupported by the research.
Return ONLY a valid JSON object.

Research:
{json.dumps(research, indent=2)}

Arguments to review:
{json.dumps(arguments, indent=2)}

Return exactly this structure:
{{
  "quality": "strong" or "weak",
  "weak_arguments": ["list any vague or unsupported arguments, or empty list if none"],
  "missing_angles": ["important perspectives missing from the analysis, or empty list if none"],
  "verdict": "one sentence on whether the analysis is balanced and evidence-based"
}}"""


def improve_arguments(research: dict, arguments: dict, critique: dict) -> str:
    return f"""You are a senior parliamentary policy analyst.
Improve the arguments below based on the critique provided.
Fix weak arguments, add missing angles, and ensure every point is grounded in the research.
Return ONLY a valid JSON object.

Research:
{json.dumps(research, indent=2)}

Original arguments:
{json.dumps(arguments, indent=2)}

Critique:
{json.dumps(critique, indent=2)}

Return exactly this structure:
{{
  "argumentsFor": ["Improved argument 1", "Improved argument 2", "Improved argument 3"],
  "argumentsAgainst": ["Improved argument 1", "Improved argument 2", "Improved argument 3"],
  "benefits": ["Benefit 1", "Benefit 2", "Benefit 3"],
  "risks": ["Risk 1", "Risk 2", "Risk 3"],
  "potentialChallenges": ["Challenge 1", "Challenge 2", "Challenge 3"],
  "suggestedImprovements": ["Improvement 1", "Improvement 2", "Improvement 3"],
  "overallAnalysis": "A balanced 2-3 sentence analysis grounded in the research evidence."
}}"""
