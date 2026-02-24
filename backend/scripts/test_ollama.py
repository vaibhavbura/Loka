import requests
import json

url = "http://localhost:11434/v1/chat/completions"
payload = {
    "model": "phi3:mini",
    "messages": [{"role": "user", "content": "Say hello in one word."}],
    "max_tokens": 10,
    "temperature": 0.1
}

try:
    print(f"Testing {url} with model phi3:mini...")
    resp = requests.post(url, json=payload, timeout=30)
    print(f"Status: {resp.status_code}")
    if resp.status_code == 200:
        print("Response:", resp.json()["choices"][0]["message"]["content"])
    else:
        print("Error:", resp.text)
except Exception as e:
    print(f"Exception: {e}")
