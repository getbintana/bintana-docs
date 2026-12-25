# Flow

A gallery: children wrap into as many columns as fit.

Thumbnails, swatches, a palette of tools, the covers of things. As the window
widens more fit on a line; as it narrows they re-flow.

It is a [`Container`](Container.md), so everything there is here too; what
follows is what is its own.

![The Flow control](assets/Flow.png)

## Every member

| | | |
|---|---|---|
| `ColumnSpacing` → number | pixels between children on a line | [spacing](#spacing) |
| `Homogeneous` → boolean | every child the same size, which is what a grid of thumbnails wants | [spacing](#spacing) |
| `MaxPerLine` → number | at most this many, even when there is room for more | [how many fit](#how-many-fit) |
| `MinPerLine` → number | at least this many, even when they have to be squeezed | [how many fit](#how-many-fit) |
| `RowSpacing` → number | pixels between lines | [spacing](#spacing) |

## How many fit

| | |
|---|---|
| `MinPerLine` → number | at least this many, even when they have to be squeezed |
| `MaxPerLine` → number | at most this many, even when there is room for more. Default `100`, which is *as many as fit* in practice |

The pair is how a gallery is kept sensible at both ends: `MinPerLine: 2` stops a
narrow window from showing one enormous thumbnail per line, and a `MaxPerLine` of
6 stops a wide one from drawing forty tiny ones.

## Spacing

| | |
|---|---|
| `RowSpacing` → number | pixels between lines |
| `ColumnSpacing` → number | pixels between children on a line |
| `Homogeneous` → boolean | every child the same size, which is what a grid of thumbnails wants |

## Which container is this one

| | reach for it when |
|---|---|
| **`Flow`** | **the children are all the same kind of thing and how many fit on a line is the window's business** |
| [`Grid`](Grid.md) | the columns mean something — captions beside fields |
| [`RowList`](RowList.md) | one per line, selectable, filterable |
| [`TableView`](TableView.md) | rows of fields, with headings |

**It does not scroll itself.** When its content can be taller than the room,
put it in a [`Scroller`](Scroller.md) explicitly; a `Flow` inside a page that
already scrolls uses that one scroll, as the IDE palette does.

**Inside an `Expander` or `Frame` it asks for the height it wraps into at the
width it is given**, and the container takes that height with it as the width
changes or the caption folds. A `Flow` without a width of its own keeps its
minimum on a `Fixed`, like any control.

## What goes wrong

- **Everything is on one line.** The flow has no width to wrap at: it needs
  `HExpand`, or a width from the layout.
- **The thumbnails are different sizes and it looks ragged.** `Homogeneous`, or
  give the children a size.
- **It will not scroll.** A `Flow` does not scroll itself; put it in a
  [`Scroller`](Scroller.md).

## What it does not do

- **No selection.** It is a container, not a list: the children are controls and
  a click is theirs. For a gallery with a selection, make each child a
  [`ToggleButton`](ToggleButton.md) or handle `MouseDown` on it.
- **No ordering by itself.** The order is the child order.

## See also

[`Grid`](Grid.md) · [`RowList`](RowList.md) · [`Scroller`](Scroller.md)
