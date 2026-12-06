# Verification record

Reviewed December 5, 2026, America/New_York. Upstream timestamps may be December 6 in UTC. This record separates source verification from local behavior tests. No source access is assumed to guarantee future availability.

## Official game terminology

Blizzard’s own article uses **World of Warcraft: Forever** and states that access is included with a WoW subscription or game time. It describes an official Blizzard product, distinct from this independent fan site. “Forever” in this application always targets that game, not Classic Era, Retail, a generic forever realm, or a private server.

- [Blizzard official article](https://news.blizzard.com/en-us/article/24301508/purchase-world-of-warcraft-forever-upgrades-and-begin-your-next-journey-in-azeroth)
- [Official World of Warcraft introductory video](https://www.youtube.com/watch?v=dvueCoFTkCk)

No particular current build is asserted from a website footer. Everloot lists multiple client branches and builds; the observed-name API does not attach one to these name records. Their build is deliberately unknown.

## Everloot evaluation and live sample

Everloot was verified rather than assumed: its own site documents a public HTTPS JSON API, access limits, field-level provenance and licence terms. Its code is AGPL; its player observations are CC BY-SA 4.0. This independent implementation imports only a normalized observed-data subset. It does not copy its code or presentation.

Primary references:

- [API overview](https://everloot.app/docs/api): names and field meanings, freshness, unavailable-data semantics, CORS distinction.
- [Tools endpoint](https://everloot.app/docs/api/tools): GET tools with arguments in the query string.
- [Exact-name schema](https://everloot.app/schema/mcp/get_by_name.json): `gameId` is distinct from the internal `recordId`; `sourceKind: observed` means a name agreed by 3+ installs. `observed.asOf` is snapshot time, not last sighting time.
- [Item-page schema](https://everloot.app/schema/mcp/item_page.json): observed loot counts, positions and reported fields.
- [Licence and credit](https://everloot.app/docs/licence): attribution and share-alike for player data; separate Blizzard ownership for game-file facts and assets.
- [Data policy](https://github.com/Everloot/everloot/blob/main/docs/DATA_POLICY.md): corroboration and uncertainty rules.
- [Methodology](https://everloot.app/methodology): observations and market limitations; no market values imported here.
- [Keyless limits](https://everloot.app/docs/api/keys): tools share 200 requests/hour/IP with public MCP; aggregate keyless limits also apply. A free API key is optional and not needed by this starter.

Successful live reads used exactly these documented patterns:

```text
GET https://everloot.app/api/tools/get_by_name?kind=item&name=Linen%20Cloth
GET https://everloot.app/api/tools/item_page?itemId=2589
```

The same patterns were read for Copper Ore, Peacebloom, Wool Cloth, Heavy Leather, Light Feather and Small Egg. Each accepted name hit explicitly carried `kind: item`, `gameVersion: forever`, `sourceKind: observed`, a `gameId`, source URL, CC-BY-SA-4.0 licence and dated observation snapshot. The seven imported records are the selected live answers, not documentation examples.

| Item | Game ID | Exact name evidence | Retained loot evidence |
| --- | --- | --- | --- |
| Peacebloom | 2447 | At least 3 installs agree | Up to 3 rows with 3+ reporters |
| Linen Cloth | 2589 | At least 3 installs agree | Up to 3 rows with 3+ reporters |
| Wool Cloth | 2592 | At least 3 installs agree | Up to 3 rows with 3+ reporters |
| Copper Ore | 2770 | At least 3 installs agree | Up to 3 rows with 3+ reporters |
| Heavy Leather | 4234 | At least 3 installs agree | Up to 3 rows with 3+ reporters |
| Small Egg | 6889 | At least 3 installs agree | Up to 3 rows with 3+ reporters |
| Light Feather | 17056 | At least 3 installs agree | Up to 3 rows with 3+ reporters |

The live sample’s snapshot timestamp was `2026-12-06T04:10:53.106Z` for the first three item responses; each record preserves its own supplied time. For example, Copper Ore from Object 1731 had 56 observed loot windows, 56 windows containing the item and 5 distinct install reports. That is a **sample statistic**, not a universal drop guarantee or a farming-location claim. Missing vendor values, future uses, recipe requirements, coordinates and client builds are not filled in from memory.

A general `/api/corpus/public` sample returned a browser challenge. No challenge was solved or bypassed, and that route is not integrated. The separately documented tools API returned JSON and supplied the bounded observed-name and item detail samples. Swiftthistle’s exact-name read did not produce an accepted observed Forever match, so it was excluded. This is a coverage gap, not evidence that it does not exist.

API availability from a future GitHub-hosted runner remains untested. HTTP errors, challenges, throttling or schema changes retain the last valid records and expose source failure. No live auction import has been built; an advertised API does not imply trustworthy complete market coverage.

## Manual references

- [Zones](https://everloot.app/database/zones): six selected directory names and source links only. No inherited Classic level bands. Some detail pages were unavailable to the research reader; directory presence is the evidence, not a validated leveling route.
- [Classes](https://everloot.app/classes): nine class names; builds and rotations are outside verified starter coverage. [Warrior detail](https://everloot.app/classes/warrior) also opened successfully.
- [Professions](https://everloot.app/tools/professions): twelve directory entries. [Alchemy detail](https://everloot.app/tools/professions/alchemy) opened; its mixed game-file/estimated recipes were not imported as confirmed facts.
- [Farming](https://everloot.app/tools/farming-routes): Badlands, Desolace and Tanaris were listed as areas with reported mob loot. No gold/hour or route is inferred.
- [Battle.net developer portal](https://develop.battle.net/): evaluation link only. No supported Forever API scope was established; no integration or credentials requested.

Original editorial checklists are marked editorial, with their own review date. They do not depend on copied guide prose or an AI runtime. The guild Discord invite, guild discoveries, complete item catalog and detailed progression data remain unconfigured or unverified, visibly so.

## Hosting and schedule verification

| Primary documentation | Findings relevant to this build |
| --- | --- |
| [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/) | Free: 500 builds/month, 1 build at a time, 20-minute build timeout; 20,000 files; 25 MiB/asset. No equivalent aggregate site-byte ceiling was listed. |
| [Pages static request pricing](https://developers.cloudflare.com/pages/functions/pricing/#static-asset-requests) | Static requests free and unlimited when Functions are not invoked. This build has no Functions. |
| [Pages Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/) | Existing Git repository connection and static build/output settings supported. Guide now recommends Workers Builds for new apps; Pages remains documented. |
| [GitHub large files](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github) | Regular Git warns above 50 MiB and blocks above 100 MiB/file. Repository ideally below 1 GB; below 5 GB strongly recommended. |
| [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions) | Standard GitHub-hosted runners for public repositories remain free; larger runners are billed. No artifacts/cache are uploaded by this project. |
| [Scheduled events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) | Default-branch execution; jobs may be delayed/dropped; public schedules disabled after 60 days without activity. |
| [Checkout v4](https://github.com/actions/checkout/tree/v4), [Setup Node v4](https://github.com/actions/setup-node/tree/v4) | Published official action major versions used by the supplied workflows. |

No account billing state, access grants, GitHub remote run or Cloudflare deployment was inspected or changed. A public repository plus standard runners and static Pages is the intended no-required-monthly-subscription path; it is not a guarantee that providers will never change plans or limits.

## Local acceptance checks

The automated suite covers name/ID filtering; auction arithmetic, expiry and invalid inputs; stale dates; date-only calendar formatting; safe external URLs and escaping; schema/price/confidence guards; file and storage ceilings; rejection of errors/challenges/oversized responses; partial and total failure retention; recovery; and no timestamp-only writes. Data fixtures for tests are marked synthetic and never shipped as game records.

Browser checks cover desktop and 390-pixel phone layouts, item ID search/detail evidence, zone filter intersection, group playstyle plan switching, auction calculation (2g × 10 units, 5% cut, 1g deposit, 5g total cost, 50% sale chance → 14g sold net / 4g weighted net), local draft save/reload/clear, and visible source status. No console errors were reported during those checks. A date-only timezone display bug and cramped phone counter labels found during QA were corrected before final delivery.

At the initial local delivery, remote Actions execution, Discord delivery and Cloudflare publishing had not been tested. Discovery download uses a local JSON file; shared submission/moderation is intentionally manual. Complete quest, item, profession and progression coverage remains future work.

The portable HTML export also passed a network-disabled rendering smoke check for home, item 2770 and source status. The controlled browser permits HTTP(S) only, so direct `file:` opening was not browser-tested; real-browser interaction checks used the local HTTP preview of the same source. Final validation: **14 automated tests passed**, valid static build **18 files / 78,264 bytes** (small source edits can change the exact byte count).

## GitHub setup follow-up — December 6, 2026

The owner requested hosted setup and signed into GitHub. Source and workflows were uploaded to [GooshKnob/forever-compendium](https://github.com/GooshKnob/forever-compendium). GitHub's standard Ubuntu runner passed the validation/build workflow, including the Windows line-ending retention regression check: [successful run](https://github.com/GooshKnob/forever-compendium/actions/runs/47613343742).

The [first live updater run](https://github.com/GooshKnob/forever-compendium/actions/runs/47613400502) at `2026-12-06T05:30:37.497Z` successfully checked five items. Reads for item IDs 6889 and 17056 returned HTTP 429. No item facts changed, no immediate retries were attempted, and all seed records remained valid. A fixture assumption about initial source health then stopped the post-update test stage before the health change could be committed. The tests were corrected to use isolated health baselines and dates newer than their input snapshots, and the observed partial source status was recorded explicitly. Source health must not be presented as fully current after this partial run. A Windows checkout also exposed newline-only rewrites on source-health transitions; unchanged shards now retain their exact original file bytes. All 14 tests passed with the corrections and a partial source state.

GitHub account authentication and public source creation are complete. The weekly workflow is configured; future provider rate limits may still prevent individual reads. GitHub currently forces the v4 checkout/setup actions onto Node 24 and emits a deprecation notice; their observed runs completed successfully. The application and test runtime remains Node 22. No Discord message has been sent.

## Production deployment — December 6, 2026

The owner authorized Cloudflare's GitHub app with access restricted to **GooshKnob/forever-compendium**. Cloudflare Pages project `forever-compendium` is published at **https://forever-compendium.pages.dev/**. The dashboard confirms automatic production deployments from `main`. Build settings: framework None, `node scripts/build.mjs`, output `dist`, repository root, `NODE_VERSION=22`.

First successful deployment ID: `961fdd5a-167d-4c62-83e0-9b1be2d93909`, from commit `18c94dadc35839090bdf57b95572357e42fbe403`. Cloudflare reported **success** at 12:45 AM New York time, build/deploy duration 23 seconds. Its build log confirmed Node 22.23.4, successful validation of 18 static source files / 78,351 bytes, no Functions directory, three parsed header rules, and successful asset publication. The host uploads 17 files because `_headers` is interpreted as configuration.

Production-browser checks succeeded: the home page loaded without console errors; item 2770 opened Copper Ore; the auction scenario returned 14g sold net / 4g weighted net; source status displayed the real partial/throttled check; the layout rendered at 390 × 844. The main `pages.dev` address is the shareable community URL. The Discord invite remains unconfigured. The website is a small sourced starter, with its previously documented content gaps intact.
