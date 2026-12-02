# File

Reading and writing files, and the names of the paths they live at.

Everything here is **synchronous**, and that is a decision rather than an
oversight: a desktop application reads a project's files, a note, a settings file
— work that takes microseconds — and a callback for each of them would be a
ceremony around nothing. What is not synchronous is what genuinely waits:
[`Http`](Http.md), [`Exec`](Exec.md) and a file `Watch`.

**A path is a string, and so is `Save`'s text.** A verb that takes one refuses
anything else: `Save(undefined, t)` used to write a file called `./undefined` and
`Delete(undefined)` used to delete it, because the conversion took whatever it
was handed. `Save(path, rec)` without the `Serialize()` used to replace the file
with `[object Object]`, and is now a refusal that says so.

## Every member

**Reading and writing**

| | | |
|---|---|---|
| `Load(path, [cancellable])` | the whole file as a string | [text](#text) |
| `LoadBytes(path, [cancellable])` | the whole file as [`Bytes`](../../llm/library.md#bytes), untouched — what `Load` cannot do, since it answers text | [bytes](#bytes) |
| `LoadCsv(path, options)` | the rows of a CSV file, as [`Csv.Parse`](Csv.md) reads them, with the same `options` | [csv](#csv) |
| `LoadJson(path)` | the file, parsed | [json](#json) |
| `LoadXml(path)` | the file as a [`Xml`](Xml.md) document | [xml](#xml) |
| `Save(path, text)` | writes it **atomically** — a temporary beside it, renamed over — so a failed write leaves the old file intact and a reader never sees half a file | [text](#text) |
| `Append(path, text)` | adds `text` to the end, and creates the file when it is not there | [text](#text) |
| `SaveCsv(path, rows, options)` | rows as a CSV file, atomically, as `Csv.Stringify` writes them with the same `options` | [csv](#csv) |
| `SaveBytes(path, bytes)` | those bytes, exactly; the pair of `LoadBytes` | [bytes](#bytes) |
| `SaveJson(path, value)` | one canonical shape: indented by two, one trailing newline | [json](#json) |
| `SaveXml(path, node)` | the canonical XML shape, atomically, honouring neither locale nor encoding guesses | [xml](#xml) |

**Files themselves**

| | | |
|---|---|---|
| `Copy(from, to, [cancellable])` | **byte for byte**, so it works on images; refuses to clobber | [moving and removing](#moving-and-removing) |
| `Delete(path)` | a file, or an **empty** directory | [moving and removing](#moving-and-removing) |
| `Exists(path)` | `false` for anything that is not a string, rather than asking about a file called `undefined` | [asking about one](#asking-about-one) |
| `Hash(path, [algorithm], [cancellable])` | the checksum as hex, `"Sha256"` unless told — see [`Hash`](Hash.md) | [asking about one](#asking-about-one) |
| `Info(path, [cancellable])` | `{ Size, Modified, Type, Icon, IsDir }`, or `null` | [asking about one](#asking-about-one) |
| `IsDir(path)` | whether it is a directory — the question to ask before [`Directory`](Directory.md)'s three verbs, which throw on anything else | [asking about one](#asking-about-one) |
| `Rename(from, to)` | also moves; refuses to clobber | [moving and removing](#moving-and-removing) |
| `Trash(path, [cancellable])` | to the desktop's trash, whole for a folder | [moving and removing](#moving-and-removing) |
| `Watch(path, callback)` | `callback(event, path)` — `"Changed"`, `"Created"`, `"Deleted"` — and answers something with a `Stop()` | [watching](#watching) |

**Paths, as text**

| | | |
|---|---|---|
| `Absolute(path)` | the path resolved against the working directory | [paths](#paths) |
| `Stem(path)` | `/a/b/c.js` → `c`: the name without its extension | [paths](#paths) |
| `Parent(path)` | `/a/b/c.js` → `/a/b`: the folder the path is in | [paths](#paths) |
| `Extension(path)` | `js` — no dot, `""` when there is none | [paths](#paths) |
| `IsAbsolute(path)` | whether the path stands on its own, by the **platform's** rule and not by a leading slash | [paths](#paths) |
| `IsExtension(path, ext)` | whether the name ends in that extension, **case-insensitively** | [paths](#paths) |
| `Join(a, b, …)` | one path out of pieces, with the separator the platform uses, **and normalised** | [paths](#paths) |
| `Name(path)` | `/a/b/c.js` → `c.js` | [paths](#paths) |
| `Relative(path, root)` | `path` with `root` taken off, written with `/` on every platform; the path unchanged when there is no relative spelling, and `""` for the root itself | [paths](#paths) |
| `Within(path, root)` | whether `path` is `root` or under it, by whole path components — `/a/proj2` is **not** inside `/a/proj` | [paths](#paths) |

## Text

| | |
|---|---|
| `Load(path, [cancellable])` | the whole file as a string. **Throws if it cannot be read**, and the message names the file: there is no `null` to test for and no silent empty string. A **UTF-8 BOM is dropped** and a **UTF-16LE/BE or UTF-32LE/BE BOM is decoded**, so a `.btp`, `.form` or source file written by Notepad or PowerShell reads as the text it is; bytes with no BOM are returned unchanged. `LoadBytes` is the byte-for-byte road. A `Cancellable` last ends a read that is stuck |
| `Save(path, text)` | writes it **atomically** — a temporary beside it, renamed over — so a failed write leaves the old file intact and a reader never sees half a file. On Windows a read-only target is refused; elsewhere the folder's permission decides, as a rename does, and a read-only file in a writable folder is replaced |
| `Append(path, text)` | adds `text` to the end, and creates the file when it is not there. A log or a CSV written line by line wants this: `Save(path, Load(path) + line)` is the whole file through memory for every line, and a window in which another writer's line is overwritten |

**Text is UTF-8 throughout.** `Load` decodes and `Save` encodes, which is why
[`Copy`](#moving-and-removing) exists: `Save(to, Load(from))` is right for source
and destroys a PNG.

## JSON

| | |
|---|---|
| `LoadJson(path)` | the file, parsed. **The error names the file**, which is the whole reason to use it over `JSON.parse(File.Load(p))` — a syntax error in *something* is not an answer. A UTF-8 BOM, or a UTF-16LE/BE file a Windows editor wrote, arrives as the text it looks like: `File.Load` normalizes it before this parses it |
| `SaveJson(path, value)` | one canonical shape: indented by two, one trailing newline. Every `.form` and every `project.btp` in this tree is written by it, which is why a file saved by the IDE and one written by hand look the same. **What JSON cannot hold is refused**, naming where it is: `NaN`, `Infinity` and `-Infinity`, and `undefined` inside a list -- all of which `JSON.stringify` writes as `null` without a word. To write those nulls on purpose, `File.Save(path, JSON.stringify(value, null, 2))` |

## XML

| | |
|---|---|
| `LoadXml(path)` | the file as a [`Xml`](Xml.md) document. **The error names the file**, and the document's own declaration says what encoding it is in: this reads bytes, unlike `Load` |
| `SaveXml(path, node)` | the canonical XML shape, atomically, honouring neither locale nor encoding guesses |

XML is a **document** and JSON is a value; the two pairs are not the same
thing, and [`Xml`](Xml.md) is where that is argued.

## CSV

| | |
|---|---|
| `LoadCsv(path, options)` | the rows of a CSV file, as [`Csv.Parse`](Csv.md) reads them, with the same `options`. **The error names the file** |
| `SaveCsv(path, rows, options)` | rows as a CSV file, atomically, as `Csv.Stringify` writes them with the same `options` |

The rows are [`Csv`](Csv.md)'s: every value is text, and the separator is found
when it is not given. They were `Csv.Load` and `Csv.Save` in earlier releases.

## Bytes

| | |
|---|---|
| `LoadBytes(path, [cancellable])` | the whole file as [`Bytes`](../../llm/library.md#bytes), untouched — what `Load` cannot do, since it answers text. A `Cancellable` last ends a read that is stuck |
| `SaveBytes(path, bytes)` | those bytes, exactly; the pair of `LoadBytes` |

For a picture, an archive, anything downloaded: what
[`Http`](Http.md) answers with and what
[`Image.LoadBytes`](../widgets/Image.md) takes.

## Asking about one

| | |
|---|---|
| `Exists(path)` | `false` for anything that is not a string, rather than asking about a file called `undefined` |
| `IsDir(path)` | whether it is a directory — the question to ask before [`Directory`](Directory.md)'s three verbs, which throw on anything else |
| `Info(path, [cancellable])` | `{ Size, Modified, Type, Icon, IsDir }`, or `null`. `.Type` is a content type you can test (`"image/png"`), `.Icon` is the name the desktop draws for that kind of file, and `.Modified` is a real `Date`, to the millisecond. Where the platform has no shared MIME database, the common media types are answered from the extension instead of a bare `.pdf`. A `Cancellable` last ends a query that is stuck, and throws rather than answering `null` |
| `Hash(path, [algorithm], [cancellable])` | the checksum as hex, `"Sha256"` unless told — see [`Hash`](Hash.md). **Read in blocks**, so a video costs 64 KB of memory and not the video. A `Cancellable` last stops it between two blocks |

`.Icon` is the one field that needs a display: in a console project it answers
`""` and the other four still work.

## Moving and removing

| | |
|---|---|
| `Copy(from, to, [cancellable])` | **byte for byte**, so it works on images; refuses to clobber. A `Cancellable` last stops a large copy part way |
| `Rename(from, to)` | also moves; refuses to clobber. On Windows a rename refused because another program holds the file a moment -- the antivirus or OneDrive right after it was written -- is tried again for up to a second |
| `Delete(path)` | a file, or an **empty** directory. Throws on failure. On Windows a delete refused because another program holds the path a moment -- the antivirus or OneDrive right after it was written -- is tried again for up to a second; a read-only file or directory is refused at once, and a directory that is not empty is never taken. Elsewhere the folder's permission decides, as `unlink` does: a read-only file in a writable folder goes |
| `Trash(path, [cancellable])` | to the desktop's trash, whole for a folder. Throws where there is no trash. A `Cancellable` last stops it |

**`Trash` is what *Delete* usually should mean.** A program that offers *Delete*
and means `unlink` is harsher than the desktop it runs on — and one that offers
the trash needs no confirmation dialog, because the answer is recoverable. It
throws where the filesystem has no trash (a stick, tmpfs, a share); that is the
one case worth confirming.

## Watching

| | |
|---|---|
| `Watch(path, callback)` | `callback(event, path)` — `"Changed"`, `"Created"`, `"Deleted"` — and answers something with a `Stop()`. A save is reported once as `"Changed"`: a deletion the monitor reports before a replacement is held for a moment and becomes that one change -- as does a `Created` for a path that was already there -- while a path still gone is `"Deleted"` after the moment |

**Only settled events arrive.** A save is a burst, and many editors write a
temporary and rename it over; both roads arrive as one `"Changed"`. A watch may
be stopped from inside its own callback, which is what a *reload once* wants.

What a program does with it is the hard half: the IDE compares the bytes it last
wrote with what is on disk, because a watch that reported every write would put a
notice up after every save of its own.

## The desktop

Handing a file to the program the desktop opens it with is
[`Desktop.OpenFile`](Desktop.md#opening-a-file): it reads nothing, so it is not
a verb of this object. It was `File.Open` in earlier releases.

## Paths

| | |
|---|---|
| `Join(a, b, …)` | one path out of pieces, with the separator the platform uses, **and normalised**: `.` and `..` are worked out by the letters, so `Join(root, "../../etc/x")` answers `/etc/x` -- a name that is data cannot hide where it leads. Whether it is still inside is `Within(path, root)`. It **concatenates**: a piece that is itself absolute does not replace the ones before it, so ask `IsAbsolute(path)` when a path may already stand on its own. A relative path keeps the `..` it cannot climb out of; nothing is asked of the disk, so `..` after a link goes back up the name |
| `Absolute(path)` | the path resolved against the working directory |
| `Within(path, root)` | whether `path` is `root` or under it, by whole path components — `/a/proj2` is **not** inside `/a/proj` |
| `Relative(path, root)` | `path` with `root` taken off, written with `/` on every platform; the path unchanged when there is no relative spelling, and `""` for the root itself |
| `Name(path)` | `/a/b/c.js` → `c.js` |
| `Stem(path)` | `/a/b/c.js` → `c`: the name without its extension. Was `File.BaseName`, which everywhere else is the name *with* it |
| `Parent(path)` | `/a/b/c.js` → `/a/b`: the folder the path is in. Was `File.Directory`, which read as the `Directory` global |
| `Extension(path)` | `js` — no dot, `""` when there is none |
| `IsAbsolute(path)` | whether the path stands on its own, by the **platform's** rule and not by a leading slash: `/x` on POSIX; `C:\x`, `C:/x` and a UNC share on Windows, where `C:` and `C:x` are drive-relative. Purely lexical, so a path that does not exist yet answers like any other |
| `IsExtension(path, ext)` | whether the name ends in that extension, **case-insensitively**. `"js"` and `".js"` are both taken, and a suffix like `"tar.gz"` is refused: the extension is what [`Extension`](#paths) answers, which stops at the last dot |

These are **string** operations and touch no disk: they answer about a path that
need not exist.

`IsAbsolute` is the platform's question and not a prefix test, which is why it
exists: a program that writes `startsWith("/")` answers no for every `C:\...`
path on Windows. It is also what to ask before `Join`, because **`Join`
concatenates and does not replace**: `Join("C:\proj", "C:\pics\a.png")` is
`C:\proj\C:\pics\a.png`, and a caller that meant the second path whole wants
`IsAbsolute` first. A path that arrives from a document, a settings file or a
command line may be either.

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

`IsExtension` folds the case because the question almost every caller has is
case-insensitive, and `Extension` answers the case that was on disk. It is what
`File.Extension(f).toLowerCase() === "js"` was written for, 43 times.

## What goes wrong

- **`Load` threw and the program stopped.** That is the design: a file that
  cannot be read is not an empty one. `Exists` first, or catch.
- **A half-written file was read by something else.** Not from `Save`, which is
  atomic — but `SaveBytes` of a large file and a reader racing it is a different
  story, and so is anything a child process writes.
- **`Copy` destroyed a PNG.** It does not; `Save(to, Load(from))` does.
- **`Delete` refused a folder.** It takes an *empty* one;
  [`Directory.DeleteTree`](Directory.md) is the other verb, and `Trash` is
  usually the kinder one.
- **A watch fired twice for one save.** Editors write and rename; both settle
  into `"Changed"`, but a handler still has to be idempotent.
- **`Info` answered `null`.** Nothing is there.
- **A file from outside the project was shown as if it were inside it.** A
  prefix test says yes to `/home/u/proj2` for a root of `/home/u/proj`;
  `File.Within` is the question and `File.Relative` is the name.
- **An absolute picture was joined onto the project.** A report element named
  `C:\pics\a.png` and the library's `startsWith("/")` test said *relative*, so
  the path became `<project>\C:\pics\a.png` and the PDF was never written.
  `File.IsAbsolute` is the question, and the answer is the platform's: on
  Windows a drive path and a UNC share are absolute, `C:` and `C:x` are not.

## See also

[`Directory`](Directory.md) · [`Bytes`](Bytes.md) · [`Hash`](Hash.md) ·
[`Dialog`](Dialog.md), for asking the user which file ·
[`Settings`](Settings.md), for what an application remembers
