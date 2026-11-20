export class AgentGatewayError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, status = 400, code = "invalid_request") {
    super(message);
    this.name = "AgentGatewayError";
    this.code = code;
    this.status = status;
  }
}

export function agentUnauthorized(message = "The access token is invalid or expired.") {
  return new AgentGatewayError(message, 401, "invalid_token");
}

export function agentForbidden(message = "The delegated grant does not allow this operation.") {
  return new AgentGatewayError(message, 403, "insufficient_scope");
}

export function agentNotFound(message = "The requested resource was not found.") {
  return new AgentGatewayError(message, 404, "not_found");
}

export function agentConflict(message: string, code = "conflict") {
  return new AgentGatewayError(message, 409, code);
}
