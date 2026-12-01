---
title: Data and the knowledge base
summary: Where does a project keep its data, and how do flows read and write it?
order: 6
---

Each project has a knowledge base: its stored tables, documents, lists and records. You see it on the project's **Data** page. A flow's own **Data** view shows only the items that flow uses.

## What the Data page shows

The Data page sorts items into **Tables**, **Documents**, **Lists & records**, **Atoms** and **Run observations**. An atom is one short note, the smallest piece the knowledge base stores. Run observations are notes left after runs about how the work went.

You can search across names, fields and atoms, and filter by where an item came from: **Uploaded**, **Added directly** or **Defined in flows**.

## Adding data yourself

- **Upload files** to add documents from your computer.
- **Create file** to write a new document in place.
- **Add atom** to add one note by hand. It is also in the command palette.

## How flows use the knowledge base

A source block reads a saved table at a fixed revision, so the run records exactly which version it used. An uploaded document is read by its fingerprint, so a run always reads the same bytes.

A knowledge write commits one or more named tables to the knowledge base as one new revision. A Test holds knowledge writes back, like every other effect.

## Data outside the knowledge base

Flows can also read files in folders you granted (see [Security](/docs/security/)), web pages by address, and accounts you connected (see [Connections](/docs/connections/)). A table can be read from a CSV file in a granted folder as well as from the knowledge base.
