# The designer

[![The designer, with a Button selected](assets/designer-guide.png)](assets/designer-guide.png)

A form is drawn, not written. The designer edits the real controls the running
program will use: the canvas is the form, the handles are on what GTK allocated,
and the `.form` is written from what is on screen.

## The toolbox

The Toolbox groups what can be placed:

| tab | what is there |
|---|---|
| **Basic** | `Button`, `Label`, `Image`, `Picture`, `Separator`, `TextBox`, `CheckButton`, `ToggleButton`, `Switch`, `LinkButton` |
| **Data** | `ComboBox`, `SpinBox`, `DecimalBox`, `ListBox`, `Slider`, `DatePicker`, `Calendar`, `ColorButton`, `FontButton`, `ProgressBar`, `LevelBar`, `Spinner` |
| **Views** | `TreeView`, `TableView`, `TextEditor`, `SourceEditor`, `Terminal`, `RowList`, `Flow`, `DrawingArea`, `Video` |
| **Boxes** | `Panel`, `Grid`, `Frame`, `Expander`, `Scroller`, `AspectFrame` |
| **Split** | `Split`, `Notebook`, `Switcher`, `Overlay` |

Pick a type, then click the form where it should go; it lands at the size the
palette gives that class, and its handles are already on it. A container takes
the control under the pointer, which is how a button goes *into* a panel.

## Select, move, resize

- Click a control to select it. The last one selected is the **primary**: it is
  what the property grid shows and what a resize handle acts on.
- Drag to move it. Moves snap to the 4-pixel grid and show alignment guides when
  an edge or a centre lines up with another control. Hold `Shift` to suspend
  the snap for pixel work.
- Drag a handle to resize. A control can be bigger than the width it asks for —
  `Width` is a minimum, and the designer draws what GTK allocated.
- `Ctrl+C`, `Ctrl+X`, `Ctrl+V`, `Ctrl+D` copy, cut, paste and duplicate. A paste
  gets fresh names; the code does not travel with it.
- `Ctrl+Z` undoes; consecutive changes to one property are one step.

The **Structure** tree beside the toolbox is the same selection seen as a
hierarchy. It is the reliable way to reach a control covered by another one, to
reorder siblings, or to see what a container really holds. `F2` renames, and a
rename carries the handler names with it.

## Properties and Events

The panel on the right is the selected control:

- **Properties** — everything the class declares, grouped by what it is for.
  The filter narrows the list; a value the setter refuses leaves the old one and
  says why in its tooltip.
- **Events** — the events the class raises. Double-clicking one opens the code
  and writes the handler it will call.
- **Design values** — edits the node's `design` block instead of its
  `properties`: what the designer draws when the program fills the real value
  (a `RowList`'s sample rows, a form's design-time text).
- `F1` over a property opens the reference for that control.

A form's own properties (its `Text`, `Width`, `Style`, `Arrangement`, and the
rest) are in the same panel when nothing is selected.

## Layout: two models

A form may place its children in two ways, and the designer follows the one the
form declares:

- **Fixed** — coordinates, the model the tool starts with. Each control has
  `X`, `Y`, `Width` and `Height`; resizing the window does not move it unless
  its `Anchored` properties say so.
- **A box** — a `Panel` whose `Arrangement` is `Horizontal` or `Vertical`, or a
  container whose class is its layout (`Grid`, `Flow`, `Split`, `Notebook`).
  Coordinates disappear; order and `Spacing` decide, and the controls adapt to
  the window.

**Form → Arrange in boxes** turns a drawing made by hand into the boxes it was
a drawing of, one region at a time. **Form → Tab order…** edits the order Tab
takes through a fixed surface. **Form → Preview** (`Ctrl+Shift+V`) shows the
form as somebody else sees it, with the current theme and language.

The panels and bars of the IDE itself are built this way: a `.form` declares
the structure, and a different window size is a different allocation, not a
different file.

## What is written

Saving a design writes the `.form`: a `format`, the `class`, the form's
properties and the control tree. The designer does not write JavaScript and the
editor does not move controls.

- A control's name is its handler prefix: `BtnSave` raises `Click` at
  `BtnSave_Click`.
- Layout belongs in the `.form`; behaviour belongs in the `.js`.
- The `class` of the form is what the runtime looks up, so renaming the class
  renames the file's class and the `class` key together.

See [File formats](../formats.md) for the `.form` grammar, and
[The designer](../ide.md#the-designer) for the implementation.
