# The hero flow, as the authoring agent wrote it

A Claude Code session played Functionary's flow-authoring agent for the
analysis prompt in `../authoring-prompt.md`, using the agent's own
instructions, catalog and flow language. Its `flow.rs` was admitted by the real
save-path checker and the rustc type check (see `RESULT.md`, section 6).

- `RESULT.md`: the agent's opening reply, `flow.rs` with every setting, the
  evidence questions table, the graph, the data shape on each edge, the checker
  result, and what the catalog can't do.
- `RESULT-module.md`: the attempt to factor the Map's body into a module, and
  why the checker refuses it today (`body_returns_module_call`).
- `flow.rs`, `template.txt`: the checked source and the extraction template.

The hero (`src/components/home/HeroFlow.astro`, `heroFlowData.ts`) runs ahead
of the product in four places:

1. Both tables carry a `topic` column, so the questions join on it instead of
   on a constant key added by two Mutate steps.
2. The Map's body is the module `read_evidence`.
3. The Model block has an instructions setting; the Template builds only the
   input (one question row and one page).
4. The Code view imports the types from a `models.rs`.

Two runtime notes from the Context research, left for later: a Draft refuses a
table with absent cells today (the left join to OECD can leave some), and should
instead read them as empty.
