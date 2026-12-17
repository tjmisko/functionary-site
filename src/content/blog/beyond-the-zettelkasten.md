---
type: note
title: "Beyond the zettelkasten"
dek: "A knowledge base for agent work should record how information moves, not only what the notes say."
date: 2026-10-17
draft: false
relatedHref: "/docs/data"
relatedLabel: "Data and the knowledge base"
---

Suppose a flow reads forty supplier contracts, pulls out the payment terms, and writes a table. Next month it runs again on forty-three. What should it know the second time: the old table, the notes an agent left about clause wording, the fact that two suppliers turned out to be the same company? And which of those should the agent be handed, and which should it have to go and look for?

The obvious answer is a zettelkasten: a folder of small linked notes that grows as the work happens, the way a person's notes do. Functionary's knowledge base started there, and the atoms on a project's Data page are that idea in practice. But the zettelkasten is one part of the knowledge base, not its shape.

Flows are usually trying to discover a model of the problem: what kinds of entities are being studied, which columns the table should even have. Then they apply that model to more data to reach conclusions. (Sometimes the shape is imposed from outside, by a regulator or a reporting format, and has to be honoured whether or not it emerged from the data.) A pile of notes, however well linked, does not record that process. **The point is to track how information moves and develops**: what came in, what was derived from what, what changed, and what a conclusion rests on. Persistence is not a side effect; it is the record of that movement.

That reframe sorts out a few questions.

1. **Two durabilities.** The run record already holds everything one run read and produced. The knowledge base is what outlives the run and is shared across runs, flows and people. These should not be conflated. A pure transformation (filter, join, reformat) is mechanics: it belongs in the record as an edge between things, not in the knowledge base as a new thing.

2. **Writing marks intention.** Nothing enters the knowledge base by accident. A flow writes with an explicit block, at the end or midway, and the write is a declared effect: a Test holds it back like any other. State the run merely recorded (a cached copy of a source, say) is marked differently, so you can tell what a flow meant to keep from what it happened to touch. Reads are discretionary; writes are intentional. Looking is cheap and reversible. Committing to an organization's knowledge is not.

3. **Pinned reads.** A source block reads a saved table at a fixed revision, and an uploaded document by its fingerprint, so a run knows exactly which version it used. A rerun reads as a set of versions, not an overwrite.

4. **Tables, whole and in pieces.** Every value in a table's cells has its own provenance, which argues for splitting the table into atoms; but a table is useful precisely as one thing. The direction we are working toward is to store the table as one item whose cells refer to atoms that carry their own history: the table is a view, the atoms are the ground truth. A model of an entity is the same shape. "Explode a table into atoms" and "build a table from atoms" then become ordinary transformations rather than one-way conversions. (If one atom sits in two tables and gets revised, what happens to each table? Still open.)

5. **A one-way mirror.** A knowledge item can see its whole provenance chain. The flow's author, and any agent working in it, cannot read items without a grant. Provenance flows out from the flow to the item; reading flows back only through permission. Which knowledge an agent may reach is a data boundary: an invoice agent reaches the invoice knowledge, not HR's.

The second half of the problem is what context a block receives. The intuition pump here is a program's memory: a stack and a heap.

The **stack** is context that is pushed: the author decides what the agent must see, layered from the general (the flow's purpose) to the specific (this block's instructions). We know what we want to tell the agent, we tell it, and it's now its problem. The **heap** is context that is pulled: a shared workspace the agent knows about and may reach into, at its own discretion, when it judges it needs something from the knowledge base. Every pull should be recorded, so a reviewer can see what the agent looked at and where it came from, not only what it concluded.

There is no switch between these. Early in a flow's life the stack is sparse and the agent pulls most of what it needs, because you have not yet decided what that is. A repeated pull is the signal: if the agent fetches the same table every run, promote it onto the stack. A mature flow's heap is mostly empty, and that emptiness is the symptom of formalization, not a setting that caused it. It is item 2's asymmetry again, applied to what the agent sees rather than what it keeps.

Not all of this ships today. Knowledge writes, pinned table reads, atoms and the Data page are in the product; tables as views over atoms, recorded pulls and the full grant model are where we are heading. The interface for showing how information moved is the hardest part, and we would rather design it alongside the storage than after.

A zettelkasten remembers what you thought. A knowledge base for agent work has to remember how you came to think it, and decide, block by block, how much of that each agent gets told and how much it is trusted to find.
