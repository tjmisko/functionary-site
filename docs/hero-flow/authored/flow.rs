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
