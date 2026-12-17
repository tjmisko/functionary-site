---
type: essay
title: "A small bureaucracy for forgetful clerks"
dek: "Institutions have long used bureaucracy to get dependable work from people they couldn't vouch for one by one. Agents need a version of it that anyone can read and that is cheap to change."
date: 2026-06-01
draft: false
relatedHref: "/design"
relatedLabel: "How Functionary is built"
---

Institutions ran into a version of the agent problem long ago: how to get dependable work out of many people they could not vouch for one by one. They gave each desk a narrow remit and only the files it needed, had everyone answer on a standard form, kept a paper trail, and sent the hard cases to whoever was accountable for them. We call this bureaucracy. Mostly we dislike it because it is expensive. People do the filing, checking and routing, and changing the system means retraining all of them.

Agents change both sides of that ledger. A new worker costs almost nothing, so there is far more delegated work that nobody can vouch for, and the filing, checking and routing is work a machine will do without complaint.

We think trust in agent work comes from knowing how the work was done and being able to do it again, more than from anything about the model.

The usual fix is a better prompt. Say an agent checking a report skips a source. You add a line telling it to open every source, even the slow ones, and the next run looks better. But you have patched something you cannot see, with no way to tell whether the patch reached the cause, and the next run takes its own path through the work anyway. Asking again gets you a second sample of whatever process the model happens to follow.

Someone reviewing another person's work mostly needs three things: what it relied on (which sources, in which versions, read on which dates), the steps that ran in order and what each produced, and a way to do it again and either get the same answer or see exactly where the second attempt diverges. A transcript shows the steps for one occasion and gives no way to repeat them. Most effort on agent reliability goes into better transcripts. We would put it into the paperwork.

In Functionary the agent's output is a flow, a short program in a restricted subset of Rust that chooses blocks and wires their outputs to inputs. A checker rejects anything outside the subset, and a conventional runtime executes what passes. Here is a small one.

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

Each model call in it has one job and a fixed shape for its answer. One summarizes a text; another returns a verdict, or an error the flow has to handle. You don't have to believe the model reasons well, only check that it was shown this input and had to answer in this shape, which is a much smaller claim. Any single call is still weak evidence. So is a single thread of spider silk; a web holds because of how the threads are joined, and in a flow the joins are written down.

Each run pins the flow revision, block versions and tables it read, and records every block and model call. A source that fails to load stays in the record as a failed row, with its cause. Because the flow is a program, the run can also be repeated.

Some judgments belong to a person because the person answers for them. A review step holds the run until a person responds, and an agent cannot give that approval.

A flow still can't make a summary faithful. A block controls what the model sees and the shape of its answer, so a model-written value stays marked until a check against the source or a person's review clears it.

An agent call is stateless, so nothing durable lives inside it. Memory files and accumulated advice help, but they are more prompt and have the prompt's problem. A lesson can only carry forward in something outside the agent. When a run goes wrong, the error points at a step. The fix is an edit to the flow, proposed by a person or an agent and kept in its history, and every later run gets it.

A wrong process that persists is worse than none, so a bureaucracy like this has to stay cheap to change. It can, because every change is itself recorded. Processes get discovered by running them and closing edge cases one at a time, and the formal version comes at the end of that.

You don't keep a genius on staff to work out the same answer every morning. You watch the genius solve it once, write down the method, and hand the method to a clerk. Our bet is to use the most capable model available while a process is still unknown, then let small, narrow steps run it: cheaper models where the judgment is light, plain code where there is none. Some tasks surely need the capable model every time, and we want to find out which ones by measuring.

Writing a process down also exposes the tacit judgment of the people who used to do it, and it is fair to ask who gets to see it. Legibility can make an organization stronger and less democratic at once. The tool doesn't settle that, though it makes the question harder to avoid.
