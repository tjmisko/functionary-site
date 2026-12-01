---
title: Reading and editing a flow
summary: How do I read what a flow does, and change it myself?
order: 4
---

A flow's **Editor** view draws the flow as blocks joined by wires. Each wire carries one block's output into the next block. You can follow the process along the wires, open any block, and change it yourself or ask the agent to.

## Moving around

The editor is built for the keyboard. The arrow keys move the selection from block to block, and <kbd>f</kbd> shows a letter on every block so you can jump to one by typing its letters. <kbd>Shift</kbd>+<kbd>F</kbd> fits the whole flow in view, and <kbd>+</kbd> and <kbd>-</kbd> zoom. Press <kbd>?</kbd> in the editor for the full list, or see [Keyboard shortcuts](/docs/keyboard-shortcuts/).

You can also use the mouse to select, drag and pan.

## Reading a block

Open the selected block with <kbd>o</kbd> or <kbd>Space</kbd>. The block's settings open in a panel over the editor. Settings are specific to the kind of block: a Filter has its condition, a Model call has the instructions and the fields it must fill, a source has what it reads.

After a run, each block also shows its result, so you can see what it produced without opening the run.

Problems the editor finds, such as a required setting that is empty, show as a mark on the block. Hover it to read each problem.

## Changing a flow

- Change a setting in the block's panel. Edits are saved as you make them.
- Press <kbd>a</kbd> to add a block from the block library.
- Press <kbd>c</kbd> to wire the selected block's output to another block.
- Press <kbd>x</kbd> or <kbd>Delete</kbd> to delete the selected blocks.
- Press <kbd>u</kbd> or <kbd>Cmd</kbd>+<kbd>Z</kbd> (<kbd>Ctrl</kbd>+<kbd>Z</kbd> on Windows and Linux) to undo.

Or tell the agent what to change. It edits the same flow you are looking at, and you see each change as it makes it.

## Edit history

Every saved change makes a new revision of the flow. The **Edit history** panel lists the revisions, newest first. It is in the command palette as "Toggle edit history".

## Knowledge tables beside the flow

Press <kbd>n</kbd> to open the knowledge tables panel. It shows the tables in the project's knowledge base that this flow reads or writes.

<p class="todo-verify">TODO(verify): what the knowledge tables panel shows and lets you do in the current editor.</p>

## Leaving the editor

Press <kbd>:</kbd> and type `q` to close the flow and return to its project.
