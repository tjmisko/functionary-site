# Hero flows: prompts for the authoring agent

The home page hero shows a research plan written as text turning into a flow,
with its `flow.rs` beside it. Rather than drawing a hand-made example, we have
Functionary's own authoring agent build the flows, check them, and run them.
We then port the real `flow.rs` and the graph the canvas draws onto the site
and restyle them.

The work is split into two flows:

1. **Find sources.** A web-enabled Agent finds published sources and the OECD
   figures, and commits them to the knowledge base as tables.
2. **Analyze sources.** Reads those tables, pinned to the revision the first
   flow committed, then reads each source, checks the quotes, joins with the
   OECD figures and writes the brief.

Splitting them keeps the one open-ended step, searching the web, in a flow of
its own. Its output is a table a person can look at and correct before any
analysis runs. The analysis flow then has no web search and no Agent in it:
every step is a bounded block, and it reads a fixed, pinned list. Running it
again on the same revision reads the same sources. The hero shows the
analysis flow, and can show the knowledge-base table as where its sources came
from.

This file has three parts:

1. **The prompts.** What a person types to the authoring agent, one per flow.
   The second is the "plan in text" the hero animation starts from, so both
   are written the way a researcher would write them, not in the product's
   vocabulary.
2. **What we want back.** The shapes we are steering toward, so we can judge
   the result. Not sent to the agent.
3. **Setup.** What has to be in place before the sessions.

## 1. The prompts

### Flow 1: find sources

Paste this as the first message in a new flow.

> I'm starting a research brief on whether a four-day work week changes
> output per hour. First I need a source list.
>
> Use the web to find around 20 published sources on four-day-week trials:
> national pilots, company trials and evaluations, from at least four
> countries. For each one, record a short id, the title, who published it,
> the country it covers, and a link I can open without logging in. Save it
> to the knowledge base as a table called `four_day_week_sources`.
>
> Also save the OECD's latest output per hour worked for those countries as a
> table called `oecd_output_per_hour`, with the country, the figure, the year,
> and the OECD page it came from. Take the figures from the OECD's own data,
> not from memory.

### Flow 2: analyze sources

Run Flow 1 first, and check its two tables, before starting this one.

> Using the `four_day_week_sources` and `oecd_output_per_hour` tables in the
> knowledge base:
>
> For each source, read it and pull out what it finds about output per hour:
> whether it went up, went down, didn't change, or is unclear, along with the
> quote that supports that. Only keep a finding if its quote actually appears
> in the source.
>
> Then match the findings to the OECD figure for their country and write a
> brief of about a page that says what the evidence shows, cites a source for
> every claim, and notes where the sources disagree. Save it as `brief.md`.

Why they are written this way:

- **The hand-off is a named table.** Flow 1 ends by saving named tables; Flow
  2 starts by reading them. In the product, KnowledgeWrite commits named
  tables as one revision, and TableSource reads a pinned knowledge-base table
  (`functionary-agent-docs`, palette descriptions). The names in the prompts
  become that contract.
- **Each prompt says where its data comes from.** The agent's method starts
  from "what comes in and which source reads it". Flow 1's comes from the
  web; Flow 2's comes from the two tables.
- **The open-ended step is isolated.** Only finding sources needs judgement
  about where to look, which is what an Agent node is for. Flow 2 has none.
- **The OECD figures come from the OECD.** Asking for the page each figure
  came from, and for figures taken from the OECD's data, steers the agent
  toward fetching them rather than having a model recall them.
- **The quote check is part of the job.** We want CheckQuote in the hero.
  Saying a finding counts only if its quote appears in the source asks for it
  without naming the block. It also guards against bad links from the search:
  a quote has to be found in the page actually fetched.
- **No review, no product terms.** The agent adds a Review only when asked,
  and the hero has no human gate. The prompts never mention Map, Join, Agent,
  blocks or flows, so the hero shows plain language becoming structure.

## 2. What we want back

The shapes we expect if the agent follows its method. Use them to judge the
results, not to steer mid-build unless something goes badly wrong.

### Flow 1: find sources

- **An Agent node** with network on, bounded to finding and listing sources,
  returning a table: id, title, publisher, country, url.
- **The OECD figures,** ideally from a reader of an OECD data URL and a format
  step into a table, rather than from the Agent.
- **A KnowledgeWrite** committing `four_day_week_sources` and
  `oecd_output_per_hour` as one revision.
- About 4 to 6 nodes.

### Flow 2: analyze sources (the hero)

- **Two table sources:** `four_day_week_sources` and `oecd_output_per_hour`,
  each pinned to the revision Flow 1 committed.
- **A Map over the sources.** Per source, inside the Map body:
  1. a reader that fetches the row's link
  2. a format step to plain text
  3. one model block that returns the direction and the quote
  4. CheckQuote against that source's text
- **Outside the Map:**
  1. a Join with the OECD table by country, pipelined with
  2. a Filter that keeps verified findings
- **A Draft block** for the brief, then a **Write** to `brief.md`.
- **No Agent, no web search, no Review.** About 9 to 12 nodes, so it reads at
  hero size.

If the agent's result differs, keep the agent's version as long as it checks
clean and runs. The hero should show what the product actually produces. Note
the differences here and redraw the hero to match, rather than editing the
flows to match the hero.

Things to record from the sessions, for the hero:

- both `flow.rs` files, verbatim
- the node and edge list (or a canvas screenshot) for each
- block names, settings titles and port names as the canvas shows them
- Flow 1's Agent task and tool list, as the authoring agent set them
- the two committed tables, and the revision Flow 2 pins
- the authoring agent's own plan or messages, if they make a better "plan in
  text" than the prompt
- one Test run of Flow 2: how many sources were read, how many quotes passed
  the check, and any failures

## 3. Setup

- **Server.** Run the Functionary server from `~/Projects/Functionary` with a
  model connected. Flow 1's Agent and Flow 2's extract and draft steps call a
  model.
- **Network for Flow 1's Agent.** An Agent node's network switch is off by
  default (`crates/functionary-flow-blocks/src/settings.rs`,
  `switch("network", "off")`). The authoring agent may turn it on when the
  prompt asks for the web; if it doesn't, turn it on in the node's settings
  and note it.
- **Web search.** Web search comes from the model runtime the Agent runs on
  (the Codex sidecar has a web-search tool), not from a catalog block.
  Functionary's Search block searches granted files and the knowledge base,
  not the web. Check that the connected runtime offers web search before
  starting Flow 1.
- **Workspace.** A personal workspace, so both flows share its knowledge base.
  Model calls go to the connected provider, and Flow 2's Write lands in the
  workspace's data directory.
- **Between the flows.** Open the two tables after Flow 1 runs. Remove dead
  links or off-topic sources before running Flow 2, and note what was
  changed: that correction step is part of the story the hero can tell.
