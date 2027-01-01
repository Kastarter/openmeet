"""Minimal OpenMeet agent: verifies the signature, gets a token, streams an echo back.

Python 3.9+, standard library only. Run: python3 server.py
"""
import hashlib, hmac, json, os, re, sys, threading, time, urllib.error, urllib.parse, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

def env(name):
    value = os.environ.get(name)
    if not value:
        sys.exit(f"Set {name}")
    return value

OPENMEET_URL = env("OPENMEET_URL").rstrip("/")
CLIENT_ID, CLIENT_SECRET = env("OPENMEET_CLIENT_ID"), env("OPENMEET_CLIENT_SECRET")
SIGNING_SECRET = env("OPENMEET_SIGNING_SECRET").encode()
PORT = int(os.environ.get("PORT", "8788"))
_token = {"value": None, "expires_at": 0.0}
_seen = set()  # event ids already handled (use a store with expiry in production)

def verify(raw: bytes, headers) -> bool:
    ts, sig = headers.get("X-OpenMeet-Timestamp", ""), headers.get("X-OpenMeet-Signature", "")
    if not ts.isdigit() or abs(time.time() - int(ts)) > 300:
        return False
    expected = "v1=" + hmac.new(SIGNING_SECRET, ts.encode() + b"." + raw, hashlib.sha256).hexdigest()
    return hmac.compare_digest(sig, expected)

def post(url, data: bytes, headers):
    request = urllib.request.Request(url, data=data, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            return response.status, json.load(response)
    except urllib.error.HTTPError as error:
        return error.code, json.load(error)

def access_token() -> str:
    if _token["value"] and _token["expires_at"] > time.time() + 60:
        return _token["value"]
    form = urllib.parse.urlencode({"grant_type": "client_credentials", "client_id": CLIENT_ID, "client_secret": CLIENT_SECRET})
    status, body = post(f"{OPENMEET_URL}/api/agent/oauth/token", form.encode(), {"Content-Type": "application/x-www-form-urlencoded"})
    if status != 200:
        raise RuntimeError(f"Token exchange failed: {body.get('error_description', status)}")
    _token.update(value=body["access_token"], expires_at=time.time() + body["expires_in"])
    return _token["value"]

def call_tool(tool: str, payload: dict, retried=False):
    headers = {"Authorization": f"Bearer {access_token()}", "Content-Type": "application/json"}
    status, body = post(f"{OPENMEET_URL}/api/agent/v1/{tool}", json.dumps(payload).encode(), headers)
    if status == 401 and not retried:  # rotated secrets or changed scopes end old tokens
        _token["value"] = None
        return call_tool(tool, payload, True)
    if status != 200:
        raise RuntimeError(f"{tool} failed: {body.get('error_description', status)}")
    return body["data"]

def handle(event: dict):
    if event["type"] == "agent.ping":  # "Send test event" from the agent page
        return
    text = re.sub(rf"@{re.escape(event['agent']['username'] or '')}\b", "", event["message"]["text"]).strip()
    room_id, thread_id = event["conversation"]["roomId"], event["conversation"]["threadId"]
    # Stream: post a placeholder, then edit it as the reply grows. OpenMeet
    # applies at most two edits a second per message and always the latest.
    placeholder = {"roomId": room_id, "text": "_Thinking…_", **({"threadId": thread_id} if thread_id else {})}
    message_id = call_tool("post_agent_message", placeholder)["messageId"]
    words = f"Python heard: {text or '(nothing)'}".split(" ")
    for count in range(1, len(words) + 1):
        call_tool("edit_agent_message", {"roomId": room_id, "messageId": message_id, "text": " ".join(words[:count])})
        time.sleep(0.25)  # stand-in for tokens arriving from a model

class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        raw = self.rfile.read(int(self.headers.get("Content-Length", "0")))
        if not verify(raw, self.headers):
            self.send_response(401); self.end_headers(); self.wfile.write(b"bad signature")
            return
        event = json.loads(raw)
        if event["id"] in _seen:  # retries reuse the event id; handle each event once
            self.send_response(200); self.end_headers()
            return
        _seen.add(event["id"])
        body = json.dumps({"received": event["id"]}).encode()
        self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers()
        self.wfile.write(body)  # answer fast, then reply through the API
        threading.Thread(target=lambda: self._safe(handle, event), daemon=True).start()

    @staticmethod
    def _safe(fn, event):
        try:
            fn(event)
        except Exception as error:  # keep the server up
            print(error, file=sys.stderr)

with ThreadingHTTPServer(("", PORT), Handler) as server:
    print(f"python-echo listening on http://localhost:{PORT}")
    server.serve_forever()
