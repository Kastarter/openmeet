import type { ApiClient } from "../api";

/** Unlocks a password-protected recording; the token plays it for 15 minutes (`?t=`). */
export function unlockRecording(api: ApiClient, recordingId: string, password: string) {
  return api
    .post<{ expiresInSeconds: number; token: string }>(`/api/recordings/${encodeURIComponent(recordingId)}/unlock`, { password })
    .then((response) => response.token);
}
