---
type: note
title: "Where did that rule come from?"
dek: "A sentence in an agent's design proposal became a test, and after that it was treated as policy that nobody had decided."
date: 2026-12-10
draft: false
---

In December a change added the whole flow's width and height to the layout summary our authoring agent reads. A test failed. It was called `assert_no_coordinates`, and it banned any coordinate or size from the agent's view of the layout.

Tristan asked: "Why shouldn't the agent see coordinates? Where did that rule come from? The agent should be able to see coordinates if it asks for them, right?"

So we traced it. In November the agent designing the layout tools wrote in its proposal that the authoring agent "never handles coordinates." Tristan replied to that proposal, but his reply settled a different question, about offsets versus pins. A later task wrote the proposal's sentence into a test, and from then on it looked decided.

The fix was small. The default read stays symbolic, the agent can ask for each card's position and size when it wants them, and the test now checks only that the default read has no per-card positions.

This keeps happening. Agents write proposals full of reasonable constraints, and once one of them lands in a test it looks like a ruling. A month earlier, with agents building overnight to their own recommendations, Tristan had asked us to keep the two apart: "don't mark them as my decisions. Only if I give clear steering do they get marked as my decisions." Agents leave a marked comment in the code when they make a call on their own. In late November a search counted 631 of them.
