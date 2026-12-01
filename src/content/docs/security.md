---
title: Security
summary: What can a flow read and change, and who decides?
order: 9
---

A flow can reach only what you have given it: folders you granted, accounts you connected, models you allowed and its project's knowledge base. Workspace-wide security lives on the **Security** page (<kbd>:</kbd> then `security`). It has three sections.

## Folders flows may use

You grant a folder on this machine once. Flows and the agent can then read it, and write to it if you chose **Read and write** rather than **Read only**. They cannot reach a folder that has not been granted.

To grant one, enter the folder's path, choose the access, and press **Grant folder**. Only an owner or an admin of the workspace can grant folders.

<p class="todo-verify">TODO(verify): the Security page says owners and admins can grant folders; the agent's own guidance says only the owner can. Confirm which the server enforces.</p>

Inside a granted folder you can hide files from one project. That setting is on the project's own **Security** tab.

## Workspace policy

The workspace policy says who may do what in the workspace, and how strictly flows are sandboxed. Only the workspace owner can change it.

## Audit log

The audit log is a record of what happened in the workspace.

<p class="todo-verify">TODO(verify): which events the audit log records.</p>

## What a Test can change

A Test reads and computes but holds back every effect on the outside world: writing files, writing to the knowledge base, sending notifications and email. Use a Test whenever a wrong result would land somewhere that matters. See [Running and checking results](/docs/running/).

## Secrets

Secrets are stored values, such as API keys, that a flow refers to by name as `@NAME`. You manage them under **Settings**, in **Secrets**. Their values are never shown after you save them.
