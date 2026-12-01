# Application

The running program: what it is called, where its files are, and how it ends.

## Every member

| | | |
|---|---|---|
| `ActiveForm()` | the form of the application's active window, or `null` when that window is not one of the program's forms (a `Message`, a dialog of another kind) | [the current form](#the-current-form) |
| `Arguments` | whatever followed the project directory on the command line, as an array | [the project](#the-project) |
| `CheckSource(text, [class], [names])` | `null` when the text is valid JavaScript, else `{ Message, Line, Column }` | [asking about the machine](#asking-about-the-machine) |
| `CurrentForm()` | the form whose event handler is running, or `null` outside one (a timer callback, an action, a library function called later) | [the current form](#the-current-form) |
| `FormUses(text, class, names)` | every bare name the compiler resolves to a `.form`'s scope in `text`, with the names of the form passed in | [asking about the machine](#asking-about-the-machine) |
| `Symbols(text)` | what the text declares — `[{ Name, Kind, Line, Parent, Super, From, Params, End, Doc, Returns }]`, out of the parser and with nothing run | [asking about the machine](#asking-about-the-machine) |
| `FreeNames(text)` | every name the text reads, writes or calls that nothing in it declares and the runtime does not answer — one row per use, in the order of the code, out of the compiler and with nothing run | [asking about the machine](#asking-about-the-machine) |
| `Globals()` | every name on the global object: the runtime's own, the ones a library installed, and the JavaScript builtins -- `Math`, `JSON`, `Date`, `Map`, `Timer`, `File`, `Logger` | [asking about the machine](#asking-about-the-machine) |
| `Parts()` | the runtime's own parts this host can have -- `media` (GStreamer | [its parts](#its-parts) |
| `ProtectPrototype()` | refuse every new name on `Object.prototype`, so code loaded later cannot change every `for...in` in the program | [protecting the prototype](#protecting-the-prototype) |
| `ConfigDirectory` | `~/.config/<id>`, **created at startup**: the application's configuration -- what a person chose, kept apart from what the application made. [`Settings`](Settings.md) writes there | [where its files are](#where-its-files-are) |
| `DataDirectory` | `~/.local/share/<id>`, **created at startup**: what the application makes and keeps -- a database, a saved document, a download -- as against what a person configured | [where its files are](#where-its-files-are) |
| `CacheDirectory` | `~/.cache/<id>`, **created at startup**: what the application can throw away and make again -- thumbnails, a downloaded copy, an index | [where its files are](#where-its-files-are) |
| `DecorationLayout` | how this desktop arranges a title bar — which buttons, and on which side | [asking about the machine](#asking-about-the-machine) |
| `Directory` | the project directory, absolute | [where its files are](#where-its-files-are) |
| `Executable` | the `bintana` binary that is running this, so a project can re-invoke it — which is how the IDE runs a project and how the test runner runs the suites | [where its files are](#where-its-files-are) |
| `HasCommand(name)` | whether that program is on the PATH | [asking about the machine](#asking-about-the-machine) |
| `HasIcon(name)` | whether that icon will actually **draw** something | [asking about the machine](#asking-about-the-machine) |
| `IconFolders` | folders of icons added to the theme after the project's own `icons/` and its libraries' | [asking about the machine](#asking-about-the-machine) |
| `Id` | from `project.btp`: the application's identity in reverse DNS — `io.github.you.App` | [the project](#the-project) |
| `Inhibit(reason, [what])` | keep the session from doing something while work runs — a backup, an export, a long download | [keeping the session awake](#keeping-the-session-awake) |
| `Icons([contains])` | every icon name available, sorted, narrowed by substring — what an icon picker is built from | [asking about the machine](#asking-about-the-machine) |
| `Libraries([project])` | the names of every library those same six places offer, sorted, each one once | [libraries](#libraries) |
| `LibraryPath(name, [project])` | where a library by that name is, or `""` — **the same six-place search the runtime does for `uses`** | [libraries](#libraries) |
| `Uses([project])` | the libraries a run of that project loads, as directories, dependencies first -- what `uses` resolves to, **a library's own `uses` included**, out of the same walk the run makes | [libraries](#libraries) |
| `Name` | from `project.btp` | [the project](#the-project) |
| `OnError` | assign `(message, stack) => …` to take over uncaught errors — **two strings, not the `Error`** | [when something throws](#when-something-throws) |
| `OnSecondInstance` | assign `(args, directory) => …`: called in the **first** instance of a project that declares `"singleInstance": true` when it is started again | [a second run](#a-second-run) |
| `Quit(code)` | quit with that exit status | [ending](#ending) |
| `Theme` | `"dark"` or `"light"` to draw the whole application in that variant of the theme whatever the desktop prefers, `""` (the default) to follow it | [light or dark](#light-or-dark) |
| `Replacements()` | every name this language takes away, and what to write instead | [asking about the machine](#asking-about-the-machine) |
| `Version` | what the **project** calls its release | [the project](#the-project) |
| `RuntimeVersion` | the version of the Bintana runtime the program is running on, as `major.minor.patch`, out of the one number CMakeLists declares | [the project](#the-project) |

## The project

| | |
|---|---|
| `Name` | from `project.btp` |
| `Id` | from `project.btp`: the application's identity in reverse DNS — `io.github.you.App`. **Every project that runs declares one**, and a project without one, or with one that is not an application id, does not start. It is **one name in five places**: the window's own class (the runtime hands it to `GtkApplication` for Wayland and to the program name for X11's `WM_CLASS`), the `<id>` of the project's metainfo, the Flatpak app id, on Windows the process's AppUserModelID -- what the taskbar groups by and what a toast belongs to -- and the name of `ConfigDirectory`, `DataDirectory` and `CacheDirectory`. **Changing it leaves those folders behind** under the old name: nothing moves them |
| `Version` | what the **project** calls its release; `""` when it declares none. **`RuntimeVersion` is the runtime's** and is not this — showing the wrong one is what an About box does until it knows the difference |
| `RuntimeVersion` | the version of the Bintana runtime the program is running on, as `major.minor.patch`, out of the one number CMakeLists declares. A bug report wants it beside `Version`, which is the project's own |
| `Arguments` | whatever followed the project directory on the command line, as an array |

## The current form

| | |
|---|---|
| `CurrentForm()` | the form whose event handler is running, or `null` outside one (a timer callback, an action, a library function called later). It is the form `this` would be in a handler, without needing `this`; a component's handler answers with the form that hosts it. A closed form is `null`. Under a project with a `main` it is always `null` |
| `ActiveForm()` | the form of the application's active window, or `null` when that window is not one of the program's forms (a `Message`, a dialog of another kind). It is what a timer callback has when it wants the window a person was last looking at: **the application's last focused window, which stays so while another application is in front** -- whether the person is looking at it now is that form's `Focused`. A project with a `main` has no window, so it is always `null` |

A handler's `this` is its form. `CurrentForm()` is the same answer for code that
has no `this` — a library call, a `Toast`, a helper function — and it is `null`
outside an event. **`Form_Open` counts**: the form exists before its window is
presented, which is exactly the moment when asking for the active window would
name the previous one. A component's handler answers with the form that hosts
it.

`ActiveForm()` is for a timer callback or a library that runs outside a
handler: it is the form of the application's active window. The active window
may be a `Message` or a dialog of another kind, in which case there is no form
to answer and it is `null`. It is the application's *last focused* window, and
**another program in front does not change it**: whether the person is looking
at that form now is its `Focused`, which is what to ask before sending a
[`Notification`](Notification.md).

[`Toast`](Toast.md) uses `CurrentForm()` first and `ActiveForm()` second, so a
message shown from a button and one shown from a timer land in the same window
without the caller naming it.

## Where its files are

| | |
|---|---|
| `Directory` | the project directory, absolute. What a relative path in a project resolves against — an image a report draws, a document a viewer opens, a data file that ships with the application |
| `ConfigDirectory` | `~/.config/<id>`, **created at startup**: the application's configuration -- what a person chose, kept apart from what the application made. [`Settings`](Settings.md) writes there. On Windows it is `%LOCALAPPDATA%\<id>`, the same folder as `DataDirectory`, which is what GLib answers for both. Nothing of yours should go in the project directory, which is a thing people hand to each other |
| `DataDirectory` | `~/.local/share/<id>`, **created at startup**: what the application makes and keeps -- a database, a saved document, a download -- as against what a person configured. On Windows `%LOCALAPPDATA%\<id>`, local and not roaming, since a database copied around with a profile is a database that breaks; in a Flatpak, the sandbox's own |
| `CacheDirectory` | `~/.cache/<id>`, **created at startup**: what the application can throw away and make again -- thumbnails, a downloaded copy, an index. A backup skips it and a person short of space deletes it, so nothing that cannot be rebuilt goes here. On Windows `%LOCALAPPDATA%\<id>\Cache`, inside the application's own folder |
| `Executable` | the `bintana` binary that is running this, so a project can re-invoke it — which is how the IDE runs a project and how the test runner runs the suites |

## Asking about the machine

| | |
|---|---|
| `HasIcon(name)` | whether that icon will actually **draw** something. Not whether the theme claims it: an icon that cannot be rasterised here is the same nothing as one that is missing |
| `Icons([contains])` | every icon name available, sorted, narrowed by substring — what an icon picker is built from |
| `IconFolders` | folders of icons added to the theme after the project's own `icons/` and its libraries'. **Assigning replaces the list** — the folders assigned before are taken out — and a relative folder is the project's. What a program that shows another project's forms needs to draw that project's icons. Default `[]` |
| `HasCommand(name)` | whether that program is on the PATH. **The question that does not need an exception**, since [`Exec`](Exec.md) throws when the program is not there |
| `DecorationLayout` | how this desktop arranges a title bar — which buttons, and on which side. What a drawn title bar reads to look like the real one |
| `CheckSource(text, [class], [names])` | `null` when the text is valid JavaScript, else `{ Message, Line, Column }`. What an editor checks a file with before saving it, and the answer `new Function(src)` is not allowed to give.  With a form's class and the names its `.form` declares, a bare `Btn = 1` or `delete Btn` is refused here, before the form loads |
| `FormUses(text, class, names)` | every bare name the compiler resolves to a `.form`'s scope in `text`, with the names of the form passed in. What an editor's rename moves: a local, a parameter, a static member, a constructor, a string and a comment look like a name and only the compiler knows which ones are the control. |
| `Symbols(text)` | what the text declares — `[{ Name, Kind, Line, Parent, Super, From, Params, End, Doc, Returns }]`, out of the parser and with nothing run. **`Kind` is `"Class"`, `"Function"`, `"Method"`, `"Static"`, `"Getter"`, `"Setter"`, `"StaticGetter"`, `"StaticSetter"` or `"Field"`** (a public instance field of a class, `total = 0;`, with `Parent` the class), or **`"Assigned"`** (a function assigned at the top level, named by its target as written — `File.LoadJson`, `Widget.prototype.Dump` — and each function an object literal holds when the literal is assigned there, as `Target.Name`), or **`"Variable"`** (each `let`/`const`/`var`, destructured name, `for...of` variable and `catch` binding, at its line) and **`"Scope"`** (every function, anonymous ones included, with its `Params` and the lines it spans, `Line` to **`End`**; one that fails to parse spans up to where it broke) — together, what a name can mean where the cursor is — or, in a module, **`"Export"`** (one per name it publishes, at its `export`: `Name` the exported name, `default` or `*`, `Parent` the local name it stands for) and **`"Import"`** (one per binding, at its `import`: `Name` the local name, `Parent` the name imported, `default` or `*`), each with **`From`**, the specifier, `""` for an export of the file's own — the member kinds are what separates `Value: T` from `Value(): T`, and a property of the class from one of the instance. **`Params` is the parameter list in the spelling a declaration uses** — `(message, [options], ...rest)`, `()` for a member that takes none, `""` for a class — for members and top-level functions, and **it is the function's own**: an arrow in its body or in a default value does not replace it. It is the one answer a host cannot get elsewhere, because ECMAScript discards a parameter's name at parse time and `Function.length` is a lower bound the moment one has a default. **`Super` is the name in a class's `extends`** and `""` for everything else, including an `extends` that is not a bare identifier. **`Doc` is the JSDoc comment touching the declaration** — the text before its first `@tag` — and **`Returns` the type in its `@returns {T}`**, both `""` when there is none; a comment that does not end on the line above or the same line documents nothing. What an editor lists a file with, and the answer a pattern is not allowed to guess at |
| `FreeNames(text)` | every name the text reads, writes or calls that nothing in it declares and the runtime does not answer — one row per use, in the order of the code, out of the compiler and with nothing run. **What is left is what the rest of the program has to answer**: another file's export, a library's class, a script's top-level declaration — or nothing, which is a `ReferenceError` on the day that line runs. The runtime's answer is the one it had before the program's first file, so an editor asking about another project is not answered out of its own scope, and a name the language took away (`setTimeout`) is listed. **`typeof X` is not a use**, since it asks whether a name exists. In a script the file's own top-level names are listed too, because a script's top level is the global scope; in a module they are bound. `[]` for a text that does not compile — `CheckSource` says why |
| `Replacements()` | every name this language takes away, and what to write instead. It is a bag keyed by the name that went: `{ setTimeout: "Timer.After(delay, tick) — the delay comes first", "Object.assign": "{ ...a, ...b }", … }`. **`""` where there is no word for that thing here**, which is an answer rather than a gap in the table. An editor asks it of an identifier nobody can find, so a beginner meets `Timer` at the token rather than a `ReferenceError` at the next run. **The same sentence is in a caught `ReferenceError`'s `message`**, because the engine asks the table while it builds the error |

**`Symbols` is `CheckSource`'s compile asked a different question.** `Kind` is
`"Class"`, `"Function"`, or one of the member kinds below, `Parent` is the class a method is in and
`""` otherwise, and the parser is the one that would run the file — so a
declaration in a comment or a string is not one, and a method is a method at any
indentation.

**`Params` is what a host cannot get any other way.** ECMAScript discards a
parameter's name when it compiles the declaration, so the function object keeps
the count and not the names, and the count is a *lower bound* the moment one
parameter has a default — `(a, b = 1, c)` reports 1. The parser has the names,
in order, with which are optional and which is a rest, and reports them in the
spelling a declaration uses — `(message, [options], ...rest)`, separated by
`, ` — with `""` for a class, `()` for a member that takes none, and a
top-level function's own list (`""` when it takes none). **The list is the
function's own**, whatever its body holds: an arrow in the body or a function
in a default value has a list of its own and does not replace it — which is
exactly what it did before, when `Ask(message, options)` with a
`map((x, y, z) => x)` inside reported `(x,y,z)`. A function whose list does not
parse is still listed, with what was read of it.

**`Kind` carries the ways of not being a plain method.** `Static`, `Getter`,
`Setter`, `StaticGetter` and `StaticSetter` were all `Method` before the parser
learned to tell them apart, and a reader that cannot say which is the
difference between `Value: T` and `Value(): T` — or, for `static get Fields()`,
between a property of the instance and one of the class.

**`Variable` and `Scope` are what a name can mean where the cursor is.** A
`Variable` is every declared name at its line -- a `let`, a `const`, a `var`, a
`catch` binding, each name a destructuring declares, a `for...of` variable -- and
a `Scope` is every function, arrows and function expressions included, with its
`Params` and the lines it spans, `Line` to `End` (`End` is 0 for every other
kind). An editor puts them together: the scopes that contain a line give their
parameters, and the variables declared inside them above it are the locals. A
function that does not parse is a scope up to where it broke -- which is where
somebody is typing.

**`Super` is what makes the answer a shape and not a list of names.** It is the
name in a class's `extends` clause, and `""` for a class that declares none,
for a method, and — deliberately — for an `extends` that is not a bare
identifier, which reports no name rather than a wrong one. It matters because a
class declared in a file the process never runs is a lexical binding and not a
class, so nothing can ask the runtime what it has: an editor reading a library's
source was offered the 2 members a class declares and none of the 66 it
inherits. A class that breaks in its own body still reports the supertype it
read before the break, and one that breaks *in the heritage* is listed with none.

Text that does not compile answers what the parser reached before
the error: an editor reads this while somebody types, and the complaint is
`CheckSource`'s to give. Nothing runs.

## Protecting the prototype

| | |
|---|---|
| `ProtectPrototype()` | refuse every new name on `Object.prototype`, so code loaded later cannot change every `for...in` in the program. Existing members can still be replaced; answers `true`, also when it was already closed |

**`for...in` recites the prototype chain**, so a plugin that polyfills
`Object.prototype.currency` changes every enumeration in the host — an invoice
total among them. The language has no `Object.preventExtensions` (it went with
the rest of `Object`), so this is the verb that closes the one object every
other object inherits from. Call it **before loading code you did not write**;
there is no way back, which is why the runtime does not do it for every program.

**Existing members can still be replaced.** This is `preventExtensions`, not
`freeze`: a plugin that patches `toString` is a different problem from one that
adds a key, and the narrower promise is the one a host can make without
surprising a library that already runs.

## Globals

| | |
|---|---|
| `Globals()` | every name on the global object: the runtime's own, the ones a library installed, and the JavaScript builtins -- `Math`, `JSON`, `Date`, `Map`, `Timer`, `File`, `Logger`. **A top-level `class` is a lexical binding and not a property of the global object**, so a library's and a project's classes are *not* in it -- nor what a module exports, which is on the global object and left out on purpose: it is the program's and not the runtime's -- read those out of the sources, which is what the IDE does. It exists because the alternative is a hand-written list of global names, and there are a hundred and sixty-four of them |

`Application.Globals()` answers with **what is on the global object**: `File`,
`Directory`, `Locale`, `Timer`, `Message`, `Widget` and the rest of the runtime's
own, whatever a loaded library installed, and the JavaScript builtins — `Math`,
`JSON`, `Date`, `Map`, `Set`, `BigInt`. That set is the point: a caller asking
"what may a program write at the top level" wants all of it, and a curated subset
would be a list to keep.

**A top-level `class` is not in it**, and that is not a gap. `class Foo {}` at the
top level of a file creates a *lexical binding*, not a property of the global
object — so `Confirm`, `Chart` and a project's own classes are absent however the
library is loaded. **A caller that wants those reads the sources**: the IDE's
completion walks the project and every library its `uses` names, and parses the
class declarations out with `Application.Symbols`. Two roads because the runtime
publishes its own through one mechanism and a class through another.

It exists for that reason and no other. The IDE's completion used to keep **a
hand-written table of fourteen global names**, which was missing about eighteen —
`Printer.` and `Http.` completed nothing, and nothing said so.

## Its parts

| | |
|---|---|
| `Parts()` | the runtime's own parts this host can have -- `media` (GStreamer: `Video`, `AudioPlayer`, `Media`), and in a `main` also `drawing` -- **whether each is here**: `File` where it was found (or `null`), `Ready` whether it opened, `Error` why not, as a sentence: not installed (naming every place looked at), from another build, or a runtime built without the library. Asking opens each part and installs none. A packaged application may leave a part out; this is how it tells which, and `bintana --parts` is the same from a shell |

Some of the runtime lives in files of its own -- **parts** -- so a program that
never uses them never loads what they link, and a package may leave them out:
`media` is GStreamer (`Video`, `AudioPlayer`, `Media`), and in a console
program `drawing` is cairo and Pango (`Painter`, `Drawing`, `Bitmap`). Without
its part a class is still there and says it cannot play; `Parts()` is how a
program, or whoever supports it, learns which part is missing and why:

```js
for (const p of Application.Parts())
    Console.WriteLine(p.Ready ? `${p.Name}: ${p.File}` : `${p.Name}: ${p.Error}`);
```

`bintana --parts` and `bintana-gui --parts` answer the same from a shell, with
no project.

## Libraries

| | |
|---|---|
| `LibraryPath(name, [project])` | where a library by that name is, or `""` — **the same six-place search the runtime does for `uses`**. Published so that a tool which opens *other* projects asks about theirs rather than keeping a second copy of the path |
| `Libraries([project])` | the names of every library those same six places offer, sorted, each one once. The other direction of the lookup: `LibraryPath` resolves a name you already know, this is what a dialog that offers a choice needs |
| `Uses([project])` | the libraries a run of that project loads, as directories, dependencies first -- what `uses` resolves to, **a library's own `uses` included**, out of the same walk the run makes. With no project, the running one; `[]` for a project that uses nothing. A library that is not installed, or a cycle, throws the sentence the run would stop with |

A library may name others in its own `project.btp` (`report` names `charts`
and `drawing`), and **every name is resolved from the project**, so a project
that carries its own copy of a library gets that copy wherever it is named.
`Uses` is the list that walk produces; a checker or an editor that read the
project's `uses` alone would miss what the libraries bring.

## When something throws

| | |
|---|---|
| `OnError` | assign `(message, stack) => …` to take over uncaught errors — **two strings, not the `Error`**. Without it an uncaught error goes to the terminal and to a window of the runtime's own; with it, to the handler instead. An error raised inside the handler reaches only the terminal. `null` until assigned |

For an application that wants to log them, show them, or keep going. A test
suite assigns it to fail loudly; the IDE assigns it to put the error in its log
with a link to the line.

**Two strings, and not the `Error`.** The name does not cross, so a `TypeError`
and a `RangeError` arrive the same, and there is nothing to re-throw. It is
enough to log and enough to show, which is what it is for; a handler that needs
to know *which* failure it was has to catch it where it is raised, since
matching on the message is the shape this language refuses elsewhere.

## A second run

| | |
|---|---|
| `OnSecondInstance` | assign `(args, directory) => …`: called in the **first** instance of a project that declares `"singleInstance": true` when it is started again. `args` is what followed the project directory on the second command line, as `Arguments` is, and `directory` is where that run was started. The second process then exits `0`, and **the first's window is brought forward after the handler returns**, whether or not one was assigned. On Windows a local mutex and a named pipe carry the same message, so no session bus is needed. `null` until assigned |

The second process does nothing else: it hands those two over and exits `0`, with no
window of its own, and **the first instance's window is brought forward after your
handler returns** whether or not you assigned one. So opening the file the second run
named is the handler's whole job, and raising the window is not.

```js
Application.OnSecondInstance = (args, directory) => {
    for (const path of args)
        this.Open(path.startsWith("/") ? path : File.Join(directory, path));
};
```

`File.Join(directory, "/etc/x")` is `directory/etc/x`, **not** `/etc/x`, so an absolute
path has to be told apart first, as above; and `File.Absolute` resolves against the
*first* instance's working directory, which is not where the second run was typed.

**The `"id"` in `project.btp` is the name the instances find each other by**, on
the session bus — and every project that runs declares one, so there is nothing
more to add. **Without a session bus** (a bare container, a CI run)
there is nothing to find, so every run is its own instance, as every project always
was. A handler that throws is reported like any other handler and the window still
comes forward.

## Keeping the session awake

```js
const hold = Application.Inhibit("Backing up 3 GB", ["Suspend", "Logout"]);
if (!hold.Active) Message.Warning("The machine may suspend during the backup.");
// ... when it is done, or failed:
hold.Release();
```

| | |
|---|---|
| `Inhibit(reason, [what])` | keep the session from doing something while work runs — a backup, an export, a long download. `what` is any of `"Suspend"`, `"Idle"` (the screen blanking), `"Logout"`, `"Switch"` (switching user), and `["Suspend"]` when left out; `reason` is what the desktop shows the user. Answers `{ Active, By, Release() }`: **`Active` says whether this machine agreed**, and `false` is an answer, never a throw — a console project, or a platform that cannot hold all of `what` (macOS holds only `"Logout"`, Windows has no `"Switch"`), asks nothing and answers `false`. `By` is `"Portal"` on Linux, `"PowerRequest"` on Windows, `"AppKit"` on macOS, `""` when not active. **On Linux the portal's refusal is not visible**: `Active` is *asked*, and a desktop whose portal has no Inhibit (XFCE's, by default) refuses it silently. `Release()` lets go, and twice is harmless; quitting releases everything |
| `.Active` | **whether this machine agreed**. `false` is an answer, never a throw: a console project asks nothing, and neither does a platform that cannot hold all of `what` |
| `.By` | who was asked: `"Portal"` on Linux, `"PowerRequest"` on Windows, `"AppKit"` on macOS; `""` when not active |
| `.Release()` | let go. Twice is harmless, and quitting releases everything |

**GTK does the asking**, and what it can hold depends on the platform:

| platform | asks | holds |
|---|---|---|
| Linux, Flatpak or not | the Inhibit portal | whatever the desktop's portal backend implements |
| Windows | `PowerSetRequest` | `Suspend`, `Idle`, `Logout` — not `Switch` |
| macOS | the application's own termination | `Logout` only |

**On Linux, `Active` means *asked*, not *agreed*.** GTK answers before the
portal does, and a desktop whose portal backend cannot inhibit refuses
silently: `xdg-desktop-portal-gtk` inhibits through GNOME's session manager,
and elsewhere only `Idle`, through `org.freedesktop.ScreenSaver` if anything
owns it — on a default XFCE nothing does. Asking logind and the desktop's
power manager directly is planned.

## Light or dark

| | |
|---|---|
| `Theme` | `"dark"` or `"light"` to draw the whole application in that variant of the theme whatever the desktop prefers, `""` (the default) to follow it. Assignable at any time: open windows follow, a `Form` raises `ThemeChange` and `Dark` answers the new ground. `""` puts back what the desktop said. **The program outranks `--theme`**, which sets the starting value; a word that is not one of the three is refused. A theme forced with the `GTK_THEME` variable (`Adwaita:dark`) is beyond it. On Windows `""` follows the system's *app mode* (Settings → Personalization → Colors), live, which GTK alone does not |

```js
// a setting the person chose, applied before the first window is drawn
Application.Theme = Settings.Get("theme", "");   // "", "light" or "dark"
```

A form hears the change as it hears the desktop's — `ThemeChange`, raised once
the window has drawn a frame in the new colours, so `Dark` read in the handler is
the new ground — and every control's `Dark` follows. It is the variant of the
*same* theme: what a program wants when a person picks *Dark* in its own
preferences, and not a way to load another theme.

## Ending

| | |
|---|---|
| `Quit(code)` | quit with that exit status. `0` is *it worked*, and a console tool that answers a question answers with this. A `code` that is not a number is **refused** — `Quit("fail")` used to exit `0`, which a runner reads as success; `Quit()` is `0`. **An uncaught error makes a `main` project exit `1` unless `Quit` said otherwise** — a traceback that leaves the status at `0` is a failure a runner reads as success too |

A window closing does not end a program by itself: what ends it is the last
window going and the main loop running out, or this.

## With no display

A `main` project and a `Task`'s thread have no desktop to ask, and the members
that ask it are there anyway, answering what no display means:
`Inhibit(…)` is `{ Active: false, By: "" }` with a `Release()` that does nothing,
`HasIcon(name)` is `false`, `Icons()` is `[]`, `DecorationLayout` is `""`,
`Theme` and `IconFolders` keep what is assigned and change nothing, and
`OnSecondInstance` holds a function that is never called. Their arguments are
checked the same as in a window -- a mistake shows up in a console tool too.

## What goes wrong

- **An About box shows the runtime's version.** `RuntimeVersion` is not
  `Version`.
- **A relative path found nothing.** It resolved against the *working directory*,
  which is where the program was started from; `File.Join(Application.Directory,
  …)` is what a project's own file wants.
- **Settings ended up in the project.** `ConfigDirectory`.
- **A cache of thumbnails or downloads is backed up with the data.** `CacheDirectory`: what can be made again goes there, and a person short of space deletes it whole.
- **A database, or a document the program keeps, ended up in the project or
  among the settings.** `DataDirectory`: what the application makes goes there,
  what a person chose in `ConfigDirectory`.
- **The settings of an earlier version are gone.** `ConfigDirectory` was
  `~/.config/bintana/<name>`; it is `~/.config/<id>` now, and nothing was moved.
- **The settings are gone after the id changed.** The folders are named by the id, and a new one starts with none of what the old one kept; Project settings says so under the field, and nothing moves them.
- **The program will not start: `declares no "id"`.** Every project with a
  `startup` or a `main` names itself in `project.btp`
  (`"id": "io.github.you.App"`); only a library needs none.
- **An icon is missing on one machine.** Ask `HasIcon`, and keep a fallback —
  the icon theme is the user's, not the application's.
- **`Exec` threw on a machine without the tool.** `HasCommand` first.
- **The laptop suspended in the middle of a backup.** Nothing said `Inhibit`;
  and where it was said, `Active` was `false`, or it was Linux with a portal
  that refuses quietly — see [keeping the session awake](#keeping-the-session-awake).

## See also

[`Environment`](Environment.md) · [`Settings`](Settings.md) ·
[`Exec`](Exec.md) · [`File`](File.md)
