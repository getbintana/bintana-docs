# Your first Bintana app

Five minutes, in the IDE, no code written by hand except one class.
What you build is a window with a field, a button, and a greeting —
the same shape as [`examples/hello`](https://github.com/getbintana/bintana/tree/main/examples/hello), minus its extras.

## 1. New project

`Ctrl+Shift+N`, name it, pick a folder. Keep the id it proposes
(`io.github.you.MyApp`) or write your own: every application needs one, since
its settings and data are kept under it.

[![The New project dialog](ide/assets/new-project.png)](ide/assets/new-project.png)

*Name, id, description and folder — the IDE writes the project's first form.*

The IDE creates the shape every project has:

```
myapp/
  project.btp      what to run: `startup` names the class to open
  forms/Form1.form  the window: a widget tree, in JSON
  forms/Form1.js    its behaviour: one class
```

`Form1` is already open in the designer: an empty window.

## 2. Draw the window

From the palette, drop a `Label`, a `TextBox` and a `Button` onto the form.
In the property grid:

- `Label1.Text = "Your name:"`
- `Button1.Text = "Greet"`

Positions and sizes belong in the `.form` — that is what the designer writes.
Nothing in the `.js` will name a coordinate.

[![The designer with Button1 selected](ide/assets/designer-tutorial.png)](ide/assets/designer-tutorial.png)

*The form with `Button1` selected, and its properties at the right. Everything
you see is what the `.form` will say.*

## 3. Answer the button

Double-click `Button1`. The IDE opens `Form1.js` with the handler it will call,
named after what raises it. The whole file is three methods:

```js
class Form1 extends Form {
    Form_Open() {
        TextBox1.SetFocus();
    }

    Button1_Click() {
        let name = TextBox1.Text.trim();
        if (!name) {
            Message.Warning("Type a name first.");
            return;
        }
        Message.Info("Hello {0}!", name);
    }

    TextBox1_Activate() {
        this.Button1_Click();
    }
}
```

`Form_Open` is the first moment the controls exist. `Button1_Click` is the
handler; `TextBox1_Activate` makes Enter in the field do what the button does.
The name *is* the wiring: `Button1_Click`, `TextBox1_Change`, `Form_Open`.
Nothing is registered, there is no `addEventListener`.

[![Form1.js with the handler](ide/assets/code-tutorial.png)](ide/assets/code-tutorial.png)

*The class, its outline at the right, and the handler connected by its name.*

`Message.Info` owns its text position, so the literal with `{0}` holes is
what the translator sees — and never a template literal in it, which would
arrive already filled in and no catalogue could match. `Message` shows and
returns: it does not block, and there is no answer. A question that needs
one is a form of your own.

## 4. Run it

`F5`, or the green **Run** button. The project opens in its own window; the
**Output** page in the IDE says what ran and what it printed. Type a name and
press **Greet** — or Enter, since `TextBox1_Activate` calls the same method.

[![The running app with a name typed](ide/assets/run.png)](ide/assets/run.png)

*The same form, running, with focus in the field.*

[![The greeting message](ide/assets/message.png)](ide/assets/message.png)

*`Message.Info` shows the greeting and returns; there is nothing to await.*

Try it empty to meet the `Warning`. A throw would not close the window either:
it goes to *Output* and to a dialog with its stack.

## 5. Where everything lives

- **Layout** in `Form1.form` (what the designer drew).
- **Behaviour** in `Form1.js` (what you wrote).
- **Text a person reads** in the `.form` needs nothing; text built at
  runtime goes through `Message`'s `{0}` holes or `Locale.Text`.

### Where the program's own files go

The project folder is the program, not its data: it is what you hand to
somebody, export, and package. What the program reads and writes while it runs
goes by what it is:

| what | where | |
|---|---|---|
| a file the project brings — an image, a template, reference data | `Path.Join(Application.Directory, "…")` | travels with the program |
| what the program makes and keeps — a database, a saved document | `Path.Join(Application.DataDirectory, "…")` | `~/.local/share/<id>`, `%LOCALAPPDATA%\<id>` on Windows |
| what can be made again — thumbnails, a downloaded copy | `Path.Join(Application.CacheDirectory, "…")` | a backup skips it |
| a setting a person chose | `Settings.Set(…)` | in `Application.ConfigDirectory` |

**Never a bare relative path.** `Database.Sqlite("clients.db")` is relative to
the folder the program was *started from*, and that is a different folder
every time:

| started by | a relative path lands in |
|---|---|
| Run, in the IDE | the project folder — so it is packaged with the program |
| the Start Menu, after the Windows installer | the installation folder — replaced by the next update, deleted by the uninstaller |
| a desktop menu entry on Linux | usually the user's home |

It works while you try it and loses the data once it is installed. The
installer and `tools/pack` name every database they carry
(`carries: clients.db`), which is how one left in the project by a Run is
caught before it ships.

**Shipping a database on purpose** is ordinary — keep it in the project, in a
folder of its own, and choose by whether the program changes it:

```js
/* Reference data the program only reads: in place, so an update brings the
 * new one. */
const prices = Database.Sqlite(Path.Join(Application.Directory, "data", "prices.db"));

/* A starting copy the program then changes: copied the first time, and the
 * copy is the one it writes. The installed one is never written. */
const mine = Path.Join(Application.DataDirectory, "clients.db");
if (!File.Exists(mine))
    File.Copy(Path.Join(Application.Directory, "data", "clients.db"), mine);
const db = Database.Sqlite(mine);
```

## 6. Put it in your menu

*Project → Install as user application…* writes one `.desktop` file under
`~/.local/share/applications` pointing at this runtime and this project, with
the name and the icon you choose. The app appears in the desktop's menu for
this user — no root, no package — and the same dialog removes it. See
[installing it in the menu](ide.md#installing-it-in-the-menu), and
[The project](ide/project.md#export-and-package) for Flatpak and the Windows
installer.

## The finished app

You have a form whose layout is a file, whose behaviour is a class, and whose
text is a literal. The three files are the whole program:

- `project.btp` — the id, the startup form and the sources.
- `Form1.form` — the widget tree the designer wrote.
- `Form1.js` — the class above.

That is the shape of every Bintana application, from this window to
[Bintana Draw](https://github.com/getbintana/bintana-draw) or
[Bintana Project](https://github.com/getbintana/bintana-project).

The finished project is
[`tools/first-app`](https://github.com/getbintana/bintana-docs/tree/main/tools/first-app)
in this documentation repository, if you want to compare it with yours.

## Next

- **[Using the IDE](ide/index.md)** — the window, the designer, code and the
  debugger, in more detail.
- [`examples/hello`](https://github.com/getbintana/bintana/tree/main/examples/hello):
  this same app with a check box (reading `Active`), an `About` component of its
  own, and `po/es.po` — run it with `LANGUAGE=es` to see the greeting translated.
- [The reference](reference/README.md): one page per control and per global,
  for the person at the IDE — press F1 over anything.
- [The guide](https://getbintana.github.io/docs/guide/project.html): the twelve chapters that follow this one.
