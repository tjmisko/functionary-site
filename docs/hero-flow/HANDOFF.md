# Handoff: home page redesign and the hero flow benchmark

Written 2026-12-01 at the end of a long session. Nothing in either repo is
committed.

## Goal

Rebuild the Functionary marketing site's home page. The hero shows a research
plan in text turning into a real Functionary flow, with its `flow.rs`. To get
a real flow rather than a hand-drawn one, we are having Functionary's own
authoring agent build it as a repeatable benchmark, watched with the
ride-along.

## Next step

Run the two benchmarks in `~/Projects/Functionary` and watch them:

1. Start the app: `scripts/run.sh`, with a connected agent model that offers
   web search to an Agent node (the Codex sidecar has one).
2. Find sources (creates a fresh project; note its id):

   ```
   scripts/functionary-ride-along --slug research-brief-find-sources --no-setup --browser "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
   ```

3. Run the flow it built, then open the two knowledge-base tables and remove
   dead links or off-topic rows. Note what you changed.
4. Analyze sources, in the same project:

   ```
   scripts/functionary-ride-along --slug research-brief-analyze-sources --project <id> --no-setup --browser "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
   ```

5. Record and score each run: `scripts/functionary-bench-record <slug>
   --project <id>`, then `scripts/functionary-bench-record score <slug>
   <run-id> --scores …` (see `benchmarks/dogfood/README.md`).
6. Port the analysis flow into the site's hero: its verbatim `flow.rs`, the
   node and edge list, and node, setting and port names. Redraw the hero to
   match what the agent actually built.

Not yet checked: whether `scripts/run.sh` and the ride-along run on macOS.
The ride-along's default browser is `google-chrome-stable`, so pass
`--browser` as above. Its default model filter is `deepseek`; use `--model ""`
to keep whatever is selected.

## Functionary repo (`~/Projects/Functionary`)

Branch `bench/research-brief-ridealong`, cut from `bleeding`. Uncommitted:

- **`benchmarks/dogfood/prompts/research-brief-find-sources.md`.** Flow 1. A
  web-enabled Agent finds about 20 sources. OECD output per hour is fetched
  from the OECD. Both are saved by one KnowledgeWrite as
  `four_day_week_sources` and `oecd_output_per_hour`. Eight-criterion rubric.
- **`benchmarks/dogfood/prompts/research-brief-analyze-sources.md`.** Flow 2,
  the hero. It reads both tables with TableSource, pinned. A Map over sources
  runs fetch → format → Model (direction and quote) → CheckQuote. Then Join by
  country pipelined with Filter, Draft, and Write `brief.md`. No Agent, no web
  search, no Review. Nine-criterion rubric.
- **`scripts/demo/ride-along.mjs`.** New `--project ID` option, so the second
  benchmark can reuse the first one's project. Fresh projects are now named
  per slug (`PROJECT_NAMES`), not always "Digest Downloads". `node --check`
  passes. Both prompts load with `dogfood-prompt.mjs`, and both rubrics parse
  with `functionary-bench-record rubric`.
- **`web/package-lock.json`.** A change that was already there before this
  work. Not ours; leave it out of any commit.

Facts found in the repo that shaped the prompts:

- The authoring agent's system prompt is assembled in
  `crates/functionary-server/src/project_agent/turn.rs:2864-2894`.
- Its method lives in `crates/functionary-agent-docs/src/lib.rs`: a list is a
  table you Map over; one bounded job per block; Review only when asked.
- Search searches granted files and the knowledge base, not the web.
- Web access means an Agent node with its `network` switch on, which is off by
  default (`crates/functionary-flow-blocks/src/settings.rs`).
- KnowledgeWrite commits named tables as one revision. TableSource reads a
  pinned knowledge-base table.

## Site repo (`~/Projects/functionary-site`)

On `main`, uncommitted. The new home page is live at `/` on the dev server
(`npm run dev`, port 4321).

- **`src/pages/index.astro`.** The new home page.
  - Hero: "Agent work you can check and reproduce.", a one-sentence lede, and
    three bullets, with the examples in a hover on "simple, checkable task".
  - Below the hero: "A plan you can read" / "A plan the agent must follow",
    the Walkthrough ("Building a reproducible process"), "Control through
    process", "Work it is built for", and "Runs on your machine".
  - The page is up to 2000px wide, and the hero fills the first screen.
- **`src/components/home/`.**
  - `HeroFlow.astro`: the hero workbench. A text plan becomes a flow on a
    canvas drawn in the app's real card styles, with `flow.rs` beside it.
    This is the hand-composed version, to be replaced by the benchmark's flow.
  - `Walkthrough.astro`: the old hero animation in 8 deck-paced steps.
  - Also `ReadablePlan.astro`, `Rise.astro` and `content.ts`.
- **`src/components/figures/FlowHero.astro`.** Small hooks so the Walkthrough
  can drive it: `data-moments`, a `herotime` event, and holding when inside
  `[data-film]`.
- **`src/components/Header.astro`, `src/layouts/BaseLayout.astro`.** A
  Walkthrough nav link, an optional `extraNav`, and a fix that keeps Download
  at the right on phones.
- **`docs/DESIGN.md`.** Records every decision made in this session: headline,
  lede, Walkthrough name, control-through-process framing, the chat-plan pain
  point, the audience rule, the motion and app-depiction rules, and the hero
  figure.
- **`docs/hero-flow/authoring-prompt.md`.** The two-flow design, with both
  prompts, the shapes we expect back, and setup.
- **Earlier rounds, kept for reference.** `src/pages/rounds/` (`/rounds`,
  a/b/c/r3), `src/components/rounds/`, `docs/studies/`.
  `scripts/bundle-artifact.py` bundles a built page into one HTML file for a
  claude.ai artifact.
- **`.claude/launch.json`.** Dev server config for the app's browser pane.

## Hero feedback not yet applied

From the last review of the hero workbench:

- **Lede font:** still needs to be bigger.
- **Code pane:** don't show `flow.rs` the whole time. Show it on demand or as
  a step.
- **Run record:** drop the strip.
- **Join and Filter:** draw them pipelined together.

All four are best done while porting the benchmark's real flow.

## Working preferences learned

- **Iterate in the dev site.** Check changes in Chrome; don't republish the
  claude.ai artifact after each change. Saved as a memory.
- **Claude in Chrome:** only through the tester profile, deviceId
  `476dd930-7b13-4eae-a66a-1b02433e03ab`. Saved as a memory.
- **Copy:** plain words for someone evaluating software. Define a product term
  before using it. Short, direct sentences. No paired-clause taglines.
- **Ask, don't guess.** When a message is ambiguous, ask a short question
  rather than assuming.
- **Dev server serves stale CSS.** The Astro dev server repeatedly served
  stale scoped CSS after new style rules were added. If a change doesn't show,
  restart it.
