# Dialog

Asking the user for a file, a folder, a colour or a font — with the desktop's
own choosers.

## Every member

| | | |
|---|---|---|
| `Color(title, [options], callback)` | the desktop's colour chooser, opening on `{ Current }` (a CSS colour) when given -- the shape every dialog here has | [a colour](#a-colour) |
| `Font(title, [options], callback)` | the desktop's font chooser, opening on `{ Current }` (a Pango description) when given | [a font](#a-font) |
| `OpenFile(title, [options], callback)` | the file chooser, for something that exists | [a file or a folder](#a-file-or-a-folder) |
| `OpenFiles(title, [options], callback)` | the file chooser letting several be picked at once: the callback is handed **an array of paths**, and is not called when the person cancels | [a file or a folder](#a-file-or-a-folder) |
| `SaveFile(title, [options], callback)` | the same, for somewhere to write | [a file or a folder](#a-file-or-a-folder) |
| `OpenFolder(title, [options], callback)` | for a directory | [a file or a folder](#a-file-or-a-folder) |

## A file or a folder

| | |
|---|---|
| `OpenFile(title, [options], callback)` | the file chooser, for something that exists |
| `OpenFiles(title, [options], callback)` | the file chooser letting several be picked at once: the callback is handed **an array of paths**, and is not called when the person cancels. The same options as `OpenFile` |
| `SaveFile(title, [options], callback)` | the same, for somewhere to write |
| `OpenFolder(title, [options], callback)` | for a directory. Was `SelectFolder`; the four choosers are named as the desktop names them: `OpenFile`, `OpenFiles`, `SaveFile`, `OpenFolder` |

| Option | |
|---|---|
| `Folder` | where the chooser opens |
| `Name` | the name it starts on |
| `Filters` | `[label, patterns]` pairs, patterns space separated. The first is the one it opens on |

```js
Dialog.SaveFile(Locale.Text("Save as"),
    { Folder: Application.Directory, Name: "note.txt",
      Filters: [[Locale.Text("Text"), "*.txt"], [Locale.Text("All files"), "*"]] },
    (path) => File.Save(path, this.Editor.Text));

// several at once: one dialog, and the callback is handed them all
Dialog.OpenFiles(Locale.Text("Open the statements"),
    { Filters: [[Locale.Text("Spreadsheets"), "*.xlsx *.csv"]] },
    (paths) => { for (const path of paths) this.Import(path); });
```

**The callback is required — passing none throws — and it is not called when the
user cancels.** That is the whole ergonomics of this object: no caller has to
tell *cancelled* from *chose nothing*, and there is no `if (!path) return;` to
forget. A filter's label is prose you own: wrap it in
[`Locale.Text`](Locale.md).

## A colour

| | |
|---|---|
| `Color(title, [options], callback)` | the desktop's colour chooser, opening on `{ Current }` (a CSS colour) when given -- the shape every dialog here has. Answers an `rgb(…)`/`rgba(…)` string — **exactly what [`Background`](../widgets/Widget.md#how-it-looks) and `Painter.Color` take** |

For a colour the user picks *often*, the control is
[`ColorButton`](../widgets/ColorButton.md), which is this chooser with a swatch
in front of it.

## A font

| | |
|---|---|
| `Font(title, [options], callback)` | the desktop's font chooser, opening on `{ Current }` (a Pango description) when given. Answers a Pango description — **exactly what [`Font`](../widgets/Widget.md#how-it-looks) takes** — or nothing when the person cancels |

For a font the user picks *often*, the control is
[`FontButton`](../widgets/FontButton.md), which is this chooser with the font in
front of it.

## What goes wrong

- **Nothing happened on cancel.** By design: the callback is not called.
- **The code after the call ran first.** It is a callback, not a return value —
  the chooser is a window, and the program keeps running while it is open.
- **The filter showed nothing.** The pattern is space separated inside one
  string: `"*.png *.jpg"`, not an array.
- **The label came out in English in a Spanish build.** It is prose: `Locale.Text`.

## What it does not do

- **No message boxes**, which are [`Message`](Message.md)'s, and no dialogs of
  your own — those are ordinary [`Form`](../widgets/Form.md)s with `Modal`, which
  is what `AskForm` and `ConfirmForm` in the IDE are.
- **No printer dialog**, because it is not asked for here: the print dialog
  belongs to what is being printed, and it is
  [`DrawingArea.Print`](../widgets/DrawingArea.md) that opens it — over the
  same `Draw` that paints the screen. `Report` and `Markdown` have their own
  `Print` over that.

## See also

[`File`](File.md) · [`Message`](Message.md) ·
[`ColorButton`](../widgets/ColorButton.md) · [`Form`](../widgets/Form.md)
