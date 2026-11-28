import { SetMetadata } from '@nestjs/common';

export const MCP_SCOPES_KEY = 'mcp_scopes';
export const McpScopes = (...scopes: string[]) =>
  SetMetadata(MCP_SCOPES_KEY, scopes);
