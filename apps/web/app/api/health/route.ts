// Public liveness check. The desktop app calls it to confirm that a URL points
// at an OpenMeet server before it saves the URL. It reads no session and no
// database, so it is safe to expose without authentication.

export const dynamic = "force-dynamic";

const HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "no-store",
};

export function GET() {
  return Response.json({ ok: true, service: "openmeet" }, { headers: HEADERS });
}
