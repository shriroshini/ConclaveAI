"""
tools/web_search.py

Real web search tool used by the Research Agent.
Returns a list of {title, url, snippet} dicts the agent can read and reason about.
"""
import logging
from ddgs import DDGS

log = logging.getLogger(__name__)

def search(query: str, max_results: int = 5) -> list[dict]:
    """
    Search the web for query. Returns up to max_results results.
    Each result: {"title": str, "url": str, "snippet": str}
    Returns empty list on failure — agent decides what to do next.
    """
    try:
        log.info("WEB SEARCH: %s", query)
        with DDGS() as ddgs:
            results = [
                {"title": r.get("title", ""), "url": r.get("href", ""), "snippet": r.get("body", "")}
                for r in ddgs.text(query, max_results=max_results)
            ]
        log.info("WEB SEARCH returned %d results", len(results))
        return results
    except Exception as exc:
        log.warning("WEB SEARCH failed for '%s': %s", query, exc)
        return []
