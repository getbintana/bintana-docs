# Form

The window.

Every form in a project is a class that extends `Form` and a `.form` file beside
it; the runtime builds the controls, binds them to the class by name and
dispatches every event to a method. A form is also a
[`Container`](Container.md), so everything there is here too.

## Every member

| | | |
|---|---|---|
| `CancelButton` (ro) | the button Escape presses, likewise | [the keyboard](#the-keyboard) |
| `DefaultButton` (ro) | the button Enter presses, resolved from whichever declared `Default` | [the keyboard](#the-keyboard) |
| `Decorated` → boolean | whether the desktop draws a title bar and a frame | [how it appears](#how-it-appears) |
| `DragToMove` → boolean | a press dragged anywhere on the form that **no control claims** moves the window, as a header bar does | [how it appears](#how-it-appears) |
| `FullScreen` → boolean | the same, for the whole screen | [how it appears](#how-it-appears) |
| `HideOnClose` → boolean | put away instead of taken apart | [showing and closing](#showing-and-closing) |
| `Icon` → string | the window's icon, for a task list or a dock | [how it appears](#how-it-appears) |
| `Maximized` → boolean | a **state**: reads `false` until there is a window; set before `Show()` it applies when the window appears | [how it appears](#how-it-appears) |
| `Modal` → boolean | blocks its parent | [showing and closing](#showing-and-closing) |
| `Remember` → boolean | the window comes back as the person left it: its size, whether it was maximised and where each named `Split` divider sat, kept in `Settings` under `window.<FormClass>` | [how it appears](#how-it-appears) |
| `Resizable` → boolean | bounds the **user**, not the layout: the contents still drive the size, so a longer translation still opens it wider | [how it appears](#how-it-appears) |
| `Text` → string | the window title | [how it appears](#how-it-appears) |
| `Center()` | **a no-op on Wayland**: the compositor places windows. [`Screen`](../../llm/library.md#screen) answers how big the desktop is, which is a different question from where a window goes | [how it appears](#how-it-appears) |
| `Close()` | closes it, through `Form_Close`, which may refuse | [showing and closing](#showing-and-closing) |
| `Minimize()` | a verb because there is nothing to read back — GTK reports nothing about a minimised window | [how it appears](#how-it-appears) |
| `Show()` | presents the window, and fires `Open` **before returning** the first time | [showing and closing](#showing-and-closing) |
| **event** `Close()` | it is closing | [showing and closing](#showing-and-closing) |
| **event** `Open()` | the first time it is shown, **before `Show()` returns** | [showing and closing](#showing-and-closing) |
| **event** `Resize(width, height)` | the size GTK settled on — the same numbers `Bounds()` gives | [how it appears](#how-it-appears) |
| **event** `ThemeChange()` | the desktop or `Application.Theme` changed the theme | [how it appears](#how-it-appears) |
| **event** `Activate()` | the window became the one the user is working in: a click on it, alt-tab, or a dialog of its own closing | [how it appears](#how-it-appears) |
| **event** `Deactivate()` | the window stopped being that one — another program's window, or **a dialog this form opened** | [how it appears](#how-it-appears) |
| **event** `StateChange()` | [`Maximized`](Form.md) or [`FullScreen`](Form.md) changed, by the title bar, a key or the program itself | [how it appears](#how-it-appears) |

**And on a form**, from `rad.js`: `Controls` (ro) — every child bound to the form
by name, in creation order — `Menus` (ro), `Serialize()` for the whole file, and
`SaveForm(path)`.

## Showing and closing

| | |
|---|---|
| `Show()` | presents the window, and fires `Open` **before returning** the first time. **The runtime holds the form while its window is open**, so `new AskForm().Show()` needs no reference kept anywhere |
| `Close()` | closes it, through `Form_Close`, which may refuse. The runtime's claim on the form ends here, and on `HideOnClose` when it is put away. Called in `Form_Open`, the form is closed when that returns and is never on screen |
| `Modal` → boolean | blocks its parent. Made transient for the active window on `Show()` |
| `HideOnClose` → boolean | put away instead of taken apart. **A closed form's window is destroyed**, so `Show()` on it is not a window either — it stays 0×0. Declare this, or construct the form again |
| **event** `Open()` | the first time it is shown, **before `Show()` returns**. Where a form fills itself in |
| **event** `Close()` | it is closing. **Returning `true` keeps it open** — which is where *save before closing?* lives. **Returning `true` keeps it open**; returning nothing lets it go |

**A dialog is an ordinary form.** `AskForm`, `ConfirmForm` and the IDE's other
dialogs are Bintana forms with `Modal` set, not runtime primitives — which is the
rule this whole tree is built on and the reason there is nothing to learn here
beyond what a form already is.

**`Show()` holds the form, so nothing else has to.** `new AskForm().Show()` is
the whole of it: the runtime keeps a strong reference while the window is open
and drops it when the close is allowed — a vetoed `Form_Close` keeps it,
`HideOnClose` releases it and a later `Show()` takes it again, and
`Visible = false` does not end it.

**Nothing has a size inside `Open`.** The window has not been laid out yet, so
measuring there measures nothing: `Timer.After(0, …)` is where a measurement
belongs, and `DefaultButton`/`CancelButton` are `null` until after that handler
for the same reason.

## The keyboard

| | |
|---|---|
| `DefaultButton` (ro) | the button Enter presses, resolved from whichever declared `Default`. **`null` inside `Form_Open`** — it is settled after that handler |
| `CancelButton` (ro) | the button Escape presses, likewise |

A field that should press the default button on Enter says so itself with
[`ActivatesDefault`](TextBox.md#enter).

## How it appears

| | |
|---|---|
| `Text` → string | the window title. **Translated**. `Caption` is an alias |
| `Icon` → string | the window's icon, for a task list or a dock. A name the theme lacks is not shown but **is kept**, so a `.form` round-trips |
| `Resizable` → boolean | bounds the **user**, not the layout: the contents still drive the size, so a longer translation still opens it wider. Default `true` |
| `Maximized` → boolean | a **state**: reads `false` until there is a window; set before `Show()` it applies when the window appears. **Keep it out of the `.form`** |
| `FullScreen` → boolean | the same, for the whole screen |
| `Decorated` → boolean | whether the desktop draws a title bar and a frame. `false` is a window of only its contents — a clock, a splash, a palette — which **cannot be moved by the user** unless it also says `DragToMove`. With a `Background` of `"rgba(0,0,0,0)"` the desktop shows through wherever nothing is drawn, on a compositing desktop. Default `true` |
| `DragToMove` → boolean | a press dragged anywhere on the form that **no control claims** moves the window, as a header bar does. A press that does not move past the desktop's threshold is still a click — `MouseDown`, `DblClick` and a `Button`'s `Click` arrive — and a `TextBox` claims its drag and still selects; a drag that starts on a `Button` moves the window, the same as in GTK's own header bars. What a window with `Decorated` `false` needs to be movable at all. Default `false` |
| `Remember` → boolean | the window comes back as the person left it: its size, whether it was maximised and where each named `Split` divider sat, kept in `Settings` under `window.<FormClass>`. Restored before `Form_Open`, so a handler that sizes the window itself still wins; written when the window closes or `Application.Quit` runs. **There is no position**: GTK4 cannot place its own window. Default `false` |
| `Minimize()` | a verb because there is nothing to read back — GTK reports nothing about a minimised window |
| `Center()` | **a no-op on Wayland**: the compositor places windows. [`Screen`](../../llm/library.md#screen) answers how big the desktop is, which is a different question from where a window goes |
| **event** `Resize(width, height)` | the size GTK settled on — the same numbers `Bounds()` gives. Fires when the window is first given a size too |
| **event** `ThemeChange()` | the desktop or `Application.Theme` changed the theme. Raised **once per change, after the window's first frame in the new colours**, so [`Dark`](Widget.md#how-it-looks) read inside the handler is the new answer; a form that is not on screen hears it when it is shown |
| **event** `Activate()` | the window became the one the user is working in: a click on it, alt-tab, or a dialog of its own closing. Where a form re-reads what another program may have changed, or resumes what `Deactivate` paused |
| **event** `Deactivate()` | the window stopped being that one — another program's window, or **a dialog this form opened**. Raised only while the window is on screen, never as it closes |
| **event** `StateChange()` | [`Maximized`](Form.md) or [`FullScreen`](Form.md) changed, by the title bar, a key or the program itself. Carries nothing: read the two properties. **May fire twice for one gesture** |

## Menus

A form's menus are declared in its `.form` under `menus`, and every item is
reached the way a control is — `this.MnuSave` — with `Name`, `Enabled`, `Value`
and `Click([index])`. A command in several places is one
[`Action`](Widget.md#commands-menus-and-keys), named by the menu item and by the
toolbar button alike.

## What goes wrong

- **A second `Show()` opened nothing.** The window was destroyed by the close;
  declare `HideOnClose`, or build the form again.
- **A measurement inside `Form_Open` answered zero.** Nothing is laid out yet.
- **`DefaultButton` was `null`.** Same reason: it is settled after `Open`.
- **A window with `Decorated: false` could not be moved.** Nothing draws a title
  bar to grab; declare `DragToMove` as well.
- **`Background: "transparent"` was refused.** A colour is what GDK parses, and
  that word is not one: a see-through window is `"rgba(0,0,0,0)"`.
- **The window would not shrink.** Something in it has a floor — see
  [Widget](Widget.md#how-it-is-placed).
- **`Maximized` in the `.form` did nothing sensible.** It is a state, not a
  declaration.
- **A theme handler ran twice.** It may; re-read rather than toggling.

## See also

[`Container`](Container.md) · [`Component`](Component.md) ·
[forms.md](../../llm/forms.md), for the `.form` file and events ·
[`Widget`](Widget.md)
