from groq import Groq
from config.settings import GROQ_API_KEY, MODEL_NAME

_client = Groq(api_key=GROQ_API_KEY)

def call_llm(prompt: str, json_mode: bool = True) -> str:
    kwargs = dict(
        model=MODEL_NAME,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
    )
    if json_mode:
        kwargs["response_format"] = {"type": "json_object"}
    response = _client.chat.completions.create(**kwargs)
    return response.choices[0].message.content
