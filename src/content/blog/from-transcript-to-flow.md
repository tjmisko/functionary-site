---
type: essay
title: "Could just anyone get there?"
dek: "Trying to refute a chat answer catches its errors, but an answer that survives has still not earned action. That takes evidence that the sources would lead someone else to the same conclusion."
date: 2026-10-15
draft: false
relatedHref: "/design"
relatedLabel: "How a flow records its work"
---

You ask a chat assistant about remote work and it answers well: productivity rose 13% [a link to a working paper], attrition fell by half [a link to a survey]. It reads as settled. As an interaction, that is fine. It stops, though, right where you would have to decide whether to trust it.

What we want to know is whether the conclusion depends on who reached it. A finding deserves trust when a reasonable "just anyone," handed the same sources and a legible set of steps, would end up in the same place. A chat answer can't show that. Its process is bound up in intuitions and judgements baked into the weights or hidden in a chain of thought, and even a scrupulous model that tries to show its reasoning may not be surfacing everything. The transcript records the steps one reader happened to take, once, and a second request produces different ones.

So we treat a chat transcript as a draft of a process, and turn it into a flow that reproduces its conclusions from their sources in steps anyone could follow.

The best check available today is via negativa: adversarial review, where you or another model try to knock the answer over. It catches obvious errors and is worth doing regularly. Falsification is in general the stronger move, since it is easier to show something false than true. But an answer that survives an attack has only been shown to be not obviously wrong. The attack doesn't bring in adjacent detail the original left out, and it doesn't show how you would get to the conclusion. If we are going to act on a positive result, we also need positive reproduction: understandable steps that transform the source material in a way that supports, or fails to support, each claim.

Whether either one happens comes down to cost. If reproduction is as cheap as kicking the tires, people will do it. If it is expensive, nobody does it, and the answer gets cited onward on the strength of its tone.

The flow breaks the transcript down in three steps:

1. **Intake.** A model reads the pasted transcript and fills three tables: claims, sources and citations. Each claim is copied as the transcript spells it, and a check confirms it is a verbatim substring, so a paraphrase fails the check.
2. **Fetch once.** Cited URLs are normalized and deduplicated, and each page is fetched once, however many claims lean on it.
3. **Check each pair.** A Map runs once per (claim, source) pair. It finds the passages in the page that bear on the claim, puts them beside it, and asks a model for a stance with a reason.

This is the per-pair body, from the flow as written:

```rust
fn check_pair(row: Pair) -> CheckedPair {
    let found = Quote::new(FIND_PASSAGES).document(row.page).query(row.text);
    let shown = Format::new(PASSAGES_AS_TEXT).input(found.table);
    let asked = Template::new(ASK).input(Question { claim: Ok(row.text), url: row.canonical_url, passages: shown.text });
    let judgement = Model::<StanceJudgement>::new(JUDGE).input(asked.text);
    CheckedPair { /* claim, source, stance, reason, passages */ }
}
```

The stance is a closed set: supports, contradicts, not found. Two more outcomes come without a model call. A claim whose page would not load is marked source unavailable, and a claim with no citation is marked unsourced. All five land in one verdict table, each row with the passages the judgement rested on.

Checking pair by pair costs more model calls than checking every claim against a source in one go. In exchange, each unit is small enough for someone else to redo. Claim 7 against source 3 gets its own row, with the passages beside it, one stance and its reason, and a reader can recheck that row by eye in a minute. A judgement too large to recheck that way would have to be taken on trust, like the chat answer it started from. Splitting by pair also means a dead link fails its own rows and nothing else. One large looping block would be cheaper, but it would hide the joins and checks we are trying to expose.

Positive reproduction checks the claims that were made. It does not yet find the sources that should have been in the original answer and weren't, or the detail a source contains that the answer omitted. That needs better search, which is the next piece of work on the feature. The flow also checks one transcript at a time. We also want a record across many transcripts that shows which conclusions rest on a single source, since those are the claims where it is worth reading the source yourself.

The aim is for positive reproduction to be a paste and a few keystrokes away, with falsification next to it and the whole process laid out in blocks you can read. That is roughly where it stands now. You paste a transcript into the app and the agent builds the reproduction as a flow. What's left is tuning the agent's skill for laying out the checks, and the prompts inside the blocks that do the judging.

Further out, we want to do the same for any agent conversation, including ones that cite nothing: take work someone did once in chat and lift it into a flow that does the same kind of task again on new inputs. Two things get in the way. One conversation rarely tells you what varies, which details were the task and which belonged to this instance of it. And the model in the chat is a competent demonstrator, so a faithful copy can still be wrong: a conversation that did the job badly lifts into a flow that does it badly every time, at least until the flow's checks catch it.
