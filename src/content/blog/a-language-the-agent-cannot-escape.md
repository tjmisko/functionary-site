---
type: essay
title: "A language the agent cannot escape"
dek: "Why flows are restricted Rust, checked before they run, and executed by a runtime the agent does not control."
date: 2026-12-17
draft: false
relatedHref: "/design"
relatedLabel: "Design: Program"
---

Ask a general-purpose agent to summarize every file in a folder and it will write you a script: a loop, an `open()`, a call to a model, a print. It will probably work. It will also, on some later day, decide that the folder has a subfolder worth reading, or that a file it cannot parse is better skipped than reported, or that the summary would improve with a quick look at something two directories up. None of these is malicious. Each is an improvisation, and you find out about it afterwards, if at all.

The flow language exists so that the agent cannot improvise, and so that you can tell before anything runs.

Here is the folder job as a flow. This is the shape the agent is taught, as written:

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

It is real Rust; it is also very little of Rust. A flow may declare `fn`, `struct` and `enum`, bind names with `let`, call blocks, read fields and build struct literals. That is close to the whole list. There are no operators, no comparisons, no `if`, no loops, no closures, no `return`, no macros, no `unsafe`, and no literals: not a string, not a number. The folder path is not in the source at all; `FOLDER` names a setting, which you read and change in the block's panel. A checker refuses anything outside the subset, and it fails closed: what it does not recognize, it does not admit.

What the restriction buys:

1. **No improvised control flow.** The agent cannot write a loop, so it cannot write one that runs too long or over the wrong thing. Repetition is a block (a Map over a table, a Repeat with a set number of rounds), and its bounds are settings, not code.
2. **No side doors.** Every read and every write is a block call. There is no `std::fs`, no network client, no way to spell one. A file read on the side never becomes a flow, because there is nothing to write it with.
3. **One source for the canvas and the run.** The canvas is drawn from the same text that executes. Since every statement is a block call or a wire between blocks, nothing in the program is missing from the picture. What you review is what runs.
4. **Real types.** We did not want to design a new language; we wanted a safe subset of one that already exists. Outputs that can fail are `Result`s, tables name their row struct (`Table<FolderEntry>`, never a bare `Table`), and the types are Rust's, so the checker and the Rust compiler hold the agent to them.

The cost of (1) is real. (What about a job that genuinely needs a condition?) It goes into a block whose settings carry it: a Filter's condition, a check whose result a `match` routes, with every arm (the error arm too) written out. The agent writes less, and what it writes is the wiring. We think that is the right trade, and we do not yet have a good measurement of how reliably models write a subset this narrow. The checker's messages are written for the agent, and refusals come back as information to act on rather than as a dead end.

An intuition pump: a player piano. The roll can be read before it plays, by anyone, end to end; the piano can sound no note that is not punched in it. The pianist (here, the model inside a block) still decides how each note sounds. Which notes, in what order, and how many times is fixed on the roll. A flow is the roll. The agent punches it; a runtime the agent does not control plays it.

**Where the runtime is going.** Today, a checked flow passes through several stages before it runs: the checker produces a graph, a planner lowers it, an emitter prints a separate Rust program, and that program runs as a process the host does not trust. The host derives its own plan, checks every request against it and recomputes values to be sure. Each language form is built three times, and pure values are computed twice. It is safe, and it is more machinery than the guarantee needs.

The direction we are working toward is simpler, and keeps the same promise:

- The authored source stays restricted Rust, and `rustc` checks it against a precisely typed prelude in the background when you save. The agent sees the compiler's own messages.
- Lowering becomes a light rewrite, close to a line-for-line image of what you wrote: each `let` becomes a node that runs once, and dependencies between nodes give the concurrency.
- The compiled program runs in a separate sandboxed process that holds no credentials. The host performs each request it makes after checking authority only: grants, network policy, connections, budgets.

The planner, the emitter and the second plan go away. Soundness then rests on the rewrite and the runtime library, so the next steps are to re-derive the graph from the lowered text on every compile and compare it with the graph you saw, and to model the runtime formally, so that every schedule of a flow's nodes is shown to give the same effects.

One consequence we like: a flow that has stopped changing is already a near-complete specification. Exporting a settled flow as a standalone program is an idea, not a feature; it is possible to think about because the source never contained anything but blocks and wires.

The agent writes in a language with no words for leaving it. That is the whole design; the rest is making it fast.
