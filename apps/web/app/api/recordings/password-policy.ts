/**
 * Shared by the recordings API routes and the recordings client shell so the
 * validation message and the server rule can never drift. Deliberately free of
 * `server-only` because the client renders the same bounds as a hint.
 */
export const MIN_RECORDING_PASSWORD_LENGTH = 4;
export const MAX_RECORDING_PASSWORD_LENGTH = 72;

export function describeRecordingPasswordPolicy() {
  return `Use between ${MIN_RECORDING_PASSWORD_LENGTH} and ${MAX_RECORDING_PASSWORD_LENGTH} characters.`;
}
