# Text

What a string measures, and the outline of one glyph, asked where there is no
painter.

Everywhere a layout is **decided** rather than drawn: how tall a band of a report
will be, how wide a column of a table should be, where a click landed in a
paragraph. A [`Painter`](../../llm/controls.md#painter) can answer these too, but
only inside a `Draw`; this object answers with no frame open, which is what makes
the answer available when the layout is being worked out. `Glyph` answers with
the one thing a layout cannot: the **shape** of a single glyph, for a caller
that sets its own type — a formula, a score.

## Every member

| | | |
|---|---|---|
| `Bounds(text, from, to, [font], [options])` | the rectangles covering those characters | [where a character is](#where-a-character-is) |
| `Caret(text, index, [font], [options])` | where a caret before the character at `index` is drawn | [where a character is](#where-a-character-is) |
| `EscapeMarkup(text)` | the text as markup that says exactly it | [markup](#markup) |
| `Font` (ro) | the desktop's UI font, which is what a control draws with unless CSS says otherwise | [the font](#the-font) |
| `Glyph(name, [font])` | one glyph's outline, for a caller that sets its own type: a math font's radical variant, a music font's notehead | [a glyph](#a-glyph) |
| `Height(text, [font], [options])` | how tall — one line's height, or the whole block's when it wraps | [measuring](#measuring) |
| `IndexAt(text, x, y, [font], [options])` | which character is at that point, as an index into the text **as it was laid out** — a markup run's tags already consumed | [where a character is](#where-a-character-is) |
| `LineOf(text, index)` | the line an index falls on, 1-based and clamped — `index` is the number a **search** gave, so it is counted in UTF-16 units | [where a character is](#where-a-character-is) |
| `Lines(text, [font], [options])` | the lines it breaks into, as an array — for a caller that will draw them one by one | [measuring](#measuring) |
| `OffsetAt(text, line, [column])` | the **character** offset of that line and column, clamped the way an editor's `Select` clamps | [where a character is](#where-a-character-is) |
| `Measure(text, [font], [options])` | `{ Width, Height, Lines }` in **one** measurement, which is one layout instead of three | [measuring](#measuring) |
| `Width(text, [font], [options])` | how wide it lays out, in pixels | [measuring](#measuring) |

`font` is a Pango description (`"Cantarell Bold 10"`), or a partial one said over
`Font` -- `"Bold 11"` is its family in bold at 11, as a painter's is; `""` or
nothing means `Font`. `options` is `{ Width, Markup, Align }` — the same three
[`Painter`](../../llm/controls.md#painter) draws with.

## Measuring

| | |
|---|---|
| `Width(text, [font], [options])` | how wide it lays out, in pixels |
| `Height(text, [font], [options])` | how tall — one line's height, or the whole block's when it wraps |
| `Measure(text, [font], [options])` | `{ Width, Height, Lines }` in **one** measurement, which is one layout instead of three |
| `Lines(text, [font], [options])` | the lines it breaks into, as an array — for a caller that will draw them one by one. **Refused with `Markup`** — see below |

```js
Text.Width("Statement of account", "Bold 18")     // 178
Text.Measure(description, "", { Width: 300 })        // { Width, Height, Lines }
```

**The numbers are the ones a `Painter` gives**: the same fonts and the same
desktop resolution, so `Text.Width(s, f)` equals `p.TextWidth(s)` with
`p.Font = f` — asserted in `tests/widgets` rather than trusted. Two caveats: a
**vector** surface (`SavePdf`) can differ by a pixel, because hinting is off
there; and a drawing whose font an `app.css` changed is measured here in the
desktop's, so pass the font you set.

**Measure with the call you will draw with.** A band that grows to fit its text
and the lines that land in it both come from here in `lib/report`, and that is
not tidiness: two different ways of breaking the same string agree until the day
they do not, and then the text is a line taller than the box measured for it.

A word wider than the box is **broken** rather than left to overflow, so a
measurement never promises a width the text will not keep.

## A glyph

| | |
|---|---|
| `Glyph(name, [font])` | one glyph's outline, for a caller that sets its own type: a math font's radical variant, a music font's notehead. `name` is an OpenType glyph name (`parenleft`, `uni221A.s2`) or one character, how a font read by codepoint is asked. `Commands` is a flat array — 1 x y move, 2 x y line, 3 x1 y1 x2 y2 x y cubic, 4 close — in pixels with the baseline at the origin and `y` down, as `Painter` draws; the metrics are the **ink's**. `font` is read as `Measure` reads it |

`name` is an **OpenType glyph name** — `parenleft`, `integral`, `uni221A.s2` —
or **one character**, which is how a font addressed by codepoint is asked; a
music font such as SMuFL's Bravura puts its noteheads and clefs in the private
use area (`"\uE0A4"`). A name is tried first, then the character.

`Commands` is a flat array in pixels, with the baseline at the origin and `y`
pointing **down**, the direction `Painter` draws: `1 x y` is a move, `2 x y` a
line, `3 x1 y1 x2 y2 x y` a cubic and `4` a close. `XMin`…`YMax` are the
**ink's** box, not the advance box's, which is what places a notehead on a staff
line or a radical part under a radicand; `Advance` is how far the next glyph
goes.

```js
const paren = Text.Glyph("parenleft", "STIX Two Math 11");
paren.Commands.length        // 38
paren.Advance                // 5.236 px
paren.YMax - paren.YMin      // the ink height, 13.67 px
```

The font is read exactly as `Measure` reads it — the description given, said
over `Font`, at the desktop's resolution — so a glyph and the text around it are
one size. Drawing it is the `Painter` calls the commands name:

```js
function drawGlyph(p, glyph, x, y) {
    const c = glyph.Commands;
    for (let i = 0; i < c.length; ) {
        const op = c[i++];
        if (op === 1) p.MoveTo(x + c[i++], y + c[i++]);
        else if (op === 2) p.LineTo(x + c[i++], y + c[i++]);
        else if (op === 3) p.CurveTo(x + c[i++], y + c[i++],
                                     x + c[i++], y + c[i++],
                                     x + c[i++], y + c[i++]);
        else if (op === 4) p.ClosePath();
    }
    p.Fill();
}
```

This is how a formula sets a radical or a fence taller than the base glyph, and
how a score draws a notehead: the font's own outline at the size wanted, not a
scaled picture of it. A glyph the font does not have **throws**, naming it
(`Glyph: the font has no glyph "uni221A.s4"`), rather than filling a box.

## Markup

| | |
|---|---|
| `EscapeMarkup(text)` | the text as markup that says exactly it: `&`, `<` and `>` escaped |

`Markup: true` in the options says the string is **Pango markup** — `<b>`,
`<i>`, `<tt>`, `<span foreground=…>` — which is how a paragraph whose font
changes halfway is measured and drawn at all: the break belongs to whatever knows
how wide each piece is, and that is Pango.

**`Lines` refuses `Markup`**, and that is not a gap: the lines of a styled
paragraph are runs and not strings, so drawing them one by one would draw a
paragraph that had lost its bold. Measure it here and draw it with
`Painter.Text(markup, x, y, { Width, Markup: true })`, which is one layout for
both.

Markup that does not parse **throws where it was written**, rather than laying
out nothing and warning on the console — which is what a
[`Label`](../widgets/Label.md#markup) does, and the difference is worth knowing.

## Where a character is

| | |
|---|---|
| `IndexAt(text, x, y, [font], [options])` | which character is at that point, as an index into the text **as it was laid out** — a markup run's tags already consumed. Above the text is `0` and below it is the end |
| `Bounds(text, from, to, [font], [options])` | the rectangles covering those characters: `{ X, Y, Width, Height }`, one per line the range crosses and more than one on a line that changes direction |
| `Caret(text, index, [font], [options])` | where a caret before the character at `index` is drawn: `{ X, Y, Height }`, in the same pixels as `Bounds` but not rounded. It answers where `Bounds` cannot — on an empty line and at the end of the text — and an index at a line's wrap is the start of the next line. `index` is into the text as laid out, as for `IndexAt` |
| `LineOf(text, index)` | the line an index falls on, 1-based and clamped — `index` is the number a **search** gave, so it is counted in UTF-16 units |
| `OffsetAt(text, line, [column])` | the **character** offset of that line and column, clamped the way an editor's `Select` clamps |

The two questions a **selection** asks, and neither can be worked out by a
caller: where the lines broke, which run is in which font and which way the text
runs are all the layout's. A pointer becomes an offset with the first and an
offset becomes the rectangles to paint with the second.

**The offsets `IndexAt`/`Bounds` answer are JS string indices**, so
`plain.slice(from, to)` is the text and a document with an emoji in it still
slices where it was clicked. Pass the same `font` and `options` the text was
measured and drawn with, or the answer is about a layout nobody can see.

`LineOf` and `OffsetAt` are the same pair an [`Editor`](../../llm/controls.md#editor--inherited-by-both-editors)
has, for a string with no control around it — what a scanner turns a match into
a line with. **The two units are not the same and are not meant to be**:
`LineOf` is handed the index a search returned (an emoji is two UTF-16 units),
`OffsetAt` a column in characters (an emoji is one), and each converts exactly.
`OffsetAt(editor.Line, editor.Column)` is the cursor's `Offset` to the letter,
and `LineOf(m.Index)` is the line the match was on.

**The lines are the editor's and not this object's.** `Text.Lines` lays the
string out and answers Pango's lines, which break U+2028 and wrap at a width;
`LineOf` answers the lines GTK draws — `\n`, `\r\n` as one break, a lone `\r`
and U+2029 — because the number is usually on its way to a `GotoLine`. On a
paragraph with a U+2028 in it the two disagree, and the one that matches the
view is this one.

## The font

| | |
|---|---|
| `Font` (ro) | the desktop's UI font, which is what a control draws with unless CSS says otherwise. Where there is no desktop to ask — a `main` project — GTK's own default, `"Sans 10"`, which is what `Drawing` draws in |

## What goes wrong

- **The measurement and the drawing disagreed.** Different fonts, different
  options, or one of them was a hand-rolled break.
- **`Lines` threw on markup.** By design; see above.
- **A PDF's text is a pixel off what was measured.** Hinting is off on a vector
  surface.
- **`Glyph` threw on a name.** The font has no such glyph. A font addressed by
  codepoint (SMuFL's) has no names to give: pass one character, which is where
  its own `glyphnames.json` maps the name.
- **A console project has no desktop font.** There is no desktop to ask, so
  `Font` is GTK's own default, `"Sans 10"`, and a [`Drawing`](Drawing.md)
  painter draws in the same one, so what was measured is what is drawn. It used
  to be `""`, which is Pango's default — a serif — and a chart came out in Times
  beside a report in a sans. Name the font when its face or size matters.

## See also

[`Painter`](../../llm/controls.md#painter) ·
[`DrawingArea`](../widgets/DrawingArea.md) · [`Drawing`](Drawing.md), which draws
what this measured with no display ·
[`markdown`](../../llm/markdown.md), the library these two calls were added for
