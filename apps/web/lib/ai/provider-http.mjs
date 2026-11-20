const OPENMEET_ALLAM_HOSTNAME = "llm.example.com";

export class ProviderHttpError extends Error {
  constructor(provider, status) {
    super(`${provider} enhancement failed with HTTP ${status}.`);
    this.name = "ProviderHttpError";
    this.provider = provider;
    this.status = status;
  }
}

export function createProviderHttpError(provider, response) {
  return new ProviderHttpError(provider, response.status);
}

export function allamAuthorizationHeaderValue({ apiKey, authScheme, baseUrl }) {
  const hostname = new URL(baseUrl).hostname.toLowerCase();

  if (
    hostname === OPENMEET_ALLAM_HOSTNAME ||
    authScheme?.trim().toLowerCase() === "raw"
  ) {
    return apiKey;
  }

  return `Bearer ${apiKey}`;
}
