/**
 * The hero flow's shared facts: its types, the evidence questions, the
 * extraction template and the brief's instructions. The hero's views (canvas,
 * Data, Outline, Context) all read these, so they agree.
 *
 * Source: the flow the authoring agent wrote and the checker admitted
 * (docs/hero-flow/), with two changes that run ahead of the product: both
 * tables carry a `topic` column (the join pairs each source with its topic's
 * questions), and the Map's body is the module `read_evidence`.
 */

export type Field = { name: string; type: string };
export type TypeDecl = { name: string; kind: "struct" | "enum"; fields?: Field[]; variants?: string[]; note?: string };

export const types: Record<string, TypeDecl> = {
  Source: {
    name: "Source",
    kind: "struct",
    note: "a row of four_day_week_sources, pinned",
    fields: [
      { name: "source_id", type: "String" },
      { name: "title", type: "String" },
      { name: "publisher", type: "String" },
      { name: "country", type: "String" },
      { name: "url", type: "String" },
      { name: "topic", type: "String" },
    ],
  },
  Question: {
    name: "Question",
    kind: "struct",
    note: "a row of evidence_questions",
    fields: [
      { name: "topic", type: "String" },
      { name: "kind", type: "String" },
      { name: "look_for", type: "String" },
      { name: "answer", type: "String" },
      { name: "counts_as", type: "String" },
    ],
  },
  Paired: {
    name: "Paired",
    kind: "struct",
    note: "one source with one of its topic's questions",
    fields: [
      { name: "source_id", type: "String" },
      { name: "title", type: "String" },
      { name: "publisher", type: "String" },
      { name: "country", type: "String" },
      { name: "url", type: "String" },
      { name: "topic", type: "String" },
      { name: "kind", type: "String" },
      { name: "look_for", type: "String" },
      { name: "answer", type: "String" },
      { name: "counts_as", type: "String" },
    ],
  },
  ExtractionInput: {
    name: "ExtractionInput",
    kind: "struct",
    note: "what the template fills in",
    fields: [
      { name: "kind", type: "String" },
      { name: "look_for", type: "String" },
      { name: "answer", type: "String" },
      { name: "counts_as", type: "String" },
      { name: "title", type: "String" },
      { name: "publisher", type: "String" },
      { name: "text", type: "Result<String>" },
    ],
  },
  Evidence: {
    name: "Evidence",
    kind: "struct",
    note: "what the model fills in",
    fields: [
      { name: "change", type: "Result<Change>" },
      { name: "figure", type: "Result<String>" },
      { name: "basis", type: "Result<Basis>" },
      { name: "design", type: "Result<String>" },
      { name: "quote", type: "Result<String>" },
    ],
  },
  Finding: {
    name: "Finding",
    kind: "struct",
    note: "one checked piece of evidence",
    fields: [
      { name: "source_id", type: "String" },
      { name: "title", type: "String" },
      { name: "publisher", type: "String" },
      { name: "country", type: "String" },
      { name: "url", type: "String" },
      { name: "kind", type: "String" },
      { name: "change", type: "Result<Change>" },
      { name: "figure", type: "Result<String>" },
      { name: "basis", type: "Result<Basis>" },
      { name: "design", type: "Result<String>" },
      { name: "quote", type: "Result<String>" },
      { name: "quote_found", type: "Result<bool>" },
    ],
  },
  Productivity: {
    name: "Productivity",
    kind: "struct",
    note: "a row of oecd_output_per_hour, pinned",
    fields: [
      { name: "country", type: "String" },
      { name: "output_per_hour", type: "f64" },
      { name: "year", type: "i32" },
      { name: "source_url", type: "String" },
    ],
  },
  Matched: {
    name: "Matched",
    kind: "struct",
    note: "a Finding with its country's OECD figure; absent where no country matched",
    fields: [
      { name: "…", type: "every Finding field" },
      { name: "output_per_hour", type: "Result<f64>" },
      { name: "year", type: "Result<i32>" },
      { name: "source_url", type: "Result<String>" },
    ],
  },
  Change: { name: "Change", kind: "enum", variants: ["Up", "Down", "NoChange", "Unclear", "NotReported"] },
  Basis: { name: "Basis", kind: "enum", variants: ["FirmRecords", "Survey", "Estimate", "NotStated"] },
};

/** Built-in values that are not declared in flow.rs. */
export const builtins: Record<string, string> = {
  Document: "the fetched page: bytes and content type",
  Text: "Result<String>",
  Receipt: "where the file was written, and its hash",
};

/** The evidence questions table, verbatim from the authoring session, with its topic. */
export const questions = [
  {
    topic: "four_day_week",
    kind: "output_per_hour",
    look_for: "Output, revenue or sales per hour worked, before and during the trial.",
    answer: "Up, Down, NoChange or Unclear, with the per-hour figure if one is given.",
    counts_as: "A measured or stated change in output per hour. A rise in total output alone does not count; that is output_per_worker.",
  },
  {
    topic: "four_day_week",
    kind: "output_per_worker",
    look_for: "Total output, revenue or sales per employee or for the organisation over the trial.",
    answer: "Up, Down, NoChange or Unclear, with the figure if one is given.",
    counts_as: "Output not divided by hours. Read with hours_worked: output held while hours fell means output per hour rose.",
  },
  {
    topic: "four_day_week",
    kind: "hours_worked",
    look_for: "Hours actually worked per week during the trial, not the scheduled hours.",
    answer: "Down, NoChange or Up, with hours per week or the percentage change.",
    counts_as: "Measured or reported hours worked. A compressed week (the same hours in four days) is NoChange.",
  },
  {
    topic: "four_day_week",
    kind: "reported_productivity",
    look_for: "Productivity as rated by staff or managers in surveys or interviews.",
    answer: "Up, Down, NoChange or Unclear, with the share of respondents if given.",
    counts_as: "Only self-reported or perceived productivity. Never use this kind for a measured figure.",
  },
];

/** EXTRACTION_PROMPT: the Template's text. Every placeholder is a field of ExtractionInput. */
export const extractionTemplate = `Evidence kind: {kind}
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
{text}`;

/**
 * Ahead of the product: the Model block gets an instructions setting (planned on
 * the backend). The instructions are fixed text in EXTRACT_FINDING; the Template
 * then builds only the input: one question row and one page.
 */
export const extractionInstructions = `Read the source and report on the one evidence kind given.
- change: the direction the source reports for this kind, or NotReported if it says nothing about it.
- figure: the number the source gives, with its unit, or "none".
- basis: FirmRecords if measured from company, payroll or financial data; Survey if reported by staff or managers; Estimate if modelled; NotStated otherwise.
- design: who was studied, how many, over what period, and compared with what.
- quote: one or two sentences copied word for word from the source that support the change.`;

export const extractionInput = `Evidence kind: {kind}
Look for: {look_for}
Answer as: {answer}
What counts: {counts_as}

Source: {title} ({publisher})
{text}`;

/** BRIEF.instructions: the Draft block's instructions. */
export const briefInstructions = `Write a brief of about one page (450-550 words) in Markdown on whether a four-day week changes output per hour.
Each row is one finding from one source: the evidence kind, the direction, the figure, how it was measured (basis), the study design, a quote confirmed to appear in the source, and the OECD output per hour for the source's country.
Use only these rows. Cite every claim with the source's title and publisher in brackets.
Weigh FirmRecords findings above Survey findings, and say which is which.
Say where sources disagree and what might explain it: design, sample, sector, or what was measured.
Use each country's OECD figure only as context for its baseline productivity, never as a trial result.
End with what the evidence does not show.`;

/** Settings the flow sets, by constant. Values marked as examples depend on the workspace. */
export const settings = {
  SOURCES: "TableSource · table four_day_week_sources · pinned revision",
  EVIDENCE_QUESTIONS: "TableSource · table evidence_questions · pinned revision",
  BY_TOPIC: "Join · inner · key topic",
  EACH_PAIR: "Map · one run of read_evidence per row",
  EACH_URL: "UrlSource · url from each row",
  PLAIN_TEXT: "Format · HTML to text",
  EXTRACTION_PROMPT: "Template · strict · the text above",
  EXTRACT_FINDING: "Model · Evidence · effort medium (one repair round)",
  QUOTE_IN_SOURCE: "CheckQuote · exact match in the page's text",
  KEEP_VERIFIED: 'Filter · row.quote_found == true and row.change != "NotReported"',
  OECD: "TableSource · table oecd_output_per_hour · pinned revision",
  BY_COUNTRY: "Join · left · key country",
  BRIEF: "Draft · effort medium · the instructions above",
  BRIEF_MD: "Write · brief.md in the data folder · overwrite",
};
