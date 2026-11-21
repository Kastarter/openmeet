export class ProviderHttpError extends Error {
  constructor(provider, status) {
    super(`${provider} request failed with HTTP ${status}.`);
    this.name = "ProviderHttpError";
    this.provider = provider;
    this.status = status;
  }
}

export function createProviderHttpError(provider, response) {
  return new ProviderHttpError(provider, response.status);
}
