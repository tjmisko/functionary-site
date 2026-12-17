---
type: usecase
title: "Footnote checking is a symptom"
dek: "We check citations because nobody recorded how the work was done. A run that records its own work can show you instead."
date: 2026-12-01
draft: false
relatedHref: "/design"
relatedLabel: "How origin and checks work"
---

On a large research project, the people at the top rarely see what happens below them. They worry, reasonably, about small errors creeping in, and they have two expensive remedies: someone re-checks every footnote, or someone redoes the work. Both reconstruct a process nobody recorded.

Take the footnote check. You are handed a forty-page report and asked whether it holds up. You open each cited source, find the passage the sentence leans on, decide whether it says what the report says, and note where it doesn't. Today that takes a day of highlighting and a spreadsheet, and if you only got through half the citations before the meeting, the spreadsheet probably doesn't say so.

Most of that day is checking, and some of it is judgment. The two come with different guarantees, so it helps to keep them apart. Whether a quote appears in the source, whether an offset is right, whether a figure matches the table it came from: code can verify these every time. Whether a passage supports a claim, or whether a source is reliable, can only be measured, with independent judges or a person's review. A lot of the confusion about "AI fact-checking" comes from blurring the two.

We work from four steps:

1. Break the report into claims. Each row holds one falsifiable statement, tied to where it sits in the report and to the source it cites. Hedges stay as written. "Roughly a third of buyers" and "33% of buyers" are different claims, and if the source says 31%, only the second is wrong.
2. Find the passage. For each claim, a Quote block reads the cited source and proposes the passages that bear on it, each with a short reason.
3. Keep only what appears verbatim. Trusted code checks that every proposed passage is an exact substring of the source, byte for byte, and computes the offsets itself. A proposal that fails stays in the table, with the reason it failed, and nothing tries to repair it.
4. Record the discrepancies. Each finding names two locations, one in the report and one in the source. Every claim gets checked, or the unchecked ones are counted, so "we sampled" shows up in the result as a number.

Law reviews already do something like this. A cite-checker pulls every source in the footnotes and confirms the pin cite. It is treated as clerical work, and it is never left to the author.

Step 3 is a few lines of code. This is a Quote followed by a check, from a test flow in the codebase:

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

The passages Quote returns carry a model-written label until CheckQuote, or a person's review, verifies them.

"Deterministic failure" means the run cannot publish a quote that is not in the source. That says nothing about whether the model picked the right passages or missed one, and a verbatim passage can still fail to say what the claim says. Step 3 catches none of that. Those are judgment questions, which go to a judge or a person and come back as measurements.

The check still treats each footnote as something to re-verify after the fact. What we want to build on top of it goes back to the source directly. A Quote in a flow pulls a figure out of a messy PDF, and later a draft is written from it. In the finished report you hover over that line and see the original page with the supporting passage highlighted. One click takes you to the primary source; another shows the trail through the flow, from the source through each step to the drafting that used it.

We are building this now. A few decisions are already made:

- The backend records where each character sits on its page when it reads the PDF, and the highlight is drawn from that record. The browser never searches for the passage. A Quote won't count as finished until the positions are recorded.
- The run keeps a copy of what it read, uploads included, so the page you see is the page the run saw.
- Citing is optional. The drafting step composes from the passages and facts earlier steps produced and marks the ones it uses. A sentence that cites nothing just isn't underlined, and nothing flags or counts it. Whatever pressure there is to cite comes from the drafter having no general search, so what earlier steps found is most of what it has to work with. A report with no supported facts is possible, and you would see it.

Most of the evidence exists already. A run records what each block read, what it was given and what it returned, so the bundle behind a sentence is mostly a matter of putting those records together. Nobody could keep that trail by hand, and it is the trail a cite-checker is paid to rebuild, one citation at a time, for a report that kept no record of how it was made.
