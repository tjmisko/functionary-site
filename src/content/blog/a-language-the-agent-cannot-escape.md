---
type: essay
title: "A dialect with no word for loop"
dek: "Flows are written in a subset of Rust small enough that an agent cannot write a loop in it."
date: 2026-12-17
draft: false
relatedHref: "/design"
relatedLabel: "Design: Program"
---

With a free-running agent, you can beg it in a markdown file not to do stupid things and hope for the best. We went the other way and gave it a language in which most stupid things cannot be written.

Ask a general-purpose agent to summarize every file in a folder and it will write you a script: a loop, an `open()`, a call to a model, a print. It will probably work. Some later day it will also decide that a file it cannot parse is better skipped than reported. That kind of initiative is often welcome in a codebase. In a research task one unreported skip contaminates everything downstream, and you find out afterwards, if at all.

It took three tries to find the language. The first flows were a JSON file the canvas drew. The next were a small syntax of our own, easy to check, which coding agents spent turns failing to write, so it added a way to fail. For the third we stopped inventing. We took a language models already write fluently and cut it down until it can say almost nothing we did not allow.

Here is the folder job as a flow, in the shape the agent is taught:

```rust
struct FileResult {
    path: Path,
    summary: Result<String>,
}

fn per_file(row: FolderEntry) -> FileResult {
    let file = FileSource::new(EACH_FILE).input(row.path);
    let summary = Summarize::new(FILE_SUMMARY).input(file.document);
    FileResult { path: row.path, summary: summary.text }
}

fn flow() {
    let files = FolderSource::new(FOLDER);
    let done = Map::new(PER_FILE).over(files.table).map(per_file);
    let report = Format::new(AS_MARKDOWN).input(done.table);
}
```

That is real Rust, though very little of it. A flow may declare `fn`, `struct` and `enum`, bind names with `let`, call blocks, read fields and build struct literals, and that is close to the whole list. There are no operators, comparisons, `if`, loops, closures, `return`, macros or `unsafe`, and no literals of any kind, string or number. `FOLDER` names a setting, which you read and change in the block's panel. A checker refuses anything outside the subset, and it fails closed, so anything it does not recognize is rejected.

Several things follow from the restriction.

1. The agent cannot write a loop that runs too long or over the wrong thing. Repetition is a block (a Map over a table, a Repeat with a set number of rounds), and its bounds live in that block's settings.
2. Every read and every write is a block call. There is no `std::fs` and no network client, and no way to spell either.
3. Every statement is a block call or a wire, so the canvas, which is drawn from the text that executes, misses nothing.
4. Outputs that can fail are `Result`s, and a `match` on one must write every arm, including the error arm, so an agent that wants to ignore a failure has to say so in writing. Tables name their row struct (`Table<FolderEntry>`, never a bare `Table`). These are Rust's own types, so the agent already knows them and the compiler holds it to them.

The first of these costs something. A job that genuinely needs a condition has to put it in a block's settings, as a Filter's condition or as a check whose result a `match` routes. We think the trade is worth it, though we do not yet have a good measurement of how reliably models write a subset this narrow. The checker's messages are written for the agent, so a refusal tells it what to change.

The risk we watch most is drift. Each convenience added to the dialect moves it a little further from ordinary Rust, and if it moves far enough it becomes a new language that happens to look like Rust, with the agent back to guessing at a syntax it never saw. So the test for each addition is whether `rustc` can still check it.

The runtime is due to change. Today a checked flow passes through a checker, a planner and an emitter that prints a separate Rust program, which runs as a process the host does not trust; the host derives its own plan and checks every request against it. This is safe, but it is more machinery than the guarantee needs. The plan keeps the same promise:

- The authored source stays restricted Rust, and `rustc` checks it against a precisely typed prelude in the background when you save. The agent sees the compiler's own messages, in the language it was trained on.
- Lowering becomes a light rewrite, close to a line-for-line image of what you wrote. Each `let` becomes a node that runs once, and dependencies between nodes give the concurrency.
- The compiled program runs in a sandboxed process that holds no credentials. The host performs each request after checking its authority (grants, network policy, connections, budgets).

Soundness would then rest on the rewrite and the runtime library. The next steps are to re-derive the graph from the lowered text on every compile and compare it with the graph you saw, and to model the runtime formally, so that every schedule of a flow's nodes is shown to give the same effects.

Stripped down, a flow is a function that takes settings and inputs and returns a result, with blocks and wires in between, as the product's name suggests. A settled flow is close to a complete specification. Exporting one as a standalone program is only an idea for now, and we can consider it at all because the source contains nothing else.
