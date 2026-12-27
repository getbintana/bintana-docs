# Settings

What the application remembers between runs.

Anything JSON carries, kept in
`Application.ConfigDirectory/settings.json` and **written on every change** — so
there is nothing to flush and nothing lost when a program ends badly.

**A [`Task`](Task.md) can read this and cannot write it**: `Get`, `Has`, `Keys`
and `Path` are there, while `Set`, `Delete` and `Clear` refuse. Their cache is
per runtime, and writing it from a worker would lose whatever the main thread
saved in between; a task reports the value and lets the main thread store it.

## Every member

| | | |
|---|---|---|
| `Clear()` | forgets every value, and writes the file | [reading and writing](#reading-and-writing) |
| `Delete(key)` | forgets the value under `key`, and writes the file | [reading and writing](#reading-and-writing) |
| `Get(key, fallback)` | the value under `key`, or `fallback` when there is none — which is what tells a missing setting from one that is `false` | [reading and writing](#reading-and-writing) |
| `Has(key)` | whether there is a value under `key` | [reading and writing](#reading-and-writing) |
| `Keys()` | every key there is a value under | [reading and writing](#reading-and-writing) |
| `Path` | where the settings are kept | [where it lives](#where-it-lives) |
| `Set(key, value)` | stores `value` under `key` and writes the file at once | [reading and writing](#reading-and-writing) |

## Reading and writing

```js
Settings.Set("recent", [dir, ...Settings.Get("recent", [])].slice(0, 8));
if (Settings.Get("showGrid", true)) …
```

**The fallback is the part to get right**: `Get("on", true)` tells a missing
setting from one that is `false`, which two lines of `if (Settings.Has(…))` say
worse.

A key is a name you choose. Dotting them — `tree.view`, `session.window` — is
what this tree does, because a settings file is something a person may open and a
prefix is how the entries of one subject stay together.

**What the file cannot hold is refused**, naming where it is, and nothing changes:

```js
Settings.Set("zoom", 0 / 0);       // Settings.Set: 'zoom' is NaN, which the file cannot hold
Settings.Set("zoom", undefined);   // refused too: Delete("zoom") forgets a key
```

`Set` answers `false` for the other failure, a disk that would not take the file; the
value is still there while the program runs.

## Where it lives

| | |
|---|---|
| `Path` | where the settings are kept: `Application.ConfigDirectory/settings.json` |

Named after the project, so **two projects never read each other's**, and in the
config directory rather than beside the project — a project is a thing people
hand to each other, and where somebody's divider sits is not part of it.

**A file that cannot be read does not stop the program**: it starts with no settings
and says so through `Logger`. The first change sets the damaged file aside as
`settings.json.bad` -- the last one, if it happens twice -- and starts another.

## What belongs here

The furniture: window size, divider positions, the recent list, which view a tree
was in, whether a pane was open. **Not the work** — that is a file the user knows
about — and not anything secret, since a settings file is plain JSON in the
user's home.

## What goes wrong

- **A `false` setting read as missing.** `Get(key, true)` with no fallback
  thought.
- **The file grew without end.** Nothing prunes it: a map keyed by project or by
  file has to be trimmed to something — the recent list, in this tree's case.
- **Two projects shared a setting.** They cannot; the file is named after the
  project.
- **A value came back as a plain object.** JSON is what it carries: a `Decimal`,
  a `Date` or a class instance goes in as its JSON and comes back as that, from the
  moment it is stored.

## See also

[`Application`](Application.md) · [`File`](File.md) ·
[ide.md](../../ide.md), whose window and per-project sessions are kept this way
