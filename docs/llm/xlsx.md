# xlsx — a workbook, read and written

`Xlsx` reads an `.xlsx` somebody sent and writes one somebody asks for. It
ships in the `xlsx` library, reached the way any library is:

```json
{ "name": "Clients", "id": "io.github.you.Clients", "startup": "ClientsForm", "uses": ["xlsx"] }
```

```js
const sheets = Xlsx.Read("budget.xlsx");

for (const sheet of sheets)
    Console.WriteLine(`${sheet.Name}: ${sheet.Rows.length} rows`);

Xlsx.Write("clients.xlsx", [{
    Name:    "Clients",
    Columns: [{ Text: "Name" }, { Text: "Balance", Kind: "money" }, { Text: "Since", Kind: "date" }],
    Rows:    [["Álvarez", new Decimal("120.50"), "2024-03-01"]],
}]);
```

**A `Task` can use it too**: `xlsx` is a module with no widget in it, so a
worker reaches it with `import { Xlsx } from "xlsx"` and reads or writes the
workbook on its own thread. There is no display and no callback in the path.
Reading is synchronous, and a big sheet is seconds of parsing, so an application
with a window reads it in a `Task` — `examples/sheets` is the whole of that,
`Cancellable` included.

The name is the format and not the program: `xlsx` is the extension of
ECMA-376, and a class named after a vendor would promise its product.

## Xlsx

| Member | |
|---|---|
| `Available` | whether this build can read and write a workbook: libxml2 is optional, and it is what the parts are parsed and written with |
| `Read(path, [options], [cancellable])` | reads every sheet of the workbook at `path`, in the workbook's order, as `[{ Name, Rows, Width, Truncated, Merges, HiddenRows, HiddenColumns, Formulas }]`; a cell is the value the file holds, typed, and a date is text as `YYYY-MM-DD`. `options.MaxRows` (1,048,576 unless told) and `options.MaxColumns` (16,384) cap the read and `Truncated` says the sheet had more; `options.FillMerges` copies a merged range's value across it. A trailing `Cancellable` stops the read between rows. **Throws** naming the file for one that is not a zip, is not a workbook, or is malformed |
| `ReadSheet(path, [which], [options], [cancellable])` | reads one sheet of the workbook at `path`: `which` is its position (0 for the first, the default) or its name. Answers one item of `Read`. The options are `Read`'s, a trailing `Cancellable` stops it between rows, and it **throws** naming the sheet when `which` is neither there nor in range |
| `Sheets(path)` | the workbook's sheet names, in the order the workbook lists them -- what a window puts in a list before reading one. Throws as `Read` does |
| `Write(path, sheets)` | writes `sheets` as an `.xlsx` at `path`; answers the number of sheets. Each sheet is `{ Name, Columns, Rows }`, a column's `Kind` being `text` (the default), `number`, `money`, `date` or `bool`. **Throws** naming the cell for a value that cannot be its kind, and naming the package when the build has no libxml2 |

`options` puts a ceiling on a read: `MaxRows` and `MaxColumns`, the format's own
grid (1,048,576 by 16,384) unless told, and `Truncated` in the answer says the
sheet had more. A row or cell **outside** that grid is a malformed workbook and
is refused by name; a row or cell left out by the caller's ceiling is what
`Truncated` is for. A viewer passes its own ceiling; an importer that wants
everything passes nothing. `FillMerges: true` is the one option that changes
the data: it copies a merged range's value across the range (see below).

**A trailing `Cancellable` stops the read between rows.** Inside a `Task` it is
`this.Cancellable`, the signal `Stop()` raises, so opening another file while a
big sheet is still parsing ends that read instead of finishing a sheet nobody is
waiting for:

```js
const sheet = Xlsx.ReadSheet(path, 0, { MaxRows: 200000 }, this.Cancellable);
```

The token is the last argument, after the options — `Xlsx.Read(path, stop)` with
no options is the same thing.

## Reading

`Rows` is one array per row; **a cell is the value the file holds, typed**:

| the cell | what `Rows` has |
|---|---|
| text | a string, with its spaces kept. **`01234` is still the postal code** |
| number, money | a `number` — a spreadsheet keeps one as a double, so `1234.50` arrives `1234.5` |
| date, time | a `string`: `YYYY-MM-DD`, `YYYY-MM-DD HH:MM[:SS]` or `HH:MM`, in both the 1900 and 1904 epochs |
| a length of time (`[h]:mm`) | a `string` with its hours, however many: `36:00`, `36:00:05`, `-01:30` |
| boolean | `true` or `false` |
| error | its own text, `#DIV/0!` and the like |
| empty | `""` inside a row; a row ends at its last cell, so the cells after it are absent. `Width` is how many columns the widest row has |

**The cell's own type decides and nothing is guessed from how it looks.** That
is the one thing a reader of this format has and a CSV does not: a column of
`01234` stays text and a column of `1234.5` is a number.

A row the file omits is an empty row, because its number is where the next one
goes. A hole inside a row is `""`.

### Besides the cells

| | |
|---|---|
| `Merges` | `[{ Ref, Top, Left, Bottom, Right }]`, 0-based and inclusive. The file stores the value once, in the top-left; `FillMerges: true` copies it across, which is what an import almost always wants |
| `HiddenRows` | the 0-based row indices the file hides, so an import can leave them out |
| `HiddenColumns` | the same for columns |
| `Formulas` | `{ "A5": "SUM(A1:A4)" }`: the formula a cell carries. `Rows` has the value the program that saved the workbook cached, because nothing here recalculates |

## Writing

### A sheet

| | |
|---|---|
| `Name` | what the tab says. 1 to 31 characters, no `[ ] : * ? / \`, no leading or trailing apostrophe, and no two equal without case — the format's limits, refused by name |
| `Columns` | `[{ Text, Kind, Width }]`. `Text` is the heading, `Width` a width in characters (8 to 60 unless the values need more). `Kind` decides what a cell *is*, not how it looks |
| `Rows` | one array per row, in the columns' order. A row with more values than there are columns is refused, naming the row |

**What each kind of cell is**, because a spreadsheet holds them as different
things and which one is not decided by how it looks:

| `Kind` | the cell |
|---|---|
| `text` (the default) | an inline string, with its spaces kept. **`01234` is a postal code and stays text**, or it becomes 1234 and a customer is somewhere else |
| `number` | a number as it is. A `Decimal` goes in by its own digits (`120.50`), because `"120.50"` as text is the one thing a column of money must not be |
| `money` | a number shown with two decimals (`0.00`) |
| `date` | `"YYYY-MM-DD"`, written as a serial number with a date format, because that is what a date *is* here. One that does not exist (`2026-02-30`) is refused, and one before `1900-03-01` is written as text, since Excel has no right number for it |
| `bool` | `true` or `false` |

An empty value (`null`, `undefined`, `""`) is **no cell at all**, which is how an
empty cell is written, and not an empty string that a formula would count.

## What it does not do

- **No formulas, no merged cells, no colours, no images, no charts**, and one
  style set (a bold header, the date and the money formats). A read reports the
  merges and the formulas but does not draw or compute them; styles are read
  only as far as *is this number a date*.
- **Money past fifteen significant digits does not survive a write**: a
  spreadsheet keeps a number as a double. That is the format's limit and not this
  library's, and the alternative — writing the digits as text — would be a column
  nobody can sum. A read answers the same double the file keeps.
- **It needs libxml2**, optional when the runtime is built: `Available` is the
  build's answer, and every verb refuses with a sentence naming the package.

A write goes to a temporary and is moved into place last, so an export that
fails half way leaves the file that was already there as it was and nothing
beside it. A read touches nothing on disk.

Opening a file that is not a zip says what it is when the desktop's content type
says so: an **OLE container** — an Excel 97-2003 `.xls`, a workbook protected
with a password, or a Word document — is named as one, with what reopens it,
instead of as a damaged zip. An `.xlsx` that is not a zip says it is damaged or
protected. **This is the workbook's identification and lives here, not in
`Zip`**, which is only a reader of containers.
