import json, os, requests
from pathlib import Path
from flask import Flask, jsonify, request, send_from_directory

BASE = Path(__file__).resolve().parent
WEB = BASE.parent / "web"
app = Flask(__name__, static_folder=str(WEB), static_url_path="/assets")

with open(BASE / "characters.json", encoding="utf-8") as f:
    CHARACTERS = json.load(f)
with open(BASE / "languages.json", encoding="utf-8") as f:
    LANGUAGES = json.load(f)

@app.get("/")
def home():
    return send_from_directory(WEB, "index.html")

@app.get("/api/characters")
def characters():
    return jsonify(CHARACTERS)

@app.get("/api/languages")
def languages():
    return jsonify(LANGUAGES)

@app.post("/api/chat")
def chat():
    body = request.get_json(silent=True) or {}
    message = (body.get("message") or "").strip()
    character = body.get("character") or "your selected character"
    language = body.get("language") or "English"
    if not message:
        return jsonify({"error": "Please enter a message."}), 400
    key = os.getenv("GROQ_API_KEY")
    if not key:
        return jsonify({"reply": "Chat is not connected yet. Add GROQ_API_KEY in your Render environment variables to enable conversations. The 3D character viewer works without it."})
    model = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")
    prompt = (
        f"You are a friendly fan-made roleplay companion inspired by {character}. "
        f"Do not claim to be the official character or official anime product. "
        f"Reply in {language}. Keep the response warm, concise, and suitable for a general audience."
    )
    try:
        r = requests.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
            json={"model": model, "messages":[{"role":"system","content":prompt},{"role":"user","content":message}],"temperature":0.8},
            timeout=45
        )
        r.raise_for_status()
        data = r.json()
        return jsonify({"reply": data["choices"][0]["message"]["content"]})
    except Exception:
        return jsonify({"error":"The chat service is temporarily unavailable. Please try again."}), 502

@app.get("/health")
def health():
    return jsonify({"status":"ok"})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 5000)))
