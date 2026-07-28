"""
Run this BEFORE building any agent.
If this fails, fix it first.
"""
from utils.llm_client import call_llm

if __name__ == "__main__":
    reply = call_llm("Say: Hello Human")
    print("LLM Response:", reply)
