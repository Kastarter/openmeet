# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["mlx-whisper==0.4.3"]
# ///
"""Local OpenAI-compatible speech server for development on Apple Silicon Macs.

- POST /v1/audio/transcriptions  Whisper (mlx-whisper, large-v3-turbo by default)
- POST /v1/audio/speech          macOS `say` voices (for example Samantha, Majed)

Transcription follows the OpenAI API (`file`, `language`, `prompt`) with two
additions the OpenMeet client uses when present: language detection is limited
to DEV_SPEECH_LANGUAGES (default "ar,en"), and the verbose_json reply carries
`language_probability` plus per-segment `avg_logprob`, `no_speech_prob` and
`compression_ratio`.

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

import mlx.core as mx
import mlx_whisper
from mlx_whisper.decoding import detect_language as detect_language_all
from mlx_whisper.transcribe import ModelHolder

MODEL = os.environ.get("DEV_SPEECH_WHISPER_MODEL", "mlx-community/whisper-large-v3-turbo")
PORT = int(os.environ.get("DEV_SPEECH_PORT", "8792"))
ALLOWED = [code.strip() for code in os.environ.get("DEV_SPEECH_LANGUAGES", "ar,en").split(",") if code.strip()]
LOCK = threading.Lock()
LANGUAGE_NAMES = {"ar": "arabic", "en": "english"}
DETECTED = {}


def restrict_detection():
    """Whisper picks the top language over ~100; meetings here speak only ALLOWED.

    Unrestricted, a short English fragment came back as Spanish and Arabic as
    romanized "English". Patch the loaded model so transcribe() chooses among
    ALLOWED and record the renormalized probabilities for the reply.
    """
    model = ModelHolder.get_model(MODEL, mx.float16)

    def detect(mel, tokenizer=None):
        tokens, probs = detect_language_all(model, mel, tokenizer)
        single = isinstance(probs, dict)
        rows = [probs] if single else probs
        restricted = []
        for row in rows:
            subset = {code: row.get(code, 0.0) for code in ALLOWED} if ALLOWED else dict(row)
            total = sum(subset.values()) or 1.0
            restricted.append({code: value / total for code, value in subset.items()})
        DETECTED.clear()
        DETECTED.update(restricted[0])
        return tokens, (restricted[0] if single else restricted)

    model.detect_language = detect


def transcribe(path, language, prompt):
    with LOCK:
        DETECTED.clear()
        kwargs = {"path_or_hf_repo": MODEL, "condition_on_previous_text": False}
        if language:
            kwargs["language"] = language
        if prompt:
            kwargs["initial_prompt"] = prompt[-400:]
        result = mlx_whisper.transcribe(path, **kwargs)
        probability = 1.0 if language else DETECTED.get(result.get("language"), None)
        return result, probability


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
            language = (fields.get("language") or b"").decode().strip() or None
            prompt = (fields.get("prompt") or b"").decode("utf-8", "replace").strip() or None
            with tempfile.NamedTemporaryFile(suffix=".wav") as handle:
                handle.write(audio)
                handle.flush()
                started = time.time()
                result, probability = transcribe(handle.name, language, prompt)
            text = result.get("text", "").strip()
            code = result.get("language")
            shown = f"{probability:.2f}" if probability is not None else "-"
            print(f"asr {time.time() - started:.2f}s {code} p={shown}{' forced' if language else ''}: {text[:80]}", flush=True)
            self.reply(
                200,
                {
                    "language": LANGUAGE_NAMES.get(code, code),
                    "language_probability": probability,
                    "segments": [
                        {
                            "avg_logprob": segment.get("avg_logprob"),
                            "compression_ratio": segment.get("compression_ratio"),
                            "end": segment.get("end"),
                            "no_speech_prob": segment.get("no_speech_prob"),
                            "start": segment.get("start"),
                            "text": segment.get("text", ""),
                        }
                        for segment in result.get("segments", [])
                    ],
                    "text": text,
                },
            )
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
        transcribe(warm.name, "en", None)
    restrict_detection()
    print(f"dev speech server on http://127.0.0.1:{PORT}/v1", flush=True)
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
