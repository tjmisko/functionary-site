---
type: note
title: "Variance where you choose"
dek: "Run a judgement step several times on the same input, see where the answers differ, and ask what the step really needs."
date: 2026-11-23
draft: false
relatedHref: "/design"
relatedLabel: "How a flow is built"
---

You ask a model whether a supplier contract renews automatically. It says yes. You ask again, with the same contract and the same prompt, and it says no. Neither answer is wrong in any way you can see from the answer alone; the model has a distribution over replies, and you have been shown one draw from it. One answer is a sample, not a verdict.

Most of a flow has no such problem. Reading a file, reformatting a table, joining two sources by a key: these are ordinary software, and they do the same thing every time. Judgement stays with the model, inside a few steps you can see. Those steps are where the variance lives, and they are the only place it should. The question is what to do with it once it is fenced in.

**1. Repeat the identical request.** A flow can wrap a judgement step in a Replicate, which runs that step several times on the same input and returns one row per run. In flow source (lightly adapted from the product's own test flows):

```rust
fn grade(text: Result<String>) -> Result<Verdict> {
    let judge = Model::<Judgement>::new(JUDGE).input(text);
    judge.verdict
}

fn flow() {
    let read = FileSource::new(SOURCE);
    let plain = Format::new(HTML_TO_TEXT).input(read.document);
    let verdicts = Replicate::new(FIVE).state(plain.text).runs(grade);
}
```

The repeats are identical on purpose. An earlier design let each repeat declare its own model, effort or seed; we took that out. If the five runs differ in model and in prompt and in chance, a disagreement tells you nothing about which of the three caused it. Replicate does one job: it shows how much the model's own randomness moves the result. To compare models or settings, you vary them visibly, as parallel branches or as a Map over a table of choices, so the difference is on the diagram and in the run record rather than hidden inside a repeat. The runs' rows carry no order (run three is not "later" than run one), and the useful output is the short list of rows where they disagree. That is the part of the method to understand better. (And if all five agree and are wrong? Then you have learned the step is consistent, which is not the same as correct; a checked answer still needs a check.)

**2. Many cheap calls, or one expensive one?** Once a step can be repeated, an obvious question follows: does a crowd of low-effort calls, combined, beat a few high-effort calls when you count both cost and correctness? The wisdom of crowds says yes, provided the errors are independent. That proviso does a lot of work. Models share training data and a fairly small shared picture of the world, so their votes may not be independent at all; repeating one model at one setting may add even less than mixing several. Think of polling five students who learned from the same textbook: they will agree, reliably, on the textbook's mistakes.

We don't know the answer, and we would rather measure it than argue it. The shape of the experiment is simple: take tasks with a known answer (pulling exact quotes from a document, filling a structured record), run the same task as both arms, and compare correctness against total cost. A flow is a good harness for this, since both arms are flows, every call is recorded, and the cost sits next to the result. This is an open question for us, not a finding.

**3. Distill the judgement out.** Now suppose a judgement step has run a few thousand times. The run records hold every input and every verdict, and the verdicts barely vary. At that point the cheapest version of the step may not be a smaller model; it may be no model at all. A decision tree or a small classifier, trained on those recorded (input, verdict) pairs, is fast, free to run and does the same thing every time. Judgement becomes a function. The longer aim is that ordinary people, with no particular AI knowledge, can train a working classifier for their own process by approving recorded examples, so they are not beholden to an expensive model to do that work in its context window.

This is direction, not a shipped feature, and the caveats matter more than the pitch. Some judgements are classifier-shaped (sorting documents into a fixed set of categories, a yes-or-no gate on a few fields); many aren't. "Enough data" is unknown until you test it, and a classifier that quietly degrades when the inputs drift is worse than the model it replaced. The success metric is also not what it first appears. Matching the model is the wrong test, because the model was never an oracle; it was a competent demonstrator. A distilled step graduates on whether it is right and whether a person can read it, not on how faithfully it copies what it learned from.

Read in order, (1) through (3) describe one loop. Repetition shows you where a judgement is unsettled. The comparison in (2) tells you what it costs to settle it with more calls versus better ones. And where repetition shows the judgement has settled, (3) lets you replace the model with something you can read and that does the same thing every time.

A flow does not remove variance. It moves it into the few steps where you decided to allow it, measures it there, and gives you a way to retire it once it goes to zero.
