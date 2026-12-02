# Console

The terminal the program was started from: its three streams, and what they
are connected to.

```js
const name = Console.ReadLine();             // a line typed, or piped in
const all  = Console.ReadAll();              // a filter's whole input
Console.Write("Saving… ");                   // stdout, no newline
Console.Error("no such file:", path);        // stderr, no prefix
Console.Status(`${done} of ${total}`);       // one line, rewritten in place
if (Console.OutputIsTerminal) …                    // a person, or a pipe?
```

**Two things, not one.** `Console` is the program talking to the terminal: its
output (`WriteLine` for a line, `Write` without the newline), what it tells the
person there (`Error`, `Status`), what it reads, and the facts that decide
whether a progress line or a colour make sense. [`Logger`](Logger.md) is the
diagnosis: a level, a prefix, a target that may be the journal or a file. The
bare `print` this runtime started with is `WriteLine` now; a program that still
calls it is told so, by name, in the `ReferenceError`. The widget
[`Terminal`](../widgets/Terminal.md) is the other side of the word: a terminal
*inside* a window.

## Every member

| | | |
|---|---|---|
| `WriteLine(...values)` | the values, joined by a space, as **one line of the program's output** on stdout -- the answer it was run for | [writing](#writing) |
| `Write(...values)` | the values, joined by a space, to stdout **with no newline**: a prompt before `ReadLine`, or a line built in pieces | [writing](#writing) |
| `Error(...values)` | one line to stderr, **with no level and no prefix**: the usage of a command, *no such file* | [writing](#writing) |
| `ReadLine()` | the next line of stdin, without its line ending, or `null` when the input is over | [reading](#reading) |
| `ReadAll()` | everything stdin will ever send, as text -- what a filter reads (`cat data.csv | bintana tool`). On a terminal it waits for the end of the input: Ctrl+D, or Ctrl+Z and Enter on Windows | [reading](#reading) |
| `ReadSecret([prompt])` | a line typed **without being shown** | [reading](#reading) |
| `Status([...values])` | one line on stderr that is **rewritten in place** -- progress, a count -- cut to the terminal's width | [the status line](#the-status-line) |
| `Style(text, style)` | `text` with `style` -- words among `bold` `dim` `italic` `underline` and `black` `red` `green` `yellow` `blue` `magenta` `cyan` `white`, as `"bold red"` -- when `Colors` is true, and `text` as it was when not | [style](#style) |
| `OutputIsTerminal` (ro) | whether stdout is a terminal: a person reading, rather than a pipe or a file | [what it is connected to](#what-it-is-connected-to) |
| `InputIsTerminal` (ro) | whether stdin is a terminal -- somebody to ask -- rather than a pipe or a file to read | [what it is connected to](#what-it-is-connected-to) |
| `ErrorIsTerminal` (ro) | whether stderr is a terminal, which is where `Status` draws | [what it is connected to](#what-it-is-connected-to) |
| `Width` (ro) | the terminal's columns, asked each time (a window can be resized), or `0` when no stream is a terminal | [what it is connected to](#what-it-is-connected-to) |
| `Colors` (ro) | whether `Style` draws: stdout and stderr are both terminals, `NO_COLOR` is not set and the terminal is not `dumb` | [style](#style) |

## Writing

| | |
|---|---|
| `WriteLine(...values)` | the values, joined by a space, as **one line of the program's output** on stdout -- the answer it was run for. A `Status` line is taken off and drawn again under it. What `print` was, before there was a `Console` to put it in |
| `Write(...values)` | the values, joined by a space, to stdout **with no newline**: a prompt before `ReadLine`, or a line built in pieces. `WriteLine` is the whole line |
| `Error(...values)` | one line to stderr, **with no level and no prefix**: the usage of a command, *no such file*. What a person reads when the program could not do what was asked -- `Logger.Error` is the diagnosis, with a level and a target that may be a journal |

They join their values with a space, as `Logger` does, and they go through the
same C library streams `Logger` writes to, flushed at once -- so
the order the program wrote in is the order a pipe or a terminal sees.

**`Error` is for a person, `Logger.Error` for whoever supervises the program.**
`bintana tool` with a missing argument says its usage with `Console.Error` and
ends with `Application.Quit(2)`; a request that failed in a server is a
`Logger.Error`, which may be going to the journal.

## Reading

| | |
|---|---|
| `ReadLine()` | the next line of stdin, without its line ending, or `null` when the input is over. **It waits**: right for a tool with a `main`, a frozen window anywhere else. Text that is not UTF-8 arrives with U+FFFD in it |
| `ReadAll()` | everything stdin will ever send, as text -- what a filter reads (`cat data.csv \| bintana tool`) | bintana tool`). On a terminal it waits for the end of the input: Ctrl+D, or Ctrl+Z and Enter on Windows |
| `ReadSecret([prompt])` | a line typed **without being shown**: `prompt` goes to stderr, the terminal's echo is off until Enter, and the answer is the line, or `null` when the input is over. From a pipe it is an ordinary line, so a script can still answer it |

```js
function Main() {
    // `cat expenses.csv | bintana tool` or `bintana tool expenses.csv`
    const text = Application.Arguments[0] ? File.Load(Application.Arguments[0])
                                          : Console.ReadAll();
    …
}
```

**Reading waits** until the input has a line, or is over -- as `Exec.Wait`
waits for a child. That is what a tool with a `main` wants, and a frozen window
in a program with one. A terminal's input ends with **Ctrl+D**, or **Ctrl+Z and
Enter** on Windows. `ReadLine` takes the line ending off (`\n` or `\r\n`);
`ReadAll` answers what came, as it came. Bytes that are not UTF-8 arrive as
U+FFFD rather than as whatever the engine would make of them.

`ReadSecret` writes its prompt to **stderr**, as `getpass(3)` writes to the
terminal, so a program whose output is piped still asks on the screen; the echo
is off until Enter, and the Enter is written for it. From a pipe it reads an
ordinary line, so a script can still answer it.

## The status line

| | |
|---|---|
| `Status([...values])` | one line on stderr that is **rewritten in place** -- progress, a count -- cut to the terminal's width; `Status()` takes it away. Drawn only while stderr is a terminal, so a pipe or a file gets nothing, and kept under whatever `WriteLine`, `Write` or `Logger` writes meanwhile |

```js
for (let i = 0; i < files.length; i++) {
    Console.Status(`${i + 1} of ${files.length}: ${Path.Name(files[i])}`);
    work(files[i]);
}
Console.Status();
Console.WriteLine(`${files.length} files`);
```

**On stderr**, the way `curl` and `ffmpeg` keep their progress there: `tool >
out.txt` still shows it and the file gets none of it. **Drawn only while stderr
is a terminal**, so calling it on every step costs a pipe nothing. It is **cut to
one column less than the terminal's width**, because a line that wraps cannot be
rewritten, and a newline or a tab in it becomes a space.

**It stays under what is written.** `WriteLine`, `Write`, `Error` and `Logger`
(on the terminal) take the status line off before their line and draw it again
under it, so a log scrolls past above a progress line instead of being written
over it. A status line left when the program ends is erased.

## Style

| | |
|---|---|
| `Style(text, style)` | `text` with `style` -- words among `bold` `dim` `italic` `underline` and `black` `red` `green` `yellow` `blue` `magenta` `cyan` `white`, as `"bold red"` -- when `Colors` is true, and `text` as it was when not. A word it does not know is refused either way |
| `Colors` (ro) | whether `Style` draws: stdout and stderr are both terminals, `NO_COLOR` is not set and the terminal is not `dumb`. Both, so that a style never lands in a file whichever stream a styled line is written to |

**Both streams**, so a styled line never lands in a file whichever of the two it
is written to: `tool > out.txt` writes plain text. `NO_COLOR` (any value but
empty) and `TERM=dumb` turn it off too, as [no-color.org](https://no-color.org)
asks. A word `Style` does not know is refused **even when nothing would be
drawn**, so a misspelt colour is found on the developer's terminal and not on
the first one that has colour. On Windows the console's virtual-terminal mode is
asked for once; a console that refuses it is one without `Colors`.

## What it is connected to

| | |
|---|---|
| `OutputIsTerminal` (ro) | whether stdout is a terminal: a person reading, rather than a pipe or a file. What decides whether output can be decorated |
| `InputIsTerminal` (ro) | whether stdin is a terminal -- somebody to ask -- rather than a pipe or a file to read |
| `ErrorIsTerminal` (ro) | whether stderr is a terminal, which is where `Status` draws |
| `Width` (ro) | the terminal's columns, asked each time (a window can be resized), or `0` when no stream is a terminal |

Each is asked when it is read, so a window resized between two reads answers
the new `Width`.

## What goes wrong

- **A window froze.** `ReadLine`/`ReadAll` wait for input, and a program
  started from the desktop has none that will ever come. Read stdin in a tool
  with a `main`.
- **The status line never shows.** stderr is not a terminal: a `2>` redirect,
  or a run from the IDE or another program. That is the design: a progress line
  is for a person at a terminal.
- **Colour in a terminal but not in a log.** `Colors` wants both stdout and
  stderr to be terminals; one redirected is plain on purpose.
- **A character typed shows in `ReadSecret`.** The input is not a terminal --
  a pipe, or an IDE's run pane -- and there is no echo to turn off.

## See also

[`Logger`](Logger.md) · [`Exec`](Exec.md) · [`Application`](Application.md) ·
[`Terminal`](../widgets/Terminal.md)
