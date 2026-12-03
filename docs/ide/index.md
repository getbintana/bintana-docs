# Using the IDE

The IDE is where a Bintana application is drawn, written and run. It is itself
a Bintana project, with no privileges a project of yours does not have; how it
is built is [The IDE](../ide.md), and this is how to use it.

[![The Bintana welcome page](assets/welcome.png)](assets/welcome.png)

## Open it

```sh
bintana ide                      # the welcome page
bintana ide path/to/myapp        # a project
bintana ide path/to/myapp/project.btp
```

The desktop entry opens it too, and a double-click on a `project.btp` opens that
project. With Flatpak or the Windows setup, start **Bintana** from the menu.

The welcome page has the four ways in: **Open project**, **New project**,
**Open an example**, and the recent projects below them. The examples are
complete applications, and opening one is the fastest way to see what a shape
looks like.

## The window

[![The designer, with a form and a control selected](assets/designer.png)](assets/designer.png)

| | |
|---|---|
| **Project** | Every file the project has, as a tree: forms, their design and code, components, translations, images and `project.btp`. Click a row to open it. |
| **Tabs** | One per open design or file. A form has two: *design* and *code*. |
| **Toolbox** | What can be added, by family. Click a type, then click the form. |
| **Structure** | The controls of the form being designed, in tree order. Selecting here selects on the canvas. |
| **Canvas** | The form as the designer draws it: controls, handles, alignment guides, the grid. |
| **Properties / Events** | The selected control's properties, or its events. The filter at the top narrows either list. |
| **Bottom panel** | *Output*, *Debug*, *Breakpoints*, *Problems*, *Tests*, *Data*, *Terminal*. `Ctrl+J` shows or hides it. |

## A project, from nothing

1. **New project** (`Ctrl+Shift+N`): a name, an application id, a folder. The
   IDE creates `project.btp`, a form and its class.
2. **Design the form**: drag a control from the Toolbox, then set its
   properties in the grid.
3. **Write the handler**: double-click the control. The IDE opens the code and
   writes the method it will call, named after the control and the event.
4. **Run** (`F5`): the project opens in its own window. What it printed is in
   *Output*.
5. **Make it yours**: *Project → Install as user application…* puts it in the
   menu, and *Project → Package for Flatpak…* or *Windows installer…* makes a
   package.

[Your first Bintana app](../first-app.md) walks through the first four steps
with pictures.

## The three modes of a form

A form is one `.form` and one `.js`, and the IDE shows them as two tabs:

- **design** is the form as a layout: controls, their coordinates, their
  properties.
- **code** is the class that answers it: handlers, fields, methods.
- **A file** is anything else in the tree: `project.btp`, `app.css`, a
  translation, an image, a module, a component.

The designer never writes code for you and the editor never moves a control.
That is what makes a `.form` diff readable and a handler renameable.

## Shortcuts worth learning

| | |
|---|---|
| `F5` | Run |
| `Ctrl+F9` | Debug, and Continue once stopped |
| `F9` | Toggle a breakpoint on the current line |
| `F8` / `Shift+F8` / `Ctrl+Shift+F8` | Step into / over / out |
| `F1` | The reference for what is selected |
| `F12` / `Shift+F12` | Go to a name's declaration / find its references |
| `Ctrl+Space` | Complete |
| `Ctrl+P` | Go to file |
| `Ctrl+Shift+O` | Go to a symbol in the open file |
| `Ctrl+Shift+F` | Find in the project |
| `Ctrl+Shift+M` | Show the problems |
| `Ctrl+Shift+V` | Preview the form |
| `Ctrl+Shift+N` | New project |
| `Ctrl+Shift+E` | Export the project |

## Where to go

- **[The designer](designer.md)** — the toolbox, selection, layout, structure
  and the property grid.
- **[Writing code](code.md)** — handlers, the outline, F1, completion and the
  checks the editor makes while you type.
- **[Running and debugging](run.md)** — Run, Problems, Debug, breakpoints and
  the tests.
- **[The project](project.md)** — `project.btp`, settings, translations, git,
  export and packaging.
- **[The IDE, how it works](../ide.md)** — the implementation: the parsers, the
  caches, the designer's internals, and the decisions behind them.
