---
type: note
title: "Noise needs no answer key"
dek: "You can measure how much a model's judgement wobbles without knowing the right answer, and once it stops wobbling, a model of the judge can replace the judge."
date: 2026-11-23
draft: false
relatedHref: "/design"
relatedLabel: "How a flow is built"
---

You ask a model whether a supplier contract renews automatically. It says yes. You ask again, with the same contract and the same prompt, and it says no. The model has a distribution over replies, and you have been shown one draw from it. One answer is a sample, not a verdict.

A judgement can be wrong in two ways. It can be wrong the same way every time, which is **bias**, or wrong differently each time, which is **noise**. The book *Noise*, which gave us our split between predictive and evaluative judgement, makes a point an engineer should like: the two are not equally hard to find. Bias needs an answer key. Noise doesn't. Ask the same question five times and the spread between the answers is the noise, measured directly, with nobody having to know the truth.

Most of a flow has none of this. Reading a file, reformatting a table, joining two sources: ordinary software, the same every time. Judgement stays with the model, inside a few steps you can see, and that is where the noise lives.

**1. Ask the identical question again.** A flow can wrap a judgement step in a Replicate, which runs that step several times on the same input and returns one row per run. In flow source (lightly adapted from the product's own test flows):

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

The repeats are identical on purpose. An earlier design let each repeat declare its own model, effort or seed; we took that out. If five runs differ in model and prompt and chance, a disagreement cannot say which caused it, and the measurement is gone. Replicate shows how far the model's own randomness moves the result, nothing else. If we want to vary something, we vary it visibly, as parallel branches or a Map over a table of choices. The useful output is the short list of inputs where the runs disagree.

What Replicate cannot show is bias. If all five agree and are wrong, you have learned the step is consistent, which is not the same as correct. Agreement clears a step of noise; only a check against something outside the model clears it of error.

**2. Can a crowd cancel the noise?** Does a crowd of low-effort calls, combined, beat a few high-effort calls once you count both cost and correctness? Averaging cancels noise, provided the errors are independent. It does nothing for bias. Models share training data and a fairly small shared picture of the world, so much of what looks like a crowd's independent error may be one bias repeated. Poll five students who learned from the same textbook and they will agree, reliably, on the textbook's mistakes.

We would rather measure it than argue it. Take tasks with a known answer (pulling exact quotes from a document, filling a structured record), run the same task as both arms, and compare correctness against total cost. Both arms are flows, every call is recorded, and the cost sits next to the result. This is an open question, not a finding.

**3. Replace the judge with a model of the judge.** The book also reports an older and stranger result. Fit a simple formula to a human expert's own past decisions, then let the formula decide new cases, and it often does better than the expert it was fitted to. It learned nothing the expert didn't know. It keeps the expert's policy and drops the noise.

Now suppose a judgement step has run a few thousand times and its verdicts barely vary. For steps like extracting a quote or sorting documents into categories you could almost write ordinary code, except there are too many edge cases. The records are those edge cases, written down. A decision tree or small classifier trained on the recorded (input, verdict) pairs is fast, free to run and does the same thing every time. The longer aim is that people with no particular AI knowledge can train one for their own process by approving recorded examples, and stop being beholden to an expensive model for it.

This is direction, not a shipped feature. Some judgements are classifier-shaped (a fixed set of categories, a yes-or-no gate on a few fields); many aren't. "Enough data" is unknown until you test it, and a classifier that quietly degrades when the inputs drift is worse than the model it replaced. Matching the model is also the wrong test. The model was never an oracle; it was a competent demonstrator. A distilled step graduates on whether it is right and whether a person can read it, not on how faithfully it copies its teacher, noise included.

Read in order, (1) through (3) are one loop: measure the noise without an answer key, price quieting it with more calls or better ones, and where it has gone, replace the model with something readable that has none.

The loop has a boundary. It works for **predictive** judgements, where there is an answer to check against: did this quote appear, which category is this. For **evaluative** ones (is this a good draft, which argument is stronger) Replicate still measures consistency, but consistency there is not correctness, and there may be no key to check it against. Making a machine judge well in every such case would mean turning the philosophical problem of judgement into an engineering problem and solving it, which we think is ill-posed and presumptuous. So we don't try. A flow makes the predictive steps cheap, checked and eventually boring, and the evaluative ones easy for a person to make or to watch a model make.

The aim is to automate the mechanical parts of work, not all of it. Measuring the noise is how you start to find out which parts those are.
