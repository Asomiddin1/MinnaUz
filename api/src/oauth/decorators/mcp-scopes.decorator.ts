import { SetMetadata } from '@nestjs/common';

export const MCP_SCOPES_KEY = 'mcp_scopes';
export const MCP_ANY_SCOPES_KEY = 'mcp_any_scopes';

export const McpScopes = (...scopes: string[]) =>
  SetMetadata(MCP_SCOPES_KEY, scopes);

export const McpAnyScopes = (...scopes: string[]) =>
  SetMetadata(MCP_ANY_SCOPES_KEY, scopes);

