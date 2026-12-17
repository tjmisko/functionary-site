---
type: note
title: "Provenance at rest"
dek: "What a flow should keep after a run ends, and how its agents get at it next time."
date: 2026-10-17
draft: false
relatedHref: "/docs/data"
relatedLabel: "Data and the knowledge base"
---

Suppose a flow reads forty supplier contracts, pulls out the payment terms, and writes a table. Next month it runs again on forty-three. What should it know the second time: the old table, the notes an agent left about clause wording, the fact that two suppliers turned out to be the same company? Which of that should the agent be handed, and which should it go and find?

Systems people would call the run a flow, a rate of information moving through, and what it leaves behind a stock, a level held in reserve after the run ends. A founder's note from May put the problem in one line: stocking an information flow is hard. Whatever a run leaves has to be merged with what the last run left, and then with the next.

Our first answer was a zettelkasten: small linked notes that grow as flows run, the way a person's notes grow as they think. The atoms on a project's Data page come from that idea. We also gave it a ladder (fact, assumption, connection, judgement). The ladder went first, because it presumed to know what a correct knowledge base looks like, and we did not.

The zettelkasten went next, or rather it shrank to one part of the thing. A flow is usually discovering a model of the problem, which entities matter and which columns the table should even have, and then applying it to more data. Sometimes a regulator or a reporting format insists on the shape whether or not the data suggested it. Notes, however well linked, record conclusions and drop how they were reached. So we started calling the knowledge base provenance at rest, and a running flow provenance in motion. What gets persisted is a record of what was derived from what, back to what came in.

The run record holds what one run read and produced. The knowledge base holds what outlives the run. A pure transformation, such as a filter or a join, shows up as an edge in the run record and adds no item to the stock.

One early proposal dropped the write block, since everything is persisted anyway. We kept it. A flow writes with an explicit block, a declared effect that a Test holds back like any other, and state the run merely recorded, such as a cached source, is marked differently. So you can tell what a flow meant to keep from what it happened to touch. Reading is left to the agent's discretion. Adding to an organization's knowledge should be deliberate.

Editing a knowledge item directly, outside any flow, cuts it off from the chain that explains it. We will support it anyway, from a knowledge editor and never from inside a flow, because people will want it. It is a bit like a tax inspector correcting your return for you: occasionally right, but nothing we want to make easy.

An early idea hid an item's link to its origin in invisible characters inside the output. We dropped it, because the case for trusting the system rests on nothing load-bearing being hidden. Backlinks are provenance edges you can see, or we don't have them.

A source block reads a saved table at a fixed revision and a document by its fingerprint, so a rerun adds a set of versions instead of overwriting what was there.

Tables are harder. Every cell has its own provenance, which argues for storing atoms, but a table is useful as one thing. The plan is a table stored as one item whose cells refer to atoms with their own history, so the table is a view and the atoms are the ground truth. We have not worked out what should happen when an atom that sits in two tables gets revised.

Access runs one way. An item can see its whole provenance chain, but the flow's author, and any agent in it, cannot read items without a grant. An invoice agent can reach the invoice knowledge and nothing of HR's.

The other half of the design is what context a block receives, and a program's memory is a useful comparison. Some context is pushed, like the stack: the author decides what the agent must see. We know what we want to tell the agent, we tell it, and it's now its problem. The rest sits on something like a heap, which the agent can reach into when it judges it needs something. Every pull is recorded so a reviewer sees what it looked at.

There is no switch between the two. Early on the stack is sparse and the agent pulls most of what it needs. When the same pull keeps happening, that item should be promoted onto the stack. By the time a flow is mature its heap is mostly empty, because the flow has been formalized; nobody set it that way.

Heidegger worried that modern technology turns everything into inventory, on call and cut loose from where it came from. A knowledge base for agents is information held in reserve for something else to draw on, which is close to what he meant, and we don't think the worry goes away. The best answer we have is the history. An item that can show where it came from, who meant to keep it and what it was read alongside is not interchangeable in his sense.

Not all of this ships today. Knowledge writes, pinned table reads, atoms and the Data page are in the product. Tables as views over atoms, recorded pulls, the knowledge editor and the full grant model are where we are heading. The interface for showing how information moved is the hardest part, and we would rather design it alongside the storage.
