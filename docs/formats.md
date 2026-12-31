# File formats

A project is a directory. Nothing is generated, nothing is compiled, and every
file in it is meant to be readable and editable by hand as well as by the IDE.

```
myproject/
  project.btp          what to run and in which order
  MainForm.form         a widget tree
  MainForm.js           its behaviour
  Util.js               a module: plain classes and functions
  widgets/              folders, as deep as you like
    Stepper.form
    Stepper.js
  app.css               optional: the application's own look
  icons/                optional: the application's own icons
  po/                   optional: es.po, pt_BR.po — the translations
```

`po/` is found the way `icons/` and `app.css` are, by name. The `.po` and not a
compiled `.mo`, because nothing in a project directory is generated — and because
`.po` is the file every translation tool already edits. The IDE lists the
catalogues in the project tree and hands one to that tool rather than opening it
itself; see [resources.md](resources.md).

`app.css` is found the way `icons/` is — by name, with nothing in `project.btp`
pointing at it. It is loaded once at startup, above the desktop's theme and below
the per-widget `Background`/`Foreground`/`Font`, and its classes are what a
control wears through `Style`. **Under it the runtime loads a sheet of its own**
(`runtime/css/base.css`, baked into the binary): the rules every application
shares, loaded first so a project's own wins whatever its specificity — see
[widgets.md](widgets.md#the-runtimes-own-sheet). A rule GTK cannot parse is
reported on stderr with its line and the rest of the sheet is kept.

A class is found by its **name**, from anywhere: `Widget.New("Stepper")` and a
`.form` node of `"type": "Stepper"` both mean *the* Stepper of this project, and
the runtime looks for `Stepper.form` throughout the tree.

## Namespaces

A folder full of classes can put them under one name:

```js
/* Widgets/Stepper.js */
Namespace("Widgets");

Widgets.Stepper = class Stepper extends Component {
    Up_Click() { this.Value = this.Value + 1; }
};
```

```json
{ "type": "Widgets.Stepper", "name": "Step1", "properties": { "Value": 5 } }
```

A namespace is an ordinary object on `globalThis` and nothing more — no module
system of its own, nothing to import, no compile step. `Namespace("A.B")` nests, creating both.
What it buys is that two folders may each have a `Stepper`.

The namespace is declared **by the code**, not deduced from the directory: the
runtime obeys what the file says. Nothing requires a folder to be a namespace,
and the IDE asks before making one — it just keeps the two in step afterwards,
because that is a sane convention. It never asks for `forms/`, `components/`,
`modules/` or `po/`: those are folders a *tool* named, and a name nobody chose is
not a namespace. The IDE's own classes live in `modules/` and answer to
`Designer`, `TabSet` and so on — no folder named them `Modules.Designer`.

### How a name resolves

| written | resolved by |
|---|---|
| `Stepper` | the global lexical scope — a top-level `class` binds there, not onto `globalThis` |
| `Widgets.Stepper` | a walk down properties from `globalThis`; no `eval` is involved |

And its `.form` is looked for in this order:

1. **beside the file the class is written in** — `ui/Stepper.js` takes
   `ui/Stepper.form`, whatever other `Stepper.form` the project or a library has;
2. the qualified name, matched against the path (`Widgets/Stepper.form`);
3. failing that, the bare last segment — so a class that calls itself
   `Widgets.Stepper` still finds its file when the file sits elsewhere.

A `.record` file is looked for the same way. The last two are for a class whose
`.form` is in another folder, and a `.form` with a `.js` of its name beside it is
that file's, never another class's.

For a **bare** name, the file nearest the project root wins. A class in no
namespace conceptually lives at the top, so a project holding both
`Stepper.form` and `Widgets/Stepper.form` resolves a plain `Stepper` to the
first and `Widgets.Stepper` to the second. Putting one class in a namespace
never breaks the one that was already there.

Two files at the **same depth** with one name is a genuine ambiguity: neither is
"the" one, the runtime refuses to load either and says so, and the IDE warns as
soon as it lists the files. Putting each beside its class is the way out.

Two modules may export classes of one name, and an `import` with `as` chooses in
code. **A `.form` and `startup` have no `import`**: there a name two files export
is an error, which `bintana check` says before the run, and one of the two has to
be renamed.

## project.btp

```json
{
  "name": "Bintana IDE",
  "id": "io.github.getbintana.Ide",
  "version": "0.1.0",
  "startup": "MainForm",
  "sources": ["AskForm.js", "ConfirmForm.js", "Designer.js", "MainForm.js"],
  "uses": [],
  "description": "optional, free text"
}
```

| Key | Meaning |
|---|---|
| `name` | `Application.Name`: what the program is called. It names no folder -- the `id` does |
| `id` | `Application.Id`: the application's identity in reverse DNS. **Required for every project that runs** (one that declares `startup` or `main`): without it neither host starts the project -- it exits `2` with a sentence saying what to add (`"id": "io.github.you.App"`) -- and `bintana check` reports `declares no id`. A library, with neither key, needs none: it is loaded with `uses`, not run; an `id` on one is a warning, and `bintana test` runs its tests under `io.github.getbintana.Test`, with that id and those directories, while `Application.Directory` remains the library's. It names `Application.ConfigDirectory` (`~/.config/<id>`), `Application.DataDirectory` (`~/.local/share/<id>`) and `Application.CacheDirectory` (`~/.cache/<id>`), and it is the window's class — `GtkApplication`'s application id, and the program name X11 builds `WM_CLASS` from — and the name its `<id>.metainfo.xml` and a package carry. A value that is not a string, or not an application id (at least one dot, no element starting with a digit — the platform's `g_application_id_is_valid`) **stops the program when the project loads**, because a class nothing matches is a window no dock recognises |
| `version` | `Application.Version`; free text, optional. What the project calls its own release — not the runtime's, which is `Runtime.Version` |
| `startup` | the class instantiated and shown at launch |
| `main` | a **function** to call instead, for a project with no window (below). Excludes `startup` |
| `singleInstance` | `true` makes a second run of the project **hand its arguments to the first and exit `0`**, raising the first's window, instead of opening another. Optional, default `false`. It **needs an `id`** (the name the instances find each other by on the session bus) and a value that is not `true` or `false` **stops the program when the project loads**. The first instance hears it in `Application.OnSecondInstance(args, directory)`. With no session bus there is only ever one process, as before; on Windows a local mutex and a named pipe do it, with no bus. **A window's key**: on a `main` project there is no window to bring forward and it does nothing, which `bintana check` says as a warning |
| `privileged` | an array of project directories under this one that `Privilege.Run`/`Privilege.Wait` may ask the OS to run elevated. Each must be a `main` project; a helper with a window is refused, because the application's own window is never elevated. Optional, default none: `Privilege.Run` refuses every helper |
| `sources` | `.js` files to evaluate, in this order, as paths relative to the project (`"widgets/Stepper.js"`); an absolute path is read as it is |
| `uses` | libraries of shared classes to load **before** the project's own sources (`["charts"]`); a name ending in `?` is optional — see [Libraries](#libraries-uses) |
| `description` | not used by the runtime; the IDE writes it and leaves it alone |
| `launch` | how the project is run, as named configurations — arguments, working directory, environment (below). **Read by the IDE and not by the runtime**, which takes its arguments from the command line like any program |
| `accessibility` | how loudly the IDE says a control of a `.form` cannot be named to a screen reader: `"warning"` (the default), `"info"` or `"off"` -- **one word for all three rules**, not one per rule. **Read by the IDE and not by the runtime**, like `launch`. A word that is not one of the three is reported by the manifest check and treated as the default |

Without `sources`, every `.js` under the project is loaded — subdirectories
included — sorted by path, so at least the order is reproducible. **An empty list
is the same as no list**: `collect_sources` falls back to the directory scan when
what it built is empty, so `"sources": []` loads exactly what the missing key loads.

**A source can choose its platform in its filename**: `Foo.linux.js`,
`Foo.windows.js` and `Foo.macos.js` are alternatives for the logical name
`Foo.js`, and only the running build's file is read — the others are not compiled,
so they may use what that platform has and this one lacks. A plain `Foo.js` is
the fallback when there is no matching variant; when the two exist together the
host variant wins and the plain file is not loaded. A `sources` (or a library's
`worker`) list may name the logical file, a variant, or several variants of it:
the host's file loads once and the others are skipped. An `import` of a path takes
the same file: `import { X } from "./Foo.js"` reads the host's variant when there is
one. It names the logical file and never another platform's, which is an error; so
is a variant that imports its own logical name, since that is itself -- what the
variants share goes in a file of another name. `Environment.Platform`
answers the tag the build compares against (`"linux"`, `"windows"`, `"macos"`).
The same rule applies to a library's `.js`; `bintana check` and the IDE read only
the running platform's variant.
Worth knowing before writing code that asks whether a project has one — an
`Array.isArray` check calls an empty list a list, and the IDE used to, which would
have frozen the load order of a project that had asked for the scan. It *matters* whenever one class is named while another is being **declared**, and
that is two cases rather than one. `extends` is the obvious one: the parent has to
be evaluated first. The other is a **static field that mentions a class**, which
runs at declaration just the same — `Lines: Field.List(Line)` in a `Record` is a
`ReferenceError: Line is not defined` if `Line`'s file comes second, with the
traceback pointing at the declaration and nothing pointing at `sources`.
[`examples/quote`](https://github.com/getbintana/bintana/tree/main/examples/quote) is the case in the tree: `Quote.js` before
`QuoteForm.js`, and `Line` before `Quote` inside it. Where the order cannot be
arranged, `Field.List(() => Line)` defers the mention to the first use instead —
see [runtime-api.md](runtime-api.md#a-record-inside-a-record). Creating a form from
the IDE registers it in `sources`, and without that entry the class silently never
loads.

### `launch`: how the project is run

```json
"launch": [
  { "name": "Demo",
    "arguments": ["--data", "demo/facturas"],
    "directory": "",
    "environment": ["BTA_DEMO=1"],
    "strict": true,
    "stoponthrow": false }
]
```

| Key | Meaning |
|---|---|
| `name` | what the *Project → Run configuration* menu shows. Required, and its own |
| `arguments` | handed to the project as `Application.Arguments`, one entry per argument — not one string to split, because a path with a space in it is ordinary |
| `directory` | where the child starts. Empty is the project's own, which is what most want |
| `environment` | `NAME=value`, one a line. A **change** and not a replacement: what is not named here is inherited, since a child that lost `HOME` would not start |
| `strict` | run it with [`--strict`](https://github.com/getbintana/bintana/blob/main/docs/notes/strict-checks.md) |
| `stoponthrow` | the debugger stops where something is thrown |

**Versioned on purpose.** *What this project needs in order to start* is a fact
about the project and not about whoever opened it, so it sits beside `sources`
and `uses` and the whole team gets it. Two things that are **not** here, because
they are not that: which configuration you have chosen, and the IDE's *run
strictly anyway* tick. Both are yours, both are in `Settings`, and neither is
committed.

**The switches are copied, not inherited.** The IDE keeps a global *suggestion*
— which switches a new configuration should start with — and copies it in when
one is made. Changing the suggestion afterwards changes nothing that exists,
which is `git init`'s pattern rather than `git config`'s, and `/etc/skel`'s for a
new account. What it buys is that this file says what will happen, whole: nothing
in it depends on the machine of whoever reads it.

A project with no `launch` is the ordinary case and runs exactly as it always
did: its own directory, no arguments.

### `main`: a project with no window

```json
{ "name": "runner", "id": "io.github.you.Runner", "main": "Main" }
```

A project declares `startup` or it declares `main`, and the difference is whether
it draws. `main` names a function, it is called with no arguments once the sources
are loaded, and **GTK is never initialised**: the program runs with no display,
which is what a tool run over ssh, from a hook or inside CI needs.

It is for the work *around* an application — a test runner, a build step, a tool
that reads the desktop's icon themes off the disk. Those were shell scripts, and a
shell script is a second language in the repository with a second set of rules.

The program ends when nothing is owed an answer: no child running, no timer armed,
no file watched. So a `main` that prints and returns ends by returning, and one
that spawns something waits for it without being told to — the bargain node makes,
and the only one under which both shapes are written the obvious way.
`Application.Quit(code)` ends it at any point, and is the only way to end it with a
status.

Everything a form needs is still declared — the widget classes, `Form`, `Timer` —
but there is no display to build one on: `new Form()` in a console project is a
GTK error, not a Bintana one. `Application.HasIcon` answers `false`,
`Application.Icons()` answers empty and `File.Info(path).Icon` answers `""` for
the same reason — all three resolve against the icon theme — and that is a fact
about the display rather than about the desktop. The other four fields of `Info`
answer normally. A tool that asks what icons exist has to
read the themes off the disk, which is what it wanted anyway (see
[testing.md](https://github.com/getbintana/bintana/blob/main/docs/testing.md)).

**A `main` project is also the only shape a privileged helper may take.** The
`"privileged"` array names the helper projects under this one that
`Privilege.Run`/`Privilege.Wait` may ask the OS to run; each must declare `main`,
and a helper that declares `startup` is refused before anything is launched.
**A directory with its own `project.btp` is a project of its own**, at any
depth, the first level included: the application does not load its sources, and it is checked with
`bintana check tools/install` rather than as a folder of the parent.
The application's own window is never elevated: on Linux the launcher is
`pkexec` and polkit's agent asks, on Windows it is UAC through the runtime's
`--elevate` mode, and the helper prints its result to the job `Privilege.Run`
answers. See [`Privilege`](reference/globals/Privilege.md).

**No widget is not no drawing.** [`Drawing`](llm/library.md#drawing) hands a
`Painter` over a PNG or a PDF with no control behind it, so a nightly job writes
its report with `lib/report`'s `ReportDocument` and its charts with
`lib/charts`' `ChartDocument` — the same pages and the same pictures the controls
show, in black ink, with no display.

`project.btp` is the name the desktop knows: the installed IDE declares
`application/x-bintana-project` in its menu entry, so a double click on the file
opens the project (see [installing.md](https://github.com/getbintana/bintana/blob/main/docs/installing.md)).
A project written before the rename keeps running from `project.json`: the
runtime and the IDE read that name when there is no `.btp`, and nothing new
writes it. New projects get `project.btp`.

A missing `project.btp` is not fatal: the IDE will open the directory and say the
project cannot run. Neither is a broken one: the IDE reads it as a `Record` (see
[ide.md](ide.md#projectbtp-as-a-record)), reports everything wrong with it in the
console, and opens the project anyway — refusing would leave the one program that
can fix the file unable to open it. A key the runtime does not know is left
untouched when the IDE saves, so a manifest from a newer version survives an older
one editing it.

## The metainfo: `<id>.metainfo.xml`

An optional file beside `project.btp`, and the only one in a project the
**runtime never reads**: it is AppStream metadata, so the programs that read it
are a software centre, an installer and the packaging tool — the AppStream
specification's own format, written and read with [`Xml`](reference/globals/Xml.md).

| | |
|---|---|
| the name | `<id>.metainfo.xml`, from `project.btp`'s `id`. A project with no id has none — and, if it has a `startup` or a `main`, does not start either |
| `<id>` | the same string as `project.btp`'s `id` |
| the primary `<name>` | the same string as `project.btp`'s `name`; a `<name xml:lang="es">` is a translation and is not that name |
| everything else | AppStream's: `<summary>`, `<description>` and its `<p>` paragraphs, `<developer>`, the two licenses, `<url type="homepage">`, `<categories>`, `<releases>`, `<screenshots>`… |

**The identity is checked, and the rest is not.** Those two strings are the
project's identity — the window's class, the package's name and what a software
centre shows are one name — so `Metainfo.problems` reports a file whose
`<id>`, `<name>` or file name disagrees with the manifest, and the packaging
step refuses over it. Everything else is prose a person edits.

**The IDE edits it two ways, and they do not fight.** *Application info…* edits
the common fields and writes the identity from the manifest on every save, so
the two cannot drift while it is the writer; the raw tab (the file opens as XML
in the tree) is where translations, screenshots and anything the form does not
model are written. Both are lossless: the DOM keeps what it is not asked about,
so a `<p xml:lang="es">` survives an edit of the primary description.

## Libraries: `uses`

**A library is a directory of `.js` and `.form` files.** No manifest, no version,
no dependencies of its own: what a project was short of is a place to keep shared
*classes*, and a directory of them is the whole of what that takes.

```json
{ "name": "Sales", "id": "io.github.you.Sales", "startup": "MainForm", "uses": ["charts"] }
```

Its sources are evaluated **before** the project's own -- a project's class may
extend a library's and never the other way round -- and **its forms are indexed
with the project's**, which is what lets a form say `"type": "Chart"` about a
class that is not in the project tree.

**A name ending in `?` is optional**: a library that is installed is loaded as
usual, and one that is not is skipped, so a project can name a capability it
works without -- a native half, a plugin it may not have.  **What it exports is
reached by its bare name** (`typeof GiacFlow !== "undefined"`), and a `Task`'s file, which has only what it
imports, says `import optional { GiacFlow } from "giacflow"`: the name is
undefined where the library is not installed. An ordinary `import` needs it: the
file does not load without it, and one in `sources` takes the program with it --
`bintana check` warns of that.  The `?` is not part
of the name; `Runtime.Uses()` lists only what the run really loaded.  A name
without the marker that is not installed still stops the program, with every
path it tried.

Everything a project can have beside its classes, a library can have too:

| | |
|---|---|
| `<lib>/project.btp` | **`sources` orders the library's own `.js`**, and **`worker` names the subset a `Task` worker may import**. A library with one class needs neither; one whose classes extend each other needs `sources`, because `BarChart extends Chart` sorts the wrong way round by path. `worker` is for a library that also has a widget module: the main thread loads `sources`, while a worker's `import` evaluates only `worker` (and what those files import by path). Without `worker`, a worker falls back to `sources`, which is the old behaviour; an empty `worker` list says the library has no safe half and refuses with a sentence. **`uses` names the libraries this one needs**, loaded before it and resolved as the project would resolve them -- the project's own copy first -- so a project names only what it uses itself (`report` names `charts` and `drawing`); `Runtime.Uses()` answers the whole list a run loads. **`"display": true` says the library is a window project's** -- its classes are controls or forms -- and the console host refuses it by name before loading it into a project that declares `main`; **`"display": ["Chart.js"]` names the files that are**, for a library with a document half everybody may use (`charts`, `report`), which the console host loads less those files. **`"plugin": "lazy"` defers the library's native half** (`<name>/<name>.so`): the shared object is not mapped at boot and `Runtime.LoadPlugin(name)` opens it when a caller needs it, installing its globals then. A lazy plugin's errors are that call's Error, not the fatal sentence a broken eager plugin gets; it can only be loaded on the main thread, since a `Task` takes the plugins that were loaded when it started. Reusing the names is the whole mechanism -- there is no second manifest format. Nothing else in that file means anything, and `bintana <library>` is not a thing to do |
| `<lib>/po/<lang>.po` | its own catalogue, read **before** the project's. One table and several files, so a project that translates a string a library also translates has the last word; a language only a library ships is still offered by `Locale.Available` |
| `<lib>/icons/` | on the icon search path after the project's, so a project can put its own drawing over a library's by shipping the same name |
| `<lib>/app.css` | **not** read. A stylesheet belongs to an application: a library that restyled every `button` in the program would be the one thing here that cannot be overruled |
| `<lib>/<name>.<suffix>` | **the native half**: a plugin, named after the directory and loaded before the library's `.js` so it can install a global the JavaScript then wraps. `so`, `dll` or `dylib` by platform. A directory with none is an ordinary JavaScript library; one that is there and cannot be used stops the program. See [plugins.md](https://github.com/getbintana/bintana/blob/main/docs/plugins.md) |

### Where a library is looked for

Six places, most specific first. `lib_candidates` in `bta_runtime.c` is the list
and carries the reasons; this is the summary:

| | |
|---|---|
| `<project>/lib/<name>` | the project's own copy, or a library private to it |
| `$BINTANA_LIB_PATH` | colon separated. Developing a library that is in neither tree yet |
| `~/.local/share/bintana/lib/<name>` | installed for one person, without root |
| `<binary>/../lib/<name>` | **the source tree**, uninstalled |
| `<binary>/../share/bintana/lib/<name>` | installed beside the binary |
| `/usr/share/bintana/lib/<name>` | a distribution's, with the binary elsewhere |

**The two that resolve from the binary are the same relative hop**, and that is
the point: `bin/` and `share/bintana/` move together under `--prefix` and under a
packager's `DESTDIR`, where a path baked in at configure time does not. It is the
argument [`tools/bintana-ide.in`](https://github.com/getbintana/bintana/blob/main/tools/bintana-ide.in) already makes for the
launcher, applied inside the runtime -- and it is what makes
`./build/bintana examples/charts` find `lib/charts` in the source tree with nothing
configured and nothing installed. The order otherwise follows the icon theme's,
which this codebase already walks in `tests/icons`: the user's own, then the
system's.

A name that is not found **stops the program**, printing every path it tried.
Carrying on would fail a moment later with `unknown widget type 'Chart'`, which
says nothing about a missing library.

**The search is published in both directions**, which is what lets a tool write
this key rather than only read it: `Runtime.LibraryPath(name, [project])`
resolves one name, and `Runtime.Libraries([project])` says which names those
six places offer — sorted, each once, the nearest copy winning exactly as `uses`
would resolve it. The IDE's project dialog ticks them off the second one; it is
in the runtime because a second copy of a six-entry search path drifts, and the
copy that drifts is the one nobody runs from a shell.

Five ship here. `lib/charts` is [`examples/charts`](https://github.com/getbintana/bintana/tree/main/examples/charts)' chart
component, `lib/report` is the banded `Report` that
[`examples/report`](https://github.com/getbintana/bintana/tree/main/examples/report) draws a statement of account with,
`lib/markdown` is the document viewer
[`examples/markdown`](https://github.com/getbintana/bintana/tree/main/examples/markdown) reads its own guide in, and `lib/qr`
is the encoder and the view [`examples/qr`](https://github.com/getbintana/bintana/tree/main/examples/qr) draws codes with;
`lib/package` is the packaging step the IDE uses and
[`tools/pack.sh`](https://github.com/getbintana/bintana/blob/main/tools/pack.sh) is a command line around. None of them uses
any of the optional files beside its classes, which is the ordinary case for a
library that is a handful of classes. What they publish is documented like the
runtime's own surface, in [llm/charts.md](llm/charts.md),
[llm/report.md](llm/report.md), [llm/markdown.md](llm/markdown.md),
[llm/qr.md](llm/qr.md) and [llm/package.md](llm/package.md), and
`tests/api.sh` holds those pages to the same completeness rule it holds
`llm/controls.md` to: **a library that ships with the runtime is part of the
contract**, and a property nobody wrote down is a property nobody can use.

Completeness is not correctness, though, and for a library that draws, the page
being complete says nothing about the drawing being right: `tests/report` and
`tests/markdown` are the other half, and each asserts what landed on the page off
`DrawingArea.Dump()`.

## The .form format

Pure JSON, and the loader knows no control in particular.

```json
{
  "format": "bintana-form/1",
  "class": "MainForm",
  "properties": { "Text": "Hello", "Width": 420, "Height": 260 },
  "actions": [ ... ],
  "menus": [ ... ],
  "children": [ ... ]
}
```

| Key | Meaning |
|---|---|
| `format` | `"bintana-form/1"`. Written by the serialiser; not enforced on load |
| `class` | the class this file belongs to. The constructor looks for `<Class>.form` by name, in any folder of the project |
| `properties` | assigned to the form itself |
| `actions` | commands a button, a menu item and a key point at; forms only. **Before `menus`**: both a menu item and a control may name one |
| `menus` | see below; forms only |
| `children` | the widget tree |

A child node:

```json
{
  "type": "Button",
  "name": "BtnSave",
  "properties": { "X": 20, "Y": 96, "Width": 120, "Height": 36, "Text": "Save" },
  "children": []
}
```

- `type` is a class name, resolved by `Widget.New`: the runtime's widgets first,
  then the project's own classes -- which is how a component appears in a `.form`
  as an ordinary type. A project's classes live in the global lexical scope and
  never land on `globalThis`, so looking one up there would find nothing.
- `name` becomes `widget.Name`, is in scope as the bare name in the form's
  instance methods, and is the prefix of its handlers. It has to be a valid
  identifier **in ASCII** — see the note below, because that is narrower than
  what JavaScript itself accepts. **Every control has one.** The loader builds
  a node without it, but nothing can then reach the control — no handler, no
  `this.<name>`, no row in the IDE's control tree — so `bintana check` warns,
  and the IDE names it after its class (`Separator1`) when it opens the form,
  which leaves the tab unsaved until the name is written. A `""` is refused.
- `properties` are applied **in the order written**, as plain assignments. A
  value that is a **plain object or array** is written as JSON and assigned as
  the same shape — a report's `Sections` is the case — while a class instance is
  not: the loader would hand the setter an object it cannot use, and only a
  `Decimal` carries the machine text its setter reads. Order
  can matter: `Value` before `Max` on a `SpinBox` would be clamped, which is why
  the factory range is wide, and `Arrangement` is written first by the serialiser
  so that every coordinate and size after it is read in the layout it was meant
  for. Re-arranging a container that already holds children is legal and keeps
  them (see [widgets.md](widgets.md#panel-and-the-boxes)); what the ordering buys
  is that a `Fixed` node's `X`/`Y` are not applied to a box on the way in.
  **A property a class declares as deferred is applied after `children`,
  whatever place it has in the file**: `ListBox.Index` and `ComboBox.Index`
  select a row, and the rows arrive with `Items` — the serialiser writes `Index`
  first because it sorts, and the loader puts it right. `RowList.Index` is the
  same, and its rows are its `children`; so are `Tabs` and `Current`
  of a `Notebook` and a `Switcher`, whose pages are. `Widget.DeferredProperties(type)`
  is the list, so the order is the class's answer and not a rule each file has
  to remember.
  **Applying a property raises no handler by name.** A setter GTK answers with
  a signal -- `ComboBox.Index`, `TextBox.Text`, a `Notebook`'s first page --
  would otherwise reach `Cmb_Select` before the controls declared after it are
  on the form; while a `.form` is applied, `<name>_<event>` on its form is not
  called, and a handler put on with `On` still is. The declared values are the
  starting state, read in `Form_Open`. After the load, the same assignment from
  code raises its event as it always has.
- `children` nest to at most **128** deep. A container's children are added to
  it, not to the form.
- `design` is the other dictionary a node may carry: see below.

### What the class sees

The class the `.form` names has its controls, parts, menu items and actions in scope in every
instance method: `BtnSave.Text` is `this.BtnSave.Text`, and `Clock.Delay` is
`this.Clock.Delay`. A child at any depth, a part in `components`, an item of
`menus`, of a control's `Menu` or of a table's `HeaderMenu`, and an entry of
`actions` are names; a control or a menu the code makes is not. `this.`
reaches the form itself, its fields and its methods, and reaches a control or a
part too.

The name is **read-only** — `BtnSave = …`, `BtnSave++`, `delete BtnSave` and
`for (BtnSave of …)` are refused when the file is compiled, and a part's name
is the same — while its properties are ordinary: `BtnSave.Text = …`,
`delete BtnSave.Tag`. It is a scope, not a rewrite, so a parameter or local of
the same name wins; a constructor, a `static` method and a class field
initializer do not see the controls. A control or part may not take a name the
project declares at top level or the runtime owns: it would shadow it, so the
form refuses to load and the project check reports it.

**A file that is not a form is refused, not half-read.** The root has to be a
JSON object: a list, a scalar or `null` is an error naming the file, not an
empty window. `properties` is an object; `children`, `menus` and `actions` are
lists; every entry of `children` is an object with a `type`; and a tree nests at
most 128 deep. A control's name is an ASCII identifier; a menu item's or a
command's must be a **GLib action name** — letters, digits, `-` and `.`, so an
underscore is refused there and a hyphen accepted — because it becomes
`form.<name>` in a detailed action. A missing key and `null` both mean *not
written*. The loader says which key and which file, and the application does
not start; a name GLib cannot use is refused there and not left to GTK, which
aborts the process on `form.a b` and warns *Don't know how to handle this item*
on `form.M_1`. `bintana check` reports the same shapes as errors,
one row per problem, and goes on with the rest of the project instead of
stopping the pass.

**Every name the runtime looks something up by is ASCII**, and that is narrower
than the language it is written in: QuickJS accepts `Peón` as an identifier and
this does not. It holds for a node's `type` and `name`, for `startup` and
`entry` in `project.btp`, and for a `Task` subclass — the first letter must be
`A-Z`, `a-z`, `_` or `$`, and the rest those plus `0-9`. So a class called
`Peón` is refused as *"'Peón' is not a valid class name"* and a control named
`año` as *"form: 'año' is not a usable control name"*, and both refusals are
about the spelling rather than about the class being missing.

A **folder** is the one place this is not a refusal: a folder whose name is not
an identifier simply contributes no namespace prefix, and the classes under it
stay findable by their bare names. A file is indexed whatever it is called; it
is the *class* the code declares that has to be spellable.

The limit is the runtime's own and not the engine's, and it is worth knowing
because nothing about it is obvious from an error that says a class was not
found.

### `design`: what the designer shows, and the application never does

```json
{ "type": "Label", "name": "LblStatus",
  "properties": { "Text": "{0} files, {1} unsaved" },
  "design":     { "Text": "12 files, 2 unsaved" } }
```

`properties` is what the application will run with; `design` is what the
*designer* should show, so a form whose text the code fills in can still be laid
out. Android's `tools:` namespace is the same idea, and `strip` above is the
precedent for a node key that is neither a type nor a property.

**A design value cannot reach a running application**, and structurally rather
than by a check: the only code that applies one is `Container.AddNode(node,
true)`, the designing branch, and the C loader has no idea the key exists.

**It is worth whatever the property is worth**, not only text: the block is
applied over `properties`, so anything settable can carry one. A list that is
filled at run time is the case that needs it — `"design": { "Items": ["Ana",
"Beto"] }` on a `ListBox`, `"design": { "Count": 3 }` on a `TableView`, which is
its on-demand mode and draws that many rows under the headings.

The IDE's property grid edits this block behind its *Design values* switch, and
its sample button fills one with **literal words** — so the file holds text
rather than a token the loader would have to understand.

### `item`: what a list holds while it is being designed

```json
{ "type": "RowList", "name": "Contacts",
  "properties": { "X": 16, "Y": 48, "Width": 380, "Height": 200 },
  "item":       { "of": "Partes.Chip", "count": 3 } }
```

A list is filled by the program, so a designer draws it as an empty box — and a
form is laid out *around* one: how tall a row is decides whether what sits under
the list collides with it. `item` names a **component** and how many of it to
draw. Android's `tools:listitem` is the same idea; pointing at a class rather
than at a layout file is the one change, and it is what lets the form's own code
build the same thing, so the drawing and the program are one widget instead of
two that drift.

**A key of its own and not a design value**, which is forced rather than chosen:
`design` is applied over `properties` by `AddNode(node, true)`, so a key that is
not a property throws there and the control falls back to a stand-in. `strip` is
the precedent for a node saying something that is neither its type nor a
property.

[`examples/contacts`](https://github.com/getbintana/bintana/tree/main/examples/contacts) is the one that has one, and it is
worth reading as the argument for the shape: its row used to be a forty-line
`row(contact)` method — a class with the word `class` left out — and is a
`Contact` component now, so the designer draws the same class the program builds.
The row's own labels carry `design` values, which is what puts a plausible name
and city in the drawn rows.

**The runtime carries it and applies nothing.** It is written by the serialiser
(`SetItem`/`Item`) so the key survives a round trip through a designer that
opened the file — a designer cannot put it back by itself, because `Serialize`
recurses past anything nested. While it is set the serialiser writes **no
children** for that container, so a save can never turn three drawn rows into
three real ones.

### Prose, and the catalogue

The loader looks every property the control's class declares as prose up in
`po/<lang>.po` on its way in, so a `.form` needs no markup for a translated
application. Menu `text` labels go through it too.

Which properties those are is the class's own declaration — `Widget
.TextProperties()` publishes it — and never a rule about the name, because
`SourceEditor.Text` is source code and `Style` is a class name. See
[resources.md](resources.md).

The serialiser writes the **declared** value back, not the translated one. That
matters more than it sounds: it reads the current value of every property, so
without a note a form opened in Spanish and saved would come back with the
Spanish in it and the original gone — the same shape as rule 5 below, where
saving an allocation turned a measurement into a floor.

The parent-then-position order is load-bearing in the other direction too: a
widget must be attached to its parent **before** `X`/`Y` are applied, or the
coordinates never reach a live `GtkFixed`. The loader and `Container.AddNode()`
both do it in that order.

A form with no `.form` file is legal — it is built from code, and that is what
`tests/widgets` does for its round-trip check.

Note that the sentence about `GtkFixed` above is now `BtaFixed`, but the order is
the same rule.

### `strip`: the one child that is not a page

A child of a `Notebook` may carry **`"strip"`** — `"Start"` or `"End"` — which
puts it in the tab strip rather than making it a page:

```json
{ "type": "Button", "name": "TabActions", "strip": "End",
  "properties": { "Tooltip": "Tab actions", "Menu": [ ... ] } }
```

(No `Icon` here on purpose: a `.form` can name only one, and a name the desktop
lacks is dropped in silence. The IDE picks this button's icon in code from a list
of candidates and falls back to a glyph — see [the IDE](ide.md#tabs).)

A `Switcher`'s pages have no such thing: its strip is a segmented control and
there is nowhere in it for a widget to go, so `Tabs` — a list of plain strings —
is all a switcher's strip can be, and the whole of it.

It is the only place a child node says *where* it goes and not just what it is,
and it exists because a notebook's `children` **are** its pages by definition:
there was no word for the other thing a notebook can hold. Without one, a strip
widget could only be put there from code and the next save deleted it — silently,
which is the worst kind, and which is what stopped the IDE's own window from
surviving a round trip through its own designer.

The loader calls `SetAction()` for it rather than attaching it, so whatever that
method does about adoption and lifetimes it does here too; `Notebook.Serialize()`
asks `GetAction()` for both ends and writes them back with the marker. `Count`
and `Children` go on meaning pages throughout.

### Actions

A command several places point at, declared once:

```json
"actions": [
  { "name": "ActDelCtl", "text": "Delete control", "icon": "edit-delete",
    "shortcut": "Delete", "enabled": false }
]
```

| Key | Meaning |
|---|---|
| `name` | required. It becomes `this.<name>` and `<name>_Click`, exactly as a menu item's does |
| `text` | the label a control or a menu item takes when it declared none. **Translated**, once, however many places show it |
| `icon` | likewise |
| `shortcut` | an accelerator, or a list of them. One that is not (`Ctrl+S` for `<Control>s`) is refused when the form loads |
| `enabled` | `false` for a command that starts unavailable — which a command needing a selection does |

A control names one with the ordinary property `"Action": "ActDelCtl"`, and a
menu item with `{ "action": "ActDelCtl" }` **instead of** a `name` — an item that
points at a command is not one, so it has nothing to name. The block comes
before `menus` because the loader reads it first.

The behaviour, and what it refuses, is in
[widgets.md](widgets.md#action-one-command-in-several-places).

### Menus

Menus are declared on the form, next to its controls:

```json
"menus": [
  { "name": "MnuFile", "text": "_File", "children": [
      { "name": "MnuSave", "text": "Save", "shortcut": "<Control>s" },
      { "separator": true },
      { "name": "MnuRecent", "text": "Recent", "dynamic": true },
      { "name": "MnuQuit", "text": "Quit", "shortcut": ["<Control>q", "<Control>w"] }
  ]}
]
```

| Key | Meaning |
|---|---|
| `text` | the label. `_` marks the mnemonic, GTK style |
| `name` | required for a leaf: it becomes `this.<name>` and `<name>_Click` |
| `children` | makes it a submenu; a submenu needs no name |
| `separator` | `true` for a rule between items |
| `shortcut` | an accelerator, or a list of them. One that is not (`Ctrl+S` for `<Control>s`) is refused when the form loads |
| `dynamic` | `true` for a submenu whose entries the application assigns |
| `check` | `true` for an item that ticks on and off; `Value` is the tick |
| `radio` | `true` on a `dynamic` item: marks the entry chosen, and `Value` is its index |
| `enabled` | `false` for an item that starts disabled, as a command declares |

Any other key is refused by name when the form loads, `Enabled` for `enabled`
included (`menu: MnuSave has no option Enabled: did you mean enabled?`), and
`bintana check` says it before. A control's `Menu`, a table's `HeaderMenu` and the
`actions` block are held to their keys the same way.

The IDE edits this block with `Ctrl+M` rather than by hand; see
[ide.md](ide.md#the-menu-editor).

Implementation notes that leak into the format:

- A separator is not an item. GMenu has no such thing: each run of items between
  separators becomes one *section*, and the sections are what draw the rules.
- Each item is one `GSimpleAction` in a per-window group named `form`, so two forms
  can use the same item names.
- A `dynamic` item's action takes the entry index as its parameter, which is why
  its entries need no names of their own and why `Click(index)` takes one.
- What draws a tick or a radio mark is the *action*, not the item: a boolean state
  and no parameter is a tick, an index parameter with a state is a mark. So the
  four kinds differ only in how the action is declared, and `radio` without
  `dynamic` is refused rather than drawing an item whose mark can never appear —
  there would be no entries to mark. `check` together with `dynamic` is refused
  for the mirror reason: a dynamic item's state is *which* entry, which is `radio`.
- An accelerator can only name a command that takes no argument, so `dynamic` and
  `radio` items have none: which of their entries would it press?
- Labels of `dynamic` entries are **data**: `bta_menu.c` doubles any `_` so a
  project called `foo_bar` reads as `foo_bar` instead of losing the `b` to a
  mnemonic. Text declared in the `.form` keeps mnemonic behaviour.

## Serialisation rules

`Form.prototype.Serialize()` produces the whole file; `Widget.prototype.Serialize()`
one node. They are the exact inverse of the loader, and what to write is
*discovered*, never listed:

1. Walk the prototype chain for accessors with **both** a getter and a setter.
   Read-only ones (`ListBox.Count`, `Editor.Line`, `Container.Children`) are
   skipped because the loader could never assign them back.
2. Skip values equal to a freshly constructed control's, so a file says only what
   was actually changed. The comparison instantiates one bare control per type,
   once, and caches it.
3. Skip `Name` (written as the node's `name`), `Caption` (an alias of `Text`, which
   would be written twice) and `Modified` (editing state, not design state); and
   skip `HExpand`/`VExpand` when `Expand: true` is written, since it already says
   both. A half on its own is written as that half. A `ComboBox` with `Items`
   written never writes `Text` (the chosen row's words), nor an `Index` that is
   the one assigning `Items` picks. A `Grid` or a `Flow` writes its two gaps as `Spacing`
   when they are equal and as `RowSpacing`/`ColumnSpacing` when they are not --
   never all three: `Spacing` sets both, and applied after the halves it would
   put the rows at the columns' gap.
4. Skip `X`/`Y` unless the parent lays out by coordinate -- which a box, a
   `Grid`, a `Flow`, a `RowList` and an **`Overlay`** do not: a layer of a stack
   is placed by `HAlign`/`VAlign`/`Margin`, so a hand-written file carrying
   coordinates on one loses those two numbers the first time it is saved.
   `Container.Placement` is the property that answers which model a container
   uses, and the designer's grid greys the rows and says why.
5. Skip `Width`/`Height` for a child of a box **unless one was declared** -- see
   below.
6. Write `Arrangement` first when present, so the sizes and coordinates that
   follow it are applied in the layout they belong to. Not because the property
   refuses to be set later -- it does not, and re-arranging keeps the children.
7. Only strings, numbers, booleans and arrays are written. Anything else (a widget
   value, an object) is not representable and is left out.
8. `menus` are written back from the spec the loader was given (`Form.Menus`),
   before `children`. They cannot be read back from GTK -- a GMenu has no nesting
   left, its separators are section boundaries and its items are actions -- so the
   spec is kept for exactly this reason. Without it, saving a form from the
   designer dropped its whole menu bar, silently.

Consequences worth knowing: `DragData`, `AcceptDrop` and `Tooltip` are ordinary
properties, so they round-trip through the `.form` and appear in the designer's
grid like everything else. `Menus` is read-only, which is what keeps it out of
`properties` and at the top level where it belongs.

### Sizes in a box

Rule 5 is the one that had to be learnt. Inside a container that lays out by
coordinate, a size is the design and belongs in the file. Inside a **box** it is
a *request* -- a floor -- and the box decides the rest.

`Width` and `Height` report the **allocation** when nothing was declared, which
is what makes them worth reading and dangerous to write down: saving what a
control happened to measure turns today's measurement into tomorrow's minimum.
The IDE's own notebook page measured 427 tall while a file was open, and once
saved it kept 427px of blank under the tab strip in the designer, at every window
size, with nothing on screen to say why.

So the serialiser asks `SizeRequest()` -- what was asked for, `-1` on an axis
nobody declared -- rather than the properties. A control that did ask keeps its
size: a 34px button in a toolbar is a decision, not a measurement.

## The icons directory

`<project>/icons` is added to the GTK icon search path at startup, at the **end**,
so an application cannot shadow the desktop's icons. The layout is flat:

```
icons/bta-button-symbolic.svg   ->  Icon = "bta-button-symbolic"
```

A name ending in `-symbolic` is recoloured by GTK to follow the text colour, which
is what makes one drawing work on a light theme, a dark theme, and inverted on a
selected button. For that the art has to be **fills**: the recolouring forces
`fill`, so a `stroke` keeps the colour written in the file.

Prefer the desktop's own icon and keep yours as the fallback, chosen with
`Application.HasIcon()`. That predicate renders the icon and looks for ink, because
a theme's index can claim a name it does not ship (GTK hands back `image-missing`)
or ship an SVG that renders to nothing — art placed outside the frame with no
`viewBox`. On the machine this was written on, four of nine "universal" desktop
names fail one way or the other.
