# Handoff: site frontend (home page, docs, wide reading pages)

Written 2026-12-01. The next session does frontend and content work across
two repos at once. This is the site half; the app half is
`~/Projects/Functionary/.worktrees/feat/app-frontend/docs/handoff-app-frontend.md`.

## Where the work is

| Repo | Worktree | Branch |
|---|---|---|
| functionary-site (this) | `~/Projects/functionary-site/.worktrees/feat/site-frontend` | `feat/site-frontend`, off `main` (0823818) |
| Functionary | `~/Projects/Functionary/.worktrees/feat/app-frontend` | `feat/app-frontend`, off `origin/bleeding` |

Everything is committed. Nothing is pushed and there is no PR. The main
checkout (`~/Projects/functionary-site`) is back on a clean `main`; the
home page work that sat uncommitted there now lives on this branch.
`.claude/launch.json` in the main checkout is local config (absolute paths)
and is excluded via `.git/info/exclude`, not committed.

## Running it

From the worktree: `npm run dev` (port 4321). If a style change does not
show, restart the dev server: Astro repeatedly serves stale scoped CSS
after new rules are added. Check pages in Chrome via Claude in Chrome,
tester profile only (deviceId `476dd930-7b13-4eae-a66a-1b02433e03ab`).
`npx astro check` and `npx astro build` must pass. The user's window is
2560 CSS px wide; screenshots arrive scaled down.

## What the branch adds

Commits, oldest first:

1. `feat(header)`: Walkthrough link, optional `extraNav`, Download stays at
   the right on phones.
2. `feat(home)`: the new home page. Hero "Agent work you can check and
   reproduce." with the hero workbench (`src/components/home/HeroFlow.astro`,
   hand-composed for now), then the readable plan, the Walkthrough, control
   through process, jobs, and where it runs.
3. `docs(design)`: the decisions behind it, in `docs/DESIGN.md`.
4. `chore(site)`: the earlier design rounds are dev-only pages
   (`src/dev-pages/rounds/`, `/rounds` on the dev server only;
   `deploy/deploy.sh` refuses a build that contains them). Bundled studies
   in `docs/studies/`.
5. `docs(hero-flow)`: the two-flow authoring prompt and the previous
   session's handoff (`docs/hero-flow/`).
6. `chore(scripts)`: `scripts/bundle-artifact.py`.
7. `feat(site)`: `.page-wide`, an opt-in wide reading layout in
   `src/styles/marketing.css`. Up to 2000px (`--page-wide-max`), reading
   sizes that grow with the window (`--read-body` about 17px on a laptop to
   21px on a wide display, plus `--read-small`, `--read-lead`,
   `--read-h1..3`), lines near 78ch (`--read-measure`). It also lifts the
   site's fixed 16px `p` size for pages that opt in.
8. `feat(docs)`: human-facing docs at `/docs`. Ten markdown pages in the
   `docs` collection (`src/content/docs/`), `DocsShell.astro` with a page
   nav, an "On this page" list (hidden under 1280px) and previous/next
   links. The index groups pages into Start here, Build and run, and Set up
   and reference. "Docs" is in the header.
9. `feat(design)`: the Design page uses `.page-wide`.

## Open items

- **Docs are a draft for Tristan to design.** Seven `TODO(verify)` notes are
  visible on the pages: install steps and the address the app opens at
  (no release yet); plan sign-in steps for Claude and Codex; which services
  Connections offers besides Google; who can grant folders (UI says owner
  or admin, the agent guide says owner); what the audit log records; the
  agent drawer's model picker; what the knowledge tables panel (`n`) shows.
- **Docs vs `docs/DESIGN.md`.** DESIGN.md scopes the site to Home, Download
  and Blog, and its depiction rule bans block and command lists. The docs
  name block groups, the Google blocks, and list every command. Tristan
  should rule on both.
- **Hero still hand-composed.** The plan is to replace `HeroFlow.astro` with
  the flow Functionary's agent actually builds in the
  `research-brief-analyze-sources` benchmark (see
  `docs/hero-flow/HANDOFF.md`). The benchmarks have not been run: they need
  a connected model with web search. The user is getting an API key from
  Tristan.
- **Hero feedback not yet applied** (best done while porting the real flow):
  bigger lede text; show `flow.rs` on demand or as a step, not all the time;
  drop the run record strip; draw Join and Filter pipelined together.
- **Home page width.** The home page sets its own `--bar-w` and 2000px
  containers in `src/pages/index.astro`; it does not use `.page-wide`.
  Consider moving it onto the shared layout.

## How the user likes to work

- Be concise and direct. Ask a short question when a request is ambiguous.
- Iterate in the dev site and check in Chrome; do not republish the
  claude.ai artifact after each change.
- Use the page: large readable text and the full screen width. The user
  asked for this on Docs and Design and called the old narrow column with
  small text cramped.
- Copy: plain words for someone evaluating software; define a product term
  before using it; short, direct sentences; no paired-clause taglines; no
  stating the obvious (an intro line saying "Each page answers one
  question" was cut).
- Hand minor style edits to Sonnet subagents; keep diagnosis and design in
  the main session. Fix root causes and say what the cause was.
- Conventional commits, atomic. Worktrees under `.worktrees/`; the
  `gh worktree` extension is not installed on this Mac, so use
  `git worktree add .worktrees/<branch> -b <branch>`.
