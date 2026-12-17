---
type: usecase
title: "Footnote checking is a symptom"
dek: "We check citations because we cannot see how the work was done. A run that watched itself work can hand over the receipt instead."
date: 2026-12-01
draft: false
relatedHref: "/design"
relatedLabel: "How origin and checks work"
---

On a large research project, the people at the top rarely see what happens below them. They worry, reasonably, about small errors creeping in, and they have two expensive remedies: someone re-checks every footnote, or someone redoes the work. Both are ways of reconstructing a process nobody recorded.

Take the footnote check. You are handed a forty-page report and asked whether it holds up. Open each cited source, find the passage the sentence leans on, decide whether it says what the report says, and write down where it doesn't. Today that is a day of highlighting and a spreadsheet. (And when you got through only half the citations before the meeting, does the spreadsheet say so?)

Most of this job is checking, not judging. Checking is what code is for.

**Two kinds of review.** It helps to separate the facts that can be checked from the claims that have to be judged, because they come with different guarantees. *A quote appears in the source; an offset is right; a figure matches the table it came from*: these are hard facts, and code can verify them every time. *This passage supports that claim; this source is reliable; this reading is defensible*: these are soft, and the best we can do is measure them, with independent judges or a person's review. Much of the confusion about "AI fact-checking" goes away once you ask which one you are doing.

The shape we work from has four steps:

1. **Break the report into claims.** One falsifiable statement per row, tied to where it sits in the report and to the source it cites. Hedges are kept as written. "Roughly a third of buyers" and "33% of buyers" are different claims, and only one of them is wrong if the source says 31%.
2. **Find the passage.** For each claim, a Quote block reads the cited source and proposes the passages that bear on it, each with a short reason.
3. **Keep only what appears verbatim.** Trusted code checks that every proposed passage is an exact substring of the source, byte for byte, and computes the offsets itself. A proposal that fails stays in the table as a failed row with its cause, not repaired by guessing.
4. **Record the discrepancies.** Each finding names two locations: where in the report, and where in the source. Coverage is part of the result: every claim is checked, or the unchecked ones are counted. "We sampled" has to be a visible number, never an unstated limitation.

The intuition pump is the law-review cite-checker, who pulls every source in the footnotes and confirms the pin cite. Nobody thinks of that as scholarship. Nobody lets the author do it either.

Step 3 is small in code. Here is a Quote followed by a check, from a test flow in the codebase:

```rust
struct Passage { quote: String }
struct Checked { found: Result<bool> }

fn each(row: Passage) -> Checked {
    let page_file = FileSource::new(PAGE_SITE);
    let page = Format::new(HTML_TO_TEXT).input(page_file.document);
    let found = CheckQuote::new(CHECK_SETTINGS).input(row.quote).source(page.text);
    Checked { found: found.bool }
}

fn flow() {
    let document = FileSource::new(SOURCE);
    let asked = FileSource::new(QUESTION);
    let asked_plain = Format::new(HTML_TO_TEXT).input(asked.document);
    let passages = Quote::new(QUOTE_SETTINGS).document(document.document).query(asked_plain.text);
    let checks = Map::new(MAP_SETTINGS).over(passages.table).map(each);
}
```

The passages Quote returns are model-written and stay marked that way until a deterministic check against the source (or a person's review) clears the mark. A quote that passes counts as verified; one that fails is a row you can read, with the reason.

"Deterministic failure" means the run cannot publish a quote that is not in the source. It does not mean the model was right. Exact text is table stakes; the real questions are whether it picked the right passages and when it missed one. A verbatim passage can still fail to say what the claim says. Step 3 catches neither. Both are soft, so they go to a judge or a person, and are measured rather than guaranteed.

**Where this is going.** The check is the floor, and it still treats the footnote as a claim to be re-verified. What we want on top of it is to go straight back to the source. A Quote in a flow pulls a figure out of a messy PDF; later a draft is written from it. You hover over a line in the finished report and see the original page with the supporting passage highlighted. From there you are one click from the primary source and one click from the trail through the flow: source, steps, then the drafting that used it.

We are building toward this now, and a few decisions are already made:

- **Positions are recorded at extraction.** The backend notes where each character sits on its page when it reads the PDF, so the highlight is drawn from the record. The browser never searches for the passage, and a Quote will not count as finished until the positions are recorded.
- **The run keeps a copy of what it read**, uploads included, so the page you see is the page the run saw.
- **Citing is optional.** The drafting step composes from the passages and facts earlier steps produced, and marks the ones it uses. A sentence that cites nothing is simply not underlined; nothing flags or counts it. The pressure to cite comes from elsewhere: the drafter has no general search, so what earlier steps found is most of what it has. A report with no supported facts is possible, and you would see it.

None of this needs a new kind of evidence. A run already records what each block read, what it was given and what it returned. It is watched the whole way, so the evidence bundle behind a sentence is mostly a matter of putting those records together, almost for free. A person could not keep that trail by hand.

That is what the footnote check was treating. The checker is paid to rebuild, one citation at a time, a trail nobody kept. When the process records itself, the footnote stops being a claim someone has to chase and becomes a receipt you can open. Code checks what can be checked, the gaps are counted where you can see them, and the judging goes to the people it belongs to.
