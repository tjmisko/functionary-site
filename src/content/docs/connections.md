---
title: Connections
summary: How do I let a flow read from or write to an outside account such as Gmail or Google Sheets?
order: 8
---

A connection is an outside account that your flows may use. Model providers are not connections in this sense; they live on the [Models](/docs/models/) page. You manage connections on the **Connections** page (<kbd>:</kbd> then `connections`).

## Add a connection

1. Open **Connections** and press **Add connection**.
2. Pick the service and give the connection a name you will recognise.
3. For a Google account, choose what flows may do with it: **Read only**, **Read and write**, or **Custom** to pick individual permissions.
4. Sign in with the service in the window that opens.

The connection then appears in the list, named for the account it signed in as. You can reconnect it later to change its permissions.

## What a connection lets a flow do

Blocks that use a Google account include:

- **Gmail**: search a mailbox, read a thread or a message, send an email, save a draft, add or remove labels.
- **Google Drive**: list a folder, read a file (PDF, Word, Google Docs, Sheets and Slides are converted to text).
- **Google Docs**: read a document, create one, append to one, find and replace in one.
- **Google Sheets**: read a range as a table, append rows, write a table into a range.

Blocks that send or change something return a receipt that the run records. In a Test these effects are held back.

<p class="todo-verify">TODO(verify): which services besides Google the Add connection list offers. The list comes from the server.</p>
