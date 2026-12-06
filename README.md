# Forever Compendium

A dependency-free static starter for a community playing **official World of Warcraft: Forever**. GitHub stores source and small curated snapshots; GitHub Actions can refresh a permitted sample; Cloudflare Pages serves static files. Search, filtering, calculations and local drafts run in the browser. No AI, database service, paid API, or always-on personal PC is required after hosting is configured.

**Live website:** https://forever-compendium.pages.dev/ · **Source:** https://github.com/GooshKnob/forever-compendium

## Open the local preview

You need **Node.js 22 or later**. No package installation is necessary.

On Windows, double-click `start-preview.cmd`, then open **http://127.0.0.1:4173**. Or run these commands from this directory:

```sh
node scripts/serve.mjs
```

Keep that terminal open while previewing. Stop with Ctrl+C. `PORT` can select a different port. The server listens only on loopback. Opening `public/index.html` directly as a file will not load JSON; use the preview server.

```sh
node --test tests/core.test.mjs
node scripts/validate.mjs
node scripts/build.mjs
```

The last command validates the data and produces **`dist/`**, the deployable static website. Equivalent `npm test`, `npm run build`, `npm run dev`, and `npm run update` shortcuts are available when npm is installed. There are no runtime or build dependencies to download. The included `dist/` is a snapshot; rebuild after editing `public/`.

The separate **`Forever-Compendium-Preview.html`** delivery is a portable snapshot you can double-click without a server. It embeds the same small datasets and application code; it will not fetch later updates. Regenerate a portable snapshot with `node scripts/export-preview.mjs` (writes ignored `work/preview.html`), or supply an output path as its argument. Deploy `dist/` for the actual maintained website.

## What is finished

| Area | Working starter behavior | Coverage limit |
| --- | --- | --- |
| Item lookup | Name/ID search, detail pages, corroboration counts, sampled loot rows, source dates | Seven selected real Forever items, not a full database |
| Decisions | Keep/sell decision checklist and explicit future-use field | Every item is “Check first”; no verified recipe, future quest or price dataset |
| Beginner guides | Nine original editorial notes with search and source scope | Planning advice, not tested game mechanics |
| Leveling | Solo, group and explorer session plans; searchable six-zone directory | No verified level bands or step-by-step leveling routes |
| Classes | Nine source references | No reviewed builds, rotations or rankings |
| Professions | Twelve searchable references; purpose-first checklist | No imported recipe route, skill threshold or cost database |
| Farming / gold | Measurement checklist, three source-listed areas, functional auction scenario calculator | No live market feed, income promises or verified farming routes |
| Community | Save/reload/clear a local draft; download JSON for manual sharing | No shared guild discoveries yet, no form backend |
| Sources | Practical registry, confidence labels, snapshot age warning and source health | Only the selected item API has an automated adapter |
| Delivery | Static build, tests, weekly updater workflow, CI, Pages config and headers | Published on Cloudflare Pages; GitHub automatic deployments and weekly source checks configured |

Starter items: Peacebloom **2447**, Linen Cloth **2589**, Wool Cloth **2592**, Copper Ore **2770**, Heavy Leather **4234**, Small Egg **6889**, Light Feather **17056**. Exact-name API matches identify them as observed in **Forever**, with names agreed by at least three installs. The current observation feed does not supply a client build for these names: `build: null` is intentional. Confidence applies separately to names and each retained loot row.

See [docs/verification.md](docs/verification.md) for verification dates, primary documentation, source limitations and the tested API paths. See [DATA-LICENSE.md](DATA-LICENSE.md) for attribution and reuse terms.

## Put it on GitHub and Cloudflare Pages

The public source repository is [GooshKnob/forever-compendium](https://github.com/GooshKnob/forever-compendium), created December 6, 2026 at the owner's request. GitHub build checks passed, and [Forever Compendium](https://forever-compendium.pages.dev/) was successfully published on Cloudflare Pages the same day. Automatic deployments from `main` are enabled. The first live source check read five items successfully and received HTTP 429 for two remaining reads; the seed data was retained and source health is labelled partial. No Discord invite or webhook is configured. The steps below document the setup for reference or recreation.

1. Create a **public GitHub repository** you control, using `main` as its default branch. Public repositories get free standard hosted Actions runners. Upload this project as the repository root, including `.github/`, `.gitignore`, and all source files. Keep `dist/`, `work/`, credentials, raw downloads and logs out of Git. A normal Git workflow honors the included ignore file.
2. In GitHub **Settings → Actions → General**, enable workflows. For the updater to commit small validated changes, allow its `GITHUB_TOKEN` **read and write contents** permission. No personal access token is needed. A protected `main` branch may reject bot writes; either allow this particular updater through your branch rules or keep manual updates / use a review PR process instead. The starter never force-pushes.
3. In Cloudflare’s dashboard, open **Workers & Pages → Create application → continue to Cloudflare Pages → Import an existing Git repository**. Authorize access to this repository. Choose the Free plan and `main` as the production branch.
4. Build settings: **Framework preset: None**, **Build command: `node scripts/build.mjs`**, **Build output directory: `dist`**, **Root directory: repository root**. Set build environment variable **`NODE_VERSION=22`**. No API keys or account IDs belong in source. `wrangler.jsonc` declares the static output directory; rename its project name if your chosen Pages name differs.
5. Save and deploy. Cloudflare supplies a `pages.dev` address; a purchased domain is optional. Copy that address into Discord. Future pushes, including bot data commits, are handled by the configured Cloudflare Git integration. **The CI workflow itself does not deploy.** Cloudflare’s build reruns validation before publishing. If a build fails, inspect its logs and keep the previous successful deployment.
6. Review **Actions → Weekly permitted data check** and the source status. A hosted check was already run on December 6, 2026 and observed provider throttling on two reads; avoid immediate retries while rate-limited. Cloudflare setup, the production deployment, public item lookup, calculator and mobile layout have been verified. For a new installation, run this workflow once after setup.

Cloudflare’s current guide recommends Workers Builds for new Git-connected apps, but still documents Pages Git integration. This project follows the requested **Pages** architecture with no Functions, R2, KV, D1 or other usage-billed backend. [Official Pages setup guide](https://developers.cloudflare.com/pages/get-started/git-integration/).

## Community configuration

Edit `public/config.json`:

```json
{
  "communityName": "Your community name",
  "discordUrl": "https://discord.gg/YOUR_REAL_INVITE",
  "repositoryUrl": "https://github.com/YOUR_ACCOUNT/YOUR_REPOSITORY"
}
```

These example placeholders are documentation only. The shipped configuration uses `null` URLs and clearly says the invite is unconfigured. Use an actual invite you have permission to publish. Only HTTPS links are accepted. Rebuild afterward.

Discovery drafts remain in `localStorage` on the visitor’s device, with no telemetry or uploads. The visitor downloads and shares a draft themselves. A maintainer checks evidence and adds an approved record to `public/data/community.json` using the same record fields as other directories: `id`, `name`, `category`, `summary`, `url`, `version`, `confidence`, `checkedAt`, `sourceIds`. Add original evidence and permission to the registry; never turn an unreviewed draft into a confirmed discovery automatically.

## Scheduled updates and failure retention

`.github/workflows/update-data.yml` is configured on the GitHub default branch for **Mondays at 09:23 UTC** (04:23 New York standard time; 05:23 daylight time). It runs on `main`, with an eight-minute job limit and one updater at a time. It runs in GitHub's hosted environment, not on the owner's PC. Normal schedule delay, provider limits and the inactivity policy below still apply.

The adapter in `scripts/update.mjs`:

1. Validates the existing public dataset before making requests.
2. Reads only the seven allowlisted names: two documented calls per item, at most **14 requests**, sequentially. It does not page a full database or scrape pages. Requests have a 12-second timeout and a 1,000,000-byte response limit. Redirects, non-JSON browser challenges, HTTP failures and schema mismatches are rejected. There are no retry loops.
3. Requires exact observed **Forever** name/ID matches, CC BY-SA metadata and real snapshot dates. It rejects older snapshots and unavailable/ambiguous responses. Drops require 3+ reporters and internally consistent sample counts. It never imports prices, icons, tooltip text, private player records, or inferred client builds.
4. Retains every failed item's field values if either of its calls fails, and keeps unchanged shard files byte-for-byte, including their line endings. Other valid item changes may proceed. A total failure retains all item records, changes source health to failed, and ultimately marks the Actions run failed. A partial failure is visible too.
5. Stages and validates the complete prospective public dataset and storage budgets before swapping its data directory. Installation errors restore the previous directory. Do not run two local updater processes concurrently; Actions already enforces serialization. A power loss between directory renames can require restoring `work/data-backup` before retrying.
6. Writes only changed facts or source-health transitions. Changes to upstream timestamps alone do **not** rewrite records. Consequently, the displayed snapshot is the date of the retained evidence, not the time of the latest unchanged check. This can show an older snapshot even while weekly checks succeed; the Actions log records every run. Snapshot age over 14 days is flagged on item detail pages. No false “updated just now” freshness labels.
7. Tests and builds before committing only `public/data`. A rejected push fails without overwriting other contributors. The next run starts from the committed last-good records.

To run a live check locally:

```sh
node scripts/update.mjs
```

Exit codes: **0** all reads succeeded; **2** one or more reads failed after retaining valid records; other errors stop validation or installation. Tests use mocked responses to exercise failure and recovery without spending API allowance. The initial seed was verified against live documented calls.

GitHub says scheduled runs can be delayed or dropped, and public-repository schedules may be disabled after **60 days without repository activity**. Check Actions periodically; re-enable a disabled workflow and run it manually. This design reduces upkeep but does not promise unattended perpetual freshness. [GitHub schedule documentation](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).

### Optional weekly Discord summary

No webhook is configured, and no message was sent. To opt in, create an incoming webhook for the intended Discord channel and store its full URL in the GitHub repository’s **Actions secret `DISCORD_WEBHOOK_URL`**. Never put it in public JSON, source, screenshots or a browser bundle. Only setting this secret activates the weekly summary step. It sends a short coverage/source-health summary, disables mentions and does not send discovery drafts or private information. Remove the secret to stop messages. With no secret, `scripts/summary.mjs` prints only to the local/Actions log.

## Storage, history and growth

The initial checked static build was approximately **78 KB, 18 files**. The validator enforces much smaller internal budgets than the host limits: **2 MiB per file, 2,000 files, 50 MiB total static output**. These are deliberate starter ceilings, not Cloudflare limits. Split a growing catalog into JSON shards and update `public/data/items/index.json`; IDs must be unique and shard counts and ranges must agree. Item views load item shards on demand; global search intentionally loads the current catalogs. Add a compact search index and selectively loaded shards before scaling to tens of thousands of records.

Do not commit raw feeds, price time series, archives, screenshots, game art, videos, generated builds or logs. Only the normalized bounded snapshot is versioned, weekly at most, and time-only changes are skipped. Before expanding the importer, review permission, license, source rate limits, schema and data budget together. Check `git count-objects -vH` as history grows; removing a large file from today’s tree does not remove it from old commits. Agree on a history-cleanup plan before rewriting shared history.

Limits checked against primary documentation on **December 5, 2026**:

| Service | Current documented constraint | Starter choice |
| --- | --- | --- |
| Cloudflare Pages Free | 500 builds/month, 1 concurrent build, 20-minute timeout; 20,000 files/site; 25 MiB/asset | Weekly data changes and small text shards |
| Pages static requests | Free and unlimited when Functions are not invoked | Static assets only |
| GitHub regular Git | Warns over 50 MiB/file; blocks over 100 MiB; ideally under 1 GB/repository, under 5 GB strongly recommended | Keep source and small snapshots; no media dumps |
| GitHub Actions | Standard hosted runners for public repos remain free; larger runners are billed | `ubuntu-latest` standard runner, no uploaded artifacts/cache |
| Everloot tools API | 200 requests/hour/IP shared with public MCP; keyless global caps can also cause 429 | At most 14 requests/week, no key required |

[Cloudflare limits](https://developers.cloudflare.com/pages/platform/limits/) · [Static request pricing](https://developers.cloudflare.com/pages/functions/pricing/#static-asset-requests) · [GitHub file/repository guidance](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github) · [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [Everloot access limits](https://everloot.app/docs/api/keys).

There is no GitHub Pages 1 GB **published-site** limit in this architecture because GitHub Pages is not used. Git repository guidance and history still matter. No equivalent aggregate Pages site-byte ceiling was found in the cited Pages limits page; that is not a promise of unlimited storage. Plans, policies and limits can change; recheck before significant expansion. Use the documented free plans and avoid paid add-ons to retain the $0-required-monthly-cost design.

## Files worth knowing

```text
public/                 Browser application and deployable source assets
  app.js, lib.js        UI and shared search/calculator/date functions
  config.json           Public community links; no secrets
  data/sources.json     Registry, permissions, scope, adapter limits
  data/items/           Shard index and normalized item snapshots
  data/status.json      Last recorded source health transition/change
scripts/                Local server, validation, build, update, summary
tests/                  Search, calculator, dates, validation, update retention
.github/workflows/      CI and optional-to-activate weekly source refresh
docs/verification.md    Research and live-import evidence
dist/                   Generated static output; ignored by Git
```

No service worker is included, so an old offline cache cannot conceal new source warnings. Shared data and API responses are treated as untrusted text; the UI escapes strings and restricts external links to HTTPS. Cloudflare response headers restrict scripts and connections to this site. The local development server is for preview only.
