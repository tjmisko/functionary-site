---
type: essay
title: "A process, not a better prompt"
dek: "To trust agent work you need to know how it was done, and to be able to do it again."
date: 2026-06-01
draft: false
relatedHref: "/design"
relatedLabel: "How Functionary is built"
---

An agent spends an hour checking the forty sources cited in a report. It comes back and says thirty-eight hold up and two do not. Do you believe it?

You might. The answer is plausible, and the two failures look real. But nothing in your hands tells you which passages it read, which sources it skipped because a page failed to load, or whether it would reach the same thirty-eight tomorrow. You have an answer and a transcript of one occasion. That is not the same thing as a result.

Trust in agent work is not a property of the model. It is knowing how the work was done, and being able to do it again.

**The usual fix is a better prompt.** The agent missed a source, so you add a line to the instructions: open every source, even the slow ones. The next run looks better. But you have patched something you cannot see; you cannot tell whether the patch reached the cause or only the symptom, and the next run is a new occasion with its own path through the work. Asking again does not give you the same process twice. It gives you a second sample.

An intuition pump: you would not accept a colleague asking a smart friend what they think of a PDF, then filing the answer verbatim as the finding. The friend might be right. The problem is that no process was created; the interaction is personal, not something you can hand to the next person, audit, or run again next quarter. A more capable friend does not fix this. Neither does a better question.

What a reviewer of someone else's work actually needs is short:

1. **What it relied on.** Which sources, in which version, read on which date.
2. **How it was done.** The steps that ran, in order, and what each one produced.
3. **How you would do it again.** A way to repeat the work and get the same answer, or to see exactly where a second attempt differs.

A transcript gives you (2) for a single occasion, and nothing of (3). Most of the effort that goes into agent reliability goes into making the transcript better. We think the effort belongs in the artifact.

**You don't trust the agent; you bound it.** The alternative is to give the work a fixed process. In Functionary the agent does not do the job directly. It writes the job as a flow: a short program, in a restricted subset of Rust, that chooses blocks and wires outputs to inputs. A checker refuses anything outside that subset, so an improvised loop or a file read on the side never becomes part of the flow. A conventional runtime executes the program; the agent does not. A small one reads like this:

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

Each model call sits inside a block with one job and a typed answer: summarize this text; return a verdict, or an error you have to handle. You are not asked to believe the model reasons well. You are asked to believe it was shown this input and had to answer in this shape, which you can check. The trust you extend to any one step is thin. What holds weight is the composition, and the composition is on the page.

A run then pins what it executes: the flow revision, the block versions, the tables it reads. Every block call and every model call is recorded. A source that failed to load stays in the results as a failed row with its cause, rather than disappearing into a confident summary. That covers (1) and (2). Reproducing the run, (3), follows from having a program and a record instead of a conversation.

(What about the step that is genuinely a judgment call? Then it should not belong to a model at all. A review holds the run until a person answers, and an agent cannot give the approval.)

It is worth being exact about the limit. A block constrains what a model sees and what shape its answer takes; it does not guarantee that a summary is a faithful summary. That stays something we check and flag rather than something we promise, which is why a model-written value stays marked until a check against the source or a person's review clears it.

**The process learns; the model does not.** An agent call is stateless. Its context evaporates when the call ends, so nothing durable can live inside it. Memory files and accumulated advice help, but they are more prompt, and they share the prompt's problem. What can carry a lesson forward is the artifact outside the agent. When a run goes wrong, the error points at a step; the fix is an edit to the flow, visible in its history, and it holds for every later run. Processes are discovered this way: by running them and closing the edge cases one at a time.

The direction we are working toward follows from this. Use the most capable model you can get to help discover the process, while the process is still unknown and latitude is useful. Then let small, narrow steps (cheaper models where judgment is light, plain code where it is absent) run it from then on. The frontier model is the scaffolding you build the bridge with, not the bridge. Where that bet fails, and some tasks surely need the capable model every time, we would rather measure it than assume it away.

A better prompt makes the agent more likely to be right this time. A process tells you how it was right, and lets the next person check.
