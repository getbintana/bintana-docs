# Directory

What is in a folder, and making and removing them.

Three questions — the names, the files, the folders — each answered sorted, and
three verbs. Like [`File`](File.md), all of it is synchronous.

## Every member

| | | |
|---|---|---|
| `Copy(from, to, [options], [cancellable])` | a whole tree | [making and removing](#making-and-removing) |
| `Delete(path)` | an **empty** directory, or with `recursive` true it and everything under it — the shape of .NET's `Directory.Delete(path, recursive)` | [making and removing](#making-and-removing) |
| `DeleteTree(path, [cancellable])` | it and everything under it — the force one, and the reason it has a name of its own rather than a flag | [making and removing](#making-and-removing) |
| `Files(path, [pattern-or-options], [cancellable])` | the **full paths** of the files, sorted | [what is in it](#what-is-in-it) |
| `Folders(path, [pattern-or-options], [cancellable])` | the same for the directories | [what is in it](#what-is-in-it) |
| `List(path, [pattern], [cancellable])` | the **names**, sorted, with no `.` or `..` — what a tree of one folder shows | [what is in it](#what-is-in-it) |
| `Make(path)` | creates it **and any missing parent**, so there is no loop to write | [making and removing](#making-and-removing) |

## What is in it

| | |
|---|---|
| `List(path, [pattern], [cancellable])` | the **names**, sorted, with no `.` or `..` — what a tree of one folder shows. A `Cancellable` last stops the listing |
| `Files(path, [pattern-or-options], [cancellable])` | the **full paths** of the files, sorted. A folder it cannot read throws, as `List` does; one met on the way down is skipped. A `Cancellable` last stops the walk |
| `Folders(path, [pattern-or-options], [cancellable])` | the same for the directories |

```js
Directory.Files(dir)
Directory.Files(dir, "*.form")
Directory.Files(dir, { Pattern: "*.c", Recursive: true })
Directory.Folders(dir, { Recursive: true })
```

**Names or paths, and the difference is the point**: `List` answers what to draw
in a row, `Files` answers what to open. A program that joins `List`'s answer back
onto the folder is asking for `Files`.

**Sorted at each level and depth-first**, so two runs list the same tree the same
way — which is what makes a listing comparable, a test repeatable and a scan's
output stable in a diff. A symlinked directory is listed and **not entered**; a
symlink to a file is an ordinary file.

**A folder that cannot be read throws, and says why** — `cannot list <path>:
permission denied` from all three, never an empty answer that reads like an
empty folder. A folder a recursive walk meets on the way down and cannot read
is **skipped**, so one locked corner does not sink a question about everything
else. A listing that breaks off part-way throws too, with the reason.

**A walk is cancellable.** `Files`, `Folders`, `List`, `Copy` and
`DeleteTree` take a [`Cancellable`](Cancellable.md) as their last argument and
stop where they are when it is raised, including part-way down a recursive
walk. A cancelled walk **throws** (`Directory.Files: cancelled`, or `cannot
list <path>: …`) instead of answering a partial tree. Inside a task, hand it
`this.Cancellable`, so `Task.Stop()` and its `Timeout` reach the walk:

```js
const files = Directory.Files(msg.src, { Recursive: true }, this.Cancellable);
```

## Making and removing

| | |
|---|---|
| `Make(path)` | creates it **and any missing parent**, so there is no loop to write |
| `Copy(from, to, [options], [cancellable])` | a whole tree. A symbolic link inside it is copied as a link, as `cp -R` does; `from` itself may be one. `{ FollowLinks: true }` copies what each link points at instead, for a copy that must stand on its own, and refuses a link that leads back into the copy. A `Cancellable` last stops it part way, leaving what was copied |
| `Delete(path)` | an **empty** directory, or with `recursive` true it and everything under it — the shape of .NET's `Directory.Delete(path, recursive)`. **Platform-normal**: a read-only file or directory on Windows, or a folder without write permission on POSIX, is refused; `Directory.DeleteTree` is the force variant. A symbolic link in the tree is deleted, never followed: what it points at stays. A `Cancellable` last stops it part way, leaving what was not yet deleted |
| `DeleteTree(path, [cancellable])` | it and everything under it — the force one, and the reason it has a name of its own rather than a flag. A read-only file or directory on Windows and a folder without write permission on POSIX are taken; one that cannot go is named in the error. A symbolic link in the tree is deleted, never followed: what it points at stays, as with `rm -rf`. A `Cancellable` last stops it part way, leaving what was not yet deleted |

`Copy` and `DeleteTree` walk the tree with the same signal as `Files`, so a
task stopped halfway leaves what it had not reached. [`File.Trash`](File.md#moving-and-removing)
takes a folder whole and is recoverable, which is the kinder verb wherever the
user is the one deciding.

## What goes wrong

- **A folder called `undefined` appeared.** A path that is not a string —
  `Directory.Make(cfg.Dir)` with the key missing — is refused with a sentence
  now; it used to be converted, and `undefined` is a perfectly good folder name.

- **It threw instead of answering an empty list.** All three throw when the path
  is not a directory — `cannot list <path>` — because *there is nothing there*
  and *it is empty* are different answers and a program that confuses them
  deletes the wrong thing. Ask [`File.IsDir`](File.md#asking-about-one) first.
- **A folder in the middle of a recursive walk stopped everything.** It does not:
  a directory the walk finds and **cannot read** is skipped rather than ending
  the walk. What is refused is the path you asked about.
- **The order changed between runs.** It does not; something else is sorting.
- **A symlinked folder was not recursed into.** By design — that is how a walk
  avoids a loop. `Delete(path, true)` and `DeleteTree` do the same: the link is
  deleted and what it points at stays. Before 2026-11-30 they followed it, and
  emptied the folder it pointed at.

## See also

[`File`](File.md) · [`Dialog`](Dialog.md), for asking the user which folder ·
[`Application`](Application.md), for where the project's own files are
