# MinnaUz CI/CD (GitHub Actions)

This document describes the production CI/CD flow for the MinnaUz monorepo.

## 1. Deployment architecture

| Application | Source directory | Hosting | Deployed by |
|---|---|---|---|
| API | `api/` | Heroku app `minna-uz` (`api.minna.uz`) | GitHub Actions `api-ci-cd.yml` |
| MCP | `mcp-server/` | Heroku app `minnauz-mcp` (`mcp.minna.uz`) | GitHub Actions `mcp-ci-cd.yml` |
| Web | `web/` | Vercel (`minna.uz`) | Existing Vercel Git integration |

Heroku deployments use `git subtree split` and push **only the application
subtree** to the Heroku Git remote. The monorepo root is never pushed to a
Heroku app.

- API: `git subtree split --prefix=api` → `https://git.heroku.com/minna-uz.git`
- MCP: `git subtree split --prefix=mcp-server` → `https://git.heroku.com/minnauz-mcp.git`

The API's Prisma migration runs from `api/Procfile` during the Heroku release
phase. The MCP `Procfile` contains only `web: npm start`, so the MCP app never
runs API migrations.

Vercel remains the sole Web deployment mechanism. `web-ci.yml` only validates
the production build; it does not deploy.

## 2. Triggers

### Pull request targeting `main`

`api-ci-cd.yml` and `mcp-ci-cd.yml` install from their lockfiles, typecheck,
build, run tests, and statically verify the deployment configuration and
subtree isolation. `web-ci.yml` runs `npm ci` and `next build`.

No deployment job runs for a pull request.

### Push / merge to `main`

Only workflows whose `paths` match run:

- `api/**` → API validation and deployment to `minna-uz`
- `mcp-server/**` → MCP validation and deployment to `minnauz-mcp`
- `web/**` → Web validation only; Vercel deploys the Web app

When several applications change in one merge, each matching workflow runs
independently. Changes to a workflow file alone are included only in
`pull_request` triggers, so editing a workflow does not trigger a production
deployment.

Change-detection paths:

| Path | Runs |
|---|---|
| `api/**` | API validation and deployment |
| `mcp-server/**` | MCP validation and deployment |
| `web/**` | Web validation only |
| root `package.json`, `package-lock.json`, `Procfile` | API workflow (legacy root-Heroku config) |
| `.github/workflows/*.yml` | Pull-request validation only; never a push deployment by itself |

Each application owns its lockfile (`api/package-lock.json`,
`mcp-server/package-lock.json`, `web/package-lock.json`), so dependency changes
are covered by that application's `paths` entry. There is no shared root
dependency graph used by the app builds. The root `package.json`,
`package-lock.json`, and `Procfile` are legacy root-Heroku files and are not part
of either subtree; they are kept only until Automatic Deploys are disabled.

### Manual deployment

Each Heroku workflow supports `workflow_dispatch`. It validates first and only
deploys when:

1. the workflow is run on `main`, and
2. `confirm_deploy` is set to `true`.

Use this only when a deployment must be retried deliberately. Do not dispatch
repeatedly after a failure; inspect the first failure.

## 3. Concurrency and quota protection

- API, MCP, and Web use separate concurrency groups.
- A production deployment is never cancelled mid-flight; a newer merge waits in
  the queue instead of starting a conflicting Heroku build.
- Pull request runs are cancelled when the PR is updated.
- Deployments run only after validation succeeds.
- There are no automatic retry loops.
- Dependency installs use `npm ci` with the app lockfile and `setup-node` cache.

## 4. Required GitHub secret

Configure this once in:

**GitHub repository → Settings → Secrets and variables → Actions → Repository
secrets → New repository secret**

| Secret | Purpose |
|---|---|
| `HEROKU_API_KEY` | Heroku API key used to push the API and MCP subtrees |

No database, JWT, OAuth, R2, or other production `.env` value is required in
GitHub Actions. The workflows never print the Heroku key.

## 5. Required manual Heroku Dashboard changes

Heroku's "Automatic Deploys" setting is Dashboard-only and is not changed by
this repository. It must be disabled so that GitHub Actions is the only
deployment mechanism.

For **both** `minnauz-mcp` and `minna-uz`:

1. Open <https://dashboard.heroku.com/apps>.
2. Select the app.
3. Open the **Deploy** tab.
4. Under **Deployment method**, if GitHub is connected, open **Automatic
   deploys**.
5. **Uncheck / disable “Enable Automatic Deploys”** for the `main` branch.
6. Keep the Heroku Git remote available; GitHub Actions pushes to it directly.

If the app is connected to a Heroku Pipeline, remove the pipeline's automatic
deployment coupling as well.

The MCP app must not receive a build from the monorepo root. A root build uses
the root `Procfile`, which runs `cd api && npx prisma migrate deploy`; the MCP
app has no `DATABASE_URL`, so that release fails.

## 6. Post-deployment health checks

GitHub Actions verifies production after each deployment with bounded retries
(8 attempts, 5 seconds apart, 10-second request timeout):

- API:
  - `GET https://api.minna.uz/api` → `200`
  - `GET https://api.minna.uz/.well-known/oauth-authorization-server` → `200`
- MCP:
  - `GET https://mcp.minna.uz/health` → `200`
  - `GET https://mcp.minna.uz/.well-known/oauth-protected-resource/mcp` → `200`

A failed health check fails the workflow. It does not trigger an automatic
redeploy.

## 7. First production deployment

**Before** merging the CI/CD pull request into `main`:

1. Disable Heroku Automatic Deploys for `minnauz-mcp` and `minna-uz` (see
   section 5). This must happen first: the merge itself touches
   `mcp-server/package.json`, and an enabled root automatic deploy would start a
   failed MCP release.
2. Confirm the `HEROKU_API_KEY` repository secret exists.

After the CI/CD pull request is merged:

- Merge a change that touches `mcp-server/**`; the MCP workflow validates,
  generates the subtree, deploys to `minnauz-mcp`, and verifies
  `https://mcp.minna.uz/health`.
- Merge a change that touches `api/**`; the API workflow validates, deploys to
  `minna-uz`, runs `prisma migrate deploy` in the API release phase, and
  verifies `https://api.minna.uz/api`.

Do not manually run `git push heroku main` from the monorepo root for either
Heroku app.

## 8. Legacy root Heroku files

The repository root still contains `Procfile`, `package.json`, and
`package-lock.json` from the previous API-at-root Heroku deployment. They are
not used by the subtree deployments. They are kept only to avoid breaking
anything until Heroku Automatic Deploys are disabled; they should not be copied
into either Heroku app.
