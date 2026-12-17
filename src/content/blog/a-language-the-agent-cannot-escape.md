---
type: essay
title: "A dialect with no word for loop"
dek: "You can beg an agent not to improvise, or hand it a language it already speaks with the words for improvising taken out."
date: 2026-12-17
draft: false
relatedHref: "/design"
relatedLabel: "Design: Program"
---

There are two ways to stop an agent improvising. You can ask it, in a markdown file, not to do the stupid thing, and hope. Or you can hand it a language in which the stupid thing cannot be said.

Ask a general-purpose agent to summarize every file in a folder and it will write you a script: a loop, an `open()`, a call to a model, a print. It will probably work. Some later day it will also decide that a file it cannot parse is better skipped than reported. In a codebase that kind of initiative is often welcome. In a research task, one unreported skip contaminates everything downstream, and you find out afterwards, if at all.

We chose the second way, and it took three tries to find the language. The first flows were a JSON file the canvas drew. The next were a small syntax of our own, easy to check, and coding agents spent turns failing to write it. A language the agent writes badly adds a way to fail. The third answer was to stop inventing: take a language models already write fluently and cut it down until it can say almost nothing we did not allow. A dialect: the grammar the agent knows, minus the words for leaving.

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

It is real Rust; it is also very little of Rust. A flow may declare `fn`, `struct` and `enum`, bind names with `let`, call blocks, read fields and build struct literals. That is close to the whole list. There are no operators, no comparisons, no `if`, no loops, no closures, no `return`, no macros, no `unsafe`, and no literals: not a string, not a number. `FOLDER` names a setting, which you read and change in the block's panel. A checker refuses anything outside the subset, and it fails closed: what it does not recognize, it does not admit.

What the restriction buys:

1. **No improvised control flow.** The agent cannot write a loop that runs too long or over the wrong thing. Repetition is a block (a Map over a table, a Repeat with a set number of rounds), and its bounds are settings, not code.
2. **No side doors.** Every read and every write is a block call. There is no `std::fs`, no network client, no way to spell one.
3. **One source for the canvas and the run.** Every statement is a block call or a wire, so the canvas, drawn from the text that executes, misses nothing. Building the flow and auditing it are the same act.
4. **Borrowed fluency, borrowed types.** Outputs that can fail are `Result`s, and a `match` on one must write every arm, the error arm included: declining to handle a failure is a choice the agent makes in writing. Tables name their row struct (`Table<FolderEntry>`, never a bare `Table`). The types are Rust's, so the agent already knows them and the compiler holds it to them.

The cost of (1) is real. (What about a job that genuinely needs a condition?) It goes into a block whose settings carry it: a Filter's condition, a check whose result a `match` routes. We think that is the right trade, and we do not yet have a good measurement of how reliably models write a subset this narrow. The checker's messages are written for the agent, so a refusal comes back as something to act on rather than a dead end.

The risk we watch most is drift. Every convenience added to the dialect pulls it a little further from ordinary Rust, and a sublanguage that drifts far enough is a new language that merely looks like Rust, and the agent is back to guessing at a syntax it never saw. The test for each addition is whether `rustc` can still check it.

**Where the runtime is going.** Today a checked flow passes through a checker, a planner and an emitter that prints a separate Rust program, which runs as a process the host does not trust; the host derives its own plan and checks every request against it. It is safe, and it is more machinery than the guarantee needs.

The direction we are working toward keeps the same promise:

- The authored source stays restricted Rust, and `rustc` checks it against a precisely typed prelude in the background when you save. The agent sees the compiler's own messages, in the language it was trained on.
- Lowering becomes a light rewrite, close to a line-for-line image of what you wrote: each `let` becomes a node that runs once, and dependencies between nodes give the concurrency.
- The compiled program runs in a sandboxed process that holds no credentials; the host performs each request after checking authority: grants, network policy, connections, budgets.

Soundness then rests on the rewrite and the runtime library, so the next steps are to re-derive the graph from the lowered text on every compile and compare it with the graph you saw, and to model the runtime formally, so that every schedule of a flow's nodes is shown to give the same effects.

A flow, stripped down, is a function: settings and inputs in, blocks and wires in between, a result out. The product's name says as much. A settled flow is close to a complete specification; exporting one as a standalone program is an idea, not a feature, and thinkable only because the source never contained anything but blocks and wires.

Nobody has to beg the agent to stay inside the flow. The dialect has a word for every block and none for leaving.
