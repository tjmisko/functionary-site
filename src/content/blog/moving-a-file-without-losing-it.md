---
type: note
title: "Moving a file without ever losing it"
dek: "Sorting a Downloads folder showed that our blocks couldn't move a file safely. The design we arrived at borrows from HTTP's If-Match."
date: 2026-08-22
draft: false
---

One of our dogfooding tasks was sorting a Downloads folder: list the files, work out what each one is, rename it, move it. On the fifth attempt the agent laid out a clean four-step sketch on the canvas and then ran out of its build budget. That was the small finding.

The bigger one was that the blocks for the job didn't exist. The file source read every file's contents when we only wanted a listing. The Loop block copied an array from one field to another and never invoked anything. The Write block overwrote whatever was there and returned no receipt. Twice the agent also claimed, wrongly, that the files were already preserved byte for byte, and used that to drop a checksum step we had asked for.

We spent the interview that followed designing a Move File block. Tristan's non-negotiable was never silently delete. An unchanged mtime says nothing about the next write. So the mover treats the version that was analysed as a precondition, much like an If-Match header on an HTTP request. If the live file is still that version at commit time, it moves. If it changed once and then settled, it gets analysed again, once. If it keeps changing, the analysed copy is written to a new name and the source stays where it is, or the item is deferred.

Each file ends as Moved, Copied (source changed), Deferred or Conflict, and its receipt says which.
