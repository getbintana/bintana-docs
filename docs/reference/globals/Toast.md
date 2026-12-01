# Toast

A message over the window that asks nothing: it takes no focus, blocks nothing,
leaves on its own, and may carry one action.

```js
Toast.New("Saved").Show();

Toast.New("Card deleted")
     .Action(Locale.Text("Undo"), () => undo())
     .Show();
```

`Message` is a window of its own and waits to be read; `Notification` leaves the
window for the desktop. A Toast is for the answer that belongs where the person
is already looking — *Saved*, *Copied*, *Cannot save: no permission* — and is
gone before it becomes something to dismiss.

## Every member

| | | |
|---|---|---|
| `Toast.New(text, …args)` | the toast this builder describes | [showing one](#showing-one) |
| `Action(label, handler)` | the one button the toast carries | [the action](#the-action) |
| `Duration(seconds)` | how long it stays, in seconds | [how long](#how-long) |
| `AsError()` | the toast as an error: an error icon before the words, and six seconds instead of three; answers the toast | [errors](#errors) |
| `Position(where)` | where it sits | [where it sits](#where-it-sits) |
| `Show([form])` | show it in `form`, or in the form whose event is running, or in the active window's | [showing one](#showing-one) |
| `Toast.Current([form])` | the panel showing in `form` (or in the current/active form), or `null` when there is none | [replacing and closing](#replacing-and-closing) |
| `Toast.Dismiss([form])` | take the toast out of `form` (or the current/active one) now; answers the panel it took out, or `null` | [replacing and closing](#replacing-and-closing) |

## Showing one

`Toast.New` is the message, `Show()` is the display, and every configuration
verb between them answers the toast so the calls chain:

```js
Toast.New("Saved").Show();
Toast.New("Import finished")
     .Duration(6)
     .Show();
```

**The form is implicit.** `Show()` without an argument uses
[`Application.CurrentForm()`](Application.md#the-current-form) — the form whose
event handler is running, `Form_Open` included — and falls back to
[`Application.ActiveForm()`](Application.md#the-current-form) for a timer or a
library call. `Show(form)` names one for a background window. A program with no
window prints the message to stdout.

The first argument is a text position, so a Toast goes through the catalogue
and takes `{0}` holes; it is never a template literal. The action's label is
prose the call site owns: wrap it in [`Locale.Text`](Locale.md).

`Show()` answers the panel: a normal [`Panel`](../widgets/Panel.md), with the
label and buttons as its children. `Toast.Current(form)` answers it again while
it is there, which is what a test measures and a program styles if it wants to.

## The action

One button, not a menu:

```js
Toast.New("Card deleted")
     .Action(Locale.Text("Undo"), () => this.model.restore())
     .Show();
```

It runs **on its press and on nothing else**; a click elsewhere does not dismiss
the toast, and pressing the action takes the toast away before the handler runs.
A toast without one has only its ✕, which closes it without running anything.

## How long

| | |
|---|---|
| `Duration(3)` | how long it stays, in seconds; `0` keeps it until its ✕, its action or `Toast.Dismiss()`. The default is 3, or 6 after `AsError()`. Answers the toast |
| `Duration(6)` | how long it stays, in seconds; `0` keeps it until its ✕, its action or `Toast.Dismiss()`. The default is 3, or 6 after `AsError()`. Answers the toast |
| `Duration(0)` | how long it stays, in seconds; `0` keeps it until its ✕, its action or `Toast.Dismiss()`. The default is 3, or 6 after `AsError()`. Answers the toast |

A second toast in the same form **replaces the first and resets the timer**: a
message is not a queue, and a *Saved* followed by a *Copied* is two answers to
two actions, not a backlog.

## Errors

`.AsError()` puts the theme's error icon before the words and gives six seconds
instead of three; the rest is the same shape. The words keep the toast's own
colour: the panel is the theme's `osd` ground -- Adwaita's dark, see-through
grey -- and the error red is made for a light page, so red words on it could
not be read. It is for something that failed
and that the person can act on now; a failure they must read is a
[`Message.Error`](Message.md).

## Where it sits

`"Bottom"` (the default) is the edge menus do not occupy; `"Top"` is there for a
window whose bottom is already busy. The toast follows the window when it is
resized, because it lives in the window's own layer and not in a popup of its
own.

## Replacing and closing

One toast per form. `Toast.Current(form)` answers the panel that is showing and
`Toast.Dismiss(form)` takes it out; both use the current/active form when the
argument is left out, like `Show()`.

```js
if (Toast.Current()) Toast.Dismiss();
```

`Duration(0)` is the one that needs the verbs, but they are not forbidden to the
others: an operation that ends elsewhere can take its *Working…* away.

## See also

[`Message`](Message.md) · [`Notification`](Notification.md) ·
[`Application`](Application.md#the-current-form) ·
[`Panel`](../widgets/Panel.md)
