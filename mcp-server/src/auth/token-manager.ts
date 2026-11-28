import axios from 'axios';
import { CredentialsStore, StoredCredentials } from './credentials-store.js';
import { AuditLogger } from '../core/audit-logger.js';

export interface ResolvedTokenResult {
  token?: string;
  scopes: string[];
  source: 'dev_env' | 'oauth_store' | 'none';
  authHint?: string;
}

export class TokenManager {
  private refreshInFlight: Promise<StoredCredentials | null> | null = null;
  private cachedCreds: StoredCredentials | null = null;
  private lastFileMtime = 0;

  constructor(
    private readonly store: CredentialsStore,
    private readonly authServerUrl: string,
    private readonly devBearerToken = ''
  ) {}

  async getValidToken(): Promise<ResolvedTokenResult> {
    if (this.devBearerToken) {
      return {
        token: this.devBearerToken,
        scopes: ['read:profile', 'read:courses', 'read:progress', 'read:tests'],
        source: 'dev_env',
      };
    }

    const currentMtime = await this.store.getMtimeMs();
    if (!this.cachedCreds || currentMtime !== this.lastFileMtime) {
      const loaded = await this.store.load();
      this.cachedCreds = loaded.credentials;
      this.lastFileMtime = currentMtime;
    }

    if (!this.cachedCreds) {
      return {
        scopes: [],
        source: 'none',
        authHint: "Run 'npm run login' in mcp-server to connect your MinnaUz account.",
      };
    }

    // Refresh automatically if < 60s before expiry
    if (this.cachedCreds.expiresAt - Date.now() < 60_000) {
      if (!this.cachedCreds.refreshToken) {
        await this.clearLocalSession();
        return {
          scopes: [],
          source: 'none',
          authHint: "MinnaUz session expired. Run 'npm run login' in mcp-server to reconnect.",
        };
      }

      const refreshed = await this.refreshSingleFlight(this.cachedCreds);
      if (!refreshed) {
        return {
          scopes: [],
          source: 'none',
          authHint: "MinnaUz session expired or was revoked. Run 'npm run login' in mcp-server to reconnect.",
        };
      }
      this.cachedCreds = refreshed;
    }

    return {
      token: this.cachedCreds.accessToken,
      scopes: this.cachedCreds.scope.split(/\s+/).filter(Boolean),
      source: 'oauth_store',
    };
  }

  private async refreshSingleFlight(
    creds: StoredCredentials
  ): Promise<StoredCredentials | null> {
    if (!this.refreshInFlight) {
      this.refreshInFlight = this.performRefresh(creds).finally(() => {
        this.refreshInFlight = null;
      });
    }
    return this.refreshInFlight;
  }

  private async performRefresh(
    creds: StoredCredentials
  ): Promise<StoredCredentials | null> {
    const baseUrl = (creds.authServerUrl || this.authServerUrl).replace(/\/+$/, '');
    try {
      const response = await axios.post(
        `${baseUrl}/api/oauth/token`,
        {
          grant_type: 'refresh_token',
          refresh_token: creds.refreshToken,
          client_id: creds.clientId,
        },
        {
          timeout: 10000,
          headers: { 'Content-Type': 'application/json' },
        }
      );

      const data = response.data as {
        access_token: string;
        refresh_token?: string;
        expires_in?: number;
        scope?: string;
      };

      const updated: StoredCredentials = {
        ...creds,
        accessToken: data.access_token,
        refreshToken: data.refresh_token || creds.refreshToken,
        expiresAt: Date.now() + (data.expires_in ?? 600) * 1000,
        scope: data.scope || creds.scope,
        updatedAt: Date.now(),
      };

      await this.store.save(updated);
      this.lastFileMtime = await this.store.getMtimeMs();
      AuditLogger.info('oauth.token.refreshed', { clientId: creds.clientId });
      return updated;
    } catch (err: unknown) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      if (status === 400 || status === 401) {
        AuditLogger.warn('oauth.token.refresh_rejected', { status });
        await this.clearLocalSession();
      } else {
        AuditLogger.error('oauth.token.refresh_error', {
          message: err instanceof Error ? err.message : String(err),
        });
      }
      return null;
    }
  }

  async clearLocalSession() {
    this.cachedCreds = null;
    this.lastFileMtime = 0;
    await this.store.clear();
  }
}
