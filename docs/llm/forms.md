# Forms

## project.btp

```json
{
  "name": "Notes",
  "id": "io.github.you.Notes",
  "version": "1.0",
  "startup": "MainForm",
  "sources": ["Util.js", "AskName.js", "MainForm.js"],
  "description": "optional, free text"
}
```

| Key | Meaning |
|---|---|
| `name` | `Application.Name`: what the program is called. It names no folder -- the `id` does |
| `id` | reverse-DNS identity, **required for a project that runs** (one with `startup` or `main`): without it the runtime refuses to start the project, exits `2` and says what to add (`"id": "io.github.you.App"`); `bintana check` reports `declares no id`. A library (neither key) needs none. `Application.Id` reads it back. It names the settings and data folders, `~/.config/<id>` (`Application.ConfigDirectory`), `~/.local/share/<id>` (`Application.DataDirectory`) and `~/.cache/<id>` (`Application.CacheDirectory`), and it is the window's class (`GtkApplication`'s application id, and the program name X11's `WM_CLASS` is built from) and the name the project's `<id>.metainfo.xml` and a package carry. A value that is not a string, or not an application id (at least one dot, no element starting with a digit) stops the program when the project loads |
| `version` | free text, optional. `Application.Version` reads it back; `""` when absent. **Not** the runtime's version, which is `Runtime.Version` |
| `startup` | the class instantiated and shown at launch. A `Form` subclass |
| `main` | a **function** to call instead, for a tool with no window. Excludes `startup` |
| `singleInstance` | `true` makes a second run of the project **hand its arguments to the first and exit `0`**, raising the first's window, instead of opening another. Optional, default `false`. It **needs an `id`** (the name the instances find each other by on the session bus) and a value that is not `true` or `false` **stops the program when the project loads**. The first instance hears it in `Application.OnSecondInstance(args, directory)`. With no session bus there is only ever one process, as before |
| `privileged` | project directories under this one that `Privilege.Run`/`Privilege.Wait` may run elevated. Each must be a `main` project; a window is refused. Default none |
| `sources` | the `.js` files to evaluate, **in this order**, as paths relative to the project; an absolute path is read as it is |
| `uses` | libraries of shared classes, by name (`["charts"]`). **A new form project created in the IDE starts with `["dialog"]`**, the two questions every program asks and its about box (see [`dialog.md`](dialog.md)) — a default and not a requirement, and a project with a `main` does not get one because it has no display to put a window on. Their `.js` loads before yours and their forms are found like yours, so a `.form` may use their classes. A library may also carry native code (`<name>/<name>.so`), which is loaded before its `.js` — see `docs/plugins.md` in the runtime's own documentation. A name that is not installed stops the program and says where it looked |
| `description` | free text; the runtime ignores it |
| `accessibility` | IDE only: how loudly it says a control cannot be named to a screen reader -- `"warning"` (default), `"info"` or `"off"`, one word for every rule. The runtime ignores it |

Without `sources`, every `.js` under the project is loaded, subdirectories
included, sorted by path. An empty list means the same as no list.

**A source can choose its platform in its filename**: `Foo.linux.js`,
`Foo.windows.js` and `Foo.macos.js` are alternatives for `Foo.js`. Only the
running build's variant is read, others are not compiled at all; a plain `Foo.js`
is the fallback, and is not loaded when its host variant exists beside it. A
`sources` (or a library's `worker`) list may name the logical file or the
variants: the host's loads once and the rest are skipped. `import { X } from
"./Foo.js"` takes the host's variant too; importing another platform's file, or
`./Foo.js` from inside `Foo.linux.js`, is an error -- what the variants share goes
in a file of another name.
`Environment.Platform` answers the tag (`"linux"`, `"windows"`, `"macos"`);
`bintana check` and the IDE read only the running platform's variant too. The
same rule applies to a library's `.js` and to a library's `worker` list.

**Declare `sources` whenever one class extends another of the same project** —
including every dialog that extends `Form`, if you want a load order you can
reason about. A class whose file is never evaluated does not exist, and the
symptom is a `ReferenceError` from the loader with no other clue.

**`sources` evaluates code and nothing else.** Everything a project *finds* is
resolved against the directory being run: a class's `.form` is looked for under
that directory, and `Application.Directory` is that directory. So listing
`"../MainForm.js"` gets you the class and not its window — the `.form` is not
found, every control the class names is `undefined`, and **nothing says so**, because a
form with no `.form` is legal and built from code. A second project that drives an
application has to bring the `.form` and the data files with it, by copy or by
symlink. See [validation.md](https://github.com/getbintana/bintana-llm/blob/main/docs/llm/validation.md#2-make-it-check-itself).

### A tool with no window

```json
{ "name": "report", "id": "io.github.you.Report", "main": "Main" }
```

`main` names a function, called once with no arguments after the sources load.
**GTK is never initialised**: no display is needed, which is what makes this the
right shape for something run over ssh, from a hook, or in CI. `new Form()` in
such a project is an error. **It can still draw a document**: no widget, but
[`Drawing`](library.md#drawing) writes a PNG or a PDF with a painter of its own,
and `ReportDocument` and `ChartDocument` (in `report` and `charts`) draw through
it.

The program ends when nothing is owed an answer — no child running, no timer
armed, no file watched. `Application.Quit(code)` ends it with a status.

## The .form file

Pure JSON. The loader knows no control in particular: it applies each entry of
`properties` as an ordinary assignment, through the widget's real setter.

```json
{
  "format": "bintana-form/1",
  "class": "MainForm",
  "properties": { "Text": "Notes", "Width": 640, "Height": 420 },
  "menus": [ … ],
  "children": [
    { "type": "TextBox", "name": "TxtName",
      "properties": { "X": 12, "Y": 12, "Width": 300, "Height": 34,
                      "HAlign": "Fill", "Placeholder": "Search…" } },
    { "type": "Panel", "name": "Toolbar",
      "properties": { "X": 0, "Y": 0, "Width": 640, "Height": 44,
                      "Arrangement": "Horizontal", "Spacing": 6,
                      "Style": "toolbar", "HAlign": "Fill" },
      "children": [
        { "type": "Button", "name": "BtnNew",
          "properties": { "Text": "New", "Icon": "document-new-symbolic",
                          "Style": "flat" } }
      ] }
  ]
}
```

| Key | Meaning |
|---|---|
| `format` | `"bintana-form/1"`. Write it; it is not enforced on load |
| `class` | the class this file belongs to. A class finds `<Class>.form` by name, anywhere in the tree |
| `properties` | assigned to the form itself |
| `menus` | the menu bar; forms only. See [Menus](#menus) |
| `components` | the non-visual parts a form owns, forms only. Each entry is `{ "type", "name", "properties" }`; `type` is a `FormPart` class (`Timer`, `Connection`, `Model`, `HttpClient`, `Socket`, `ServerSocket`, `SerialPort`, `UdpSocket`, `WebSocket` or `SmtpClient`), `name` is what the form reaches it by — bare in its methods, `this.<name>` anywhere else — and its handler is `<name>_<event>` |
| `children` | the widget tree |

A child node:

| Key | Meaning |
|---|---|
| `type` | a class name: a runtime control, or one of the project's own components |
| `name` | **every control has one**: it becomes `Widget.Name`, is in scope as `<name>` in the form's methods (`this.<name>` anywhere else), and prefixes its handlers. A node without one is named as it loads, its class and the first number free (`Separator1`); another control can move that number, so write one: `bintana check` warns, and the IDE writes it when it opens the form — a `Separator` too. Must be a valid identifier **in ASCII** — `A-Z`, `a-z`, `_`, `$` and then digits, which is narrower than the JavaScript underneath, where `año` is a legal name and here is not; the same holds for a node's `type`, for `startup`/`entry` and for a `Task` class — unique on the form, and **not something a `Form` already answers to** — `Actions`, `Menus`, `Controls`, `DefaultButton` and `CancelButton` are read-only, so a control called one of them binds to nothing and the form refuses to load, saying which. It may also not be a name the program already has — a top-level class, function, variable, import or export of the project, or a global of the runtime: the control would shadow it in every form method that names it, so the form refuses to load and `Check` reports it. The same rule about a `Form`'s own members holds for a **menu item** and a **command**: all three blocks bind what they name on the form, by name, in the same way |
| `properties` | applied **in the order written** |
| `children` | nested, at most **128** deep. A container's children are added to it |
| `design` | what the *designer* shows instead; unreachable from a running application |
| `strip` | `"Start"` or `"End"`, on a child of a `Notebook` only: puts it in the tab strip instead of making it a page |

**A file the loader cannot read is refused, not half-built.** The root is a
JSON object — a list, a scalar or `null` is an error with the file's name, not
an empty window. `properties` is an object; `children`, `menus`, `actions` and
`components` are lists; every entry of `children` is an object with a `type`;
a control's name is an ASCII identifier and a menu item's or command's is a
GLib action name (letters, digits, `-` and `.` — no underscore), because it
becomes `form.<name>`; and a tree nests at most 128 deep. A missing key and
`null` both mean *not written*.
`bintana check` reports the same shapes as errors, one row per problem, and
keeps reading the rest of the project.

**Order inside `properties` can matter.** Two rules cover it:

- A range before a value: `Min` and `Max` before `Value` on a `SpinBox` or a
  `Slider`, or the value is clamped to the factory range on its way in.
- `Arrangement` first, which is what the serialiser writes and the habit to
  keep, so that the coordinates and sizes after it are read in the layout they
  were meant for.
- A property a class **defers** is applied after `children`, whatever its place
  in the file. `ListBox.Index` and `ComboBox.Index` need the rows `Items`
  brings, and the serialiser writes `Index` first because it sorts;
  `RowList.Index` needs the rows that are its `children`, and `Tabs` and `Current` of a
  `Notebook` or a `Switcher` the pages that are. `Widget.DeferredProperties(type)` is the list when you need to know.

A class with no `.form` is built from its parent's, the nearest that has one; its own
replaces the parent's whole, and nothing is merged. A form whose parents have none
either is legal; it is built from code.

### design values

```json
{ "type": "Label", "name": "LblStatus",
  "properties": { "Text": "{0} files, {1} unsaved" },
  "design":     { "Text": "12 files, 2 unsaved" } }
```

`properties` is what the application runs with. `design` is what the designer
should show, so a label the code fills in can still be laid out. It cannot reach
a running application. `LblStatus.Fill(files.length, dirty.length)` fills
the declared template at runtime.

## Behaviour: one class, methods named after events

```js
"use strict";

class MainForm extends Form {

    Form_Open() {
        TxtName.SetFocus();
        this.reload();
    }

    BtnNew_Click() { … }

    TxtName_Change() { List.Refilter(); }

    /* Returning true keeps the window open. Returning nothing lets it close. */
    Form_Close() {
        if (!this.dirty) return;
        Confirm.Ask("There are unsaved changes.", () => Application.Quit(0),
                    { Accept: "Quit" });
        return true;
    }

    /* Not an event: an ordinary method, called from the ones above. */
    reload() { … }
}
```

- A method named `<Control>_<Event>` is connected by name. Nothing else is.
- The form's own events are `Form_Open`, `Form_Close`, `Form_Resize` —
  **literally `Form_`**, whatever the class is called.
- **The names of the `.form` are in scope in its instance methods**: a named child
  of the form, at any depth, a part in `components`, a menu item (a control's
  `Menu` and a table's `HeaderMenu` too) and an action are `BtnSave`, `Clock`,
  `MnuSave` and `ActDelete` — no `this.` needed. `this.` reaches
  them too, and is the way around a local of that name; it is also how the form
  itself, its fields and methods, and a control or a menu the code makes are
  reached. A constructor, a static member and a class
  field initializer do not see them.
- **A form name is read-only.** `BtnSave = x`, `BtnSave++` and
  `delete BtnSave` are refused when the file is compiled; write `this.BtnSave`
  if that is what you mean. `BtnSave.Text = …` and `delete BtnSave.Tag` are
  ordinary property changes. A part's name is the same: `Clock = …` is
  refused, `Clock.Delay = …` is not.
- Ordinary state goes on `this`. There is no model layer imposed on you.
- A handler that returns a value matters in exactly five places: `Form_Close`
  (`true` vetoes), `KeyPress`/`MouseWheel` (`true` consumes), `TableView`'s
  `Data` (the cell), `RowList`'s `Filter` (`false` hides the row), and
  `DragOver` (`false` refuses the drop at that point).

### Events on every widget

`MouseDown(x, y, button, ctrl, shift)`, `MouseUp(…)`, `MouseCancel(x, y)`, `LongPress(x, y)`, `Transform(…)`, `Swipe(vx, vy, fingers)`, `MouseMove(…)`,
`MouseEnter(x, y)`, `MouseLeave()`, `MouseWheel(dx, dy, touch)`,
`DblClick(x, y, button, ctrl, shift)`, `KeyPress(key, ctrl, shift, alt)`,
`KeyRelease(…)`, `GotFocus()`, `LostFocus()`, `Drop(data, x, y)`,
`DragEnter(data, x, y)`, `DragOver(data, x, y)`, `DragLeave()`,
`DragBegin()`, `DragEnd()`.

Coordinates are relative to the widget itself. Returning `true` from `KeyPress`
consumes the key; returning `true` from `MouseWheel` stops the scroller around
it from also moving.

**The two key events are asymmetric on anything that edits text.** A `TextBox`
claims the press of a printable key — that press *is* the typing — so `b`
arrives as `KeyRelease` and never as `KeyPress`, while `F5` and `Escape` arrive
as both. To watch typing, use `Change`.

Each control's own events are in [controls.md](controls.md). `w.EventNames()`
answers at runtime, most derived first.

## The layout model

**Coordinates by default.** A form's slot and a `Panel` lay out by `X`/`Y` and
`Width`/`Height`, which is what a drawn form is. `Arrangement` chooses
otherwise:

| `Arrangement` | |
|---|---|
| `"Fixed"` (default) | absolute coordinates |
| `"Horizontal"` | a row; `X`/`Y` mean nothing, `Spacing` and `Homogeneous` do |
| `"Vertical"` | a column, likewise |

There is no separate box class: a container arranged as a row *is* one. It may be
changed at any time — the children are kept in order, and going back to `Fixed`
restores their coordinates. Not every container accepts it: `Grid`, `Flow`,
`RowList`, `Overlay`, `Notebook` and `Switcher` arrange by their own nature and
refuse it, and so does an `AspectFrame` — `Placement` is the read-only property
that answers for all of them.
See [controls.md](controls.md#container--inherited-by-every-container).

**In an `Overlay` the children are layers**, and a layer is placed by
`HAlign`/`VAlign`/`Margin`: the first child fills, and one that says nothing
fills too. `X`/`Y` mean nothing there and **are not written**, so a file
hand-written with coordinates on a layer loses them the first time the form is
saved. The order in the file is the stack, bottom first.

**`Width`/`Height` are a minimum, not an exact size.** A control whose natural
size exceeds the request renders larger — a `Label` with long text will. This is
GTK's model. `Bounds()` reports what was really allocated.

### Controls that follow the window

Every control says with `HAlign`/`VAlign` what becomes of it when its container
is not the size the coordinates were written for.

| | on coordinates, when the container grows | in a row, column, split or page |
|---|---|---|
| `Auto` (default) | stays put, as `Start` | fills the cell, as `Fill` |
| `Start` | keeps its distance to the left/top edge | against the near edge, its own size |
| `End` | keeps its distance to the right/bottom edge — slides | against the far edge, its own size |
| `Fill` | keeps both — stretches | takes the whole cell |
| `Center` | keeps the proportion — moves half the slack | centred, its own size |

So: an OK button that stays in its corner is `HAlign: "End", VAlign: "End"`. A
text box that grows with the window is `HAlign: "Fill"`. A list that takes
whatever room is left is `"Fill"` on both.

**On a stretched axis the drawn size stops being the floor**, so the window can
be made smaller than the form was drawn. `MinWidth`/`MinHeight` are the floor,
and they only mean anything on an axis that stretches.

A form that reads right to left says `Direction: "RightToLeft"` once, on the
form: the boxes mirror their order, a label's `Start` moves to the right, and a
`Fixed` mirrors the coordinates it was drawn with. A control below it may say
its own `Direction` for a subtree; `""` inherits the parent's.

```json
{ "type": "ListBox", "name": "List",
  "properties": { "X": 12, "Y": 56, "Width": 616, "Height": 300,
                  "HAlign": "Fill", "VAlign": "Fill",
                  "MinWidth": 200, "MinHeight": 80 } }
```

`Margin` is the room around a control; `Padding` the room inside it. **They do not
take the same value**: `Margin` is a single number for all four sides, `Padding`
is a string of one to four sizes. A `Margin` given `Padding`'s spelling —
`"0 0 0 12"` — is refused, naming the value, as every numeric property is.
`Expand` / `HExpand` / `VExpand` decide who absorbs slack in a row or a column.
`GridColumnSpan` lets a child of a `Grid` run under several columns, and `GridRow` /
`GridColumn` name the cell it sits in (`-1` follows the order; both must be set);
`GridRowSpan` is the rows it runs down.

### The order Tab takes

`TabIndex` per control, on a container laying out by coordinate. Ties go to the
order the children are in, and everything is `0` until something says
otherwise, so a form that declares nothing is walked in the order it was drawn.
It is sparse and never renumbered.

There is no `TabStop`: a control Tab must skip is `Focusable: false`.

In a row or a column there is nothing to declare — there the order is the order
the children are in, exactly as `X`/`Y` mean nothing there either.

`FocusNext()` / `FocusPrevious()` on any container is what Tab does, said from
code, and answers whether the focus moved.

### Enter and Escape

Declared on the buttons, not on the form:

```json
{ "type": "Button", "name": "BtnOk",     "properties": { "Text": "OK",     "Default": true } },
{ "type": "Button", "name": "BtnCancel", "properties": { "Text": "Cancel", "Cancel": true } }
```

Escape presses the `Cancel` button and does **nothing at all** without one — a
window does not discard work on a stray keystroke unless it said so. A disabled
Cancel button refuses Escape as it refuses a click. A `Form_KeyPress` returning
`true` still wins.

`Default` is the keyboard and `Style` is the looks: an accented button is
`Style: "suggested-action"`, and the two are independent on purpose. Put
`Default` on the button that finishes typing; never on one that deletes
something.

A single-field dialog usually wants both halves — the button and the field:

```js
TxtName_Activate() { this.BtnOk_Click(); }
```

`TextBox.ActivatesDefault: true` is the other spelling: Enter presses the form's
default button *instead of* raising `Activate`.

### A key that presses a control

`Shortcut` on any widget, GTK's syntax, one or a list:

```json
{ "type": "Button", "name": "Btn7", "properties": { "Text": "7", "Shortcut": ["7", "KP_7"] } }
```

It activates the control: a `Button` clicks, a `CheckButton` toggles, a
`TextBox` raises `Activate`. **`Return` and `KP_Enter` never fire** — the window
claims them for its default widget, which is what `Button.Default` is for.
`Escape` works as an ordinary shortcut.

## Form: the window

`Text` (alias `Caption`), `Icon`, `Modal`, `Resizable`, `Maximized`,
`FullScreen`, `HideOnClose`, `Remember`, `Decorated`, `DragToMove`, plus everything a
container has.
Read-only: `Controls`, `Menus`, `DefaultButton`, `CancelButton`.
Methods: `Show()`, `Close()`, `Center()`, `Minimize()`, `Serialize()`,
`SaveForm(path)`.
Events: `Open`, `Close`, `Resize(width, height)`.

- `Show()` fires `Open` the first time, and presents the window. A modal window
  is made transient for the active one.
- **A shown form is held by the runtime**, so a dialog needs no reference kept
  anywhere: `new AskForm().Show()` is the whole of it. The claim lasts until the
  close is allowed — a vetoed `Form_Close` keeps it — and is dropped on
  `HideOnClose` too, where a later `Show()` takes it again. Hiding with
  `Visible = false` does not end it: only closing does.
- **A `.form`'s own values raise no handler.** `"Index": 1` on a combo does not
  call `Cmb_Select` and `"Text"` on a text box does not call `Txt_Change`: the
  file is the starting state, read in `Form_Open`. The same assignment from
  code afterwards raises the event.
- **`Show()` runs `Form_Open` before it returns.** Whatever the handler set is
  readable on the next line, with no waiting. What needs a frame is anything that
  *measures* — those are two different questions.
- `DefaultButton` and `CancelButton` are resolved **after** `Form_Open` — so a
  form may build its own buttons in that handler, and so both read `null` inside
  it. Ask them a frame later.
- **A closed form's window is taken apart.** `Show()` on it is not an error and
  not a window either — it stays 0×0. A form meant to be opened again either
  declares `HideOnClose: true` or is constructed again every time.
- `Maximized` and `FullScreen` read `false` until there is a window; setting one
  before `Show()` applies it when the window appears. Keep them out of the
  `.form`.
- **`Remember: true` gives the window back as it was left** — its size, whether
  it was maximised, and where each *named* `Split` sat — from `Settings`, under
  `window.<FormClass>`. It is restored **before** `Form_Open`, so a handler
  that sizes the window still wins, and written when the window closes or
  `Application.Quit()` runs. The size kept is the last one seen un-maximised.
  There is no position: GTK4 cannot place its own window.
- `Resizable: false` bounds the *user*, not the layout: the contents still drive
  the window's size, so a translated caption still opens it wider.
- `Center()` is a no-op on Wayland — the compositor places windows.
- **A window of only its contents** — a desk clock, a splash — is
  `Decorated: false`, and then **nothing can move it** unless it also declares
  `DragToMove: true`: a press dragged anywhere a control does not claim moves the
  window, as a header bar does. A press that does not move is still a click, a
  `TextBox` still selects, and a drag that starts on a `Button` moves the window
  (GTK's own header bars do the same). `Background: "rgba(0,0,0,0)"` lets the
  desktop show through wherever nothing is drawn, on a compositing desktop —
  `"transparent"` is not a colour here. `examples/clock` is the whole of it.
- `Form_Resize` fires with the size GTK settled on, including the first time.

## A dialog that asks something

`Message.Info`/`Warning`/`Error` **show and return**; they do not block and they
have no answer. A question that needs an answer is a window — and **the two
questions every program asks are already windows**, in `lib/dialog`, which a new
form project already declares in `uses` (see [`dialog.md`](dialog.md)):

```js
/* A yes/no, and the focus goes to Cancel so Enter cannot destroy anything. */
Confirm.Ask("Delete {0}?", () => this.remove(),
            { Title: "Notes", Accept: "Delete" });

/* One line of text, offered selected so typing replaces it. */
AskText.Prompt("Name for the note", (name) => this.rename(name),
               { Title: "Notes", Initial: this.old });
```

**The callback runs only on the answer** — cancelling and closing the window with
the X both answer nothing, so no caller has to tell *cancelled* from *chose
nothing*, and neither class needs a flag of its own. Both are `Modal`.

**For a question that is neither of those two**, write the form. The idiom is a
static verb and a callback, and the whole of it:

```js
class AskName extends Form {

    static Ask(prompt, current, onName) {
        const dlg = new AskName();

        dlg.LblPrompt.Text = prompt;
        dlg.TxtName.Text   = current || "";
        dlg.onName         = onName;
        dlg.Modal          = true;

        dlg.Show();
        dlg.TxtName.SetFocus();
        dlg.TxtName.SelectAll();          /* so typing replaces what is offered */
        return dlg;
    }

    BtnOk_Click() {
        const name = TxtName.Text.trim();
        if (!name) return;                /* nothing typed is not an answer */
        this.Close();
        if (this.onName) this.onName(name);
    }

    BtnCancel_Click()  { this.Close(); }
}
```

```js
AskName.Ask("Name for the note", "", (name) => this.create(name));
```

What makes it a copy of `AskText.Prompt` and not a new thing: **nothing, and that
is the point of counting them.** A dialog with a validation error beside the
field (`examples/kanban/ColumnDialog.js`, which refuses a name already in use) is
the shape the two shipped ones do not have, and it is the reason to write a form.
Adding an error line, a colour, or a second field is a new question; a plain
prompt with a different word on the button is not.

**Two things the `.form` carries that the code does not.** `Default` on the
accepting button and `Cancel: true` on the other are what make Enter and Escape
mean what they mean, and `ActivatesDefault` on the field is what makes Enter
*in the field* press the button rather than raise `Activate` — which is why the
class above has no `TxtName_Activate` handler. `Resizable: false` and a fixed
size go with them: a question is not a window to arrange.

**Nothing keeps the dialog alive on the side**: the runtime holds a shown form
until it closes.

## Menus

Declared on the form, next to its controls, and handled like any other event.

```json
"menus": [
  { "name": "MnuFile", "text": "_File", "children": [
      { "name": "MnuNew",  "text": "New",  "shortcut": "<Control>n" },
      { "name": "MnuSave", "text": "Save", "shortcut": "<Control>s" },
      { "separator": true },
      { "name": "MnuRecent", "text": "Recent", "dynamic": true },
      { "separator": true },
      { "name": "MnuQuit", "text": "Quit", "shortcut": "<Control>q" }
  ]},
  { "name": "MnuView", "text": "_View", "children": [
      { "name": "MnuGrid",  "text": "Show grid", "check": true, "shortcut": "<Control>g" },
      { "name": "MnuTheme", "text": "Theme", "dynamic": true, "radio": true }
  ]}
]
```

| Key | Meaning |
|---|---|
| `text` | the label. `_` marks the mnemonic, GTK style |
| `name` | required on a leaf: it becomes `this.<name>` and `<name>_Click`. Unique across the whole form and not something a `Form` already answers to, the same rule a control's name keeps and for the same reason — it is the same assignment |
| `children` | makes it a submenu; a submenu needs no name |
| `separator` | `true` for a rule between items |
| `shortcut` | an accelerator, or a list of them: `["F2", "<Control><Shift>r"]`. One that is not (`Ctrl+S`) is refused |
| `dynamic` | `true` for a submenu whose entries the application assigns |
| `check` | `true` for an item that ticks on and off; `Value` is the tick |
| `radio` | `true` on a `dynamic` item: marks the chosen entry, `Value` is its index |
| `enabled` | `false` for an item that starts disabled. The same state a command declares, for an item that is nobody's command — and the only way a menu built for the moment can say *not now* without leaving the entry out |

Each item is exposed by name with `Name`, `Enabled`, `Visible`, `Value`, `Click()` and —
on a `dynamic` one — `Items`, the entries the application assigns. It answers
`PropertyNames()` and `EventNames()` too, the way a control does: a menu item is
not a widget, so `Widget.New` cannot make one to ask, and a tool that wants to
know what one has had nothing to ask at all.

```js
MnuSave_Click() { this.save(); }
MnuGrid_Click(on) { this.grid = on; }               /* what it just became */

this.MnuRecent.Items = ["one", "two"];              /* reassign whenever it changes */
MnuRecent_Click(index, text) { this.open(text); }

this.MnuTheme.Items = ["Light", "Dark"];
this.MnuTheme.Value = 1;                            /* Dark, marked, and fires nothing */
```

- **Disabling an item also kills its accelerator**, so a shortcut can never fire
  a command the UI shows as unavailable.
- **`Visible = false` takes the item out of the menu, shortcut and all**, and
  `Click()` does nothing while it is out; its `Enabled` is kept for when it
  comes back. It is for a command that does not exist here (a Windows-only one
  on Linux), where a grey row would be a question nobody can answer. Plain and
  `check` items only: a `dynamic` one is refused.
- **A focused text field keeps its editing keys.** An item or command whose
  `shortcut` is a standard editing key (`<Control>c`, `x`, `v`, `a`, `z`,
  `<Control><Shift>z`, `<Control>y`) does not run its handler while the focus
  is in a `TextBox` or an editor: the field copies, cuts, pastes, selects all,
  undoes or redoes instead. A click on the item does the same — Edit > Copy
  copies what has the focus — and `Execute()` from code still runs the handler.
- **Assigning `Value` does not fire `Click`** — restoring a saved setting must
  not run the command it stands for. `Click()` chooses on purpose.
- `Enabled = false` on a dynamic item greys out the whole submenu, which is how
  an empty list is shown.
- A dynamic entry's label is **data**: an `_` in it shows as itself. Text
  declared in the `.form` keeps mnemonic behaviour.
- `radio` without `dynamic` is refused, and so is `check` with `dynamic`.
- A `dynamic` or `radio` item cannot carry a `shortcut` — an accelerator can
  only name a command that takes no argument.

Also declare `shortcut` on a bare function key **as a list** with a modified
alternative: desktops grab `F2` and it may never reach the application.

### Context menus

A widget's `Menu` is the same spec, and a right click is answered by an
ordinary `Name_Click` — nothing can tell which menu it came from.

```json
{ "type": "Panel", "name": "Canvas",
  "properties": { "Menu": [ { "name": "MnuDel", "text": "Delete" },
                            { "separator": true },
                            { "name": "MnuTop", "text": "Bring to front" } ] } }
```

An ordinary property: declare it in the `.form` or assign it at runtime;
reassigning replaces the menu. `PopupMenu(x, y)` opens it from code, in the
widget's coordinates — which is also how a button that drops a menu is built:

```js
BtnMore_Click() { BtnMore.PopupMenu(0, 0); }
```

A control with no menu of its own passes the click outwards to the nearest
widget that has one.

## Actions: one command in several places

A command a button, a menu item and a key all point at — declared once, in an
`actions` block beside `menus`:

```json
{ "format": "bintana-form/1", "class": "MainForm",
  "actions": [
    { "name": "ActDelete", "text": "Delete", "icon": "edit-delete-symbolic",
      "shortcut": "Delete", "enabled": false }
  ],
  "children": [
    { "type": "Button", "name": "BtnDel", "properties": { "Action": "ActDelete" } }
  ],
  "menus": [
    { "text": "_Edit", "children": [ { "action": "ActDelete" } ] }
  ] }
```

```js
ActDelete_Execute() { this.designer.deleteSelected(); } // once, not four times
this.ActDelete.Enabled = hasSelection;                   // and all of them follow
```

| On an action | |
|---|---|
| `Name`, `Text`, `Icon` (ro) | what the `.form` declared. The label goes through the catalogue **once**, however many places show it |
| `Enabled` | the whole reason this exists: one assignment, and every button, menu item and accelerator naming the command follows |
| `Execute()` | runs the command from code, as a button or an accelerator would -- raising `Execute`. **Throws while it is disabled** |
| `PropertyNames()`, `EventNames()` | what this class has, asked of it the way a control is asked. A command is not a widget, so nothing else can make one to ask |
| **event** `Execute()` | the command ran: from a control or a menu item that points at it, its accelerator, or `Execute()`. **Not raised while it is disabled** |

**A command's event is `Execute` and a menu item's is `Click`**, because a
command is not clicked: it runs from a button, a menu item, a key or code, and
naming it after one of those read as though the others did not count. It is
Delphi's pair, `TMenuItem.OnClick` beside `TAction.OnExecute`. A form whose code
still carries a command's old `<Name>_Click` is **refused at load**, naming the
method -- a handler that would never be called again is otherwise silent.

**What makes it worth having is the shared `Enabled`, not the shared body.** A
command that needs a selection greys out in every place it appears from one
assignment, and its label is translated once. `Shortcut` on a control is not this:
it says which key presses *that control*, and a command in two places is still
written twice.

Four rules, and each of them is a mistake the runtime refuses rather than a
convention to remember:

- **A command's `name` is a member of the form**, so it may not be one the form
  already has: `Actions`, `Menus`, `Controls`, `DefaultButton`, `CancelButton`.
  One that is binds to nothing, and the form refuses to load saying which.
- **A control bound to a command has no `Enabled` of its own.** Assigning one
  throws, naming the command. Two places deciding whether one command is
  available is the bug this exists to prevent.
- **`Text` and `Icon` come from the command only where the control declared
  neither**, so a toolbar stays icons and an Edit menu stays words while both
  name one command — and they are *not* written back when the form is saved, so
  the command stays the one place the label lives.
- **A menu item that points at a command needs no name of its own.** It is a
  place the command appears and not a command, so there is nothing to enable and
  nothing to name: the second and third copy of a command in a context menu stop
  needing `MnuCvDel` and `MnuTrDel` names at all.

A name that is not one of the form's actions is refused where it is written, and
so is a control that cannot be pressed — a `Label` has no command.

## Drag and drop

Two properties and one event:

```js
BtnLabel.DragData = "Label";           /* draggable; this string is what travels */
Canvas.AcceptDrop = true;              /* receives */

Canvas_Drop(data, x, y) { this.place(data, x, y); }
```

Coordinates are the ones `MouseDown` reports, so what is dropped lands under the
pointer. What travels is a string, on purpose: nothing has to be registered
anywhere. Emptying `DragData` turns dragging off. Both are ordinary properties
and round-trip through the `.form`.

## Components — a form that is not a window

A component is its own `.form` and its own class, used inside another form as if
it were a control.

```js
class Stepper extends Component {
    /* Change(value)
     *   the value it now holds
     */
    static Events         = ["Change"];
    static Options        = { Step: ["1", "5", "10"] };
    static TextProperties = ["Caption"];

    get Value()  { return this._value || 0; }
    set Value(v) {
        this._value = Number(v) || 0;
        this.Shown.Text = String(this._value);
        this.Emit("Change", this._value);      /* arrives as Step1_Change on the host */
    }

    Up_Click()   { this.Value = this.Value + 1; }
    Down_Click() { this.Value = this.Value - 1; }

    Up(delta)    { this.Value = this.Value + (delta || 1); }
}
```

```json
{ "type": "Stepper", "name": "Step1",
  "properties": { "X": 8, "Y": 8, "Width": 180, "Height": 34, "Value": 5 } }
```

- Its children are **its own**: a `Button` inside it dispatches to the
  component's handlers, and the host form does not see them.
- A property is discovered because it is *there* — an accessor with both a
  getter and a setter. That is also what makes it serialisable and editable.
- The four statics are what a class cannot be asked: what it **raises**, what a
  property **accepts**, which of its strings a person **reads**, and the
  **parameters** of what it declares. Only literal lists count.
- `Signatures` is the one thing JavaScript cannot reflect — a function knows how
  many arguments it takes and not what they are called — so the class states
  them, in the same spelling a C class uses in a comment beside its entry:
  `"(value)"`, `"(delta)"`, `"()"`. `Widget.Signature(type, name)` and
  `Widget.EventSignature(type, name)` answer with them.
- `Emit(event, ...args)` raises an event that arrives by name like any
  control's.
- A component may extend a component; the chain is walked whole.

Use one for a group of controls that appears more than once with behaviour of
its own. A group that appears once is a `Panel`.

## Parts — objects with no rectangle

A `FormPart` is something the form owns that is not a control: it has no
`X`/`Y`, no `Bounds` and no `Children`, so it is not in `children`. It is
declared in `components`, and the form reaches it by name just as it reaches a
control: `Clock` in the form's methods, `this.Clock` anywhere else.

```json
{
  "format": "bintana-form/1",
  "class": "ClockForm",
  "properties": { "Text": "Clock", "Width": 320, "Height": 180 },
  "components": [
    { "type": "Timer", "name": "Clock",
      "properties": { "Delay": 1000, "Enabled": true } }
  ],
  "children": []
}
```

```js
class ClockForm extends Form {
    Clock_Tick() {
        LblTime.Text = Time.Now();          /* this.Clock is the part */
    }
}
```

A database and a client are the same shape, and the form reaches them by
name too:

```json
"components": [
  { "type": "Connection", "name": "Db",
    "properties": { "Path": "data/pulse.db" } },
  { "type": "Model", "name": "Checks",
    "properties": { "Connection": "Db", "Record": "Check",
                    "TableName": "checks" } },
  { "type": "HttpClient", "name": "Api",
    "properties": { "BaseUrl": "https://example.com", "Timeout": 5000 } }
]
```

```js
Checks.Insert(new Check({ At: Time.Now, Site: "api", Url: "/health" }));
Db.Query("select * from pulse");
Api.Get("/status", {}, (res) => Lbl.Text = res.Body.ToText());
```

**A `Connection` is one database and a `Model` is one record over one
table.** A form can carry several Models over the same `Connection`; it is
opened once, not once per table. `Driver` is `"Sqlite"` unless told -- `Path`,
a file of the project, or absolute for one outside it -- or `"Odbc"`, with `ConnectionString` and `User`
([`Database.Odbc`](../reference/globals/OdbcConnection.md)). **The password is
not a property**: set `this.Db.Password` in `Form_Open`, from `Keyring` or the
environment, so it never reaches the `.form`. A part that gives the other
driver's properties is refused when it opens.

`Record` names a `.record`/`Record` class and `TableName` the table it lives
in; `Model.Table` is the `Table`, and the first use creates the table when
`Tables()` does not have it, with the engine's types (`Dialect.Types`): on
sqlite text, date, time, datetime, enum and decimal are `TEXT`, int and bool
`INTEGER`, number `REAL`, bytes `BLOB`, and a single integer key is `INTEGER
PRIMARY KEY`; on PostgreSQL `DATE`, `TIMESTAMP(0)`, `NUMERIC`, `BOOLEAN`,
`BYTEA` and an identity key. An engine whose types are not known (SQL Server,
MySQL) refuses: create the table and the Model uses it. `Field.List` and `Field.Record` are not columns and are refused.
The creation never migrates an existing table: a shape that no longer fits is
`Table`'s error, and changing the schema is a decision the program makes.

**The smallest working version of the record binding is
[`examples/bound`](https://github.com/getbintana/bintana/tree/main/examples/bound)**:
a `Customer.record`, a `TextBox` per field with `DataField`, and `Record` plus
`Source` in the `.form`. [`examples/clients`](https://github.com/getbintana/bintana/tree/main/examples/clients)
is the same screen over a table, with the loop written by hand, and
[`examples/uptime`](https://github.com/getbintana/bintana/tree/main/examples/uptime)
is the `Connection`/`Model` version.

`Connection` opens its database on first use, with `Db`, `Query`,
`Execute`, `Table` and the rest of the connection's verbs; `Model` is the
`Table` for its record; `HttpClient` makes the session on first use and offers
`Client`, `Get`, `Post`, `Request` and the other verbs. Changing a property
drops the handle, so the next use starts with the new setting -- a `Model` too:
give `Connection` another `Path` and `Model.Table` is over the new file, its
table made there if it is not. Read `Model.Table` each time and do not keep it.

- **`type` is a part name**, not a control class. The runtime has `Timer`,
  `Connection` (one `Database.Sqlite` file or `Database.Odbc` server), `Model` (one record over one
  table) and `HttpClient` (an `Http.Client`). A part declares
  `static Properties` (what a `.form` may set) and `static Events` (what it
  raises); `PropertyNames()` and `EventNames()` answer them.
- **`Enabled: true` starts a Timer when the form loads.** A timer declared in a
  `.form` is stopped when the form closes, so it cannot keep firing into a
  window nobody has; a timer made with `new Timer(...)` in code is still the
  program's to `Stop()`. A `Connection` opens on first use and is closed when
  the form closes; a `Model` shares it; an `HttpClient` makes its session on
  first use.
- **Its handler is the usual name**, `<Name>_<Event>` — `Clock_Tick` — and a
  part also accepts its own `On("Tick", fn)`, which `null` removes. `Emit` runs the part's handler
  first, then the form's. `Connection`, `Model` and `HttpClient` raise no
  events of their own; their verbs take callbacks.
- **The designer draws it in a tray**, not on the canvas: a part has no
  rectangle to drag. That is the one gesture that does not exist here, and the
  tray is the place it lands. See [`controls.md`](controls.md#form) for the
  `Form.Components` list and the verbs.
- **Only objects that are classes can be parts.** `Timer`, `Connection`,
  `Model`, `HttpClient`, `Socket`, `ServerSocket`, `SerialPort`, `UdpSocket`,
  `WebSocket` and `SmtpClient` are; `Exec` is a global with statics, so it
  would need a wrapper class before a `.form` could name it.

## Building a tree from code

Only for what is not known until it runs.

```js
const row = new Panel();
row.Arrangement = "Horizontal";        /* before it has children */
row.Spacing = 6;
row.Add(label);
List.Add(row);

List.AddNode({ type: "Button", name: "B1", properties: { Text: "Go" } });
```

`Add(widget)`, `Clear()`, `Children` (read-only), `Reorder(child, index)`,
`AddNode(node)` and `BuildChildren(node)` are on every container. A control
created in code has no handler wired to it unless the form declares one by that
name.

A node keeps a `.form`'s rules, and the whole tree is asked before anything is
built: a missing `type`, a class nobody has, a `name` that is no identifier, a
`properties` that is not an object, `children` on what is no container, a `strip`
where there is no tab strip or more than 128 levels throws with the container as
it was. A value the control itself refuses (`Width: "x"`) is found while building:
`AddNode` takes out what it had added; `BuildChildren` has emptied the container by
then.

**Anything that measures needs a frame first.** `OriginIn`, `PickAt`, `Bounds`
and an unset `Width`/`Height` all read GTK's allocation, and a widget just
created has none until the main loop runs again. `Form_Open` itself runs before
the window is presented. `Timer.After(0, …)` is the shortest wait; do not count
frames — poll for the fact you need.

## Styles

An application decides what it looks like once, in `<project>/app.css`. It is
found by name; nothing in `project.btp` points at it.

```css
/* app.css */
.danger       { background-color: #c01c28; color: #ffffff; }
.danger:hover { background-color: #e01b24; }
.note-title   { font-weight: bold; }
```

```js
BtnDelete.Style = "danger";
Title.Style     = "title-1";           /* one of the theme's own */
```

`Style` is a list, so `"card title-3"` wears both. A name that could not be a
CSS class is refused.

The desktop's theme already declares plenty, so a project is dressed before
`app.css` has a line in it: `suggested-action`, `destructive-action`, `flat`,
`circular`, `large-title`, `title-1` … `title-4`, `heading`, `body`, `caption`,
`caption-heading`, `dim-label`, `monospace`, `frame`, `view`, `sidebar`,
`toolbar`, `linked`, `boxed-list`, `navigation-sidebar`. A class the theme does
not declare is not an error — it simply does nothing, so check with
[`tests/styles.sh`](https://github.com/getbintana/bintana-llm/blob/main/docs/llm/validation.md#5-style-classes) rather than copying a name from
elsewhere.

A toolbar is a `Panel` with `Arrangement: "Horizontal"` and `Style: "toolbar"`,
holding `flat` buttons. There is no `ToolBar`, `ToolButton` or `MenuButton`
class and none is coming; see [issues.md](https://github.com/getbintana/bintana/blob/main/docs/llm/issues.md#already-decided).

`Background`, `Foreground` and `Font` are the exception, not the norm: they
dress one control by hand and win over the stylesheet. Use them for a colour the
program computes. Three buttons that should match belong in `app.css`.
`Radius`, `Padding`, `Shadow`, `Border`, `FontScale` and `Opacity` are the same
kind of thing — per-widget, above the sheet.

## Icons

`Icon` on a `Button`, `ToggleButton`, `TextBox`, `Image` or `Form` takes the
name of an icon from the desktop's theme. **A name the theme cannot draw is
dropped** — better a button with its text than a broken-image glyph — so an
icon-only control silently comes out empty.

```js
if (Application.HasIcon("document-open-symbolic")) this.Btn.Icon = "document-open-symbolic";
```

`Application.Icons([contains])` lists every name available. `Form.Icon` is the
window's icon, and unlike the others it is *kept* even when the theme lacks it,
so a `.form` round-trips.

Prefer a desktop icon and keep your own as the fallback. `<project>/icons/*.svg`
is used by name, at the end of the search path. A name ending in `-symbolic` is
recoloured by GTK to follow the text colour — for that, the drawing must be
**fills**, since the recolouring forces `fill` and a `stroke` keeps its own
colour.

Check every icon you declared with [`tests/icons.sh`](https://github.com/getbintana/bintana-llm/blob/main/docs/llm/validation.md#4-icons)
before handing the work over. Four of nine "universal" names failed on the
machine this was written on.

## Text a person reads

A form's captions are declared in its `.form` and translated with **nothing
asked**: the loader looks up every property the control's class declares as
prose in `po/<lang>.po` on the way in. The literal is the key, gettext-style, so
an application with no catalogue is a working one.

```
myapp/po/es.po
```

Which properties are prose is the class's own declaration —
`Label.Text` is, a plain `TextEditor.Text` is, a `SourceEditor.Text` is not (it is
source code), `Style` is not,
`ListBox.Items` and `Notebook.Tabs` are. `w.TextProperties()` answers, and
[controls.md](controls.md) lists them per control.

Text built while the program runs needs a helper only where the runtime does not
already own the position:

```js
Message.Info("Saved");                                /* already a text position */
Toast.New("Saved").Show();                            /* and so is this one */
Message.Error("Cannot open {0}: {1}", path, e.message);
Locale.Text("Hello {0}!", name)
Locale.Plural("{0} file", "{0} files", n)
Locale.Context("verb", "Open")                        /* the word with two senses */
```

**A template literal in one of those positions is the one real trap.** The msgid
arrives already filled in, so no catalogue can ever match it and nothing says so
at runtime:

```js
Message.Info(`Saved in ${path}`);            /* wrong: unreachable msgid */
Message.Info("Saved in {0}", path);          /* right */
```

`{0}` is positional so a translator can reorder the holes.

**A msgid that is nothing but holes is not a text position.** `Locale.Text("{0}
{1}", month, year)` puts the entry `"{0} {1}"` in the catalogue, which tells a
translator nothing and gives them nothing to translate — the words are in the
arguments, where the catalogue cannot reach them. If the order is what varies,
that is what a real msgid expresses: `Locale.Text("{0} of {1}", month, year)`, or
`Locale.Date(date, "Month")` and let the desktop spell it. Better still, keep
the template in the `.form` and pass data with `Fill`:

```json
{ "properties": { "Text": "{0} files, {1} unsaved" },
  "design":     { "Text": "12 files, 2 unsaved" } }
```

```js
LblStatus.Fill(files.length, dirty.length);
```

## What the serialiser writes back

Only if you save a form from code (`SaveForm(path)`), or want to know why a
`.form` looks the way it does:

- Properties with both a getter and a setter, discovered along the prototype
  chain. Read-only ones are skipped.
- Only what differs from a freshly constructed control.
- `Expand: true` alone, never beside the `HExpand`/`VExpand` it already says.
- A `ComboBox`'s `Items` without the `Text` and the first-row `Index` they imply.
- A `Grid`'s or `Flow`'s gaps as `Spacing` when equal, as `RowSpacing`/`ColumnSpacing` when not -- never both.
- Colours as they were written (`"#e01b24"` stays `"#e01b24"`).
- `Arrangement` first.
- `X`/`Y` only when the parent lays out by coordinate; `Width`/`Height` in a box
  only if one was declared.
- Strings, numbers, booleans, arrays, and **plain objects** — a report's
  `Sections` is one. A class instance is not: only a `Decimal` has a `toJSON`
  the setter can read back.
- The **declared** value, not the translated one.
