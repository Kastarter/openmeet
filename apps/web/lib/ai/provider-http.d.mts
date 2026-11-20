export class ProviderHttpError extends Error {
  readonly provider: string;
  readonly status: number;

  constructor(provider: string, status: number);
}

export function createProviderHttpError(
  provider: string,
  response: Pick<Response, "status">,
): ProviderHttpError;

export function allamAuthorizationHeaderValue(options: {
  apiKey: string;
  authScheme?: string;
  baseUrl: string;
}): string;
