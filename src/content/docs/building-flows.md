---
title: Building flows with the agent
summary: How do I get the agent to build the flow I want, and steer it while it works?
order: 3
---

You build a flow by telling the agent what the work is. The agent places blocks and fills in their settings in small steps, so you can watch the flow take shape and correct it early.

## Open the agent

The agent lives in a drawer at the side of a project or flow. Each project has one conversation with the agent, and it follows you between the project's pages and its flows.

- From Home, starting a flow opens the drawer with your first message already sent.
- In a flow, press <kbd>Shift</kbd>+<kbd>A</kbd>, or press <kbd>:</kbd> and type `agent`.

Type in the box at the bottom of the drawer. <kbd>Enter</kbd> sends the message and <kbd>Shift</kbd>+<kbd>Enter</kbd> starts a new line.

## Describe the work

Say what comes in, what should happen to each item, and where the result should go. Plain sentences work. You can also paste a written procedure, such as a checklist you follow by hand. The agent turns each rule in it into the block that owns that rule.

Text you paste is treated as material, not as instructions to the agent. If a pasted document contains something addressed to the agent, the agent tells you it saw it and does not act on it.

## While the agent works

The agent says in one sentence what it is about to do, then makes the change. An unfinished flow may show errors until the agent is done; that is expected.

You can type your next message while the agent is still working. It waits under the box and sends when the current turn finishes. **Send now** sends it at once and cancels the current turn.

## When the agent asks you something

Some things only you can decide. The agent asks with a card in the drawer, marked as one of three kinds:

- **Permission**: it needs a folder granted. The card lists the folders, each with a button to grant it.
- **Setup**: it needs a choice such as which account or destination to use.
- **Question**: it needs you to clarify the request.

The agent leaves a setting empty rather than guess a value it cannot know, such as a folder path or an account.

## When the agent finishes

The agent ends each turn with a short report: what it saved and whether the flow checks clean, anything that failed and why, every setting still empty and who must fill it, and what you should do next.

## Give the flow a goal

A flow can have a written goal: what it is for, in your words. The agent reads it as context when it works on the flow. Open it with the **Flow goal** button in the editor, or <kbd>:</kbd> then `goal`.

## Which model the agent uses

The agent uses a model from your [model connections](/docs/models/). The drawer has a selector for the provider, and your choice is kept for the project's conversation.

<p class="todo-verify">TODO(verify): the selector's name and options as they appear in the Agent drawer.</p>
