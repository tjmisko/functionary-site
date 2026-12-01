---
title: Getting started
summary: How do I install Functionary, connect a model and start my first flow?
order: 1
---

## Install and open the app

Functionary runs on your own machine as a local server. You use it in a web browser. Your flows, run records and data stay on that machine.

No build is published yet. The [Download](/download) page lists the platforms and will carry the builds when they exist.

<p class="todo-verify">TODO(verify): the install steps and the address the app opens at, once a release exists.</p>

## Connect a model

Functionary needs at least one language model before you can start. The agent uses it to build flows, and your flows can use it in their own steps.

1. Open **Models** from the command palette (press <kbd>:</kbd> and type `models`) or from the link on Home.
2. Choose how you reach models: your Claude or ChatGPT plan, an API key (Anthropic, OpenAI, OpenRouter or any OpenAI-compatible endpoint), or local models through Ollama.
3. Pick the models the connection may use and its default model.

[Models](/docs/models/) covers each kind of connection.

## Start a flow from Home

Home is the first page you see. It has one text box that asks what the new flow should do.

1. Press <kbd>/</kbd> to put the cursor in the box.
2. Describe the work in a sentence or two. For example: "Find about 20 recent sources on the four-day work week. Save them as a table with title, link, country and main finding."
3. Press <kbd>Enter</kbd> or **Start flow**.

Functionary creates a project for the flow and opens it. The agent starts building the flow while you watch. When you have no projects yet, Home also offers a few examples you can start from.

## What to read next

- [Concepts](/docs/concepts/) defines the words used in these docs.
- [Building flows with the agent](/docs/building-flows/) explains how to steer the agent.
- [Running and checking results](/docs/running/) explains what happens when you run a flow.
