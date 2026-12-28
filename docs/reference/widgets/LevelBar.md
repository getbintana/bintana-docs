# LevelBar

A reading, not a progress.

A battery, a signal, a disk that is getting full, a score: something that is
*at* a level rather than something that is *getting* somewhere. The difference
matters to a reader — a progress bar that goes down is alarming, a level that
goes down is Tuesday.

It is a `Widget` and a control like any other, so everything on
[Widget](Widget.md) is on it too; what follows is what is its own.

![The LevelBar control](assets/LevelBar.png)

## Every member

| | | |
|---|---|---|
| `Max` → number | the top | [the scale](#the-scale) |
| `Min` → number | the bottom of the scale: zero or more, and below `Max` -- refused otherwise, since a level needs two ends to sit between | [the scale](#the-scale) |
| `Mode` → string | `Continuous` is a bar that fills | [how it is drawn](#how-it-is-drawn) |
| `Orientation` → string | `Horizontal` `Vertical` | [how it is drawn](#how-it-is-drawn) |
| `Value` → number | where the reading sits | [the scale](#the-scale) |

## The scale

| | |
|---|---|
| `Value` → number | where the reading sits |
| `Min` → number | the bottom of the scale: zero or more, and below `Max` -- refused otherwise, since a level needs two ends to sit between. To move both up, assign `Max` first |
| `Max` → number | the top. **Default `1`**, which is GTK's own convention for this control: a fraction, where `0.75` is three quarters. Give it `100` if a percentage reads better in your arithmetic. Above `Min`, refused otherwise |

## How it is drawn

| | |
|---|---|
| `Mode` → string | `Continuous` is a bar that fills; `Discrete` is blocks — five bars of signal, four blocks of battery — which is what to use when the underlying reading has steps. Default `"Continuous"` |
| `Orientation` → string | `Horizontal` `Vertical`. Default `"Horizontal"` |

The theme may colour a level bar by how full it is; that is the theme's business
and not a property here.

## When it is not a `LevelBar`

- **Something is being done and will finish** — [`ProgressBar`](ProgressBar.md).
- **The user sets it** — [`Slider`](Slider.md).
- **The number is what matters** — a [`Label`](Label.md), which is often the
  better control and always the cheaper one.

## What goes wrong

- **It is full at 1.** `Max` is `1` by default.
- **It looks like progress.** It is a level; if the thing really is progress, use
  the other control, because the reader tells them apart by shape.

## What it does not do

- **No text, no marks, no thresholds of your own.**

## See also

[`ProgressBar`](ProgressBar.md) · [`Slider`](Slider.md) · [`Label`](Label.md)
