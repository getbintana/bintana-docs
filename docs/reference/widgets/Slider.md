# Slider

The same four words a [`SpinBox`](SpinBox.md) uses, asked with the mouse.

A volume, a zoom, an opacity, a position in a clip: a number the user chooses by
feel, where the exact digits matter less than where it sits between two ends.

It is a `Widget` and a control like any other, so everything on
[Widget](Widget.md) is on it too; what follows is what is its own.

![The Slider control](assets/Slider.png)

## Every member

| | | |
|---|---|---|
| `Decimals` → number | how many places the number it draws has, and the ones `Value` is rounded to, unless `Step` needs more | [the number](#the-number) |
| `Inverted` → boolean | put the high end where the low one was | [how it is drawn](#how-it-is-drawn) |
| `Max` → number | the ceiling, likewise: a value over it is brought down | [the range](#the-range) |
| `Min` → number | the floor | [the range](#the-range) |
| `Orientation` → string | `Horizontal` or `Vertical` | [how it is drawn](#how-it-is-drawn) |
| `ShowValue` → boolean | draw the number beside the rail — worth it when the number means something to the user, and noise when it does not | [how it is drawn](#how-it-is-drawn) |
| `Step` → number | what an arrow key moves | [the range](#the-range) |
| `Value` → number | where it sits | [the number](#the-number) |
| `ValuePosition` → string | which side that number sits on | [how it is drawn](#how-it-is-drawn) |
| `ClearMarks()` | takes them all off | [marks](#marks) |
| `Mark(value, [text])` | a tick at that value, with an optional label under it | [marks](#marks) |
| **event** `Change()` | the value changed — dragged, keyed, or **assigned from code** | [the number](#the-number) |

## The number

| | |
|---|---|
| `Value` → number | where it sits |
| `Decimals` → number | how many places the number it draws has, and the ones `Value` is rounded to, unless `Step` needs more. Default `0` |
| **event** `Change()` | the value changed — dragged, keyed, or **assigned from code**. It fires **while dragging**, once per step, which is what makes a live preview possible and what makes an expensive handler feel heavy |

**A handler that costs something wants a guard.** Redrawing a chart on every step
of a drag is fine; re-reading a file is not. The cheap shape is to do the light
work in `Change` and the heavy work once, from a `Timer.After` that the handler
restarts.

## The range

| | |
|---|---|
| `Min` → number | the floor. **Declare it before `Value`**, as in a `SpinBox`: a value under it is brought up to it, with a `Change`. Above `Max` it takes `Max` along. Default `0` |
| `Max` → number | the ceiling, likewise: a value over it is brought down. Default `100`, which is what a percentage wants |
| `Step` → number | what an arrow key moves; Page moves ten of them. Above zero, refused otherwise. `Value` has at least the decimals this needs. Default `1` |

## How it is drawn

| | |
|---|---|
| `Orientation` → string | `Horizontal` or `Vertical`. A vertical slider reads bottom to top. Default `"Horizontal"` |
| `ShowValue` → boolean | draw the number beside the rail — worth it when the number means something to the user, and noise when it does not |
| `ValuePosition` → string | which side that number sits on: `Top` `Bottom` `Left` `Right`. Default `"Top"` |
| `Inverted` → boolean | put the high end where the low one was |

## Marks

| | |
|---|---|
| `Mark(value, [text])` | a tick at that value, with an optional label under it |
| `ClearMarks()` | takes them all off |

Marks are what turn a rail into a scale: the default in the middle, the 1× on a
zoom, the ends of the useful range. A label on every mark makes a crowded rail;
two or three is the usual number.

## What goes wrong

- **The value came out clamped.** `Min`/`Max` were applied after `Value`.
- **The handler ran a hundred times during one drag.** `Change` fires per step;
  see [the number](#the-number).
- **The number beside it has too many places.** `Decimals`.
- **It reads backwards.** `Inverted`, or a vertical one where a horizontal was
  meant.

## What it does not do

- **No range selection**, no second handle: one value.
- **No formatting.** The number it draws is the number; a unit goes in a
  [`Label`](Label.md).

## See also

[`SpinBox`](SpinBox.md) · [`LevelBar`](LevelBar.md) ·
[`ProgressBar`](ProgressBar.md)
