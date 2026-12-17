---
type: essay
title: "Could just anyone get there?"
dek: "Refutation is the stronger test, but surviving it is no reason to act. For that you want to see the sources lead just anyone to the same conclusion."
date: 2026-10-15
draft: false
relatedHref: "/design"
relatedLabel: "How a flow records its work"
---

You ask a chat assistant about remote work and it answers well: productivity rose 13% [a link to a working paper], attrition fell by half [a link to a survey]. It reads as settled. Do you trust it? That is a wonderful interaction on its own, and it ends exactly where the work of trusting it begins.

The question worth asking is not whether this assistant, on this occasion, was right. It is whether the conclusion depends on who reached it. A finding earns trust when it doesn't: when a reasonable "just anyone," handed the same sources and a legible set of steps, would arrive at the same place. A chat answer is the opposite case. Its process is bound up in intuitions and judgements baked into the weights or hidden in a chain of thought, and even a scrupulous model that tries to show its reasoning may not be surfacing everything. The transcript records the steps one reader happened to take, once. Ask again and you get different steps.

**The thesis:** a chat transcript is a draft of a process, and the useful thing to do with it is turn it into a flow that reproduces its conclusions from their sources, in steps just anyone could follow.

**Two regimes of checking.** The best strategy available today is via negativa: adversarial review, where you (or another model) try to knock the answer over. It catches obvious errors and should be done regularly. Falsification is in general the stronger move; it is easier to show false than true. But an answer that survives an attack has only been shown not obviously wrong. The attack does not bring in adjacent detail the original left out, and it does not show how you would get to the conclusion. If we are going to run with a positive result, we need the other regime as well: positive reproduction, understandable steps that transform the source material in a way that supports, or fails to support, each claim. The two go hand in hand. Neither substitutes for the other.

Cost decides whether either happens. If reproduction is cheap tire-kicking, people do it; if it is expensive, nobody does, and the answer gets cited onward on the strength of its tone.

**What the flow looks like.** We break the transcript down in three moves:

1. **Intake.** A model reads the pasted transcript and fills three tables: claims, sources and citations. Each claim is copied as the transcript spells it, and a check confirms it is a verbatim substring, so a paraphrase shows up as a failed check rather than slipping through.
2. **Fetch once.** Cited URLs are normalized and deduplicated, and each page is fetched once, however many claims lean on it.
3. **Check each pair.** A Map runs once per (claim, source) pair: find the passages in the page that bear on the claim, put them beside it, and ask a model for a stance with a reason.

The per-pair body, from the flow as written:

```rust
fn check_pair(row: Pair) -> CheckedPair {
    let found = Quote::new(FIND_PASSAGES).document(row.page).query(row.text);
    let shown = Format::new(PASSAGES_AS_TEXT).input(found.table);
    let asked = Template::new(ASK).input(Question { claim: Ok(row.text), url: row.canonical_url, passages: shown.text });
    let judgement = Model::<StanceJudgement>::new(JUDGE).input(asked.text);
    CheckedPair { /* claim, source, stance, reason, passages */ }
}
```

The stance is a closed set: supports, contradicts, not found. Two more answers come without a model call at all. A claim whose page would not load is marked source unavailable, and a claim with no citation is marked unsourced. All five land in one verdict table, each row with the passages the judgement rested on.

**Why one call per pair.** (Isn't that wasteful, when one call could check every claim against a source at once?) It costs more model calls. It buys a unit just anyone can redo: claim 7 against source 3, the passages beside it, one stance and its reason. A reader can recheck that row by eye in a minute, which is the point; a judgement too large to recheck is just another answer to take on trust. A dead link fails its own rows and nothing else. One large looping block would be cheaper and would hide exactly the joins and checks this exercise exists to expose.

**What it doesn't do yet.** Positive reproduction checks the claims that were made. It does not yet find the sources that should have been in the original answer and weren't, or the detail a source contains that the answer omitted. Getting search right for that is the next level of the feature. And it checks one transcript; we are working toward a record across many, showing which conclusions rest on a single source. Those single points of failure are the claims worth reading the source for yourself.

The goal is that positive reproduction is a paste and a few keystrokes away, with falsification sitting next to it, and the whole process laid out in blocks you can read. That is roughly where it stands: paste a transcript into the app and the agent builds the reproduction as a flow. What remains is tuning: the agent's skill for laying out the checks, and the prompts inside the blocks that do the judging.

The longer arc is the same move applied to any agent conversation, not only cited answers: take the work someone did once, in chat, and lift it into a flow that does the same kind of task again on new inputs. Two things make that harder than it sounds. One conversation rarely tells you what varies, which details were the task and which were this instance of it. And a faithful copy is not a correct one: a conversation that did the job badly lifts into a flow that does it badly, reliably. The model in the chat is a competent demonstrator, not an oracle. The flow is where the demonstration gets checked.

A chat answer tells you what one reader concluded. The flow shows whether just anyone would.
