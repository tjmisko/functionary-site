---
type: note
title: "Noise needs no answer key"
dek: "You can measure how much a model's judgement wobbles without knowing the right answer. Where it barely wobbles, a simpler model trained on its decisions might take over."
date: 2026-11-23
draft: false
relatedHref: "/design"
relatedLabel: "How a flow is built"
---

A model asked whether a supplier contract renews automatically says yes. Asked again, with the same contract and the same prompt, it says no. The model has a distribution over replies, and each answer you get is one draw from it.

A judgement can be wrong in two ways. If it is wrong the same way every time, that is bias. If it is wrong differently each time, that is noise. The book *Noise*, which gave us our split between predictive and evaluative judgement, points out that the two are not equally hard to find. To find bias you need to know the right answer. To find noise you only have to ask the same question several times and look at how far the answers spread.

Most steps in a flow involve no judgement at all. Reading a file or joining two sources is ordinary software and behaves the same every time. Judgement happens inside a few model steps you can see, and that is where the noise is.

A flow can wrap a judgement step in a Replicate, which runs that step several times on the same input and returns one row per run. In flow source (lightly adapted from the product's own test flows):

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

The repeats are identical on purpose. An earlier design let each repeat declare its own model, effort or seed, and we took that out, because if five runs differ in model, prompt and chance, a disagreement between them could come from any of those. As it stands, Replicate measures how far the model's own randomness moves the result. When we want to vary something else, we do it visibly, as parallel branches or a Map over a table of choices. What you mostly look at afterwards is the short list of inputs where the runs disagreed.

Replicate cannot show bias. If all five runs agree and are wrong, you have learned that the step is consistent. Finding out whether it is correct takes a check against something outside the model.

We also want to know whether noise can be bought down with more calls. Would a crowd of low-effort calls, combined, beat a few high-effort calls once you count both cost and correctness? Averaging cancels noise if the errors are independent, and does nothing for bias. Models share training data and a fairly small shared picture of the world, so much of what looks like independent error in a crowd may be one bias repeated, the way five students who learned from the same textbook will agree on its mistakes.

We haven't answered this yet. The plan is to take tasks with a known answer, such as pulling exact quotes from a document or filling a structured record, run each task both ways, and compare correctness against total cost. Both arms are flows, so every call is recorded and the cost sits next to the result.

The book also reports an older result. If you fit a simple formula to a human expert's past decisions and let it decide new cases, it often does better than the expert it was fitted to. The formula knows nothing the expert didn't. It applies the expert's policy without the case-to-case variation.

The same might work for a judgement step that has run a few thousand times and whose verdicts barely vary. For steps like extracting a quote or sorting documents into categories you could almost write ordinary code, except that there are too many edge cases. The recorded runs are those edge cases, written down. A decision tree or small classifier trained on the recorded (input, verdict) pairs would be fast and cheap to run, and would give the same answer every time. Longer term, we want people with no particular AI knowledge to be able to train one for their own process by approving recorded examples, so they are no longer beholden to an expensive model for it.

None of this is built yet, and it will not suit every step. Some judgements are classifier-shaped, like a fixed set of categories or a yes-or-no gate on a few fields, and many aren't. How much data is enough is unknown until someone tests it, and a classifier that quietly degrades when its inputs drift is worse than the model it replaced. Matching the model would also be the wrong test, since the model was a competent demonstrator and never an oracle. A distilled step should be judged on whether it is right and whether a person can read it. Copying its teacher faithfully would mean copying the noise as well.

Everything above applies to predictive judgements, where there is an answer to check against: did this quote appear, which category is this document in. For evaluative ones, such as whether a draft is good or which of two arguments is stronger, Replicate still measures consistency, but there consistency says little about correctness, and there may be nothing to check it against. Making a machine judge well in every such case would mean turning the philosophical problem of judgement into an engineering problem and solving it, which we think is ill-posed and presumptuous. What a flow can do is make the predictive steps cheap and checked, and make the evaluative ones easy for a person to do, or to watch a model do. Measuring noise is one way to tell which steps are mechanical enough to automate.
