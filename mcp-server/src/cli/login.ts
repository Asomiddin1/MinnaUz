import * as http from 'node:http';
import * as os from 'node:os';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { execFile } from 'node:child_process';
import axios from 'axios';
import { env, resolveMcpResourceUrls } from '../config/env.js';
import { CredentialsStore, StoredCredentials } from '../auth/credentials-store.js';

const CLIENT_ID = 'minnauz-claude-desktop';
const DEFAULT_SCOPES = [
  'read:profile',
  'read:courses',
  'read:progress',
  'read:tests',
  'write:progress',
  'write:tests',
  'teacher:read',
  'teacher:write',
  'admin:read',
  'admin:users',
  'admin:courses',
  'admin:tests',
  'admin:teachers',
  'admin:shop',
  'admin:finance',
  'admin:system',
].join(' ');

function base64Url(buf: Buffer): string {
  return buf
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function openBrowser(url: string) {
  const cmd =
    process.platform === 'darwin'
      ? 'open'
      : process.platform === 'win32'
        ? 'cmd'
        : 'xdg-open';
  const args =
    process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
  try {
    const child = execFile(cmd, args, () => {});
    child.unref();
  } catch {
    // User can open URL manually
  }
}

async function runLogin() {
  const store = new CredentialsStore(env.MCP_CREDENTIALS_PATH);
  const authServer = env.MINNAUZ_AUTH_SERVER_URL.replace(/\/+$/, '');
  const resource = resolveMcpResourceUrls(env.MCP_RESOURCE_URL).canonical;
  const apiBase = env.MINNAUZ_API_URL.replace(/\/+$/, '');

  const codeVerifier = base64Url(randomBytes(48));
  const codeChallenge = base64Url(createHash('sha256').update(codeVerifier).digest());
  const state = base64Url(randomBytes(24));
  const installationName = `Claude Desktop (${os.hostname()})`;

  let resolveCallback!: (result: { code: string; redirectUri: string }) => void;
  let rejectCallback!: (err: Error) => void;
  const callbackPromise = new Promise<{ code: string; redirectUri: string }>((res, rej) => {
    resolveCallback = res;
    rejectCallback = rej;
  });

  const server = http.createServer((req, res) => {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    if (url.pathname !== '/callback') {
      res.writeHead(404).end('Not found');
      return;
    }

    const errParam = url.searchParams.get('error');
    const codeParam = url.searchParams.get('code');
    const stateParam = url.searchParams.get('state') || '';

    const a = Buffer.from(stateParam);
    const b = Buffer.from(state);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<h2>Invalid OAuth state</h2><p>Please retry login.</p>');
      rejectCallback(new Error('OAuth state mismatch'));
      return;
    }

    if (errParam || !codeParam) {
      const desc = url.searchParams.get('error_description') || errParam || 'Denied';
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<h2>Authorization failed</h2><p>${desc}</p>`);
      rejectCallback(new Error(`Authorization failed: ${desc}`));
      return;
    }

    const address = server.address();
    const port = typeof address === 'object' && address ? address.port : 0;
    const redirectUri = `http://127.0.0.1:${port}/callback`;

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`
      <html><body style="font-family:sans-serif;max-width:480px;margin:60px auto;text-align:center">
        <h2>MinnaUz akkaunti muvaffaqiyatli ulandi!</h2>
        <p>Endi ushbu oynani yopib Claude Desktop ga qaytishingiz mumkin.</p>
      </body></html>
    `);
    resolveCallback({ code: codeParam, redirectUri });
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  const redirectUri = `http://127.0.0.1:${port}/callback`;

  const authUrl = new URL(`${authServer}/api/oauth/authorize`);
  authUrl.searchParams.set('client_id', CLIENT_ID);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('code_challenge', codeChallenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');
  authUrl.searchParams.set('scope', DEFAULT_SCOPES);
  authUrl.searchParams.set('resource', resource);
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('installation_name', installationName);

  console.log('\nMinnaUz OAuth 2.1 login boshlanmoqda...');
  console.log(`Brauzer ochilmasa, quyidagi havolani oching:\n\n${authUrl.toString()}\n`);
  openBrowser(authUrl.toString());

  const timeout = setTimeout(() => {
    rejectCallback(new Error('Login timed out after 3 minutes'));
  }, 180_000);

  try {
    const { code } = await callbackPromise;
    clearTimeout(timeout);

    const tokenRes = await axios.post(
      `${authServer}/api/oauth/token`,
      {
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
        client_id: CLIENT_ID,
        code_verifier: codeVerifier,
      },
      { timeout: 10000 }
    );

    const tokenData = tokenRes.data as {
      access_token: string;
      refresh_token: string;
      expires_in: number;
      scope: string;
    };

    const meRes = await axios.get(`${apiBase}/auth/me`, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
      timeout: 10000,
    });

    const creds: StoredCredentials = {
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresAt: Date.now() + (tokenData.expires_in ?? 600) * 1000,
      scope: tokenData.scope,
      apiUrl: apiBase,
      authServerUrl: authServer,
      resource,
      clientId: CLIENT_ID,
      user: {
        id: meRes.data.id,
        email: meRes.data.email,
        fullName: meRes.data.fullName,
        role: meRes.data.role,
      },
      updatedAt: Date.now(),
    };

    const backend = await store.save(creds);
    console.log(`✅ Ulandi: ${meRes.data.email} (${meRes.data.role})`);
    console.log(`🔐 Saqlash usuli: ${backend === 'keyring' ? 'OS Keyring' : store.filePath}`);
    console.log(`🎯 Scopelar: ${tokenData.scope}`);
  } finally {
    clearTimeout(timeout);
    server.close();
  }
}

async function runLogout() {
  const store = new CredentialsStore(env.MCP_CREDENTIALS_PATH);
  const { credentials } = await store.load();
  if (credentials?.refreshToken) {
    const authServer = (credentials.authServerUrl || env.MINNAUZ_AUTH_SERVER_URL).replace(/\/+$/, '');
    await axios
      .post(
        `${authServer}/api/oauth/revoke`,
        { token: credentials.refreshToken, token_type_hint: 'refresh_token' },
        { timeout: 5000 }
      )
      .catch(() => {});
  }
  await store.clear();
  console.log('✅ MinnaUz MCP sessiyasi uzildi va lokal tokenlar o‘chirildi.');
}

async function runWhoami() {
  const store = new CredentialsStore(env.MCP_CREDENTIALS_PATH);
  const { credentials, backend } = await store.load();
  if (!credentials) {
    console.log('❌ Akkaunt ulanmagan. Ulash uchun: npm run login');
    process.exitCode = 1;
    return;
  }
  const expiresInSec = Math.max(0, Math.floor((credentials.expiresAt - Date.now()) / 1000));
  console.log(
    JSON.stringify(
      {
        connected: true,
        storageBackend: backend,
        user: credentials.user,
        scopes: credentials.scope.split(/\s+/).filter(Boolean),
        authServerUrl: credentials.authServerUrl,
        apiUrl: credentials.apiUrl,
        accessTokenExpiresInSeconds: expiresInSec,
      },
      null,
      2
    )
  );
}

const cmd = process.argv[2] || 'login';
(async () => {
  if (cmd === 'login') await runLogin();
  else if (cmd === 'logout') await runLogout();
  else if (cmd === 'whoami') await runWhoami();
  else {
    console.error(`Unknown command: ${cmd}. Use: login | logout | whoami`);
    process.exit(1);
  }
})().catch((err) => {
  console.error('❌ Error:', err?.response?.data?.message || err?.message || err);
  process.exit(1);
});
