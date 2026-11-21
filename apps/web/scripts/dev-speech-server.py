# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["mlx-whisper==0.4.3"]
# ///
"""Local OpenAI-compatible speech server for development on Apple Silicon Macs.

- POST /v1/audio/transcriptions  Whisper (mlx-whisper, large-v3-turbo by default)
- POST /v1/audio/speech          macOS `say` voices (for example Samantha, Majed)

Dev only: no auth, binds 127.0.0.1. Run with
    uv run apps/web/scripts/dev-speech-server.py
and set SPEECH_PROVIDER=openai-compatible, SPEECH_OPENAI_BASE_URL=http://127.0.0.1:8792/v1,
SPEECH_OPENAI_TTS_VOICE_EN=Samantha, SPEECH_OPENAI_TTS_VOICE_AR=Majed.
Production deployments point SPEECH_OPENAI_BASE_URL at a real server
(faster-whisper-server, whisper.cpp server, Kokoro or Piper behind openedai-speech).
"""

import json
import os
import subprocess
import tempfile
import threading
import time
from email.parser import BytesParser
from email.policy import HTTP
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import mlx_whisper

MODEL = os.environ.get("DEV_SPEECH_WHISPER_MODEL", "mlx-community/whisper-large-v3-turbo")
PORT = int(os.environ.get("DEV_SPEECH_PORT", "8792"))
LOCK = threading.Lock()
LANGUAGE_NAMES = {"ar": "arabic", "en": "english"}


def transcribe(path, language):
    with LOCK:
        kwargs = {"path_or_hf_repo": MODEL, "condition_on_previous_text": False}
        if language:
            kwargs["language"] = language
        return mlx_whisper.transcribe(path, **kwargs)


def parse_multipart(content_type, body):
    message = BytesParser(policy=HTTP).parsebytes(
        b"Content-Type: " + content_type.encode() + b"\r\n\r\n" + body
    )
    fields = {}
    for part in message.iter_parts():
        name = part.get_param("name", header="content-disposition")
        fields[name] = part.get_payload(decode=True)
    return fields


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def reply(self, status, body, content_type="application/json"):
        data = body if isinstance(body, bytes) else json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path in ("/health", "/v1/models"):
            self.reply(200, {"data": [{"id": MODEL}], "object": "list"})
        else:
            self.reply(404, {"error": "not found"})

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(length)
        if self.path.endswith("/audio/transcriptions"):
            fields = parse_multipart(self.headers.get("Content-Type", ""), body)
            audio = fields.get("file")
            if not audio:
                self.reply(400, {"error": "file is required"})
                return
            language = (fields.get("language") or b"").decode() or None
            with tempfile.NamedTemporaryFile(suffix=".wav") as handle:
                handle.write(audio)
                handle.flush()
                started = time.time()
                result = transcribe(handle.name, language)
            print(f"asr {time.time() - started:.2f}s {result.get('language')}: {result.get('text', '').strip()[:80]}", flush=True)
            self.reply(200, {"language": LANGUAGE_NAMES.get(result.get("language"), result.get("language")), "text": result.get("text", "").strip()})
            return
        if self.path.endswith("/audio/speech"):
            request = json.loads(body or b"{}")
            text = str(request.get("input", ""))[:4000]
            voice = str(request.get("voice") or "Samantha")
            if not text.strip():
                self.reply(400, {"error": "input is required"})
                return
            with tempfile.TemporaryDirectory() as directory:
                out = os.path.join(directory, "speech.wav")
                subprocess.run(["say", "-v", voice, "-o", out, "--data-format=LEI16@22050", text], check=True)
                with open(out, "rb") as handle:
                    self.reply(200, handle.read(), "audio/wav")
            return
        self.reply(404, {"error": "not found"})


if __name__ == "__main__":
    print(f"warming up {MODEL}", flush=True)
    import numpy as np  # bundled with mlx-whisper

    with tempfile.NamedTemporaryFile(suffix=".wav") as warm:
        import wave

        with wave.open(warm.name, "wb") as writer:
            writer.setnchannels(1)
            writer.setsampwidth(2)
            writer.setframerate(16000)
            writer.writeframes(np.zeros(16000, dtype=np.int16).tobytes())
        transcribe(warm.name, "en")
    print(f"dev speech server on http://127.0.0.1:{PORT}/v1", flush=True)
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
