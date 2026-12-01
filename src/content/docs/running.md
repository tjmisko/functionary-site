---
title: Running and checking results
summary: How do I run a flow safely, and how do I see what a run did?
order: 5
---

You run a flow from its editor with **Test** or **Run**. Every run is recorded, and you can open it later to see what each block received and returned.

## Test and Run

A **Test** does all the reading and computing but holds back every effect on the outside world. Files are not written, the knowledge base is not changed, notifications are not sent, and an email block records a dry-run receipt instead of sending.

A **Run** does everything, effects included.

Start with a Test. Move to a Run once the results look right.

A flow with errors does not start. Fix what the editor reports first, or ask the agent to.

## What a run records

Each run records:

- the revision of the flow it ran, and the revisions of the tables it read;
- every block's settings, input and result;
- a receipt for every model call, and for every effect such as a sent email.

Recorded results are reused. If a run is interrupted, it continues from its record instead of starting over, and an effect it already performed is not repeated.

## Watching a run

While a run is going, its blocks change state in the editor as they start, finish or fail. The run panel lists:

- **Needs you**: anything the run is waiting on a person for, such as a review.
- **Blocks**: each block and how it ended.
- **Limits**: any limit the run reached.
- **Results**: what the flow produced.

## Reviews

A Review block pauses the run until a person answers it. You approve the item, edit it before it goes on, or reject it. Only a person can answer a review; the agent cannot.

## Finding past runs

- A flow's **Runs** view lists that flow's runs.
- A project's **Runs** tab lists the runs of all its flows.
- The **Runs** page (<kbd>:</kbd> then `allruns`) shows the latest run of every flow, newest first.

Opening a run shows the flow with that run's results on each block, and the run panel beside it. If the flow has changed since the run, the run view draws it in its current shape and says so.
