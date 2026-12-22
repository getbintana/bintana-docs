# DrawingArea

A surface to draw on.

**Nothing else in this widget set puts ink on the screen.** A chart, a gauge, a
banded report, a rendered document, a sparkline in a row: each of them is this
control and a `Draw` handler. The two libraries that ship with the runtime —
[`charts`](../../llm/charts.md) and [`report`](../../llm/report.md) — are a
`DrawingArea` and a thousand lines of painting, and so is
[`markdown`](../../llm/markdown.md).

It is a `Widget` and a control like any other, so everything on
[Widget](Widget.md) is on it too; what follows is what is its own.

![The DrawingArea control](assets/DrawingArea.png)

## Every member

| | | |
|---|---|---|
| `Dump()` | the last frame as text, one call per line — empty until something has been drawn | [testing a drawing](#testing-a-drawing) |
| `InputMethod` → boolean | **typed text through the desktop's input method**: a dead key and its letter, a compose sequence or an input method's answer arrive as one `TextInput(text)`, and what is still being composed as `Preedit` | [the input method](#the-input-method) |
| `SetCaret(x, y, [width], [height])` | where the caret is drawn, in the control's pixels: an input method opens its candidate window beside it | [the input method](#the-input-method) |
| `Redraw()` | the drawing may have changed: ask again | [when it draws](#when-it-draws) |
| `Save(path, [width], [height])` | run the same `Draw` against an image surface and write it as a PNG | [off the screen](#off-the-screen) |
| `SavePdf(path, width, height, [pages], [before], [options])` | the same `Draw`, once per page, into one **PDF** | [off the screen](#off-the-screen) |
| `ToPng([width], [height])` | the same frame as `Save`, answered as `Bytes` instead of written: a chart to be posted, attached or put in a reply, with nothing on disk | [off the screen](#off-the-screen) |
| `ToBitmap([width], [height])` | the same frame as `ToPng`, kept as a `Bitmap` instead of PNG bytes | [off the screen](#off-the-screen) |
| **event** `Draw(painter, width, height)` | paint it | [the Draw handler](#the-draw-handler) |
| **event** `DrawPage(painter, page, width, height)` | paint one **sheet of paper**, raised by [`Printer`](../../llm/library.md#printer) and by `SavePdf` in place of `Draw` | [the Draw handler](#the-draw-handler) |
| **event** `Paginate(width, height)` | **how many sheets this document is at that size**, answered back | [the Draw handler](#the-draw-handler) |
| **event** `TextInput(text)` | what the input method composed — a letter, an accented letter from a dead key, a compose sequence's result or an input method's whole answer | [the input method](#the-input-method) |
| **event** `Preedit(text, cursor)` | what the input method is **still composing**, to be drawn at the caret and not inserted: the text so far and the cursor inside it, in string indices | [the input method](#the-input-method) |

## The input method

| | |
|---|---|
| `InputMethod` → boolean | **typed text through the desktop's input method**: a dead key and its letter, a compose sequence or an input method's answer arrive as one `TextInput(text)`, and what is still being composed as `Preedit`. **A key that becomes text is then not a `KeyPress`** — letters, digits, punctuation and Space go to `TextInput`; Return, Tab, BackSpace, the arrows and anything with Ctrl stay keys. Off by default. For a drawing that edits text of its own; a `TextBox` has all of this already |
| `SetCaret(x, y, [width], [height])` | where the caret is drawn, in the control's pixels: an input method opens its candidate window beside it. Does nothing while `InputMethod` is off |
| **event** `TextInput(text)` | what the input method composed — a letter, an accented letter from a dead key, a compose sequence's result or an input method's whole answer. Raised only with `InputMethod` on; the text is to be inserted at the caret, replacing any selection |
| **event** `Preedit(text, cursor)` | what the input method is **still composing**, to be drawn at the caret and not inserted: the text so far and the cursor inside it, in string indices. An empty `text` ends it — the next `TextInput` is the result, or nothing if it was cancelled |

A drawing that edits text of its own turns this on and then receives what the
desktop's input method produces. It is what Math Paper's text regions use: a
dead key and its letter are one insertion, and a composition is drawn under the
caret before it is committed.

## The `Draw` handler

| | |
|---|---|
| **event** `Draw(painter, width, height)` | paint it. The size is the frame's, in logical pixels |
| **event** `Paginate(width, height)` | **how many sheets this document is at that size**, answered back. Raised by [`Printer`](../../llm/library.md#printer) once the dialog has settled the paper — the only moment it can be known, and the moment the count that was declared may be wrong. `width`/`height` are the printable area in points, which is the sheet **less the printer's own margins**. A control that declares none keeps the `Pages` it was given, and one whose layout does not move with the paper should declare none: `lib/report` scales to fit and does not, `lib/markdown` re-flows and does. It runs inside the print operation, so measure freely but **raise no events of your own** — one that re-entered the drawing hung the suite |
| **event** `DrawPage(painter, page, width, height)` | paint one **sheet of paper**, raised by [`Printer`](../../llm/library.md#printer) and by `SavePdf` in place of `Draw`. `page` is 1-based and the size is the printable area in **points**, 72 to the inch. A form that declares no `DrawPage` gets `Draw`, which is right for a drawing that is one page — and is why nothing had to change when this arrived |

```js
Plot_Draw(p, width, height) {
    p.Color = p.Dark ? "#78aeed" : "#1c71d8";
    p.LineWidth = 2;
    p.Polyline(points);
    p.Stroke();
}
```

What `painter` is, in full, is
[`Painter`](../../llm/controls.md#painter): colours, the pen, paths, arcs, text
with `Width`/`Markup`/`Align`, images, transforms and a push/pop of state. Three
things about it are worth knowing before anything else:

- **It is valid only inside the `Draw` it came from.** Keeping one and drawing
  from a timer later is a write into memory GTK has freed, and every call on a
  painter whose frame is over throws.
- **It paints; it does not change the window.** `Draw` runs while GTK is
  drawing, so showing, hiding or relabelling another control from it draws that
  control before it has a size, and GTK warns `Trying to snapshot … without a
  current allocation`. Note what the frame found and change the window after
  it, with `Timer.After(0, …)`.
- **It arrives with the theme's ink, the widget's font and a line one wide.**
  `Dark` is how a drawing chooses a palette that works either way round, and
  `Foreground` is the one fact a drawing cannot work out for itself.

**A drawing area has no natural size.** There is nothing inside it to measure, so
one placed with neither a size nor an `Expand` is allocated 0×0 and its handler
is called with a 0×0 frame: nothing draws and the control reads as broken. Give
it a size, or put it in a box and let it expand.

## When it draws

| | |
|---|---|
| `Redraw()` | the drawing may have changed: ask again |

**Nothing is drawn twice unless you ask.** GTK paints when it needs to — the
window appearing, a resize, another window moving away — and `Redraw()` is how a
change in *your* data becomes a frame. A drawing that animates is
`Timer.Every` plus `Redraw()`.

## Off the screen

| | |
|---|---|
| `Save(path, [width], [height])` | run the same `Draw` against an image surface and write it as a PNG. Without a size it uses the widget's own, and a surface that has never been allocated has none — so pass one. Refused from inside a `Draw` (one painter, one frame at a time) and above 16384 a side. **A `Draw` that throws writes no file** and the throw reaches the caller |
| `ToPng([width], [height])` | the same frame as `Save`, answered as `Bytes` instead of written: a chart to be posted, attached or put in a reply, with nothing on disk. Same sizes, same refusals, same rule that a `Draw` which throws answers nothing |
| `ToBitmap([width], [height])` | the same frame as `ToPng`, kept as a `Bitmap` instead of PNG bytes |
| `SavePdf(path, width, height, [pages], [before], [options])` | the same `Draw`, once per page, into one **PDF**. The size is in **points**, 72 to the inch (A4 is 595×842, Letter 612×792) and is what the handler is given as its frame size; the surface is vector, so text stays text. `pages` defaults to 1. `before(page)` is called before each page — that is how the handler knows which one it is drawing, since `Draw`'s own arguments do not say. `options` adds the document's metadata, outline, named destinations and link annotations; see `Drawing.SavePdf`. A page that throws leaves **no file** |

`Save()` is the same `Draw`, synchronously, which is both how a chart reaches a
report and how a drawing is tested without a screen. `SavePdf()` is what makes a
document leave the application as one file rather than as fourteen PNGs somebody
has to keep together. **Paper is [`Printer`](../globals/Printer.md)'s and not this control's** -- a
printer is a thing outside the program, with a name, a default and a dialog, so
the verbs live on a theme of their own: `Printer.Send(area)` opens the dialog
and `Printer.ToFile(area, path)` writes a PDF without one. What the handler
paints is the same either way, and on paper it is `DrawPage` that paints it.

**With no control there is [`Drawing`](../globals/Drawing.md)**: the same verbs
with the drawing passed in place of the control — `Drawing.Save(path, w, h,
draw)`, `Drawing.ToPng(w, h, draw)`, `Drawing.ToBitmap(w, h, draw)`,
`Drawing.SavePdf(path, w, h, pages, draw, [options])` —
so a `main` project, which never has a display, can write a picture or a
document. Its painter has no theme: the ink is black, which is what paper wants.

## Testing a drawing

| | |
|---|---|
| `Dump()` | the last frame as text, one call per line — empty until something has been drawn |

**This is how a drawing is asserted**, and it is why every drawing in this tree
has tests at all: `Save()` runs the handler synchronously, so `Dump()` on the
next line is *that frame's* calls — the colours, the fonts, the coordinates, the
text and its options. `tests/report` and `tests/markdown` are both written that
way, and it beats a screenshot for the same reason a number beats a picture.

It also answers *did the frame run to the end*: a handler that threw halfway
leaves a dump with no closing `Pop`.

## What goes wrong

- **Nothing is drawn.** The control is 0×0 — no size and no `Expand` — or the
  handler's name does not match the control's.
- **The drawing is stale.** Something changed the data and nothing called
  `Redraw()`.
- **A painter call threw "the frame is over".** The painter was kept past its
  `Draw`.
- **GTK warns "Trying to snapshot … without a current allocation".** The `Draw`
  showed, hid or changed the text of another control; do that after the frame.
- **`Save` wrote nothing.** The handler threw; the exception reaches the caller.
- **`Save` with no size wrote nothing useful.** The widget has never been
  allocated: pass a size.
- **The drawing is invisible on a dark theme.** It is painting the theme's ink on
  the theme's ground, or a colour chosen for one of them: ask `Dark`.
- **A saved PNG has white text on a white page.** A control in no window takes
  its ink from the application's first window, and a dark theme's ink is light.
  For paper, pin the colours or draw through [`Drawing`](../globals/Drawing.md),
  whose ink is black.

## What it does not do

- **No scene, no shapes to keep.** Every frame is drawn from your data; there is
  nothing to add to and nothing to move.
- **No hit testing.** What is under the pointer is arithmetic you do in
  `MouseDown`, against the same numbers you drew with.
- **No text selection.** Where a character is comes from
  [`Text.IndexAt`/`Text.Bounds`](../../llm/library.md#text), which is what
  `lib/markdown` selects with.

## See also

[`Painter`](../../llm/controls.md#painter) · [`Drawing`](../globals/Drawing.md) ·
[`charts`](../../llm/charts.md) ·
[`report`](../../llm/report.md) · [`markdown`](../../llm/markdown.md) ·
[`examples/drawing`](https://github.com/getbintana/bintana/tree/main/examples/drawing)
