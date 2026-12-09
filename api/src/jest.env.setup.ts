// Tests must not depend on local development overrides in `.env`.
// `.env` may point OAuth/MCP URLs to localhost for manual testing, while the
// OAuth contract tests assert the canonical production resource/issuer URLs.
// Set them explicitly: dotenv (ConfigModule) will not overwrite existing values.
process.env.MCP_RESOURCE_URL = 'https://mcp.minna.uz/mcp';
process.env.MINNAUZ_AUTH_SERVER_URL = 'https://api.minna.uz';
