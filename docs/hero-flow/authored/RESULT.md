# Hero flow: four-day week vs output per hour

Played as Functionary's flow-authoring agent. It uses the agent's real prompt sections (ROLE, ORIENTATION, palette, METHOD, KEEP BLOCKS SIMPLE, WHICH JIG FITS, TOOLS, SHAPES and the reference). The reference was printed from `functionary-agent-docs`, and the prompt assembly is read from `functionary-server/src/project_agent/turn.rs:2868`.
The flow checks clean in the real save-path checker and in the rustc marker type check (section 6).

## 1. The agent's opening reply (what the person sees while it builds)

> I'll build this as a flow that asks each source a fixed set of evidence questions, checks every quote against the page, and drafts the brief from the findings that pass.
> First, the two tables you named, plus a small table of evidence questions: output per hour, output per worker, hours actually worked, and self-reported productivity. Each row says what to look for and what counts.
> Next, each source is paired with each question. For every pair the flow reads the page, and a Model fills in a typed finding: the direction (up, down, no change, unclear), the figure, whether it was measured or surveyed, the study design, and a supporting quote.
> Then a quote check confirms each quote appears word for word on the page. A finding whose quote isn't there is dropped.
> Then the kept findings are matched to the OECD output-per-hour figure for their country.
> Finally, a Draft writes a one-page brief that cites a source for every claim and notes where sources disagree, saved as brief.md in your data folder.
> Two gaps: I can't create the questions table myself, so please save the four rows below as evidence_questions.csv in the data folder. And PDF sources can't be converted to text yet, so they will show as failed rows rather than findings.

## 2. flow.rs (checked clean; see section 6)

```rust
enum Change {
    Up,
    Down,
    NoChange,
    Unclear,
    NotReported,
}

enum Basis {
    FirmRecords,
    Survey,
    Estimate,
    NotStated,
}

struct Source {
    source_id: String,
    title: String,
    publisher: String,
    country: String,
    url: String,
}

struct Question {
    kind: String,
    look_for: String,
    answer: String,
    counts_as: String,
}

struct Paired {
    source_id: String,
    title: String,
    publisher: String,
    country: String,
    url: String,
    question_set: Result<String>,
    kind: String,
    look_for: String,
    answer: String,
    counts_as: String,
}

struct ExtractionInput {
    kind: String,
    look_for: String,
    answer: String,
    counts_as: String,
    title: String,
    publisher: String,
    text: Result<String>,
}

struct Evidence {
    change: Result<Change>,
    figure: Result<String>,
    basis: Result<Basis>,
    design: Result<String>,
    quote: Result<String>,
}

struct Finding {
    source_id: String,
    title: String,
    publisher: String,
    country: String,
    url: String,
    kind: String,
    change: Result<Change>,
    figure: Result<String>,
    basis: Result<Basis>,
    design: Result<String>,
    quote: Result<String>,
    quote_found: Result<bool>,
}

struct Productivity {
    country: String,
    output_per_hour: f64,
    year: i32,
    source_url: String,
}

struct Matched {
    source_id: String,
    title: String,
    publisher: String,
    country: String,
    url: String,
    kind: String,
    change: Result<Change>,
    figure: Result<String>,
    basis: Result<Basis>,
    design: Result<String>,
    quote: Result<String>,
    quote_found: Result<bool>,
    output_per_hour: Result<f64>,
    year: Result<i32>,
    source_url: Result<String>,
}

fn extract(row: Paired) -> Finding {
    let page = UrlSource::new(EACH_URL).input(row.url);
    let plain = Format::new(PLAIN_TEXT).input(page.document);
    let prompt = Template::new(EXTRACTION_PROMPT).input(ExtractionInput {
        kind: row.kind,
        look_for: row.look_for,
        answer: row.answer,
        counts_as: row.counts_as,
        title: row.title,
        publisher: row.publisher,
        text: plain.text,
    });
    let evidence = Model::<Evidence>::new(EXTRACT_FINDING).input(prompt.text);
    let found = CheckQuote::new(QUOTE_IN_SOURCE).input(evidence.quote).source(plain.text);
    Finding {
        source_id: row.source_id,
        title: row.title,
        publisher: row.publisher,
        country: row.country,
        url: row.url,
        kind: row.kind,
        change: evidence.change,
        figure: evidence.figure,
        basis: evidence.basis,
        design: evidence.design,
        quote: evidence.quote,
        quote_found: found.bool,
    }
}

fn flow() {
    let sources: Table<Source> = TableSource::new(SOURCES).table;
    let questions: Table<Question> = TableSource::new(EVIDENCE_QUESTIONS).table;
    let keyed_sources = Mutate::new(QUESTION_SET_KEY).input(sources);
    let keyed_questions = Mutate::new(QUESTION_SET_KEY).input(questions);
    let pairs = Join::new(PAIR_EACH_QUESTION).left(keyed_sources.table).right(keyed_questions.table);
    let findings = Map::new(EXTRACT_EACH).over(pairs.table).map(extract);
    let verified = Filter::new(KEEP_VERIFIED).input(findings.table);
    let oecd: Table<Productivity> = TableSource::new(OECD).table;
    let matched: Table<Matched> = Join::new(BY_COUNTRY).left(verified.table).right(oecd).table;
    let brief = Draft::new(BRIEF).input(matched);
    let saved = Write::new(BRIEF_MD).input(brief.text);
}
```

### Settings constants (record name = lowercase constant)

The checker validated the Template text, the Join modes and keys, the Mutate column and expression, and the Filter expression's grammar. Values marked UNVERIFIED depend on SITUATION, which I don't have here.

| Constant | Family | Values |
|---|---|---|
| `SOURCES` | TableSourceSettings | mode `table`; table `four_day_week_sources`; revision UNVERIFIED (`k-…` from SITUATION) |
| `EVIDENCE_QUESTIONS` | TableSourceSettings | mode `csv`; root UNVERIFIED (the data folder's root_ref from SITUATION); path `evidence_questions.csv`. Left to the person to create (section 7). |
| `QUESTION_SET_KEY` | MutateSettings | column `question_set`; expression `"four_day_week"`. Used by both Mutate calls. |
| `PAIR_EACH_QUESTION` | JoinSettings | mode `inner`; key_columns `question_set` |
| `EXTRACT_EACH` | MapSettings | (no fields set) |
| `EACH_URL` | UrlSourceSettings | url unset: each call gets `row.url` on its input |
| `PLAIN_TEXT` | HtmlToText | (no fields) |
| `EXTRACTION_PROMPT` | TemplateSettings | strict `strict`; text below |
| `EXTRACT_FINDING` | ModelSettings | connection UNVERIFIED (connection id from SITUATION); effort `medium` (one repair round). ModelSettings has no instructions field, so the Template output is the whole instruction. |
| `QUOTE_IN_SOURCE` | CheckQuoteSettings | (no fields; byte-exact substring match) |
| `KEEP_VERIFIED` | FilterSettings | mode `where`; expression `row.quote_found == true and row.change != "NotReported"`; on_nonvalue `drop` |
| `OECD` | TableSourceSettings | mode `table`; table `oecd_output_per_hour`; revision UNVERIFIED |
| `BY_COUNTRY` | JoinSettings | mode `left`; key_columns `country` |
| `BRIEF` | DraftSettings | connection UNVERIFIED; effort `medium`; instructions below |
| `BRIEF_MD` | WriteSettings | dest UNVERIFIED `<data root_ref>:brief.md`; mode `overwrite` |

`EXTRACTION_PROMPT.text` (every placeholder is a field of `ExtractionInput`, and the checker confirms they match exactly):

```text
Evidence kind: {kind}
Look for: {look_for}
Answer as: {answer}
What counts: {counts_as}

Read the source below and report on this evidence kind only.
- change: the direction the source reports for this kind (Up, Down, NoChange, Unclear), or NotReported if it says nothing about it.
- figure: the number the source gives, with its unit, or "none".
- basis: FirmRecords if measured from company, payroll or financial data; Survey if reported by staff or managers; Estimate if modelled; NotStated otherwise.
- design: who was studied, how many, over what period, and compared with what.
- quote: one or two sentences copied word for word from the source that support the change. Do not paraphrase or join sentences.

Source: {title} ({publisher})
{text}
```

`BRIEF.instructions`:

```text
Write a brief of about one page (450-550 words) in Markdown on whether a four-day week changes output per hour.
Each row is one finding from one source: the evidence kind, the direction, the figure, how it was measured (basis), the study design, a quote confirmed to appear in the source, and the OECD output per hour for the source's country.
Use only these rows. Cite every claim with the source's title and publisher in brackets.
Weigh FirmRecords findings above Survey findings, and say which is which.
Say where sources disagree and what might explain it: design, sample, sector, or what was measured.
Use each country's OECD figure only as context for its baseline productivity, never as a trial result.
End with what the evidence does not show.
```

## 3. Evidence questions table (`evidence_questions.csv`, verbatim)

Columns match `struct Question`: `kind, look_for, answer, counts_as`.

```csv
kind,look_for,answer,counts_as
output_per_hour,"Output, revenue or sales per hour worked, before and during the trial.","Up, Down, NoChange or Unclear, with the per-hour figure if one is given.","A measured or stated change in output per hour. A rise in total output alone does not count; that is output_per_worker."
output_per_worker,"Total output, revenue or sales per employee or for the organisation over the trial.","Up, Down, NoChange or Unclear, with the figure if one is given.","Output not divided by hours. Read with hours_worked: output held while hours fell means output per hour rose."
hours_worked,"Hours actually worked per week during the trial, not the scheduled hours.","Down, NoChange or Up, with hours per week or the percentage change.","Measured or reported hours worked. A compressed week (the same hours in four days) is NoChange."
reported_productivity,"Productivity as rated by staff or managers in surveys or interviews.","Up, Down, NoChange or Unclear, with the share of respondents if given.","Only self-reported or perceived productivity. Never use this kind for a measured figure."
```

Why it is a table that gets joined instead of being rendered into one prompt: a Model has exactly one input and no instructions setting. It fills the struct's fields and quotes the text it read. Each finding needs its own quote and its own check, so each (source, question) pair becomes its own row. The question then reaches the Model through the Template, and the CheckQuote checks one quote against the fetched page only, not against the prompt. Adding a fifth kind is a new CSV row, with no code change.

## 4. Graph (16 nodes: 11 in `flow`, 5 in the Map body `extract`)

The Jig is `findings` (Map, discipline `repetition`, body `extract`).

| id | block (family) | suggested card title | scope |
|---|---|---|---|
| `sources` | TableSource | Four-day-week sources | flow |
| `questions` | TableSource | Evidence questions | flow |
| `keyed_sources` | Mutate | Tag with question set | flow |
| `keyed_questions` | Mutate | Tag with question set | flow |
| `pairs` | Join (inner) | Pair each source with each question | flow |
| `findings` | Map (Jig) | For each source × question | flow |
| `page` | UrlSource | Fetch source page | extract (Map body) |
| `plain` | Format as HtmlToText | Page to text | extract |
| `prompt` | Template | Build extraction prompt | extract |
| `evidence` | Model::<Evidence> | Extract finding | extract |
| `found` | CheckQuote | Quote is in the page? | extract |
| `verified` | Filter | Keep verified findings | flow |
| `oecd` | TableSource | OECD output per hour | flow |
| `matched` | Join (left) | Match OECD figure by country | flow |
| `brief` | Draft | Draft one-page brief | flow |
| `saved` | Write | Save brief.md | flow |

UNVERIFIED: the titles. By default the canvas card shows the `let` name and block; a person or the agent can set display titles with `restricted_layout_flow` `cards`.

Edges (from node.port -> to node.port). These come from the checker's canvas projection:

flow scope
- `sources.table -> keyed_sources.input`
- `questions.table -> keyed_questions.input`
- `keyed_sources.table -> pairs.left`
- `keyed_questions.table -> pairs.right`
- `pairs.table -> findings.over`
- `findings.table -> verified.input`
- `verified.table -> matched.left`
- `oecd.table -> matched.right`
- `matched.table -> brief.input`
- `brief.text -> saved.input`

extract body scope (`row` is the Map's row parameter, a `Paired`)
- `row.url -> page.input`
- `page.document -> plain.input`
- `row.kind / row.look_for / row.answer / row.counts_as / row.title / row.publisher -> prompt.<same name>` (6 field edges)
- `plain.text -> prompt.text`
- `prompt.text -> evidence.input`
- `evidence.quote -> found.input`
- `plain.text -> found.source`
- return `Finding`:
  - `row.source_id, row.title, row.publisher, row.country, row.url, row.kind -> extract.<field>`
  - `evidence.change, .figure, .basis, .design, .quote -> extract.<field>`
  - `found.bool -> extract.quote_found`

Transform chains: none fold. The canvas folds only runs of two or more single-input Transforms with no fan-out (`collapse_chains`, `functionary-flow-check/src/canvas.rs:772`). Join and Template take named inputs, so they never fold. Each Mutate feeds a Join, and the Filter feeds a Join, so every Transform here is a run of one.

## 5. Data shape on each edge

| edge | shape |
|---|---|
| `sources.table -> keyed_sources` | `Table<Source>` {source_id, title, publisher, country, url: String} (24 rows) |
| `questions.table -> keyed_questions` | `Table<Question>` {kind, look_for, answer, counts_as: String} (4 rows) |
| `keyed_sources.table -> pairs.left` | `Table<Source + question_set: Result<String>>` |
| `keyed_questions.table -> pairs.right` | `Table<Question + question_set: Result<String>>` |
| `pairs.table -> findings.over` | `Table<Paired>` (about 96 rows: every source × every question) |
| `row.url -> page.input` | `String` (text) |
| `page.document -> plain.input` | `Document` (fetched page) |
| `row.* -> prompt.*` | `String` |
| `plain.text -> prompt.text`, `plain.text -> found.source` | `Result<String>` (page text) |
| `prompt.text -> evidence.input` | `Result<String>` (question plus page) |
| `evidence` output | `Evidence` {change: Result<Change>, figure: Result<String>, basis: Result<Basis>, design: Result<String>, quote: Result<String>} |
| `evidence.quote -> found.input` | `Result<String>` |
| `found.bool -> quote_found` | `Result<bool>` (origin `verified`) |
| `findings.table -> verified` | `Table<Finding>` (about 96 rows) |
| `verified.table -> matched.left` | `Table<Finding>` (only rows with a found quote and a reported change) |
| `oecd.table -> matched.right` | `Table<Productivity>` {country: String, output_per_hour: f64, year: i32, source_url: String} |
| `matched.table -> brief.input` | `Table<Matched>` (Finding + output_per_hour: Result<f64>, year: Result<i32>, source_url: Result<String>; the right side of a left join can be absent) |
| `brief.text -> saved.input` | `Result<String>` (Markdown brief) |
| `saved` output | `Receipt` |

Enums: `Change { Up, Down, NoChange, Unclear, NotReported }` and `Basis { FirmRecords, Survey, Estimate, NotStated }`.

## 6. Checker result

There is no ready-made offline CLI that takes settings values. `functionary-flow-trial-eval` takes families only, so Join and Mutate columns cannot be derived and it reports `table_row_unchecked`. I wrote a scratch harness instead, `hero-flow/harness/`, which builds against the repo's `target/` and changes no tracked file. It calls:
- `functionary_flow_check::check_save` with the full `ConfigBindings`: the families, Join modes and keys, the Mutate column and expression, the TableSource files set, the Template text and the Filter expression;
- `functionary_flow_check::trial::type_check`, the rustc metadata check against the generated marker library;
- `functionary_flow_config::parse::<ExpressionField>` on the Filter and Mutate expressions.

Result:
```
expression parses: row.quote_found == true and row.change != "NotReported"
expression parses: "four_day_week"
admitted: true
rustc type check: pass
```
To confirm the harness is live: removing `{answer}` from the template produces `unused_template_field`.

What the checker forced along the way:
1. A Mutate column is `Result<String>`, but a source column can't be a `Result`. A single Mutate against a String key column in the CSV therefore fails `join_key_type_mismatch`, so both sides get the same Mutate.
2. The OECD columns after a left join are `Result<T>`.

Not verified by the checker (runtime only):
- whether a Filter `!=` against an enum cell compares by variant name the way written;
- that the Draft renders a `Table<Matched>` input well. The checker accepts it, since Draft takes any Reviewable.

## 7. What the catalog can't do honestly, and what the agent would tell the person

- **No cross join.** Join's only cross mode is `attach`, which takes one row (`join.rs`: "Attach is the only cross join"). The stand-in is the same constant key on both tables (`QUESTION_SET_KEY`) and then an inner join. That adds 2 Mutate cards. Tell the person: "the two 'tag' steps exist only to pair every source with every question."
- **The agent can't create the questions table.** No authoring tool writes files or knowledge tables. The agent leaves `EVIDENCE_QUESTIONS` pointing at `evidence_questions.csv` and asks the person to save the four rows (ask_user, kind `setup`). An inline table does not exist.
- **PDFs.** UrlSource plus Format can turn HTML into text, but there is no PDF-to-text Format, and a Model refuses binary documents. Many national pilot reports are PDFs. Those rows fail at `plain` and drop out at the Filter (`on_nonvalue: drop`). Tell the person which sources failed after the first run, or ask for HTML or text versions.
- **The quote check is byte-exact.** A quote that crosses a line break or rewraps whitespace after HtmlToText fails and its finding is dropped. That is safe, but it can under-report. The template asks for one or two sentences copied verbatim.
- **Country matching is an exact-string join.** "UK" against "United Kingdom" gives an empty OECD figure; the row is kept because the join is left. The agent would mention this.
- **Cost.** About 96 Model calls, each reading a full page, because each source is read once per question. A fetch-once variant adds a second Map (`hero-flow/flow_fetch_once.rs`, 17 nodes, also admitted). It saves fetches but not Model reads, so the 16-node version is the one above.
- **Node budget.** 16 cards, over the 9 to 14 target. The 2 Mutates are the honest price of the missing cross join. Trimming further would drop either the per-kind quote check or the OECD match.
- **Not asked for, so not built:** no Review gate, no Agent, no web search.
