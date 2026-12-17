---
type: note
title: "Probably the wrong move"
dek: "When our authoring agent renamed something the person couldn't see, the fix was to tell it what they could see. A rule beginning with \"never\" was turned down."
date: 2026-12-07
draft: false
---

In early December we went back over a session where one of us, building a Gmail triage flow, asked our authoring agent to rename a block. They meant the name on the card. The agent renamed the variable in the flow source instead, which they never look at. A later revert took that rename with it, and they came away thinking it had never happened.

The first fix we drafted was a firm rule in the system prompt. Tristan pushed back on the wording. "'Never' rules are prone to weird errors," he wrote, and then: "don't say never. The agent should *know* and *check* what the person is seeing." The product already knows whether someone has the source or the canvas open. Changing something they can't see, and might not know exists, is "probably, ***probably***, the wrong move. Not ***never***, but probably."

He also wanted less text than we expected, a short explanation, because "a little goes a long way."

What shipped is a few sentences saying that when the person names something they most likely mean a card title, and that renaming the source name behind it is probably not what they asked for. Each turn also tells the agent what the person has open, taken from their browser. If someone does want the source name changed, the agent can still do it.

Our habit had been to answer agent mistakes with stricter lines in the prompt. This time the agent got the fact it had been missing.
