# Runtime

The Bintana runtime the program runs on, as it answers about itself: its
version, its globals, its parts, the names it took away and where its
libraries are. None of it is the program's — that is
[`Application`](Application.md) — and these were `Application`'s members until
the second audit of the language: `Application.RuntimeVersion` is now
`Runtime.Version`, and each old name refuses with the new one.

## Every member

| | | |
|---|---|---|
| `Version` | the version of the Bintana runtime the program is running on, as `major.minor.patch`, out of the one number CMakeLists declares | [its version](#its-version) |
| `Worker` | `true` inside a `Task`, which runs on a thread and in a context of its own, and `false` everywhere else | [its version](#its-version) |
| `Globals()` | every name on the global object: the runtime's own, the ones a library installed, and the JavaScript builtins -- `Math`, `JSON`, `Date`, `Map`, `Timer`, `File`, `Logger` | [globals](#globals) |
| `Parts()` | the runtime's own parts this host can have -- `media` (GStreamer | [its parts](#its-parts) |
| `Replacements()` | every name this language takes away, and what to write instead | [what the language took away](#what-the-language-took-away) |
| `Libraries([project])` | the names of every library those same six places offer, sorted, each one once | [libraries](#libraries) |
| `LibraryPath(name, [project])` | where a library by that name is, or `""` — **the same six-place search the runtime does for `uses`** | [libraries](#libraries) |
| `Uses([project])` | the libraries a run of that project loads, as directories, dependencies first -- what `uses` resolves to, **a library's own `uses` included**, out of the same walk the run makes | [libraries](#libraries) |
| `LoadPlugin(name)` | opens a native half the library deferred with `"plugin": "lazy"`; `true` when it is loaded, and an Error naming the file when it cannot be. Main thread only | [libraries](#libraries) |

## Its version

| | |
|---|---|
| `Version` | the version of the Bintana runtime the program is running on, as `major.minor.patch`, out of the one number CMakeLists declares. A bug report wants it beside `Version`, which is the project's own |

| `Worker` | `true` inside a `Task`, which runs on a thread and in a context of its own, and `false` everywhere else. A library asks it before saying why its native half is missing: in a task, a plugin that did not declare itself safe on a thread is left out rather than not built |

A worker started by [`Task`](Task.md) has `Runtime.Version` and
`Runtime.Worker` -- which reads `true` there and nowhere else -- and none of the
rest: it loads no part, and of its libraries only the modules its file imports
and the native halves that declared themselves safe on a thread. A library
whose plugin did not is complete in the window and has no native half in a
task; `Runtime.Worker` is how its JavaScript tells that apart from a plugin
that was never built, and says the right sentence.

## Globals

| | |
|---|---|
| `Globals()` | every name on the global object: the runtime's own, the ones a library installed, and the JavaScript builtins -- `Math`, `JSON`, `Date`, `Map`, `Timer`, `File`, `Logger`. **A top-level `class` is a lexical binding and not a property of the global object**, so a library's and a project's classes are *not* in it -- nor what a module exports, which is on the global object and left out on purpose: it is the program's and not the runtime's -- read those out of the sources, which is what the IDE does. It exists because the alternative is a hand-written list of global names, and there are a hundred and sixty-four of them |

`Runtime.Globals()` answers with **what is on the global object**: `File`,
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
class declarations out with `Source.Symbols`. Two roads because the runtime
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
for (const p of Runtime.Parts())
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
| `LoadPlugin(name)` | opens the native half a library's own `project.btp` deferred with `"plugin": "lazy"`, and answers `true`. A library that deferred none, or a shared object that cannot be loaded, throws naming it. **Main thread only**: a `Task` gets the plugins loaded when it starts, so a lazy one is refused there rather than half-installed |

A library may name others in its own `project.btp` (`report` names `charts`
and `drawing`), and **every name is resolved from the project**, so a project
that carries its own copy of a library gets that copy wherever it is named.
`Uses` is the list that walk produces; a checker or an editor that read the
project's `uses` alone would miss what the libraries bring.

## What the language took away

| | |
|---|---|
| `Replacements()` | every name this language takes away, and what to write instead. It is a bag keyed by the name that went: `{ setTimeout: "Timer.After(delay, tick) — the delay comes first", "Object.assign": "{ ...a, ...b }", … }`. **`""` where there is no word for that thing here**, which is an answer rather than a gap in the table. An editor asks it of an identifier nobody can find, so a beginner meets `Timer` at the token rather than a `ReferenceError` at the next run. **The same sentence is in a caught `ReferenceError`'s `message`**, because the engine asks the table while it builds the error |

## The prototype every object inherits

**`for...in` recites the prototype chain**, so a library that polyfilled
`Object.prototype.currency` would change every enumeration in the program — an
invoice total among them. **The runtime closes `Object.prototype` to new names
before any project or library runs**, in every host and every `Task`: the
assignment throws a `TypeError` where it is written. There is no verb to call
and none to undo it. `Application.ProtectPrototype()`, which did this on
request, is gone; its row in `Replacements()` says so.

**Existing members can still be replaced.** This is `preventExtensions`, not
`freeze`.

## See also

[`Application`](Application.md) · [`Source`](Source.md) ·
[`Task`](Task.md)
