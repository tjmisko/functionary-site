---
type: note
title: "Provenance at rest"
dek: "A flow is a rate; what it leaves behind is a level. Knowledge worth keeping is a stock that remembers how it filled."
date: 2026-10-17
draft: false
relatedHref: "/docs/data"
relatedLabel: "Data and the knowledge base"
---

Suppose a flow reads forty supplier contracts, pulls out the payment terms, and writes a table. Next month it runs again on forty-three. What should it know the second time: the old table, the notes an agent left about clause wording, the fact that two suppliers turned out to be the same company? Which should the agent be handed, and which should it go and find?

Systems people have words for this. A flow is a rate: information moving through. A stock is a level: information penned and held in reserve after the run ends. A founder's note from May put the problem in one line: stocking an information flow is hard. Runs end. What they leave behind has to be merged with what the last run left, and the next.

Our first answer was a zettelkasten: small linked notes that grow as flows run, the way a person's notes grow as they think. The atoms on a project's Data page are that idea in practice. We also gave it a ladder (fact, assumption, connection, judgement). The ladder went first. It presumed to know what a correct knowledge base looks like, and we did not.

The zettelkasten went next, or rather it shrank to one part of the thing. Flows are usually discovering a model of the problem: which entities matter, which columns the table should even have. Then they apply it to more data. Sometimes the shape is not discovered but insisted on, by a regulator or a reporting format, whether or not the data suggested it. Notes, however well linked, record conclusions, not how they were reached. **The knowledge base is provenance at rest; a running flow is provenance in motion.** Persistence is not a side effect. It is the record of what came in, what was derived from what, and what a conclusion rests on.

That reframe sorts out a few questions.

1. **Two durabilities.** The run record holds what one run read and produced; the knowledge base is what outlives it. A pure transformation (filter, join, reformat) is an edge in the record, not a new item in the stock.

2. **Writing marks intention.** One early proposal dropped the write block: everything is persisted anyway. We went the other way. A flow writes with an explicit block, a declared effect that a Test holds back like any other, and state the run merely recorded (a cached source, say) is marked differently. You can tell what a flow meant to keep from what it happened to touch. Reads are discretionary; writes are intentional. Looking is cheap; committing to an organization's knowledge is not.

3. **No hand edits, mostly.** Editing a knowledge item directly, outside any flow, cuts it off from the chain that explains it. We will support it, from a knowledge editor and never from inside a flow, because people will want it. It is roughly a tax inspector correcting your return for you: occasionally the right thing, never the thing to make easy.

4. **Visible backlinks or none.** An early idea hid an item's link to its origin in invisible characters inside the output. We dropped it: the whole argument for trusting the system is that nothing load-bearing is hidden. Backlinks are provenance edges you can see, or they do not exist.

5. **Pinned reads.** A source block reads a saved table at a fixed revision and a document by its fingerprint. A rerun reads as a set of versions, not an overwrite.

6. **Tables, whole and in pieces.** Every cell has its own provenance, which argues for atoms; but a table is useful as one thing. We are working toward a table stored as one item whose cells refer to atoms with their own history: the table is a view, the atoms are the ground truth. (If one atom sits in two tables and gets revised, what happens to each? Still open.)

7. **A one-way mirror.** An item can see its whole provenance chain. The flow's author, and any agent in it, cannot read items without a grant. An invoice agent reaches the invoice knowledge, not HR's.

The other half is what context a block receives, and the intuition pump is a program's memory. The **stack** is pushed: the author decides what the agent must see. We know what we want to tell the agent, we tell it, and it's now its problem. The **heap** is pulled: knowledge the agent may reach into when it judges it needs something, with every pull recorded so a reviewer sees what it looked at.

There is no switch between these. Early on the stack is sparse and the agent pulls most of what it needs. A repeated pull is the signal to promote it onto the stack. A mature flow's heap is mostly empty, and that emptiness is the symptom of formalization, not a setting that caused it.

There is an uncomfortable version of all this. Heidegger's worry about modern technology was that it turns everything into inventory: on call, interchangeable, cut loose from where it came from. A knowledge base for agents is exactly that: information held in reserve for something else to draw on. The worry does not go away. Our answer to it is the history: an item that can show where it came from, who meant to keep it and what it was read alongside is not interchangeable stock.

Not all of this ships today. Knowledge writes, pinned table reads, atoms and the Data page are in the product; tables as views over atoms, recorded pulls, the knowledge editor and the full grant model are where we are heading. The interface for showing how information moved is the hardest part, and we would rather design it alongside the storage.

A zettelkasten remembers what you thought. A stock for agent work has to remember how it filled, and decide, block by block, how much of that each agent gets told and how much it is trusted to find.
