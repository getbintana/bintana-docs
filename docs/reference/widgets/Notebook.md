# Notebook

Pages in tabs. Its children **are** its pages.

The window that holds several things the user chooses between: the tabs of an
editor, the sections of a settings dialog, the panels of a workspace.

It is a [`Container`](Container.md), so everything there is here too; what
follows is what is its own.

![The Notebook control](assets/Notebook.png)

## Every member

| | | |
|---|---|---|
| `Count` (ro) | how many pages there are | [the pages](#the-pages) |
| `Current` → number | which page is showing, `-1` when there are none | [the page showing](#the-page-showing) |
| `Strip` → string | where the tabs are | [the strip](#the-strip) |
| `Tabs` → string[] | the labels, as an array of strings | [the strip](#the-strip) |
| `Append(child, [label])` | one more page, at the end | [the pages](#the-pages) |
| `GetAction(where)` | the widget in that end of the strip, or `null` | [a widget in the strip](#a-widget-in-the-strip) |
| `PageAt(x, y)` | the index of the page whose tab is under that point, in this control's own coordinates, or `-1` where there is none: away from the strip, on a widget in the strip (`SetAction`), or with `Strip: "None"` | [the strip](#the-strip) |
| `RemovePage(index)` | takes that page out, and the control in it goes with it | [the pages](#the-pages) |
| `SetAction(control, [where])` | puts a widget **in the tab strip** instead of making it a page | [a widget in the strip](#a-widget-in-the-strip) |
| `SetTabLabel(index, label)` | renames one, and **`label` is a widget** like `Append`'s — what a tab showing a file name and an asterisk needs | [the strip](#the-strip) |
| **event** `Switch(index)` | a different page is showing — chosen by the user, assigned, or left in front by a page that was taken out | [the page showing](#the-page-showing) |
| **event** `Reordered(page, index)` | the pages changed order — a tab dragged along the strip, or `Reorder(page, index)` from code, and **both arrive here** | [the pages](#the-pages) |

## The pages

| | |
|---|---|
| `Append(child, [label])` | one more page, at the end. The child **is** the page — usually a [`Panel`](Panel.md), which is then an ordinary container. **`label` is a widget too** (a [`Label`](Label.md)), not text: a tab has room for one, where a [`Switcher`](Switcher.md)'s page name is a string. A tab label that has to change is a `Label` you keep and mutate |
| `RemovePage(index)` | takes that page out, and the control in it goes with it |
| `Count` (ro) | how many pages there are. **An action widget in the strip is not one** |

A page declared in a `.form` is an ordinary child; `Tabs` names them.
[`Reorder`](Container.md#the-order-they-are-in) moves a page along the strip, and
**a tab can also be dragged along it**. Both roads report the same event:

| | |
|---|---|
| **event** `Reordered(page, index)` | the pages changed order — a tab dragged along the strip, or `Reorder(page, index)` from code, and **both arrive here**. `index` is where the page landed, which is the half a caller keeping its own list of pages needs |

Anything keeping a list of pages beside the notebook has to follow it: the strip
moves without asking, and a list that is not rebuilt on `Reordered` answers with
the wrong page from the next click on.

## The page showing

| | |
|---|---|
| `Current` → number | which page is showing, `-1` when there are none. Assigning it switches, and **raises `Switch`** before the assignment is over. An index no page answers to **moves nothing**, and is not kept for a page that comes later; a `.form` may declare the page it opens on, since `Current` is applied once its pages are built. Default `-1` |
| **event** `Switch(index)` | a different page is showing — chosen by the user, assigned, or left in front by a page that was taken out. `index` is `Current`, **the page arrived at**, and the handler may assign `Current`, add pages and take any of them out, the one just shown included |

**`Current` in a `.form` is the page the form opens on.** The loader applies a
node's properties before it builds its pages, so the index is kept and applied
when that page arrives — and so is an assignment from code that names a page
not added yet. A form designer that shows other pages while editing keeps that
in the node's `design` block, not here: see [ide.md](../../ide.md).

**`Switch` comes when the change is over**: `Current` is already the page arrived at,
and the handler may assign it, add pages or take any out, the one just shown included
-- a tab that finds its file gone can close itself. What the program does raises it
before the call returns; a click, right after. The page being left is not in it: a
program that needs it keeps the last `index` it was given.

**A notebook with no pages is not nothing**: it is an expanding widget with an
empty body, which is why a window that may have none hides the whole thing rather
than leaving a blank band. That is what the IDE does when every file is closed.

## The strip

| | |
|---|---|
| `Strip` → string | where the tabs are: `Top` `Bottom` `Start` `End`, or `None` for no strip at all — which is a notebook only code switches, and a [`Switcher`](Switcher.md) is usually the better answer. Default `"Top"` |
| `Tabs` → string[] | the labels, as an array of strings. **Translated**. Assigning names the pages there are; one added later has no name until it is given one |
| `SetTabLabel(index, label)` | renames one, and **`label` is a widget** like `Append`'s — what a tab showing a file name and an asterisk needs |
| `PageAt(x, y)` | the index of the page whose tab is under that point, in this control's own coordinates, or `-1` where there is none: away from the strip, on a widget in the strip (`SetAction`), or with `Strip: "None"`. What a form designer asks to turn a click on the strip into a page, since it keeps the pointer for itself and the strip never sees the press |

`PageAt` counts the padding around a tab as the tab, which is where a press
usually lands. It exists for an editor that keeps the pointer for itself, the
way the IDE's canvas does: the real strip never sees the press, so a click is
turned into a page by asking.

## A widget in the strip

| | |
|---|---|
| `SetAction(control, [where])` | puts a widget **in the tab strip** instead of making it a page. `where` is `Start` or `End`; `null` takes it out. In a `.form` this is a child carrying `"strip": "End"` |
| `GetAction(where)` | the widget in that end of the strip, or `null` |

The button at the end of a strip of tabs — *close all*, *new tab*, a menu — which
is a place a window has and a page is not. In a `.form` it is a child carrying
`"strip": "End"`, which is how it survives being opened and saved by a designer.

## What goes wrong

- **`Count` is one more than the tabs.** An action widget is in the strip and is
  not a page — it is not counted, so if the number is wrong, something else is.
- **Assigning `Current` ran the handler.** It does.
- **A blank band above the content.** A notebook with no pages: hide it.
- **The tab labels came back in another language.** They are prose and go through
  the catalogue; a tab showing a file name is set with `SetTabLabel` from code.
- **Your own list of pages answers with the wrong one.** A drag moves the strip
  without anything asking; rebuild the list from `Children` on `Reordered`.

## What it does not do

- **No closing button per tab.** A tab is a label; the close is a
  `SetAction` button plus your own menu, which is what the IDE does.
- **No dragging tabs between windows.**

## See also

[`Switcher`](Switcher.md) · [`Panel`](Panel.md) · [`Split`](Split.md) ·
[ide.md](../../ide.md), whose tabs are this control
