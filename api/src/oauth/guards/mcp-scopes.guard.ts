import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { MCP_SCOPES_KEY } from '../decorators/mcp-scopes.decorator';

export interface McpAuthContext {
  isMcp: boolean;
  grantId: string;
  clientId: string;
  scopes: Set<string>;
}

@Injectable()
export class McpScopesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredScopes = this.reflector.getAllAndOverride<string[]>(
      MCP_SCOPES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredScopes || requiredScopes.length === 0) {
      return true;
    }

    const req = context.switchToHttp().getRequest();
    const authContext: McpAuthContext | undefined = req.authContext;

    // Existing HS256 Web/Mobile JWT sessions are not OAuth-scoped; preserve compatibility
    if (!authContext?.isMcp) {
      return true;
    }

    const missing = requiredScopes.filter((s) => !authContext.scopes.has(s));
    if (missing.length > 0) {
      throw new ForbiddenException(
        `Insufficient OAuth scope. Missing: ${missing.join(', ')}`,
      );
    }

    return true;
  }
}
