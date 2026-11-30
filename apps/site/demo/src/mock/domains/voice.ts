// Voice mode and dictation need a microphone and a speech server, which the
// demo never touches. GET /api/voice/session says it is unavailable, so the
// "Talk to OpenMeet AI" button hides, as on a server without a voice provider.
// Dictation never reaches its route (the browser patch refuses the
// microphone), but answers like an unconfigured server if it ever does.

import { json, route } from "../http";

route("GET", "/api/voice/session", () => ({ available: false }));
route("POST", "/api/voice/session", () => json({ error: "Voice mode is not available in the demo." }, 503));
route("POST", "/api/speech/transcribe", () => json({ error: "Dictation is not available in the demo." }, 503));
