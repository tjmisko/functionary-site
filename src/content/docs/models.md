---
title: Models
summary: How do I connect a language model, and choose which models a project may use?
order: 7
---

A model connection is how Functionary reaches a language model. The agent needs one to build flows, and Model blocks in your flows use one to do their work. You manage connections on the **Models** page (<kbd>:</kbd> then `models`).

## Kinds of connection

The Models page groups connections by how you pay for or run the model.

| Group | Connection | What you need |
|---|---|---|
| Use your plan | Claude | A Claude plan, signed in through the Claude command-line tool |
| Use your plan | Codex | A ChatGPT plan, signed in through the Codex command-line tool |
| Connect an API | Anthropic | An Anthropic API key |
| Connect an API | OpenAI | An OpenAI API key |
| Connect an API | OpenRouter | An OpenRouter API key, for models from many providers |
| Connect an API | Custom endpoint | The address and key of any OpenAI-compatible API |
| Run locally | Ollama | Ollama running on this machine |

<p class="todo-verify">TODO(verify): the exact sign-in steps for the Claude and Codex plan connections as a person sees them on the Models page.</p>

## Choosing models

Each connection lists the models it can reach. You choose which of them may be used, and which one is the connection's default.

You can narrow this further. Allowed models and a default model can be set for the whole workspace, for one project, or for one flow. A narrower setting overrides a wider one.

When a plan runs out of quota, a quota fallback can move work to another connection. You can set the fallback order, or turn fallback off.

## The agent's model

Home tells you when there is no model for the agent yet, and links to the Models page. You cannot start a flow until there is one.
