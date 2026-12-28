# ListBox

A list of strings, and the simplest list there is.

Reach for it when the rows **are words** — the notes in a folder, the languages a
project translates into, the recent files. It holds the text itself, so the list
is one assignment and the answer to *what is selected* is a string.

It is a `Widget` and a control like any other, so everything on
[Widget](Widget.md) is on it too; what follows is what is its own.

![The ListBox control](assets/ListBox.png)

## Every member

Everything it has of its own, in one place. Each links to where it is explained;
the short phrase is there so a name can be found by eye, and the sentence that
matters is in the section.

**Properties**

| | | |
|---|---|---|
| `ActivateOnSingleClick` → boolean | raise `Activate` on one click instead of two | [the selection](#the-selection) |
| `Count` (ro) | how many rows there are | [the rows](#the-rows) |
| `Homogeneous` → boolean | every row the same height, the tallest one's | [headers and equal rows](#headers-and-equal-rows) |
| `Index` → number | the selected row, `-1` for none, and for an index no row answers to | [the selection](#the-selection) |
| `Items` → string[] | the whole list, as an array of strings | [the rows](#the-rows) |
| `MultiSelect` → boolean | more than one row at a time | [the selection](#the-selection) |
| `Selection` (ro) | every selected row, as an array of indices in order | [the selection](#the-selection) |
| `Text` (ro) | the words of the selected row, `""` when there is no selection | [the selection](#the-selection) |

**Methods**

| | | |
|---|---|---|
| `Activate([index])` | raises `Activate` for that row, as a double click would, and leaves it the only one selected; the row `Index` answers with no argument | [the selection](#the-selection) |
| `Add(text, [key])` | one row at the end, which is what a list being filled a row at a time wants | [the rows](#the-rows) |
| `Header(index, [text], [style])` | the band above that row, or `""` when it has none | [headers and equal rows](#headers-and-equal-rows) |
| `Key` → string | the selected row's key, `""` for none; assigning selects the row it belongs to, alone | [the rows](#the-rows) |
| `KeyAt(index)` | that row's key, without selecting it | [the rows](#the-rows) |
| `Clear()` | empties it | [the rows](#the-rows) |
| `Deselect(index)` | unselects it | [the selection](#the-selection) |
| `DeselectAll()` | selects nothing | [the selection](#the-selection) |
| `RemoveRow(index)` | takes that row out | [the rows](#the-rows) |
| `SetText(index, text)` | renames one in place, leaving the selection and the scroll where they are | [the rows](#the-rows) |
| `Reveal(index)` | brings that row into view with the least scrolling it takes, and answers whether there was one | [the rows](#the-rows) |
| `Select(index)` | selects that row, leaving the others where several are allowed | [the selection](#the-selection) |
| `SelectAll()` | with `MultiSelect` | [the selection](#the-selection) |

**Events**

| | | |
|---|---|---|
| `Activate()` | raises `Activate` for that row, as a double click would, and leaves it the only one selected; the row `Index` answers with no argument | [the selection](#the-selection) |
| `Select()` | selects that row, leaving the others where several are allowed | [the selection](#the-selection) |

## Which list is this one

Four controls here are lists, and **what differs is what a row is**. Everything
else — the selection, adding, removing, clearing — is spelt the same way in all
four on purpose.

| | a row is | reach for it when |
|---|---|---|
| **`ListBox`** | **a string** | **the list is words, and they may be translated** |
| `RowList` | a widget you built | a row is a small form: fields, a switch, a button |
| `TreeView` | a name, addressed by key | a hierarchy, with no headings and one column |
| `TableView` | fields, and they may nest | rows have columns — flat, on demand, or a tree |

A `ComboBox` is the same list closed up into one line: the same `Items`, `Index`
and `Text`, shown as a drop-down. Reach for it when the choice is *settled* and
the list is in the way the rest of the time.

## On a form

```json
{ "type": "ListBox", "name": "Notes",
  "properties": { "X": 8, "Y": 8, "Width": 220, "Height": 300,
                  "HAlign": "Fill", "VAlign": "Fill" } }
```

```js
show() {
    this.Notes.Items = this.notes.map((one) => one.title);
}

Notes_Select()   { this.open(this.Notes.Index); }
Notes_Activate() { this.Ed.SetFocus(); }
```

That is [`examples/notes`](https://github.com/getbintana/bintana/tree/main/examples/notes), which keeps its notes in an
array and the list in step with it — the shape almost every use of this control
has: **the list shows, the array knows**. `Index` is what joins them, which is
why the rows go in in the array's order and stay in it.

## The rows

| | |
|---|---|
| `Items` → string[] | the whole list, as an array of strings. Assigning replaces every row at once, keeping the chosen row's `Index` while the new list has one there; reading gives the rows as they are now. **Translated** — a list declared in a `.form` goes through the catalogue |
| `Add(text, [key])` | one row at the end, which is what a list being filled a row at a time wants. `key` is the application's own name for it |
| `Key` → string | the selected row's key, `""` for none; assigning selects the row it belongs to, alone; `""` clears the selection, and a key nothing has is a `RangeError`. **Compare `Key`, never `Text`** — the words are prose and a translated build answers in another language |
| `KeyAt(index)` | that row's key, without selecting it. **`RangeError`** when there is no such row |
| `RemoveRow(index)` | takes that row out. **`RangeError`** when there is no such row |
| `SetText(index, text)` | renames one in place, leaving the selection and the scroll where they are. **Translated**; **`RangeError`** when there is no such row |
| `Reveal(index)` | brings that row into view with the least scrolling it takes, and answers whether there was one |
| `Clear()` | empties it |
| `Count` (ro) | how many rows there are |

**Assigning `Items` is the fast path and the honest one**: replacing a list of
forty rows is one call and one redraw, where forty calls to `Add` are forty of
each. Use `Add` when the rows arrive one at a time — a search filling in as the
answers come back.

**A list of strings is a list of *strings*.** Whatever the row stands for — a
file, a client, a record — lives in an array beside it, and `Index` is the
subscript into that array. Sorting is done to the array, before it is handed
over: the control shows the order it was given and never invents one.

## Headers and equal rows

`Header(index, text, [style])` puts a band above that row, or answers the text
it has; `""` takes it away and `style` is one or more classes, like `Style`.
GTK allocates the header across the list and above its row, **outside the rows
`Count` numbers and the selection can reach** -- a click on it touches no row.
A header belongs to its row and goes when the row does.

| | |
|---|---|
| `Header(index, [text], [style])` | the band above that row, or `""` when it has none. Assigning text makes it a header GTK lays out across the list, **outside the rows `Count` numbers and the selection can reach**; `style` is one or more CSS classes, like `Style`, and `""` takes it away. A header is not a row: it does not change an index, and it goes when its row does |
| `Homogeneous` → boolean | every row the same height, the tallest one's. Rows keep their content and their own requests; this is the size group GTK has no list property for. Default `false` |

`Homogeneous = true` makes every row as tall as the tallest one, through a
`GtkSizeGroup` the runtime keeps and never exposes. The rows keep their text
and their own requests; only their heights are equal.

## The selection

| | |
|---|---|
| `Index` → number | the selected row, `-1` for none, and for an index no row answers to. Assigning selects it alone — and **raises `Select`**. With several selected it is the first of them, and `Select(index)` is what adds one. Default `-1` |
| `Text` (ro) | the words of the selected row, `""` when there is no selection |
| `Selection` (ro) | every selected row, as an array of indices in order |
| `MultiSelect` → boolean | more than one row at a time |
| `Select(index)` | selects that row, leaving the others where several are allowed |
| `Deselect(index)` | unselects it |
| `SelectAll()` | with `MultiSelect` |
| `DeselectAll()` | selects nothing |
| `Activate([index])` | raises `Activate` for that row, as a double click would, and leaves it the only one selected; the row `Index` answers with no argument. Answers whether there was one |
| `ActivateOnSingleClick` → boolean | raise `Activate` on one click instead of two. Default `false` |
| **event** `Select()` | the selection moved, **or went**: a row cleared, taken out or deselected leaves none, and `Index` is `-1`. Ask `Index` or `Text` for what it is now. A handler that empties its own list is called again, with nothing selected |
| **event** `Activate()` | a double click on a row, or Enter on it: the gesture for *use this one*. **The row is left the only one selected**, so `Index` names it -- unless Ctrl or Shift is held, which is adding rows |

`Index` answers the **first** selected row once there is more than one; ask
`Selection` whenever `MultiSelect` is on. `Text` follows `Index`, so it is the
first one's words.

**An assignment chooses, and `Select(index)` adds.** With `MultiSelect` on,
`Index = 3` or `Key = "save"` leaves that row selected and no other, with one
`Select`; `Select(3)` keeps the ones already chosen.

**The list keeps the focus when the row it was in goes** -- `Clear`, `Items`,
`RemoveRow` -- and nothing is selected by it, here or in the list beside it.
Tab into it and out of it chooses nothing either: it arrives on the row chosen.

**`Select` is for following a selection and `Activate` for acting on it.** A form
that opens a note on `Select` opens one every time somebody walks the list with
the arrow keys; `ActivateOnSingleClick` is there for the lists where a click *is*
the action — a menu of choices, a palette.

## What goes wrong

- **The handler runs while the program fills the form in.** Assigning `Index` from code
  raises `Select`, so a method that rebuilds the list and then selects a row
  re-enters whatever `Select` does. Calling `Add`
  does **not** raise it, nor does assigning `Items` while the row chosen is still
  there. `examples/notes` carries a `showing` flag for exactly this,
  which is the plain answer: set it around the assignment and return early.
- **The handler ran with nothing selected.** `Select` is raised when the selection
  goes too: `RemoveRow` of the row chosen, `Clear`, `Deselect`, `Index = -1`. That
  is what turns a button off again, and `Index` is `-1` in it: write
  `BtnDelete.Enabled = List1.Index >= 0`, and ask before reading the row. `RowList`,
  `TableView` and `TreeView` do the same (`Key` is `""` in a tree).
- **A handler that refills its own list ran twice.** Clearing the list takes the
  selection with it, which is a `Select` with nothing selected. Return at once when
  `Index` is `-1`.
- **The rows and the data drifted apart.** `Index` is a subscript into your
  array; anything that reorders one has to reorder the other, which is why
  sorting belongs to the array.
- **Everything walked past opened.** That is `Select` doing its job; the gesture
  for *open* is `Activate`.
- **A list declared in the `.form` came back translated in an odd language.**
  `Items` is prose and goes through the catalogue. Rows that are data — file
  names, keys, ids — are filled from code, not declared.

## What it does not do

- **No icons, no columns, no rows of your own.** A row is a string. Icons and
  fields are [`TableView`](TableView.md); a row that is a little form is
  [`RowList`](RowList.md).
- **No filtering.** `RowList` has `Filter`; here the filtering is done to the
  array before `Items` is assigned, which is one line and no second opinion about
  what is shown.
- **No sorting.** Sort the array with `Locale.Compare` — the desktop's order, not
  the code-unit one — and assign it.

## See also

[`ComboBox`](ComboBox.md) · [`RowList`](RowList.md) · [`TreeView`](TreeView.md) ·
[`TableView`](TableView.md) · [`examples/notes`](https://github.com/getbintana/bintana/tree/main/examples/notes)
