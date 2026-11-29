import { getClientSignInMethods } from "@/lib/identity-config";

// Public liveness check. The desktop and mobile apps call it to confirm that a
// URL points at an OpenMeet server before they save the URL; the mobile app
// also reads `signIn` to decide which sign-in buttons to show. It reads no
// session and no database, so it is safe to expose without authentication.

export const dynamic = "force-dynamic";

const HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "no-store",
};

export function GET() {
  return Response.json(
    { ok: true, service: "openmeet", signIn: getClientSignInMethods() },
    { headers: HEADERS },
  );
}
