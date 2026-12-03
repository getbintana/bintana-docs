# Running, checking and debugging

[![The running app](assets/run.png)](assets/run.png)

## Run

`F5`, or the green **Run** button. The project opens in its own window and the
bottom panel's **Output** page says what ran, what it printed, and how it ended.

- **Stop** (`Shift+F9`) ends whichever child is running.
- A program that throws does not take the IDE with it: the error goes to
  *Output* and to a dialog with its stack.
- The program is the project, not the editor: what it reads and writes while it
  runs is explained in [Your first app](../first-app.md#5-where-everything-lives).

## Check

*Project → Check the project* reads the files without running them and fills
**Problems** (`Ctrl+Shift+M`). A row names the file, the line and the repair
when there is one; double-click it to go there.

The same check runs from a terminal:

```sh
bintana check path/to/myapp
```

*Project → Strict checks while running* makes a control or a `Record` refuse a
property its shape does not declare, so `Lbl.Txt = "x"` throws where it is
written instead of creating a property nothing reads. It is off by default and
meant for development: an application that keeps state of its own on a control
will throw under it.

## Debug

*Debug* (`Ctrl+F9`) runs the project the way **Run** does and stops where you
said. The runtime does the stopping; the IDE draws the stack, the values and
the watches in the **Debug** page.

| | |
|---|---|
| `F9` | toggle a breakpoint on the caret's line |
| `Ctrl+F9` | Debug, and Continue once stopped |
| `Ctrl+F8` | pause a running program |
| `F8` / `Shift+F8` / `Ctrl+Shift+F8` | step into / over / out |
| `Ctrl+F10` | run to the cursor |
| `Shift+F9` | stop |

A breakpoint can be more than a line: *Debug → Breakpoint…* gives it a
condition, a hit count, or a **message** instead of a stop (a logpoint, which
records the pass and keeps going). *Debug → Stop where something is thrown*
stops on every throw, caught or not.

The Debug page has the call stack, the arguments and locals of the chosen frame,
an expression box for the frame you are in, and watches that are asked again at
every stop. A value with fields opens; a field can be watched for a change.
Breakpoints and watches are kept with the project's session, not written into
the project.

See [Debugging](../ide.md#debugging) for what the runtime answers and what it
deliberately cannot do yet.

## Tests

*Project → Run tests* (`Ctrl+Shift+T`) runs the project's `tests/*Test.js`: each
class extends `Test`, each method whose name starts with `test` is one test.
The run reports failures in *Tests* with the file and line, and a test can be
run alone from the command line:

```sh
bintana test path/to/myapp Form1
```

A test project is a Bintana project of its own; it has no window unless it asks
for one. See [Validating what you wrote](https://getbintana.github.io/docs/guide/validation.html).

## The other pages

| | |
|---|---|
| **Output** | what the program printed, and the run's own line |
| **Debug** | stack, values, watches, expression box |
| **Breakpoints** | every breakpoint with its condition, count and state |
| **Problems** | what check, the compiler and the run found |
| **Tests** | the test results |
| **Data** | the database the program opened, as tables |
| **Terminal** | a shell at the project's directory |

The **Terminal** is a normal shell, not a console for the program: the program's
own output is *Output*, and `Console.WriteLine` is how it writes there.
