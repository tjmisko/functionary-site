/**
 * Copy shared by the design-round pages. Lifted from /design and the hero's
 * subtitles, so every claim here is one the site already makes.
 */

export const jobs = [
  { job: "qc", name: "Report QC", what: "Open each cited source, find the passage behind the claim, and record any discrepancies." },
  { job: "validate", name: "Source Validation", what: "Check each source in a list or folder against a set of criteria and sort the results." },
  { job: "dataset", name: "Dataset Assembly", what: "Extract figures from filings and data tables, put them in a common format, and attach the source to each entry." },
  { job: "evidence", name: "Evidence Collection", what: "Search a document collection for passages about a claim, grouped by what they support or contradict." },
  { job: "market", name: "Market Map", what: "Compile a list of companies, collect the same facts about each, and arrange them in a comparison table." },
  { job: "revision", name: "Document Revision", what: "Match review comments to the passages in a draft. Prepare a redline with a reason for each change." },
] as const;

export const pillars = [
  {
    title: "Program",
    body: "The agent writes each job as a flow: a short program in a restricted subset of Rust. A conventional runtime executes it. The agent does not.",
  },
  {
    title: "Run record",
    body: "A run pins the flow revision, block versions and table revisions it executes. Every block call is recorded, and every model call leaves a receipt.",
  },
  {
    title: "Bounds",
    body: "Each block does one job, and the model inside it can only do what the block allows. The agent that writes flows has no shell and no file access.",
  },
] as const;

/** Film chapters, keyed to moments on the hero's timeline. */
export const chapters = [
  { at: "ask", title: "A prompt", line: "Today an agent gets its job as a prompt, and how the work gets done is left to it." },
  { at: "skills", title: "Guidance", line: "Skills, an AGENTS.md and tool permissions steer it. The work still varies." },
  { at: "flow", title: "A flow", line: "The authoring agent works with you to turn that guidance into a program." },
  { at: "call", title: "Modules", line: "Parts of the job are procedures in their own right: written once, called wherever needed." },
  { at: "look", title: "Every step", line: "Go to any step, open it, and see what it does. Underneath, it is a small Rust program." },
  { at: "close", title: "Blocks", line: "Inside a block, the model proposes and code checks." },
  { at: "rep", title: "Replicate", line: "Judgement calls run several times on the same input. Where they disagree is worth knowing." },
  { at: "deliver", title: "The record", line: "The answer arrives with its data, its method and a record of every step." },
] as const;
