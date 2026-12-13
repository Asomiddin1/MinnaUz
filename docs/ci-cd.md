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
the production build; it never calls Vercel or the Vercel CLI. A merge that
touches `web/**` therefore produces exactly one deployment (by Vercel) plus one
validation build on GitHub Actions. There is no duplicate deployment, and the
Actions job has no Vercel credentials.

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
| `.github/workflows/*.yml` | Pull-request validation only; never a push deployment by itself |

Each application owns its lockfile (`api/package-lock.json`,
`mcp-server/package-lock.json`, `web/package-lock.json`), so dependency changes
are covered by that application's `paths` entry. There is no shared root
dependency graph used by the app builds.

The root `package.json`, `package-lock.json`, and `Procfile` are legacy
root-Heroku files. They are deliberately **not** in any `push` path filter:
they are not part of either subtree, so changing them cannot change an API or
MCP build. Watching them would only start no-op Heroku builds and waste build
quota.

Likewise, a change that only edits a workflow file is validated on a pull
request but never starts a production deployment on push.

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
- There are no automatic retry loops. A failed workflow stays failed until a
  human investigates; GitHub Actions does not retry it.
- Waits are bounded: at most 12 minutes for a new Heroku release, then at most
  about 2 minutes for the health checks.
- Dependency installs use `npm ci` with the app lockfile and `setup-node` cache.
- A push whose subtree already matches what Heroku has creates no build; the
  workflow reports this as an error instead of silently pretending to deploy.

## 4. Required GitHub secret

Configure this once in:

**GitHub repository → Settings → Secrets and variables → Actions → Repository
secrets → New repository secret**

| Secret | Purpose |
|---|---|
| `HEROKU_API_KEY` | Heroku API key used to read release status and push the API and MCP subtrees |

The token must be able to access **both** `minna-uz` and `minnauz-mcp` (an
account-level token, or a token scoped to both apps). Before deploying, each
workflow performs a read-only access check against its own app. No database,
JWT, OAuth, R2, or other production `.env` value is required in GitHub Actions.
The workflows never print the Heroku key.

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

## 6. Post-deployment verification

A health check alone cannot prove that the commit just pushed was actually
released: while a new build is pending — and even after a build fails — the
previous release can still answer `200`, so a naive check could hide a broken
deploy. The workflows therefore query the Heroku Platform API before and after
the push:

1. Record the highest existing release version, **including failed releases**.
   Using only successful releases would be wrong while the latest release is
   failed (the current MCP state), because that failed release would look "new".
2. Push the subtree.
3. Poll `GET /apps/{app}/releases` (bounded, up to 12 minutes) until a release
   strictly newer than the recorded version appears.
   - `status: succeeded` → continue to health checks.
   - `status: failed` → fail the workflow immediately with a link to the
     Heroku Activity page.
4. Run bounded health checks (12 attempts, 10 seconds apart, 10-second request
   timeout, cache-busting headers):

   - API:
     - `GET https://api.minna.uz/api` → `200`
     - `GET https://api.minna.uz/.well-known/oauth-authorization-server` → `200`
   - MCP:
     - `GET https://mcp.minna.uz/health` → `200`
     - `GET https://mcp.minna.uz/.well-known/oauth-protected-resource/mcp` → `200`

A failed release or health check fails the workflow. It does **not** trigger an
automatic redeploy, and it does not roll back automatically. Inspect the release
log and, if needed, roll back manually from the Heroku Dashboard.

If the pushed subtree is byte-for-byte identical to what Heroku already has,
Heroku starts no build. The workflow reports this as an error ("nothing was
deployed") rather than reporting a false success.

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
not used by the subtree deployments and are not watched by any `push` path
filter. They are kept only to avoid breaking anything until Heroku Automatic
Deploys are disabled; they should not be copied into either Heroku app.
