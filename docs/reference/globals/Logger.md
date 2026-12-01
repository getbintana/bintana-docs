# Logger

What a program writes down for itself.

`Logger.Debug`, `Info`, `Warning`, `Error` — arguments joined with a space, like
[`Console.WriteLine`](Console.md). **This is what `console` used to be**, and `console` is not part of this
language.

## Every member

| | | |
|---|---|---|
| `Debug(…)` | the detail that is only interesting when something is wrong | [the four levels](#the-four-levels) |
| `Error(…)` | what failed | [the four levels](#the-four-levels) |
| `Handler` | assign `(level, text) => …` to take every line over completely -- a panel, a file of the program's own format | [where it goes](#where-it-goes) |
| `Info(…)` | what the program did | [the four levels](#the-four-levels) |
| `Level` | the floor — lines below it are dropped, which is how a program ships with its `Debug` lines still in it | [the four levels](#the-four-levels) |
| `Target` | where the lines are written | [where it goes](#where-it-goes) |
| `Warning(…)` | what it did not like but carried on through | [the four levels](#the-four-levels) |

## The four levels

| | |
|---|---|
| `Debug(…)` | the detail that is only interesting when something is wrong |
| `Info(…)` | what the program did |
| `Warning(…)` | what it did not like but carried on through |
| `Error(…)` | what failed |
| `Level` | the floor — lines below it are dropped, which is how a program ships with its `Debug` lines still in it |

All four join their arguments with a space, like `Console.WriteLine`.

## Where it goes

| | |
|---|---|
| `Target` | where the lines are written: `"Terminal"` (the default, and stdout/stderr under it), `"Journal"` on Linux or `"EventLog"` on Windows where the platform has one, or **a file path** — opened in append mode and flushed per line, and it reads back as the path. Writing to the Event Log needs no administrator; run `bintana --register-event-source` once from an elevated prompt so the viewer can describe the events instead of showing their raw data |
| `Handler` | assign `(level, text) => …` to take every line over completely -- a panel, a file of the program's own format; `null` (the default) gives the lines back to `Target`. `level` is `"Debug"`, `"Info"`, `"Warning"` or `"Error"`. A handler that throws is reported once on stderr, and a line it logs itself does not come back to it |

A target that cannot be opened — a path in a directory that is not there — is
**refused**, and the target it had stands. `Logger.Target = "Terminal"` closes
the file and gives the streams back.

**On Windows, `"EventLog"` is the Application log**, where `eventvwr.exe` shows
it under *Windows Logs*: `Debug` and `Info` are Information, `Warning` is
Warning and `Error` is Error, and the line is the event's message. Writing needs
no administrator. Run `bintana --register-event-source` once from an elevated
prompt so the source has a message table and the viewer describes each event;
without it the event is still recorded with its data, and the viewer says the
description cannot be found. On Linux the word is refused, as `"Journal"` is on
Windows — the other platform's log is not a file name.

## A log is not a message

This is for the program's own record: what it tried, what it found, what it gave
up on. What the **user** must be told is
[`Message`](Message.md), and what the user is *watching* belongs in a pane of the
window — a read-only [`TextEditor`](../widgets/TextEditor.md) fed from a
`Handler` is the shape, and it is what the IDE's own log is.

## What goes wrong

- **`console.log` is not a function.** It is not part of the language: `Console.WriteLine`
  for the program's output, `Logger` for its diagnosis.
- **Nothing appeared.** `Level` is above the call being made.
- **A handler swallowed everything.** Assigning `Handler` replaces the
  destination; write to the old one too if both are wanted.

## See also

[`Message`](Message.md) · [`TextEditor`](../widgets/TextEditor.md) ·
[`Exec`](Exec.md)
