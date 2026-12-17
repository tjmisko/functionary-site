---
type: usecase
title: "Back to the source"
dek: "Checking a report against its sources is mostly mechanical. The mechanical part should be done by code, and the rest should say how much it covered."
date: 2026-12-01
draft: false
relatedHref: "/design"
relatedLabel: "How origin and checks work"
---

You are handed a forty-page report (from a client, a competitor, or your own team) and asked whether it holds up. The question is short; the work is not: open each cited source, find the passage the sentence leans on, decide whether it says what the report says it says, and write down where it doesn't. Today that is a day of highlighting and a spreadsheet. (And when you got through only half the citations before the meeting, does the spreadsheet say so?)

Most of this job is checking, not judging. Checking is what code is for.

**Two kinds of review.** It helps to separate the facts that can be checked from the claims that have to be judged, because they come with different guarantees. *A quote appears in the source; an offset is right; a figure matches the table it came from*: these are hard facts, and code can verify them every time. *This passage supports that claim; this source is reliable; this reading is defensible*: these are soft, and the best we can do is measure them, with independent judges or a person's review. Much of the confusion about "AI fact-checking" goes away once you ask which of the two you are doing.

The shape we work from has four steps:

1. **Break the report into claims.** One falsifiable statement per row, tied to where it sits in the report (section, paragraph, the words used) and to the source it cites. Hedges are kept as written. "Roughly a third of buyers" and "33% of buyers" are different claims, and only one of them is wrong if the source says 31%.
2. **Find the passage.** For each claim, a Quote block reads the cited source and proposes the passages that bear on it, each with a short reason.
3. **Keep only what appears verbatim.** Trusted code checks that every proposed passage is an exact substring of the source text, byte for byte, and computes the offsets itself; it never takes the model's word for where a passage is. A proposal that fails stays in the table as a failed row with its cause. It is not repaired by guessing.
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

The passages Quote returns are model-written, and they stay marked that way. A deterministic check against the source text is one of the two things that clears the mark (the other is a person's review), so a quote that passes counts as verified, and one that fails is a row you can read, with the reason.

"Deterministic failure" means the run cannot publish a quote that is not in the source. It does not mean the model was right. Two errors remain: passages the model missed, and a verbatim passage that does not actually say what the claim says. Neither is caught by step 3. Both are soft, so they go to a judge or to a person, and they are measured rather than guaranteed.

**Where this is going.** The check is the floor. What we want on top of it is the ability to go straight back to the source. A fact or figure gets pulled out of some source material, maybe a messy PDF, by a Quote in a flow; later a draft is written from it. You hover over a line in the finished report and see the original page with the supporting passage highlighted right there. From there you are one click from the primary source and one click from the trail through the flow: source, then the steps, then the drafting that used it.

We are building toward this now, and a few decisions are already made:

- **Positions are recorded at extraction.** The backend notes where each character sits on its page when it reads the PDF, so the highlight is drawn from the record. The browser never searches for the passage, and a Quote will not count as finished until the positions are recorded.
- **The run keeps a copy of what it read**, uploads included, so the page you see is the page the run saw, not whatever is in the folder today.
- **Citing is optional.** The drafting step composes from the passages and facts earlier steps produced, and marks the ones it uses. A sentence that cites nothing is simply not underlined. Nothing flags it and nothing counts it.

None of this needs a new kind of evidence. A run already records what each block read, what it was given and what it returned, so the evidence bundle behind a sentence is mostly a matter of putting those records together, almost for free. A person could not keep that trail by hand. A run keeps it anyway.

A report is a set of claims about its sources. Checking it means going back to them, and the parts that can be checked should be checked by code, with the gaps counted where you can see them.
