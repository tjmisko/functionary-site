---
type: essay
title: "A small bureaucracy for forgetful clerks"
dek: "Bureaucracy is the old way to get dependable work out of people you can't vouch for one by one. Agents need one too, if it stays small, visible and easy to change."
date: 2026-06-01
draft: false
relatedHref: "/design"
relatedLabel: "How Functionary is built"
---

Institutions met a version of the agent problem long ago: getting dependable work out of many people they could not vouch for one by one. The answer was to give each desk a narrow remit and only the files it needs, make everyone answer on a standard form, keep a paper trail, and send the hard cases to the desk accountable for them. Nothing goes unfiled. The name for this arrangement is bureaucracy, and nobody likes it.

Mostly nobody likes it because it is expensive: people do the filing, checking and routing, and changing the system means retraining all of them. Agents change both sides of the ledger. A new worker now costs almost nothing, so there is far more delegated work nobody can vouch for. And the filing, checking and routing is exactly what a machine can do without complaint.

Trust in agent work is not a property of the model. It is knowing how the work was done, and being able to do it again.

**The usual fix is a better prompt.** An agent checking a report skips a source, so you add a line: open every source, even the slow ones. The next run looks better. But you have patched something you cannot see, without knowing whether the patch reached the cause, and the next run takes its own path through the work. Asking again does not give you the same process twice. It gives you a second sample.

What a reviewer of someone else's work actually needs is short:

1. **What it relied on.** Which sources, in which version, read on which date.
2. **How it was done.** The steps that ran, in order, and what each one produced.
3. **How you would do it again.** And get the same answer, or see exactly where a second attempt differs.

A transcript gives you (2) for one occasion, and nothing of (3). Most agent-reliability effort goes into better transcripts. We think it belongs in the paperwork.

**One desk, one form.** In Functionary the agent does not do the job. It writes the job as a flow: a short program, in a restricted subset of Rust, that chooses blocks and wires outputs to inputs. A checker refuses anything outside that subset, and a conventional runtime executes the program; the agent does not. A small one:

```rust
fn flow() {
    let page = FileSource::new(PAGE);
    let plain = Format::new(HTML_TO_TEXT).input(page.document);
    let reply = Summarize::new(DRAFT).input(plain.text);
    let j = Model::<Judgement>::new(REPLY_OK).input(reply.text);
    let next = match j.verdict {
        Ok(Verdict::Accept) => Summarize::new(ACCEPT).input(reply.text).text,
        Ok(Verdict::Reject) => Summarize::new(REJECT).input(reply.text).text,
        Err(error) => Err(error),
    };
}
```

Each model call sits at a desk with one job and a form to fill: summarize this text; return a verdict, or an error you have to handle. You are not asked to believe the model reasons well, only that it was shown this input and had to answer in this shape, which you can check. The trust you extend to any one clerk is thin. A single thread of spider silk is weak too; the web holds because of how the threads are joined, and here the joins are on the page.

A run keeps the paper trail: the flow revision, block versions and tables it read are pinned, and every block and model call is recorded. A source that failed to load stays as a failed row with its cause, rather than vanishing into a confident summary. That covers (1) and (2). Reproducing the run, (3), follows from having a program and a record instead of a conversation.

(And the hard case goes to the accountable desk. Some judgments belong to a person because the person answers for them. A review holds the run until a person answers; an agent cannot give the approval.)

The limit, exactly: a block constrains what a model sees and what shape its answer takes, not whether a summary is faithful. So a model-written value stays marked until a check against the source or a person's review clears it.

**The clerk forgets; the office remembers.** An agent call is stateless; nothing durable can live inside it. Memory files and accumulated advice help, but they are more prompt, with the prompt's problem. What can carry a lesson forward is the artifact outside the agent. When a run goes wrong, the error points at a step; the fix is an edit to the flow, proposed by a person or an agent, kept in its history, and it holds for every later run. The model is not getting better here. The process is.

This is also the answer to ossification. A wrong process that persists is worse than none, so the bureaucracy has to stay cheap to change, and it can, because each change is itself on the record. Processes are discovered by running them and closing edge cases one at a time. Formalization is where you end up, not what you need before you start.

You don't keep a genius on staff to work out the same answer every morning; you watch the genius solve it once, write down the method, and hand the method to a clerk. Use the most capable model you can get while the process is still unknown. Then let small, narrow steps (cheaper models where judgment is light, plain code where it is absent) run it from then on. The frontier model is the scaffolding you build the bridge with, not the bridge. Where that bet fails, and some tasks surely need the capable model every time, we would rather measure it than assume it away.

One tension we would rather name. Writing a process down makes visible the tacit judgment of the people who used to do it, and "visible to whom" is a fair question: legibility can make an organization stronger and less democratic at once. The tool does not settle that. It makes it hard not to ask.

A better prompt makes the agent more likely to be right this time. A small, legible bureaucracy tells you how it was right, remembers what went wrong last time, and lets the next person check.
