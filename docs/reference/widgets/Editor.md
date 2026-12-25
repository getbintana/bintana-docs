# Editor

A buffer of text with a cursor in it.

Abstract: the class [`TextEditor`](TextEditor.md) and
[`SourceEditor`](SourceEditor.md) share. It is written once because GTK's own
hierarchy is the same shape — a `GtkSourceView` **is** a `GtkTextView` — and
everything here works the same in both.

**You never make one.** Everything on [`Widget`](Widget.md) is here too.

## Every member

| | | |
|---|---|---|
| `CanRedo` (ro) | the same, forwards | [undo](#undo) |
| `CanUndo` (ro) | whether there is anything to go back to — what an *Undo* item's `Enabled` is read from | [undo](#undo) |
| `Column` (ro) | the cursor's column | [the cursor](#the-cursor) |
| `GrammarCheck` → boolean | underline in blue what `Spell.Grammar` finds in the sentences, with the reason and the corrections on a right-click | [spell check](#spell-check) |
| `Line` (ro) | the line the cursor is on, **counting from 1** | [the cursor](#the-cursor) |
| `Modified` → boolean | the editing flag | [what is in it](#what-is-in-it) |
| `Offset` (ro) | the cursor's position as a **character** offset — the same unit `Column` counts in, so an emoji is one | [the cursor](#the-cursor) |
| `ReadOnly` → boolean | shown but not editable | [what is in it](#what-is-in-it) |
| `ScrollMaxX` (ro) | the furthest `ScrollX` can go — the content's width less the part on screen, and `0` when it all fits | [where it is scrolled to](#where-it-is-scrolled-to) |
| `ScrollMaxY` (ro) | the same for `ScrollY`, which is how a program tells a long file from one that fits | [where it is scrolled to](#where-it-is-scrolled-to) |
| `ScrollX` → number | how far it is scrolled, in pixels, and assignable — clamped to what there is to scroll | [where it is scrolled to](#where-it-is-scrolled-to) |
| `ScrollY` → number | the same downwards, which is the one a diff view keeps in step | [where it is scrolled to](#where-it-is-scrolled-to) |
| `Selection` (ro) | the selected text, `""` for none | [the cursor](#the-cursor) |
| `SpellCheck` → boolean | underline in red the words `Spell` says are misspelt, as you type, with their corrections on a right-click | [spell check](#spell-check) |
| `SpellLanguage` → string | the language this editor checks with, such as `es_AR`, for both underlines | [spell check](#spell-check) |
| `Text` → string | everything in the buffer | [what is in it](#what-is-in-it) |
| `Wrap` → boolean | wrap long lines | [what is in it](#what-is-in-it) |
| `Append(text)` | at the end, **scrolling there**, whatever the cursor was doing — which is what a log pane wants and what makes a read-only editor the right control for one | [what is in it](#what-is-in-it) |
| `Clear()` | empties it | [what is in it](#what-is-in-it) |
| `CursorBounds()` | where the insertion cursor is drawn, in the control's own coordinates — what `Popover.Show(content, editor, { Rect })` points at for a hint beside the cursor | [the cursor](#the-cursor) |
| `Format([indent])` | re-indents the selected lines, or every line when nothing is selected, to the file's nesting depth — **leading whitespace only**: strings, comments, template literals and regular expressions are not braces, a line it cannot attribute keeps its indentation, and so does one that continues a statement (a body with no braces, an operator left at the end of the line above, arguments aligned under their parenthesis) when it is deeper than the depth | [formatting](#formatting) |
| `GotoLine(line)` | puts the cursor there and scrolls to it | [the cursor](#the-cursor) |
| `Insert(text)` | at the cursor | [what is in it](#what-is-in-it) |
| `LineOf(index)` | the line a **search's index** falls on, 1-based and clamped — `index` is the number `Regex.Index` gives, and it counts UTF-16 units | [the cursor](#the-cursor) |
| `OffsetAt(line, [column])` | the character offset of that position, clamped as `Select` clamps — the inverse read of `Offset` | [the cursor](#the-cursor) |
| `PositionAt(x, y)` | which character is under that point of the control, in the coordinates `MouseMove` reports — `null` when the point is not over text, so a pointer past the end of a line has no answer to give | [the cursor](#the-cursor) |
| `Redo()` | one step forward | [undo](#undo) |
| `Select(line, [column], [length])` | selects from there | [the cursor](#the-cursor) |
| `Undo()` | one step back | [undo](#undo) |
| **event** `Change()` | the value changed, including from an assignment in code — the round trip goes out to GTK and back | [what is in it](#what-is-in-it) |
| **event** `Cursor()` | the cursor moved | [the cursor](#the-cursor) |
| **event** `KeyPreview(key, ctrl, shift, alt)` | a key, **before the editor has acted on it** | [keys before the editor has them](#keys-before-the-editor-has-them) |
| **event** `Scroll(x, y)` | it was scrolled — by the wheel, a scrollbar, the keyboard or an assignment | [where it is scrolled to](#where-it-is-scrolled-to) |

## What is in it

| | |
|---|---|
| `Text` → string | everything in the buffer. Assigning replaces it all and **raises `Change`** |
| `Append(text)` | at the end, **scrolling there**, whatever the cursor was doing — which is what a log pane wants and what makes a read-only editor the right control for one |
| `Insert(text)` | at the cursor. The selection is left alone, so on a selected word this lands after it rather than replacing it |
| `Clear()` | empties it |
| `Wrap` → boolean | wrap long lines. Default `true` on a [`TextEditor`](TextEditor.md), `false` on a [`SourceEditor`](SourceEditor.md), which is the right default for each |
| `ReadOnly` → boolean | shown but not editable. **The program can still write to it**, which is what a log pane needs |
| `Modified` → boolean | the editing flag. **Clear it after saving**: nothing else does, and it is what a window title's asterisk and a *save before closing?* are read from. **Already true inside the `Change` an edit raises**, so the asterisk is drawn there -- unlike `CanUndo`, which is a turn late |
| **event** `Change()` | the value changed, including from an assignment in code — the round trip goes out to GTK and back |

## Spell check

| | |
|---|---|
| `SpellCheck` → boolean | underline in red the words `Spell` says are misspelt, as you type, with their corrections on a right-click | [spell check](#spell-check) |
| `GrammarCheck` → boolean | underline in blue what `Spell.Grammar` finds in the sentences, with the reason and the corrections on a right-click | [spell check](#spell-check) |
| `SpellLanguage` → string | the language this editor checks with, such as `es_AR`, for both underlines | [spell check](#spell-check) |

**The two underlines are [`Spell.Scan`](../globals/Spell.md) and
[`Spell.Grammar`](../globals/Spell.md) drawn over the editor's buffer.** The
words are read after a 300 ms pause, and the sentences after a second in a
background job; either cancels when the text changes. Each is a
`GtkTextTag` (`PANGO_UNDERLINE_ERROR_LINE`) over `TextEditor`'s plain
`GtkTextView` or `SourceEditor`'s `GtkSourceView`, red for a misspelt word and
blue for a sentence. Both load the language in the background and wait for it
rather than freezing the window.

`SpellLanguage` is empty by default and follows `Spell.Language`; a code that
is not on the machine leaves the editor unchecked rather than refusing, so a
form stays portable. `GrammarCheck` draws nothing for a language that is only
a dictionary (`Grammar` in [`Spell.Languages`](../globals/Spell.md)).

```js
function Editor_Open() {
    this.Ed.SpellCheck = true;          // Spell.Language, usually the desktop's
    this.Ed.GrammarCheck = true;        // the sentences, underlined in blue
    this.Ed.SpellLanguage = "es_AR";    // or a language this document chose
}
```

**Right-clicking a misspelt word opens the correction menu**: the
suggestions, `Add to dictionary` (which stays in the person's word list) and
`Ignore` (this session only). A sentence mark opens its message and
corrections, with `Ignore this rule` for the program's run. A surface that
draws its own text reads the same answers from `Spell.WordAt`,
[`Corrections`](../globals/Spell.md) and
[`Grammar`](../globals/Spell.md).

## Formatting

| | |
|---|---|
| `Format([indent])` | re-indents the selected lines, or every line when nothing is selected, to the file's nesting depth — **leading whitespace only**: strings, comments, template literals and regular expressions are not braces, a line it cannot attribute keeps its indentation, and so does one that continues a statement (a body with no braces, an operator left at the end of the line above, arguments aligned under their parenthesis) when it is deeper than the depth. `indent` is spaces per level, 4 unless told (0 to 16). One undo step; no reflow and no wrapping. **O(n) and only when called**, so nothing is paid while typing |

**It is a reindenter and not a pretty-printer.** The tokens are read well
enough to know that a brace inside a string, a comment, a template literal or a
regular expression is not a brace, and a line whose state cannot be attributed
— inside a block comment or a multi-line template — is left exactly as it was.
The depth is the delimiters and not only braces: a call's arguments, an array's
elements and an object literal's properties each get a level, and a closer
aligns with the line that opened it. A `case` body is one level deeper than its
case, a nested switch adds its own, and a block opened on the case line is not
indented twice. A line already formatted does not change, and a file already
formatted raises no `Change` and marks nothing modified.

**A selection formats its own lines and leaves the rest alone**, using the whole
file to know the depth they are at. The cursor and the selection are kept by
line and by their place in the line, so formatting a word does not move the
caret off it. With no selection the whole file is formatted, and the work is
O(n) in the text — done when `Format` is called and at no other time, so typing
pays nothing for it.

```js
/* The IDE's Format code, and the same verb in an application. */
Editor_KeyPress(key, ctrl, shift) {
    if (key === "F8" && ctrl) this.Ed.Format();
}
```

## The cursor

| | |
|---|---|
| `Line` (ro) | the line the cursor is on, **counting from 1** |
| `Column` (ro) | the cursor's column |
| `Offset` (ro) | the cursor's position as a **character** offset — the same unit `Column` counts in, so an emoji is one |
| `Selection` (ro) | the selected text, `""` for none |
| `GotoLine(line)` | puts the cursor there and scrolls to it |
| `CursorBounds()` | where the insertion cursor is drawn, in the control's own coordinates — what `Popover.Show(content, editor, { Rect })` points at for a hint beside the cursor. Only once the control has been laid out; a cursor scrolled out of view answers a rectangle outside the control, which is the truth and the caller's to test. Read it once the control has a rectangle; before the window is up there is nothing to be drawn in |
| `LineOf(index)` | the line a **search's index** falls on, 1-based and clamped — `index` is the number `Regex.Index` gives, and it counts UTF-16 units |
| `Select(line, [column], [length])` | selects from there. A column past the end of the line is the end of the line |
| `OffsetAt(line, [column])` | the character offset of that position, clamped as `Select` clamps — the inverse read of `Offset` |
| `PositionAt(x, y)` | which character is under that point of the control, in the coordinates `MouseMove` reports — `null` when the point is not over text, so a pointer past the end of a line has no answer to give |
| **event** `Cursor()` | the cursor moved. `Line` and `Column` say where |

`Line`/`Column` in a status bar is `Cursor` plus two reads — and it is the one
event that fires often, so what hangs off it should be cheap.

```js
/* A search found something, and the gutter marks it. */
const m = pattern.Match(this.Ed.Text);
this.Ed.Mark(this.Ed.LineOf(m.Index), "Info", "here");
this.Ed.GotoLine(this.Ed.LineOf(m.Index));
```

**Two units, and each verb takes the one its caller has.** `Offset` and
`OffsetAt` count **characters**, the way `Column` and `Select` do — an emoji is
one. `LineOf` receives what a search returned: `Regex.Index`, `indexOf` and
`slice` count **UTF-16 units**, so that emoji is two, and `LineOf` converts
exactly rather than counting lines in the wrong unit. Which is why
`OffsetAt(Line, Column) === Offset` always holds, while `LineOf`'s argument and
`Offset` are not the same number: **do not write `LineOf(this.Ed.Offset)`** —
the cursor's line is `Line`.

**`LineOf` counts the lines the editor draws**, so a `GotoLine(LineOf(n))`
lands on the line the index was on: `\n`, `\r\n` (one break, not two), a lone
`\r` and U+2029 break; **U+2028 does not**. `Text.Lines` is a layout and breaks
U+2028, so the two can disagree on that one character — this is the one that
matches the view.

**`GotoLine` and `Select` work in a view that has not been drawn yet**, which is
the case that matters: opening a file in a tab and jumping to a line in it happen
in the same breath, and the view has had no frame in which to be laid out. Both
reveal the place through a text *mark*, so the scroll is carried out on the frame
there is one. A jump that scrolled nowhere and left the cursor in the right place
is what that avoids.

## Where it is scrolled to

| | |
|---|---|
| `ScrollX` → number | how far it is scrolled, in pixels, and assignable — clamped to what there is to scroll. **Not** the cursor: `Line` and `GotoLine` are about that, with the scroll following as a side effect |
| `ScrollY` → number | the same downwards, which is the one a diff view keeps in step |
| `ScrollMaxX` (ro) | the furthest `ScrollX` can go — the content's width less the part on screen, and `0` when it all fits |
| `ScrollMaxY` (ro) | the same for `ScrollY`, which is how a program tells a long file from one that fits |
| **event** `Scroll(x, y)` | it was scrolled — by the wheel, a scrollbar, the keyboard or an assignment. One event for a diagonal move. Two panes locked together is `Before_Scroll(x, y) { this.After.ScrollY = y; }`, and it does not loop: assigning a value it already has emits nothing |

**This is not the cursor.** `Line`, `Column`, `GotoLine` and `Select` are all
about where the *cursor* is, with the scroll following as a side effect — so a
wheel movement with the cursor parked was unobservable, and two editors could
not be kept in step by following it.

```js
/* Two panes of a diff, locked: the whole of what a diff view needs. */
Before_Scroll(x, y) { this.After.ScrollY = y; }
```

**It does not loop back.** Assigning a value an adjustment already has emits
nothing, so two panes pointed at each other settle after one event rather than
bouncing.

**A scroll one of the cursor verbs asks for is not promised until the next
frame.** `GotoLine` and `Select` reveal their place through a text mark so that
the request survives a view that has not been laid out yet — which means
`ScrollY` read on the line after `GotoLine(n)` **may answer either** where the
view still is or where it is going: GTK honours the mark at once when the view
already has a validated allocation, and on a later frame when it does not.
Measured, both happen. So the cursor is immediate — `Line` is right on the next
line — and the scroll is only reliable once a frame has passed. Assigning
`ScrollY` is immediate; asking to be shown a line is not.

**And the end of a file exists only once it has been measured — which for a long
one takes more than a turn.** A `GtkTextView` validates its text a little at a
time, so `ScrollMaxY` *grows* while it works: text assigned in this turn has no
height at all, and a 400-line file answers a small number before it answers the
real one. Anything that needs a position should say it as a fraction of
`ScrollMaxY` read in the same breath, or wait for the number to settle. What is
always true is the relation — an assignment lands where it is told inside the
range, and stops at the ends.

**An editor scrolls itself**, which is why these are here rather than reached
through a [`Scroller`](Scroller.md): putting one inside a scroller is refused,
and it would measure the outer box and not the text. The four names and the
event are `Scroller`'s own, and mean the same number in both — which is the
point, for anything keeping two of them together.

## Keys before the editor has them

| | |
|---|---|
| **event** `KeyPreview(key, ctrl, shift, alt)` | a key, **before the editor has acted on it**. `KeyPress` arrives after: the view has taken Tab, Enter, the arrows and every printable key by then, so it cannot turn Tab into a snippet or Enter into something that is not a newline. Answer `true` to take the key and the editor never sees it. `key` is a name like `Tab`, `Return` or `a` |

**`KeyPress` is the wrong event for a key an editor would take, and the reason
is where it is raised.** It bubbles, so whatever has the focus gets first
refusal: by the time a form hears it, the view has taken Tab, Enter, the arrows
and every printable key. Typed into an editor, `a` never reaches `KeyPress` at
all (measured, with a real keyboard). `KeyPreview` is the same key *before* the
view acts, and `true` takes it, so the editor never sees it — Visual Basic's
`KeyPreview`, for the same reason.

```js
Editor_KeyPreview(key, ctrl, shift) {
    /* Tab turns a word into a snippet; any other Tab is the editor's own */
    return key === "Tab" && !ctrl && !shift && this.expandTrigger();
}
```

It is raised for **every** key, so answer `false` at once for the ones you do not
want. `key` is a name (`Tab`, `Return`, `Escape`, `a`), as in `KeyPress`.

## Undo

| | |
|---|---|
| `Undo()` | one step back |
| `Redo()` | one step forward |
| `CanUndo` (ro) | whether there is anything to go back to — what an *Undo* item's `Enabled` is read from. **Not inside `Change`**: GTK closes the undo step after it announces the edit, so there it still answers the state before it (false on every keystroke). Read it on the next turn: `Timer.After(0, () => MnuUndo.Enabled = Ed.CanUndo)` |
| `CanRedo` (ro) | the same, forwards |

The history is the widget's, so it survives everything except the widget being
destroyed. That is why the IDE gives every open file **its own editor** rather
than swapping the text of one: with a shared editor, undo crosses files.

## See also

[`TextEditor`](TextEditor.md) · [`SourceEditor`](SourceEditor.md) ·
[`TextBox`](TextBox.md), for one line
