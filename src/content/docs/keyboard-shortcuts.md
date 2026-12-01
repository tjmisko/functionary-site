---
title: Keyboard shortcuts
summary: Which keys does Functionary answer to, and where?
order: 10
---

Functionary can be used entirely from the keyboard. Where a key below says <kbd>Cmd</kbd>, use <kbd>Ctrl</kbd> on Windows and Linux. Single-letter keys work only when the cursor is not in a text field.

## Everywhere

| Key | What it does |
|---|---|
| <kbd>:</kbd> | Open the command palette |
| <kbd>Cmd</kbd>+<kbd>K</kbd> | Open or close the command palette |

## Command palette

Type a command after <kbd>:</kbd> and press <kbd>Enter</kbd>, or type a few words to search every command. <kbd>Escape</kbd> closes the palette, as does <kbd>Backspace</kbd> when the input is empty.

| Command | What it does |
|---|---|
| `:home` | Go to Home |
| `:projects` | Go to the project list |
| `:project <name>` | Open a project by name |
| `:allruns` | Go to the Runs page (`:runs` does the same outside a flow) |
| `:models` | Go to Models |
| `:connections` | Go to Connections |
| `:security` | Go to Security |
| `:settings` | Go to Settings |
| `:docs` | Open the in-app guide |
| `:back` | Go back |
| `:help` or `:h` | List the commands |

## Home

| Key | What it does |
|---|---|
| <kbd>/</kbd> | Put the cursor in the new-flow box |
| <kbd>Enter</kbd> | Start the flow |
| <kbd>Shift</kbd>+<kbd>Enter</kbd> | New line |
| <kbd>Escape</kbd> | Leave the box |

## Agent drawer

| Key | What it does |
|---|---|
| <kbd>Enter</kbd> | Send the message, or queue it while the agent is working |
| <kbd>Shift</kbd>+<kbd>Enter</kbd> | New line |

## Project

| Key | What it does |
|---|---|
| <kbd>F2</kbd> | Rename the project |
| <kbd>Left</kbd> / <kbd>Right</kbd> | Move between project tabs, when a tab has focus |
| <kbd>Home</kbd> / <kbd>End</kbd> | Move to the first or last tab, when a tab has focus |

## Flow editor

These work in a flow's Editor view. Press <kbd>?</kbd> there to see the same list.

### Selecting and moving

| Key | What it does |
|---|---|
| Arrow keys | Move the selection to the next block in that direction |
| <kbd>Shift</kbd>+arrow keys | Add the next block in that direction to the selection |
| <kbd>Cmd</kbd>+<kbd>A</kbd> | Select every block |
| <kbd>f</kbd> | Show letters on the blocks; type a block's letters to select it |
| <kbd>g</kbd> | Move the selected blocks with the keyboard |
| <kbd>s</kbd> | Resize the selected blocks with the keyboard |
| <kbd>Escape</kbd> | Close what is open, cancel the current mode, or clear the selection |

### View

| Key | What it does |
|---|---|
| <kbd>Alt</kbd>+arrow keys | Pan the view (<kbd>Ctrl</kbd>+arrow keys on Windows and Linux) |
| <kbd>Alt</kbd>+<kbd>Shift</kbd>+arrow keys | Pan in smaller steps (<kbd>Ctrl</kbd>+<kbd>Shift</kbd> on Windows and Linux) |
| <kbd>+</kbd> or <kbd>=</kbd> | Zoom in |
| <kbd>-</kbd> | Zoom out |
| <kbd>Shift</kbd>+<kbd>F</kbd> | Fit every block in view |
| <kbd>?</kbd> | Show or hide the keyboard help |

### Blocks

| Key | What it does |
|---|---|
| <kbd>o</kbd> or <kbd>Space</kbd> | Open the selected block's settings |
| <kbd>Enter</kbd> | Open the details of the selected wire, or the selected block's settings |
| <kbd>a</kbd> | Add a block from the block library |
| <kbd>c</kbd> or <kbd>Shift</kbd>+<kbd>C</kbd> | Wire the selected block's output to another block |
| <kbd>x</kbd>, <kbd>Delete</kbd> or <kbd>Backspace</kbd> | Delete the selected blocks |
| <kbd>y</kbd> or <kbd>Cmd</kbd>+<kbd>C</kbd> | Copy the selected blocks |
| <kbd>p</kbd> or <kbd>Cmd</kbd>+<kbd>V</kbd> | Paste the copied blocks |
| <kbd>u</kbd> or <kbd>Cmd</kbd>+<kbd>Z</kbd> | Undo |
| <kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> or <kbd>Ctrl</kbd>+<kbd>R</kbd> | Redo |

### Panels

| Key | What it does |
|---|---|
| <kbd>Shift</kbd>+<kbd>A</kbd> | Open the Agent drawer |
| <kbd>n</kbd> | Show or hide the knowledge tables panel |
| <kbd>Cmd</kbd>+<kbd>O</kbd> | Open another flow |

### Editor commands

| Command | What it does |
|---|---|
| `:agent` | Open the Agent drawer |
| `:goal` | Open the flow goal |
| `:run` | Start a Test of the flow |
| `:write`, `:w` or `:save` | Confirm the flow is saved; edits save as you go |
| `:rename <name>` | Rename the flow |
| `:open <name>`, `:edit`, `:e` or `:o` | Open another flow |
| `:quit` or `:q` | Close the flow, or the open block settings |
| `:undo` / `:redo` | Undo or redo |
| `:keys` | Show the keyboard help |
| `:arrange <1-5>` | Arrange the selected blocks; without a number it opens the layout menu |
| `:editor` or `:canvas` | Switch to the Editor view |
| `:data` | Switch to the flow's Data view |
| `:runs` | Switch to the flow's Runs view |
| `:delete` | Delete the flow, after you confirm |
