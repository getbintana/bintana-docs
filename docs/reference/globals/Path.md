# Path

The arithmetic on a path: joining pieces, its name, its folder, its extension,
whether it is inside another. **Nothing here asks the disk**, so every answer is
about the letters, and a path that does not exist yet answers like any other.
What reads, writes or asks about a file is [`File`](File.md), and what is in a
folder is [`Directory`](Directory.md) — the three .NET has in `System.IO`.

These were members of `File` in earlier releases: `File.Join(a, b)` is now
`Path.Join(a, b)`, and the old spelling refuses with the new one.

## Every member

| | | |
|---|---|---|
| `Join(a, b, …)` | one path out of pieces, with the separator the platform uses, **and normalised** | [joining](#joining) |
| `Absolute(path)` | the path resolved against the working directory | [joining](#joining) |
| `IsAbsolute(path)` | whether the path stands on its own, by the **platform's** rule and not by a leading slash | [joining](#joining) |
| `Within(path, root)` | whether `path` is `root` or under it, by whole path components — `/a/proj2` is **not** inside `/a/proj` | [inside a root](#inside-a-root) |
| `Relative(path, root)` | `path` with `root` taken off, written with `/` on every platform; the path unchanged when there is no relative spelling, and `""` for the root itself | [inside a root](#inside-a-root) |
| `Name(path)` | `/a/b/c.js` → `c.js` | [parts of a path](#parts-of-a-path) |
| `Parent(path)` | `/a/b/c.js` → `/a/b`: the folder the path is in | [parts of a path](#parts-of-a-path) |
| `Stem(path)` | `/a/b/c.js` → `c`: the name without its extension | [parts of a path](#parts-of-a-path) |
| `Extension(path)` | `js` — no dot, `""` when there is none | [parts of a path](#parts-of-a-path) |
| `IsExtension(path, ext)` | whether the name ends in that extension, **case-insensitively** | [parts of a path](#parts-of-a-path) |

## Joining

| | |
|---|---|
| `Join(a, b, …)` | one path out of pieces, with the separator the platform uses, **and normalised**: `.` and `..` are worked out by the letters, so `Join(root, "../../etc/x")` answers `/etc/x` -- a name that is data cannot hide where it leads. Whether it is still inside is `Within(path, root)`. It **concatenates**: a piece that is itself absolute does not replace the ones before it, so ask `IsAbsolute(path)` when a path may already stand on its own. A relative path keeps the `..` it cannot climb out of; nothing is asked of the disk, so `..` after a link goes back up the name |
| `Absolute(path)` | the path resolved against the working directory |
| `IsAbsolute(path)` | whether the path stands on its own, by the **platform's** rule and not by a leading slash: `/x` on POSIX; `C:\x`, `C:/x` and a UNC share on Windows, where `C:` and `C:x` are drive-relative. Purely lexical, so a path that does not exist yet answers like any other |

`IsAbsolute` is the platform's question and not a prefix test, which is why it
exists: a program that writes `startsWith("/")` answers no for every `C:\...`
path on Windows. It is also what to ask before `Join`, because **`Join`
concatenates and does not replace**: `Join("C:\proj", "C:\pics\a.png")` is
`C:\proj\C:\pics\a.png`, and a caller that meant the second path whole wants
`IsAbsolute` first. A path that arrives from a document, a settings file or a
command line may be either.

## Inside a root

| | |
|---|---|
| `Within(path, root)` | whether `path` is `root` or under it, by whole path components — `/a/proj2` is **not** inside `/a/proj` |
| `Relative(path, root)` | `path` with `root` taken off, written with `/` on every platform; the path unchanged when there is no relative spelling, and `""` for the root itself |

`Within` and `Relative` are the pair a program that shows a tree needs, and they
are the question and the spelling — the same bargain as
[`HasCommand`](Application.md) and [`Exec`](Exec.md). **A path is components and
not a prefix**: `/home/u/proj2` starts with `/home/u/proj` and is not inside it,
and a hand-written `startsWith(root + "/")` gets the rest right only by luck.
`.` and `..`, `//` and a trailing slash are settled on the way in, and what is
compared is the canonical bytes — `GFile`'s own rule, on every platform. A file
that is not under the root has no relative spelling, so `Relative` answers the
path it was given — which is what a tree that lists files from inside *and*
outside the project wants; ask `Within` first when the two have to be told
apart. **A relative spelling is written with `/` on every platform**, Windows
included: it is a name inside a tree — what `sources` lists and what a tree
keys its rows by — and Windows takes `/` in any path, so the same project gets
the same names everywhere.

## Parts of a path

| | |
|---|---|
| `Name(path)` | `/a/b/c.js` → `c.js` |
| `Parent(path)` | `/a/b/c.js` → `/a/b`: the folder the path is in. Was `File.Parent`, and before it `File.Directory`, which read as the `Directory` global |
| `Stem(path)` | `/a/b/c.js` → `c`: the name without its extension. Was `File.Stem`, and before it `File.BaseName`, which everywhere else is the name *with* it |
| `Extension(path)` | `js` — no dot, `""` when there is none |
| `IsExtension(path, ext)` | whether the name ends in that extension, **case-insensitively**. `"js"` and `".js"` are both taken, and a suffix like `"tar.gz"` is refused: the extension is what [`Extension`](Path.md) answers, which stops at the last dot |

`IsExtension` folds the case because the question almost every caller has is
case-insensitive, and `Extension` answers the case that was on disk. It is what
`Path.Extension(f).toLowerCase() === "js"` was written for, 43 times.

## What goes wrong

- **A file from outside the project was shown as if it were inside it.** A
  prefix test says yes to `/home/u/proj2` for a root of `/home/u/proj`;
  `Path.Within` is the question and `Path.Relative` is the name.
- **An absolute picture was joined onto the project.** A report element named
  `C:\pics\a.png` and the library's `startsWith("/")` test said *relative*, so
  the path became `<project>\C:\pics\a.png` and the PDF was never written.
  `Path.IsAbsolute` is the question, and the answer is the platform's: on
  Windows a drive path and a UNC share are absolute, `C:` and `C:x` are not.

## See also

[`File`](File.md) · [`Directory`](Directory.md) ·
[`Application`](Application.md), whose `Directory` is the usual root
