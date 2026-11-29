export interface AuthenticatedUserClaims {
  id: string;
  email: string;
  fullName?: string | null;
  role: string;
  isPro: boolean;
  coins?: number;
  streakDays?: number;
}

export type McpTransportKind = 'stdio' | 'http' | 'internal';

export class McpSecurityError extends Error {
  public readonly code: number;
  public readonly data?: Record<string, unknown>;

  constructor(message: string, code = -32001, data?: Record<string, unknown>) {
    super(message);
    this.name = 'McpSecurityError';
    this.code = code;
    this.data = data;
    Object.setPrototypeOf(this, McpSecurityError.prototype);
  }
}

export class SecurityContext {
  public readonly requestId: string;
  public readonly transport: McpTransportKind;
  public readonly isAuthenticated: boolean;
  public readonly user?: AuthenticatedUserClaims;
  public readonly rawBearerToken?: string;
  public readonly scopes: ReadonlySet<string>;
  public readonly clientId?: string;
  public readonly grantId?: string;
  public readonly authHint?: string;
  public readonly authError?: 'invalid_token';

  constructor(options: {
    requestId: string;
    transport?: McpTransportKind;
    rawBearerToken?: string;
    user?: AuthenticatedUserClaims;
    scopes?: string[];
    clientId?: string;
    grantId?: string;
    authHint?: string;
    authError?: 'invalid_token';
  }) {
    this.requestId = options.requestId;
    this.transport = options.transport ?? 'internal';
    this.rawBearerToken = options.rawBearerToken;
    this.user = options.user;
    this.isAuthenticated = Boolean(options.user && options.rawBearerToken);
    this.scopes = new Set(options.scopes ?? []);
    this.clientId = options.clientId;
    this.grantId = options.grantId;
    this.authHint = options.authHint;
    this.authError = options.authError;
  }

  public assertAuthenticated(toolName: string): asserts this is {
    user: AuthenticatedUserClaims;
    rawBearerToken: string;
  } {
    if (!this.isAuthenticated || !this.user || !this.rawBearerToken) {
      const extraHint = this.authHint ? ` ${this.authHint}` : '';
      throw new McpSecurityError(
        `Tool '${toolName}' requires user authentication. Connect your MinnaUz account via OAuth.${extraHint}`,
        -32001,
        { tool: toolName, error: 'unauthorized' }
      );
    }
  }

  public assertScope(requiredScope: string, toolName: string): void {
    this.assertAuthenticated(toolName);
    if (!this.scopes.has(requiredScope)) {
      throw new McpSecurityError(
        `Tool '${toolName}' requires OAuth scope '${requiredScope}'.`,
        -32003,
        { tool: toolName, error: 'insufficient_scope', requiredScope }
      );
    }
  }

  public assertRole(allowedRoles: string[], toolName: string): void {
    this.assertAuthenticated(toolName);
    if (!allowedRoles.includes(this.user.role)) {
      throw new McpSecurityError(
        `Tool '${toolName}' requires role [${allowedRoles.join(', ')}]. Current role '${this.user.role}' is not permitted.`,
        -32003,
        { tool: toolName, error: 'forbidden_role', requiredRoles: allowedRoles }
      );
    }
  }
}
