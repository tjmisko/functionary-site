# Hero flow as a module: what the language allows today

Scratch files: `hero-flow/module/`. Harness: `hero-flow/harness/`. It runs check_save, or check_save_with_imports with an ImportTable built from the exporter's own checked IR, plus the rustc marker type check and the expression parser. Nothing in the app repo was changed.

## Verdict

The requested shape is refused at save today, in both forms (a) and (b): a Map whose body calls one per-pair module card.

- **(a) In-file module called from the Map body** is refused with `body_returns_module_call`: "a Jig body does not return a module call's result yet: return a block call's output, or call the module's blocks in the body". It is a deliberate refusal (`BodyRefusal::ReturnsModuleCall`, `functionary-flow-ir/src/ir.rs:452`), and lowering refuses it the same way (`functionary-flow-lower/tests/it/module_struct_read.rs:540`). A Map body returns its row from block outputs, and every `Finding` field from the module would be "a module call's result".
- **(a) The module as the Map body** is refused too. A body is `fn f(row: In) -> Out` with no settings parameter. `fn extract(row: Paired, cfg: ExtractSettings)` gives `unknown_body`, and rustc reports "incorrect number of function parameters".
- **(b) Importing it** hits the same body rule, because the imported call would still sit in the Map body. I also tried importing a module that wraps the whole Map. That is refused with `unknown_body`: an import carries modules and records (`ResolvedImport { module, dependencies: modules, records }`), not a Jig's body function, so the Map inside the imported module has no body in the importer.

What does save is a module in this file that **wraps the whole Map**: `fn read_evidence(pairs: Table<Paired>, cfg: ReadAllSettings) -> Table<Finding>`. The checker admits it and rustc passes. But it doesn't give the hero what it wants (see "How the canvas draws it" below):
- The canvas doesn't draw a module's internals, so the Map frame disappears.
- The Map's body `extract` is still a top-level function of this file, so its 5 cards are still drawn, unframed, below the root.
- The module card heads a transform chain with the Filter folded into it.

**My recommendation**
- Keep the flat 16-node flow (`hero-flow/flow.rs`) as the flow the agent would really write.
- If the hero needs to be narrower, collapse the Map frame into one card as a hero-only presentation and label it as collapsed. Don't claim a module.
- A per-pair module inside a Map becomes honest once `body_returns_module_call` is lifted. Its message says "yet".

## 1. Sources

### 1a. Tried, refused: the per-pair module called from the Map body (`module/flow_infile.rs`)

```rust
fn read_evidence(ask: Ask, cfg: ReadEvidenceSettings) -> CheckedEvidence {
    let page = UrlSource::new(cfg.fetch).input(ask.url);
    let plain = Format::new(cfg.plain).input(page.document);
    let prompt = Template::new(cfg.prompt).input(ExtractionInput {
        kind: ask.kind,
        look_for: ask.look_for,
        answer: ask.answer,
        counts_as: ask.counts_as,
        title: ask.title,
        publisher: ask.publisher,
        text: plain.text,
    });
    let evidence = Model::<Evidence>::new(cfg.extract).input(prompt.text);
    let found = CheckQuote::new(cfg.check).input(evidence.quote).source(plain.text);
    CheckedEvidence {
        change: evidence.change,
        figure: evidence.figure,
        basis: evidence.basis,
        design: evidence.design,
        quote: evidence.quote,
        quote_found: found.bool,
    }
}

fn extract(row: Paired) -> Finding {
    let ask = Ask {
        url: row.url,
        kind: row.kind,
        look_for: row.look_for,
        answer: row.answer,
        counts_as: row.counts_as,
        title: row.title,
        publisher: row.publisher,
    };
    let evidence = read_evidence(ask, READ_EVIDENCE);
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
        quote_found: evidence.quote_found,
    }
}
```
Supporting structs: `Ask` (url, kind, look_for, answer, counts_as, title, publisher); `CheckedEvidence` (Evidence + quote_found); and `struct ReadEvidenceSettings { fetch: UrlSourceSettings, plain: HtmlToText, prompt: TemplateSettings, extract: ModelSettings, check: CheckQuoteSettings }`, whose record is `read_evidence`.
Result: `body_returns_module_call (body) line 153`. rustc: pass. The language types it fine; it's the save-path rule that refuses it.

### 1b. Saves: the module wraps the Map (`module/v2_module_wraps_map.rs`)

Everything else is unchanged from the flat flow: the questions table, the tags, the pair join, the filter, the OECD join, the draft and the write.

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

struct ReadAllSettings {
    each: MapSettings,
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

fn read_evidence(pairs: Table<Paired>, cfg: ReadAllSettings) -> Table<Finding> {
    let findings = Map::new(cfg.each).over(pairs).map(extract);
    findings.table
}

fn flow() {
    let sources: Table<Source> = TableSource::new(SOURCES).table;
    let questions: Table<Question> = TableSource::new(EVIDENCE_QUESTIONS).table;
    let keyed_sources = Mutate::new(QUESTION_SET_KEY).input(sources);
    let keyed_questions = Mutate::new(QUESTION_SET_KEY).input(questions);
    let pairs = Join::new(PAIR_EACH_QUESTION).left(keyed_sources.table).right(keyed_questions.table);
    let findings = read_evidence(pairs.table, READ_EVIDENCE);
    let verified = Filter::new(KEEP_VERIFIED).input(findings);
    let oecd: Table<Productivity> = TableSource::new(OECD).table;
    let matched: Table<Matched> = Join::new(BY_COUNTRY).left(verified.table).right(oecd).table;
    let brief = Draft::new(BRIEF).input(matched);
    let saved = Write::new(BRIEF_MD).input(brief.text);
}
```

Settings: the same records as the flat flow, plus `read_evidence: ReadAllSettings`, whose one field `each` names the MapSettings record.

The body `extract` names the flow's constants directly (`EACH_URL`, `PLAIN_TEXT`, `EXTRACTION_PROMPT`, `EXTRACT_FINDING`, `QUOTE_IN_SOURCE`). It can't take a settings parameter, so only the Map's settings ride in the module's settings struct. The checker accepts this because the body is not the module. It does mean the module isn't self-contained, which is exactly why (b) fails.

### 1c. Tried, refused: (b) import

- Exporter (`module/exporter_read_evidence.rs`, flow slug assumed `read_evidence_from_a_page`): the same structs, `extract`, `read_evidence`, and a `flow()` that runs the pairing and calls the module. It is admitted, and rustc passes.
- Importer (`module/importer.rs`): `use flows::read_evidence_from_a_page::read_evidence;` plus the flat flow with `findings = read_evidence(pairs.table, READ_EVIDENCE)`.
- Save result: `unknown_body`. The imported module's Map names `extract`, which no import carries.
- rustc: the offline marker wrapper has no `flows` crate (`E0433 cannot find module or crate flows`). The host presumably resolves imports before the rustc stage. That is UNVERIFIED offline, and save-path refusal comes first anyway.
- Defining `extract` locally in the importer is not a fix. It puts the five cards and their constants back in the importer, and an imported definition may not call the importer's functions (D131 #6).

## 2. How the canvas draws the module call

From the checker's canvas projection (`canvas.rs:1232`) and `web/src/canvas/irProjection/toFlow.ts`:

- A module call projects as a Transform-class node with `contract = <fn name>` (`read_evidence`), `conversion = "module"`, `version = "1"` and `option = read_evidence`. The source comment says: "a module call projects as a generic named node until a module node class is added".
- **Card:** `placeholderNode(id, name, descriptor ? cardOf(descriptor) : node.contract)`. No catalog entry exists for a module, so the card shows the let name `findings` and the card type `read_evidence`, the function name. The category colour falls back to `module` (`categoryColor.ts:109`).
- **Input port:** `pairs`, named after the module's data parameter. Edge: `pairs.table -> findings.pairs`.
- **Output port:** `value`, a table, refined exactly to `Finding` (badge: guaranteed source_id, title, publisher, country, url, kind; optional change, figure, basis, design, quote, quote_found).
- **Chain:** the module card is a single-input Transform-class node feeding a single-input Filter. `collapse_chains` therefore folds `verified` into it, and the card heads the chain `read_evidence -> Filter`. The `verified` card disappears, and the chain pill sits on the edges `pairs.table -> findings.pairs` and `verified.table -> matched.left`.
- **Import decoration:** `ImportCardDecor` / `.ir-import-card*` render only for an **imported** call site, matched by label path `root/<name>`. They show `slug::fn` in monospace, a Floating or Pinned state badge (`.ir-import-card-state-pinned` has an info border), the pinned revision, "Last run used …", Pin / Re-pin / Unpin buttons, and an import error chip with a danger border. An in-file module call gets none of this; its card is plain.
- **Map frame and row terminal:** the projection draws the root and every body fn (`ir.bodies`), never a module's internal graph. With the Map inside the module, there is no Jig in `jigs` (empty), so no Map frame is drawn. The body `extract` is still projected, with its Parameter terminal `row: Paired`, its five cards, and its Return `Finding`. No Jig claims it, so the layout stacks it **below the root as an orphan body** (`functionary-flow-layout/src/compose.rs:165`, `ORPHAN_GAP`). The five cards are not removed; they just lose their frame and their link to the module card.

## 3. Main canvas: nodes and edges for the version that saves (1b)

Root nodes (11 in the IR, 10 cards after the chain fold):

| id | type | card shows | scope |
|---|---|---|---|
| sources | TableSource | sources / TableSource | root |
| questions | TableSource | questions / TableSource | root |
| keyed_sources | Mutate | keyed_sources / Mutate | root |
| keyed_questions | Mutate | keyed_questions / Mutate | root |
| pairs | Join (inner) | pairs / Join | root |
| findings | module call `read_evidence` | findings / read_evidence, chain `read_evidence -> Filter` | root |
| verified | Filter | folded into the findings card's chain | root |
| oecd | TableSource | oecd / TableSource | root |
| matched | Join (left) | matched / Join | root |
| brief | Draft | brief / Draft | root |
| saved | Write | saved / Write | root |

Orphan body `extract` (below the root, no frame): page (UrlSource), plain (Format: HtmlToText), prompt (Template), evidence (Model::<Evidence>), found (CheckQuote), plus the Parameter `row: Paired` and Return `Finding` terminals. Its edges are identical to the flat flow's body edges.

Root edges:
- `sources.table -> keyed_sources.input`
- `questions.table -> keyed_questions.input`
- `keyed_sources.table -> pairs.left`
- `keyed_questions.table -> pairs.right`
- `pairs.table -> findings.pairs` (head of the chain) : `Table<Paired>`
- `findings.value -> verified.input` (inside the chain) : `Table<Finding>`
- `verified.table -> matched.left` (tail of the chain) : `Table<Finding>`
- `oecd.table -> matched.right` : `Table<Productivity>`
- `matched.table -> brief.input` : `Table<Matched>`
- `brief.text -> saved.input` : `Result<String>`

## 4. Checker results

| source | save path | rustc marker check |
|---|---|---|
| flat flow (`flow.rs`, unchanged) | admitted | pass |
| 1a per-pair module in the Map body | **refused**: `body_returns_module_call` | pass |
| a body with a settings parameter | **refused**: `unknown_body` (and `table_row_unchecked` downstream) | fail: incorrect number of function parameters |
| 1b module wraps the Map | admitted | pass |
| 1c exporter | admitted | pass |
| 1c importer | **refused**: `unknown_body` | fail offline: no `flows` crate (expected) |

Not verified: whether lowering and running support a Map inside a module. I found no lowering test with `Map::new(cfg.…)`, and I did not build a lowering run.
