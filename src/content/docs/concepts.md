---
title: Concepts
summary: What do project, flow, block, run, knowledge base, agent and review mean in Functionary?
order: 2
---

These are the words the rest of the docs use. Each one names something you can see in the app.

## Project

A project is the place for one area of work. It holds flows, the data those flows read and write, and the record of every run. A project's pages are Overview, Flows, Planning, Data, Runs, Monitoring and Security.

Starting a flow from Home creates a new project for it.

## Flow

A flow is a process written down as a fixed series of steps. It says where its input comes from, what is done to each item, what is checked, and where the results go. A flow is saved as a file with a revision history, and the same flow can be run again and again.

Each flow has three views: **Editor** (the steps and their settings), **Data** (the tables the flow uses) and **Runs** (its run history).

## Block

A block is one step in a flow. Each block does one kind of thing and has its own settings, which you can read and change. Blocks fall into a few groups:

- **Sources** read input: a file from a folder you granted, a web page, an uploaded document, a saved table, a search, or an account such as Gmail or Google Drive.
- **Table steps** reshape data: filter rows, sort, choose columns, add columns, join two tables, stack them, summarize them.
- **Model calls** ask a language model to fill in named fields, such as a category, a date or a summary, for one item at a time.
- **Loops** repeat a group of blocks. The most common is a Map, which runs the same blocks once for every row of a table.
- **Checks** test a value: that it fits a schema, that a quoted passage really appears in its source, or that a grade meets a rubric.
- **Reviews** pause the run until a person approves or edits what is about to happen.
- **Outputs** send the results somewhere: a file in a granted folder, a table in the knowledge base, a notification, or an account such as Gmail or Google Sheets.

## Run

A run is one execution of a flow. Functionary records every run: which revision of the flow ran, which data it read, what each block was given and what it returned. Every model call leaves a receipt.

There are two ways to run a flow. A **Test** does the reading and computing but holds back anything that would change the outside world, such as writing a file or sending an email. A **Run** does everything, effects included.

## Knowledge base

The knowledge base is the project's stored data. It holds tables, documents, lists and records, each with a name. Flows read from it and write to it, and every write makes a new revision, so a run can say exactly which version of a table it used. You see it on the project's **Data** page.

## The agent

The agent is the assistant that builds and changes flows for you. You describe the work in plain words. The agent places blocks and fills in their settings, and you watch the flow take shape. It asks you when it needs something only you can decide, such as which folder to read.

The agent writes the flow. A separate runtime executes it, block by block, in the order the flow sets. The agent is not part of a run unless the flow itself contains an Agent block.

## Review

A review is a point in a flow where a person decides. A Review block stops the run and waits until someone approves the item or edits it. Reviews go before anything that cannot be taken back, such as sending an email or moving a file.
