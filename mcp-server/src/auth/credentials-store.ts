import * as fs from 'node:fs/promises';
import * as fsSync from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export interface StoredCredentials {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // epoch ms
  scope: string;
  apiUrl: string;
  authServerUrl: string;
  resource: string;
  clientId: string;
  user?: {
    id: string;
    email: string;
    fullName?: string | null;
    role: string;
  };
  updatedAt: number;
}

export type CredentialBackend = 'keyring' | 'file';

const KEYRING_SERVICE = 'minnauz-mcp';
const KEYRING_ACCOUNT = 'default';

export class CredentialsStore {
  public readonly filePath: string;
  private readonly explicitFileOnly: boolean;

  constructor(customPath?: string) {
    const resolvedCustom = customPath?.trim();
    this.explicitFileOnly = Boolean(resolvedCustom);
    this.filePath =
      resolvedCustom ||
      path.join(os.homedir(), '.config', 'minnauz-mcp', 'credentials.json');
  }

  private async canUseLinuxSecretTool(): Promise<boolean> {
    if (this.explicitFileOnly || process.platform !== 'linux') return false;
    if (!process.env.DBUS_SESSION_BUS_ADDRESS) return false;
    try {
      await execFileAsync('which', ['secret-tool'], { timeout: 1000 });
      return true;
    } catch {
      return false;
    }
  }

  private async canUseMacKeychain(): Promise<boolean> {
    if (this.explicitFileOnly || process.platform !== 'darwin') return false;
    try {
      await execFileAsync('which', ['security'], { timeout: 1000 });
      return true;
    } catch {
      return false;
    }
  }

  async getMtimeMs(): Promise<number> {
    try {
      const stat = await fs.stat(this.filePath);
      return stat.mtimeMs;
    } catch {
      return 0;
    }
  }

  async load(): Promise<{ credentials: StoredCredentials | null; backend: CredentialBackend }> {
    if (await this.canUseLinuxSecretTool()) {
      try {
        const { stdout } = await execFileAsync(
          'secret-tool',
          ['lookup', 'service', KEYRING_SERVICE, 'account', KEYRING_ACCOUNT],
          { timeout: 2000 }
        );
        if (stdout && stdout.trim()) {
          return {
            credentials: JSON.parse(stdout.trim()) as StoredCredentials,
            backend: 'keyring',
          };
        }
      } catch {
        // Not found in keyring or keyring locked; check file fallback
      }
    }

    if (await this.canUseMacKeychain()) {
      try {
        const { stdout } = await execFileAsync(
          'security',
          ['find-generic-password', '-s', KEYRING_SERVICE, '-a', KEYRING_ACCOUNT, '-w'],
          { timeout: 2000 }
        );
        if (stdout && stdout.trim()) {
          return {
            credentials: JSON.parse(stdout.trim()) as StoredCredentials,
            backend: 'keyring',
          };
        }
      } catch {
        // Fallback to file
      }
    }

    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      return {
        credentials: JSON.parse(raw) as StoredCredentials,
        backend: 'file',
      };
    } catch {
      return { credentials: null, backend: 'file' };
    }
  }

  async save(credentials: StoredCredentials): Promise<CredentialBackend> {
    const serialized = JSON.stringify(credentials);

    if (await this.canUseLinuxSecretTool()) {
      try {
        await new Promise<void>((resolve, reject) => {
          const child = execFile(
            'secret-tool',
            [
              'store',
              '--label=MinnaUz MCP Credentials',
              'service',
              KEYRING_SERVICE,
              'account',
              KEYRING_ACCOUNT,
            ],
            { timeout: 3000 },
            (err) => {
              if (err) reject(err);
              else resolve();
            }
          );
          child.stdin?.write(serialized);
          child.stdin?.end();
        });
        // Remove any stale plaintext file if keyring succeeded
        await fs.rm(this.filePath, { force: true }).catch(() => {});
        return 'keyring';
      } catch {
        // Fall through to 0600 file fallback
      }
    }

    if (await this.canUseMacKeychain()) {
      try {
        await execFileAsync(
          'security',
          [
            'add-generic-password',
            '-U',
            '-s',
            KEYRING_SERVICE,
            '-a',
            KEYRING_ACCOUNT,
            '-w',
            serialized,
          ],
          { timeout: 3000 }
        );
        await fs.rm(this.filePath, { force: true }).catch(() => {});
        return 'keyring';
      } catch {
        // Fall through to 0600 file fallback
      }
    }

    const dir = path.dirname(this.filePath);
    await fs.mkdir(dir, { recursive: true, mode: 0o700 });
    await fs.chmod(dir, 0o700).catch(() => {});

    const tmpPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(credentials, null, 2) + '\n', {
      mode: 0o600,
    });
    await fs.chmod(tmpPath, 0o600);
    await fs.rename(tmpPath, this.filePath);
    return 'file';
  }

  async clear(): Promise<void> {
    if (await this.canUseLinuxSecretTool()) {
      await execFileAsync(
        'secret-tool',
        ['clear', 'service', KEYRING_SERVICE, 'account', KEYRING_ACCOUNT],
        { timeout: 2000 }
      ).catch(() => {});
    }
    if (await this.canUseMacKeychain()) {
      await execFileAsync(
        'security',
        ['delete-generic-password', '-s', KEYRING_SERVICE, '-a', KEYRING_ACCOUNT],
        { timeout: 2000 }
      ).catch(() => {});
    }
    if (fsSync.existsSync(this.filePath)) {
      await fs.rm(this.filePath, { force: true });
    }
  }
}
