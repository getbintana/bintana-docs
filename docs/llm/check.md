# Check — what the project says before it runs

The library behind the IDE's *Project → Check* and the `bintana check` command.
It reads a project's `.form` and `.js` files, asks the runtime about the classes
they name, and opens no window; a CI job, a git hook or an editor can run it
where no display exists.

```sh
bintana check myapp                 # errors fail, warnings do not
bintana check --strict myapp        # warnings fail too
bintana check --json myapp          # one JSON line per finding, then Done
```

The exit status is `1` for an error, or for a warning under `--strict`, and `0`
otherwise; `2` is the command being used wrongly. `--json` writes one object per
finding — `{ Event: "Finding", Kind, File, Line, Text }` — and a final
`{ Event: "Done", Errors, Warnings, Infos, Strict }`.

It needs no display and no toolkit: `bintana`, the console runtime, links no
GTK and answers the classes from a description of them generated at build time,
so a CI job or a git hook loads none of the toolkit. `bintana-gui check` gives the same findings and exit status, asking
the real classes instead. The installed runtime carries the console project and
the library beside itself under `share/bintana/`; the source tree finds
`tools/check` one hop from `build/`.

## What it finds

- two controls of one name, a `.form` losing the first one silently;
- a control with no name, said by its place in the file
  (`children[2].children[1], a Separator, has no name`) -- a warning: it is
  built, but no handler, no `this.<name>` and nothing in the IDE can reach it,
  and the IDE names it after its class when it opens the form;
- a control named `Actions` or `Close` -- a read-only member or a method of
  `Form` -- which makes the form refuse to load;
- a property the class does not have, which the loader applies and ignores --
  of a control, of the form, or of a component of the project, unless its source
  mentions the word;
- a `type` nothing can make (`Labl`), with the nearest one: an error, since the
  form does not load. A class its module does not export, a part among the
  controls and a control among the `components` are the same. Nothing is said when
  a library in `uses` is missing or has a native half, which may bring the class;
- a part (`Timer`, `Connection` …) with no name, a name the form already has, a
  property it has not got or a value its setter refuses -- errors, in the
  setter's own words: `Timer.Delay: expected milliseconds, 0 or more -- not abc`;
- a value of an enumerated property that is not one of its values
  (`Widget.PropertyOptions`), on a control or on the form itself -- an error:
  the setter refuses it when the form loads. The spelling is exact (`"Center"`, not
  `"center"`): every setter takes another case and reads back the listed one,
  which is what a save writes, but GtkSourceView's ids (`SourceEditor`'s
  `Theme` and `Language`) take none, and the message names the spelling. A list the host cannot answer -- `SourceEditor`'s
  languages and themes where GtkSourceView is not linked -- is not checked;
- a `.form` value of the wrong type for its property -- `"false"` or `1` for a
  boolean, `"120"` or `true` for a number, `5` or `null` for text, a word for a
  list -- an error, with what to write: a boolean setter takes any value by
  its truth, so `"false"` loads as `true`, and number and text setters refuse
  what they cannot read, so the form does not load. Each property declares
  what it holds, as its member's `Returns` (`Width -> number`, `Padding ->
  string|number`, `Items -> string[]`); `Widget.Members` and the IDE show it;
- a `.js`, a `.form` or a `project.btp` that is not UTF-8, with the line: an
  error where the byte means something, since the program does not load (and the
  run names no file), and a warning in a comment or for a file in UTF-16, which
  run but which the IDE opens read-only;
- a `.js` that does not compile, whether or not a `.form` sits beside it;
- a `.js` on disk that `sources` does not list, so it is never loaded;
- what stops the program before its first line, as errors: an `import` of a file
  that is not there, a `startup` or a `main` nothing declares or a module keeps to
  itself, and a library in `uses` that is not installed (`name?` is one the
  project works without);
- an event a control does not raise (`BtnSave.On("Clik", …)`), with the nearest one,
  for a control of the `.form` and a variable that is always a `new` of one class;
- a key in `project.btp` that nothing reads;
- a project with a `startup` or a `main` and no `id` (`declares no id`), which
  neither host starts; a library, with neither key, needs none, and an `id` on
  one is a warning -- only an application uses it, and `bintana test` runs a
  library under the test host's id;
- a `singleInstance` that is not `true` or `false`, or is `true` with no `id`
  -- the two manifests the window's runtime refuses to start -- and one on a
  `main` project, where there is no window to bring forward and it does nothing;
- `this.Control.Member` where the class has no such member, and a
  `Name_Event` method for an event its owner does not raise -- a control, a menu
  item, an action, a part, or the form or component itself (`Form_Load`). It is
  dead code, so a method the program calls anywhere is not reported;
- a name two modules export and a file uses without importing it;
- a member a global of the runtime does not have (`Database.Open`), with the
  nearest one it does; and a global's **method read as a property**
  (`Printer.Names.length`, `Screen.Monitors[0]`, `for (… of
  Runtime.Globals)`), which holds the function and not its answer;
- a key in an options object the verb does not take (`Exec.Wait(argv, { Timout:
  1 })`), with the nearest one it does -- the same list the IDE offers in the
  braces, and the same refusal the runtime makes when the call runs;
- a name the language does not have, or a member this runtime renamed, with
  what to write instead -- the rows of `Runtime.Replacements`
  (`fetch`, `console.log`, `Text.Escape`, `BTA_VERSION`): a call anywhere, and
  a bare name read where the file does not declare it;
- a member of a component or a form that hides a control's with another shape
  (`Expand(key)` over the layout property `Expand`, `get Remove` over the
  method `Remove()`): rename it for what it does;
- a member declared twice in one class -- JavaScript keeps the later one and the
  earlier is never reached -- and a field beside a method of its name, where
  the field wins on every instance (a getter with its setter, and a static
  beside an instance member, are meant and not reported);
- a script's top-level name that a library in `uses` exports: an export
  cannot be declared again, so the program would stop at load with `cannot
  define variable`;
- a control a screen reader cannot name, at the severity `project.btp`'s
  `"accessibility"` chooses: `"warning"` (default), `"info"` or `"off"`. The
  same word governs the IDE's panel and the command.

A project that already has warnings stays green unless the caller asks for
`--strict`; that is what lets an existing application adopt the command without
a flag day.

## The library

A tool can use the same code by naming the library:

```json
{ "name": "lint", "id": "io.github.you.Lint", "main": "Main", "uses": ["check"] }
```

The classes are the implementation, not a second answer kept in step with the
IDE:

| Class | |
|---|---|
| `Check` | the pass over the project. `new Check(host).run()` answers every finding and reports them through the host; `forget()` takes them back; `applyFix(finding)` applies the one repair a finding carries (a caption's `Label.For`), which is what `bintana check --fix` and the IDE's *Fix* both call |
| `Names` | the member and handler checks, and the taken-away-name table. It asks the host for a component's events (`componentEvents(type)`) and for the owners of an exported name (`owners()`), and for what the libraries export (`libraryOwners()`). `notAControl(type)` says why a form cannot make a type and `propertyOwner(type, key)` which runtime class a property answers from: they ask for the program's classes (`declaredClasses()`, from `Names.declaredClasses(texts)`) and whether those are all of them (`complete()`), and say nothing without them |
| `Accessibility` | the three rules over a `.form`'s JSON, with `level(json)` and `kind(level)` |
| `FormValues` | a value held to its property: `notAnOption(type, key, value)` (one of `Widget.PropertyOptions`), `notOfType(type, key, value)` (the type it declares), each answering the sentence or `""`, `returnsOf(type, key)`, and `ofPart(type, properties)`, every value of a part its own setters refuse. `Check` asks them of every `.form`, and the IDE's control port of every value an agent sets |
| `ProjectFile` | `project.btp` as a record: the keys it may hold, validation, and `Kind` |
| `LaunchConfig` | one named launch configuration, as `project.btp` stores it |
| `ProjectFiles` | the project's files and the `.form` beside a `.js`, for a console host; `isActive` / `activeFiles` / `sources` keep only the running build's platform variants (`Foo.<platform>.js`) and drop a plain file a host variant shadows |
| `Owners` | which files export a top-level name, over `[{ path, text }]` |
| `Lex` | the scanner that tells code from comments and strings, keeping offsets and line numbers |

`Check` asks its host for `{ project, classes: { files, formOf }, names,
problems: { report, clear } }`. The IDE passes itself; `tools/check` passes a
`ProjectFiles` walk, an `Owners` map and a no-op problems sink. Nothing else is
needed, which is why the command is independent of the IDE.

## The manifest as a record

`ProjectFile` is the shape `project.btp` has, and `LaunchConfig` the shape of
one entry in its `launch` list.

### ProjectFile

| Member | |
|---|---|
| `Validate()` | the rule no single field can state: a project declares `startup` or `main`, and neither is one that opens nothing. The answer goes to the console when the project loads, so it can still be opened and fixed |
| `Lists` | whether `sources` is the list that decides load order. A project without one is loaded by directory, so an empty list and no list mean the same thing |

### LaunchConfig

| Member | |
|---|---|
| `Validate()` | the rule no field can state: each `Name=value` in `Variables` has to be one, and a working directory that is not there is a launch that cannot start |
| `Variables` | the environment the run gets, as an object; a later assignment wins, the way a shell's own `A=1 A=2` does |
