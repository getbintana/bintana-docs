# Xlsx

A workbook, read and written: somebody else's file in, somebody else's file out.

It is **not a control**: it ships in the `xlsx` library, is reached with `uses`,
and is one class of statics over the runtime's [`Zip`](../globals/Zip.md) and
[`Xml`](../globals/Xml.md). The name is the format and not the program —
`xlsx` is the extension of ECMA-376 — and it reads and writes that format and
nothing else.

```json
{ "name": "Clients", "id": "io.github.you.Clients", "startup": "ClientsForm", "uses": ["xlsx"] }
```

```js
const sheets = Xlsx.Read("budget.xlsx");
const sheet  = Xlsx.ReadSheet("budget.xlsx", "Clients");

Xlsx.Write("clients.xlsx", [{
    Name:    "Clients",
    Columns: [{ Text: "Name" }, { Text: "Balance", Kind: "money" }, { Text: "Since", Kind: "date" }],
    Rows:    [["Álvarez", new Decimal("120.50"), "2024-03-01"]],
}]);
```

What it is for is an application handing a table to somebody who will open it in
a spreadsheet program — what `examples/clients`' *Export* does — and taking one
from somebody who already did. [`examples/sheets`](https://github.com/getbintana/bintana/tree/main/examples/sheets)
is the second: an `.xlsx` read in a `Task` and shown in a table that holds no
rows.

## Every member

| | | |
|---|---|---|
| `Available` | whether this build can read and write a workbook: libxml2 is optional, and it is what the parts are parsed and written with | [available](#available) |
| `Read(path, [options], [cancellable])` | reads every sheet of the workbook at `path`, in the workbook's order, as `[{ Name, Rows, Width, Truncated, Merges, HiddenRows, HiddenColumns, Formulas }]`; a cell is the value the file holds, typed, and a date is text as `YYYY-MM-DD` | [read](#read) |
| `ReadSheet(path, [which], [options], [cancellable])` | reads one sheet of the workbook at `path` | [readsheet](#readsheet) |
| `Sheets(path)` | the workbook's sheet names, in the order the workbook lists them -- what a window puts in a list before reading one | [sheets](#sheets) |
| `Write(path, sheets)` | writes `sheets` as an `.xlsx` at `path`; answers the number of sheets | [write](#write) |

## Available

| | |
|---|---|
| `Available` | whether this build can read and write a workbook: libxml2 is optional, and it is what the parts are parsed and written with |

An `.xlsx` is a zip of XML parts, so both directions need the runtime's
[`Xml`](../globals/Xml.md) — which is **optional at build time**, the sqlite and
libsecret mould. `Available` is the build's answer, and without libxml2 every
verb here refuses with a sentence naming the package instead of reading or
writing anything.

A program that offers an import or an export asks it before offering the button:

```js
if (Xlsx.Available) … // the action is enabled
```

## Read

| | |
|---|---|
| `Read(path, [options], [cancellable])` | reads every sheet of the workbook at `path`, in the workbook's order, as `[{ Name, Rows, Width, Truncated, Merges, HiddenRows, HiddenColumns, Formulas }]`; a cell is the value the file holds, typed, and a date is text as `YYYY-MM-DD`. `options.MaxRows` (1,048,576 unless told) and `options.MaxColumns` (16,384) cap the read and `Truncated` says the sheet had more; `options.FillMerges` copies a merged range's value across it. A trailing `Cancellable` stops the read between rows. **Throws** naming the file for one that is not a zip, is not a workbook, or is malformed |

`Xlsx.Read(path)` answers **every sheet**, in the order `workbook.xml` lists
them, which is not necessarily the order of the `worksheets/sheetN.xml` files.
Reading is synchronous: a big sheet is seconds of parsing, so an application
with a window does it in a `Task` and shows what comes back, as `examples/sheets`
does.

**A cell is the value the file holds, typed** — and the type is the cell's own,
never guessed from how the text looks:

| the cell | what `Rows` has |
|---|---|
| text | a string, with its spaces kept. `01234` stays a postal code |
| number, money | a `number`; a spreadsheet keeps one as a double, so `1234.50` arrives `1234.5` |
| date, time | a `string`: `YYYY-MM-DD`, `YYYY-MM-DD HH:MM[:SS]` or `HH:MM`. Both epochs, 1900 and 1904, are read |
| boolean | `true` or `false` |
| error | its own text, `#DIV/0!` and the like |
| empty | `""` inside a row; a row ends at its last cell, so the cells after it are absent. `Width` is how many columns the widest row has |

A row the file omits is an empty row, because its number is where the next one
goes, and a hole inside a row is `""`.

### Besides the cells

| | |
|---|---|
| `Merges` | `[{ Ref, Top, Left, Bottom, Right }]`, 0-based and inclusive. The file stores the value once, in the top-left; `FillMerges: true` copies it across every cell of the range, which is what an import usually wants |
| `HiddenRows` | the 0-based row indices the file hides, so an import can leave them out while a viewer draws them folded |
| `HiddenColumns` | the same for columns |
| `Formulas` | `{ "A5": "SUM(A1:A4)" }`, the formula a cell carries. `Rows` already has the value the program that saved the workbook cached: formulas are not evaluated and nothing recalculates |

`options` is a ceiling the caller puts on the read — `MaxRows` and
`MaxColumns`, the format's own grid (1,048,576 by 16,384, Excel's) unless told —
and `Truncated` says the sheet had more. A row or cell **outside** the grid is a
malformed workbook and is refused by name; one the caller's ceiling leaves out
is what `Truncated` is for. A viewer asks for its own ceiling; an importer that
wants everything passes nothing.

```js
const first = Xlsx.ReadSheet("big.xlsx", 0, { MaxRows: 200000, MaxColumns: 1000 });

if (first.Truncated)
    … // only the first part of the sheet is here
```

**A trailing `Cancellable` stops the read between rows**, the same token
`Task.Stop()` raises as `this.Cancellable` inside `Run`: a sheet nobody is
waiting for stops at once instead of parsing to the end.

```js
Run(msg) {
    const sheet = Xlsx.ReadSheet(msg.path, 0, { MaxRows: 200000 }, this.Cancellable);
    …
}
```

## ReadSheet

| | |
|---|---|
| `ReadSheet(path, [which], [options], [cancellable])` | reads one sheet of the workbook at `path`: `which` is its position (0 for the first, the default) or its name. Answers one item of `Read`. The options are `Read`'s, a trailing `Cancellable` stops it between rows, and it **throws** naming the sheet when `which` is neither there nor in range |

One sheet, which is what a viewer opens one at a time. `which` is a **position**
(`0` for the first, and the default) or a **name**; a name the workbook does not
have is refused with the names it does have. `Sheets(path)` is how a window
fills the list it chooses from.

## Sheets

| | |
|---|---|
| `Sheets(path)` | the workbook's sheet names, in the order the workbook lists them -- what a window puts in a list before reading one. Throws as `Read` does |

The tab names only: it parses `workbook.xml` and answers `["Clients", "Orders"]`,
which is the list a window shows before it reads one.

## Write

| | |
|---|---|
| `Write(path, sheets)` | writes `sheets` as an `.xlsx` at `path`; answers the number of sheets. Each sheet is `{ Name, Columns, Rows }`, a column's `Kind` being `text` (the default), `number`, `money`, `date` or `bool`. **Throws** naming the cell for a value that cannot be its kind, and naming the package when the build has no libxml2 |

`Xlsx.Write(path, sheets)` writes the workbook and answers **the number of
sheets**. Every part is built before the archive is opened, so a value refused
half way through the third sheet writes nothing at all; the archive itself is
written to a temporary and moved into place last, so a failure leaves the file
that was already there as it was and nothing beside it.

### A sheet

| | |
|---|---|
| `Name` | what the tab says. 1 to 31 characters, no `[ ] : * ? / \`, no leading or trailing apostrophe, and no two equal without case — the format's limits, refused by name |
| `Columns` | `[{ Text, Kind, Width }]`. `Text` is the heading, `Width` a width in characters (8 to 60 unless the values need more). `Kind` decides what a cell *is*, not how it looks |
| `Rows` | one array per row, in the columns' order. A row with more values than there are columns is refused, naming the row |

### What each kind of cell is

A spreadsheet holds a value as text, a number, a date or a boolean, and **which
one is not decided by how it looks**: `01234` is a postal code and must stay
text, or it becomes 1234 and a customer in Córdoba is somewhere else. So a
column says its `Kind`, the value is held to it, and a value that cannot be that
kind is refused naming the cell — not written as something near it.

| `Kind` | the cell |
|---|---|
| `text` (the default) | an inline string, with its spaces kept. A character XML cannot carry (a control character, half a surrogate pair) is **dropped** here, because whether a stray character in a client's name should stop an export is the application's question and the answer for a list is no. A sheet's *name* is not cleaned: it is the program's own text, and a bad one is refused |
| `number` | a number as it is. A [`Decimal`](../globals/Decimal.md) goes in by its own digits (`120.50`), because `"120.50"` as text is the one thing a column of money must not be |
| `money` | a number shown with two decimals (`0.00`) |
| `date` | `"YYYY-MM-DD"`, written as a serial number with a date format, because that is what a date *is* here. The format counts a 29 February 1900 that never existed, which is why the day zero is 30 December 1899 and every date after February 1900 is right |
| `bool` | `true` or `false` |

An empty value (`null`, `undefined`, `""`) is **no cell at all**, which is how
an empty cell is written, and not an empty string that a formula would count.

## What it does not do

- **No formulas, no merged cells, no colours, no images, no charts**, and one
  style set: a bold header, the date format and the money format. A read reports
  the merges and the formulas but does not draw or compute them; styles are read
  only as far as *is this number a date*.
- **Money past fifteen significant digits does not survive a write.** A
  spreadsheet keeps a number as a double, which is the format's limit and not
  this library's, and the alternative — writing the digits as text — would be a
  column nobody can sum. A read answers the same double the file keeps.
- **It needs libxml2**, optional at build time; see [Available](#available).
- **An `.xls` is not an `.xlsx`**: an OLE container (an Excel 97-2003 workbook, a
  password-protected workbook or a Word document) is refused by this library as
  what it is, with what reopens it, using the desktop's content type. **The
  identification is the workbook's and not [`Zip`](../globals/Zip.md)'s**: Zip
  reads containers and knows nothing about spreadsheets. An `.xlsx` that is not a
  zip is refused as damaged or protected.

## See also

[`Zip`](../globals/Zip.md) · [`Xml`](../globals/Xml.md) ·
[`Decimal`](../globals/Decimal.md) ·
[`examples/clients`](https://github.com/getbintana/bintana/tree/main/examples/clients) ·
[`examples/sheets`](https://github.com/getbintana/bintana/tree/main/examples/sheets) ·
[llm/xlsx.md](../../llm/xlsx.md), the short form
