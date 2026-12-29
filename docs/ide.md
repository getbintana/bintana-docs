# The IDE

*The user guide is [Using the IDE](ide/index.md). This page is the technical
account of the IDE itself; its parsers, its caches and the shape of its data are
`docs/ide-internals.md` in the runtime's repository, which this page is not.*

`ide/` is a Bintana project like any other, and that is the point: it proves the
runtime is enough to write a real application in.

```
ide/
  project.btp       startup MainForm, sources in dependency order
  forms/             a window each: the .form and the class that answers it
    MainForm         the whole window: toolbar, tree, tabs, designer, console
    AskForm          "type a name"                    ConfirmForm    yes/no
    NewProjectForm   name, id, description, folder    ProjectForm    its settings
    MenuForm         the menu editor                  ColumnForm     a TableView's columns
    ListForm         a list of strings, one per line
    ShortcutForm     a shortcut, pressed instead of typed
    ActionForm       the command editor
    IconForm         the icon chooser                 ImageForm      an image, full size
    SearchForm       find across the project          PoForm         a catalogue, entry by entry
    AboutForm        the version, and what it runs on
  modules/           the classes behind them, all of them `Ide.<name>`
    Classes.js       what the project holds, and what each class is called
    ProjectTree.js   ...as the file tree shows it
    FormFiles.js     creating, renaming, deleting a form -- and writing its code
    TabSet.js        the open files, each page owning its editor or its canvas
    Designer.js      the form designer: the canvas, and what a gesture means
    Chrome.js        what it draws over the form: outline, handles, guides
    ControlTree.js   what the form is made of, as a tree
    PropertyGrid.js  what one property of the selection is worth
    Palette.js       what can be added, and the icon and size of every type
    TitleBar.js      the strip over a design page
    Completion.js    what the editor proposes, and from what
    Finder.js        the find bar
    Runner.js        running the project, and reading what it printed
    Manifest.js      project.btp, and everything that writes to it
    Recovery.js      the dirty tabs, copied aside against a crash
    Session.js       the desk as it was left: the window, and what was open
    ProjectFile.js   project.btp as a Record: what it may say -- name, version,
                     startup, sources, description
    Strings.js       every string the project shows, walked out of its sources
    Translations.js  the catalogues: the .po format, the plural rules, msgmerge
    Exporter.js      the project tree as one .tar
  icons/             own icons, as fallbacks for what a desktop lacks
  po/                the IDE's own catalogues
```

**The file name is the class name, and every file is a module.** A file in
`modules/` exports one class — `export class Designer`, `TabSet`, `Classes` —
and a form exports its own (`export class MainForm extends Form`), since a
form's name is what the *runtime* looks it up by: `startup`, the `class` of a
`.form`. What one file uses of another is exported where it is declared and
reached by name with no `import`; the rest stays in its file. Of the IDE's 326
top-level names, 99 are exported and 227 are private, so a `GRID` or a `lines`
of one file is nobody else's business. It is the largest Bintana program there
is, and it uses [modules](runtime-api.md) the way any project can.


**Enter and Escape are declared, not handled.** Every dialog here used to carry
the same five lines — `Form_KeyPress(key) { if (key !== "Escape") return false;
this.dismiss(); return true; }` — in seven files, character for character. They
are `"Cancel": true` on the button Escape was pressing anyway and `"Default": true`
on the one Enter should, in the `.form`, where the designer can see the gesture and
edit it. `AskForm` also declares `ActivatesDefault` on its field, which is what
retired its `TxtValue_Activate` as well.

Two of them are worth reading as examples of the choice being *per dialog*.
`ConfirmForm` declares no `Default` at all and focuses `BtnNo` instead: Enter must
not be able to delete something, and a focused button answers Enter itself, so
focusing No is the answer — focus and default are different questions and this is
where the difference shows. `IconForm` declares only `Cancel`, because Enter over a
gallery of icons should pick the highlighted one, which is a separate decision and
not this one.

**Why the helpers are classes and the handlers are not.** A control's event is
looked up on the *form* — `bta_emit` asks `form.BtnRun_Click` — so every handler has
to be a method of `MainForm` and cannot live anywhere else. What it can do is be one
line. `Designer` established the shape and the rest follow it: the handler names the
intent, the class does the work.

So `MainForm.js` is the window and little else — the project it has open, the recent
list, `refresh`, and one line per control event — with a block of one-line
delegations that is the surface the helpers call each other through, and the surface
`tests/ide` drives by name. Everything that had a subject of its own has left, and
each of the two files that used to be 2 300 and 2 800 lines is now a class per
subject.

**One class per panel, in the designer.** `Designer` is the canvas: what is
selected, what a drag or a key does to it, how a control is added and named, the
undo history, reading and writing the `.form`. The three panels beside it are each a
widget the *IDE* owns and the active designer fills in — `Chrome`, `ControlTree`,
`PropertyGrid` — and one of the four is shared outright: the palette is one
`Palette` for every open form, because what it offers depends on the project
and not on the form, and rebuilding it per designer cost a third of a suite run.

A project the IDE opens may have an `app.css` of its own; it is listed and edited
like any other file, with CSS highlighting, and it is where the `Style` drop-down
gets its classes.

The IDE itself has **no `app.css`**, which is the point: what it looks like is
`Style` in its `.form` files and nothing else, and every class it names is one the
desktop's theme already declares.

| | |
|---|---|
| `BtnRun` | `suggested-action` — the primary action, in the theme's accent |
| `BtnStop`, `ConfirmForm.BtnYes`, `MenuForm.BtnDelete` | `destructive-action` |
| `AskForm.BtnOk`, `NewProjectForm.BtnCreate`, `MenuForm.BtnOk`, `BtnWelcomeOpen` | `suggested-action` |
| toolbar and design-bar buttons, `TabActions` | `flat` — no face until hovered |
| `ToolBar`, `DesignBar` | `toolbar` |
| `RunGroup` | `linked` — and it is what keeps `BtnRun` blue; see below |
| `LblFiles`, `LblWelcomeRecent` | `heading` |
| `LblStatus`, `LblWelcomeHint` | `dim-label` |
| `LblWelcome` | `title-1` — the welcome page's name of the program |

`.toolbar` **flattens the buttons directly inside it** — `.toolbar > button` in
Adwaita, which is the GNOME look and exactly right for the three flat icon
buttons. It is wrong for `Run`, whose whole job is to be the one button with a
face. The theme's own escape is in the selector: `.toolbar > :not(.linked) >
button`, so a group carrying `linked` is left alone. That is what `RunGroup` is —
and `Run` measures `srgb(49,130,227)` inside the toolbar, the accent it is
supposed to be, while `Stop` keeps its own. Linking the pair is also what a
play/stop pair looks like everywhere else.

The bar itself is `background-color: #f6f5f4` in this theme, which is the window's
own colour — so wrapping the buttons in a box changes nothing visible *here*.
That is the point of doing it: the strip is now a container that carries a class,
so a theme that draws a real toolbar draws one, and a project that wants to say
something about it has something to say it about.

Each of those was checked before it was used, because a class the theme does not
declare is not an error — it simply does nothing, silently. `tests/probe.sh` reads
the pixel: a plain button is `srgb(248,247,247)`, `suggested-action` is
`srgb(48,129,227)`, `destructive-action` `srgb(219,26,35)`, `flat` the window's own
background; a `sidebar` panel is `srgb(251,250,250)` against `srgb(246,245,244)`.
The typography ones change the box and `Bounds()` is enough: `heading` draws
"Propiedades" at 100x22 where a plain `Label` draws 87x20. `pill` and `card` were
dropped that way — libadwaita has them, GTK's own Adwaita does not.

No privileges: everything below uses the same API any application has. When
something was missing, it was added to the runtime first — that is why
`Arrangement`, `Split`, `Notebook`, `Switcher`, `RowList`, `SourceEditor`,
`Terminal`, `DragData`, dynamic menus and `Application.ConfigDirectory` exist.

## The window

`MainForm.form` is drawn in coordinates like any other form — it used to be
`Arrangement: "Vertical"`, back when a window that survived a resize could not
use them. What makes it survive one now is the anchors its controls carry.
Inside:

```
Pages (Switcher)        HAlign/VAlign Fill: the window, in two faces
  "Welcome"  WelcomeBox   a column, centred: icon, title, the three commands,
                          and the recent list
  "Workspace" WorkBox     a Fixed holding everything below, unchanged
ToolBar (Panel)         a row, HAlign Fill: the strip across the top
  BtnOpen BtnReload BtnSave   flat icon buttons
  RunGroup (Panel)      Run and Stop, linked into one pair
  LblStatus             HExpand: takes the width the buttons leave
Split                   HAlign/VAlign Fill: the whole window below the toolbar
  SideBar (Panel, a row)  the project panel: SideView, and beside it the strip
                        it folds to
    SideStrip (Panel, a column)  one button per view, built in code, hidden
                        while the panel is open
    SideView (Panel, a column)
      SideHead (Panel, a row)  CmbView, the chooser over the four views, and
                        BtnSideHide, which folds the panel away
      SideStack (Switcher, no strip)
        "Project"/"Files"  TreePage: FileTree and the filter over it
        "Changes"          ChangesSplit: ChangeTable over the commit box (the
                        message and its one button), a divider between them
        "Data"             DataPage: CmbDataDb, DataTree and its message, all
                        built in code by Data.js
  RightSplit (Split)
    WorkArea (Split)      the pages, and beside them the panel that speaks for them
      EditorBox (Panel, a column)  the notebook and the bar under it; hidden with
                        the notebook, since with no page there is nothing to search
        Tabs (Notebook) one page per open file, made and destroyed with it.
                        TabActions sits in the strip; hidden when there is no page
          page of a .js   its own SourceEditor
          page of a .form its own CanvasScroll -> Canvas (Overlay: Surface + Glass)
                          and its own Designer driving them
        FindBar (Panel, a column)  hidden until asked for: FindRow always, and
                        ReplaceRow only when replacing
      SidePanel (Panel, a column)  shared; hidden only when nothing is open.
                        One of its two halves shows, and Outline decides which
                        SideTabs (Switcher)   a form tab: it speaks about the
                                              selection
                            "Properties"  PropGrid, the whole page
                            "Events"      EventsBox: EventList, the whole page
                            "Controls"    ControlsBox: SideSplit (Palette +
                                          WidgetTree) with DesignBar under it
                        OutlineBox (Panel)    a .js tab: LblOutline over
                                              OutlineList, the methods and functions it declares
                        Every page carries a `heading` title: Toolbox and
                        Structure above their lists, Inspector (PropTitle,
                        which names the selection: `Button1 (Button)`, or
                        `Form1 (Form)`) above Properties and Events, and
                        the outline's own.
    ConsoleBox (Notebook) the bottom panel: four declared pages, all Fill
                            "Output"    LogView, a read-only TextEditor
                            "Debug"     DebugPage, the stack and the values
                            "Problems"  ProblemView, a TableView of places
                            "Terminal"  Shell, built in code and only where
                                        Widget.Available("Terminal") says yes
                            "Data"      DataConsole: DataSql over DataRows,
                                        built in code by Data.js
```

**The project panel folds to a strip, and the strip opens any of its four
views.** `BtnSideHide` — beside the chooser — hides `SideView` and leaves
`SideStrip` in the same half of the `Split`: the half itself stays, because
hiding it would hand its room to the work area and GTK would hide the divider
with it, taking the strip down too. The strip is **one button per view** —
*Project*, *Files*, *Changes*, *Data* — so a folded panel opens straight on any
of them; the single button it replaces could only bring back whatever was up.
Pressing one moves the chooser and unfolds the panel around it, so the two
never disagree, and the width to come back to is kept beside the fold in
`session.window` — the divider says the strip's while it is folded.

The four views are the chooser's list: *Project* and *Files* are the tree's
two groupings and share `TreePage`; *Changes* is the git page; *Data* is the
schema browser. The strip's
buttons are **built from that list** and not declared in the `.form`: how many
there are is its answer, and each view publishes its own row — the name, the
button's tooltip and icons, the page of `SideStack`, and what brings it up —
beside the class that owns it. A fifth panel is a page of the stack and a row
where its class lives.

**The panels are shown and hidden from the `View` menu.** *Project panel*
(`Ctrl+B`) is the very fold `BtnSideHide` makes — the item and the button are
two roads into one state, and the tick cannot disagree with what the two show;
*Output* (`Ctrl+J`) is the bottom panel, the row of tabs with what the program
printed, what is wrong with it and where a stopped one is; *Toolbar* is the
strip of buttons over the split; and *Full screen* (`F11`) is a plain command
and not a tick, because whether a window goes full screen is the window
manager's answer and not the application's. The three ticks are remembered with
the window, so the desk comes back the way it was left, and *Show problems*
turns to its page **and brings the panel up with it** rather than switching to
a page nobody can see. The bottom panel is one `Visible`: a `Split` gives its
room to the half that is left, and the panel comes back the height it had with
no number kept anywhere.

**And each panel's own choices are in the menu with it.** *Side panel* lists
the side bar's four views and *Bottom panel* the console's pages — the
Terminal included where the build has one — with the mark on the one that is
up; choosing one from there opens the panel around it, the same road the
strip's buttons take. Beside them the editor keeps three settings of its own —
*Line numbers*, *Word wrap* and *Syntax theme*, the last the list of themes the
runtime ships — and they are the **reader's**: one value for every code tab,
applied to the tab on screen and to the ones behind it, and remembered so the
tab that opens next is born with them. *Focus the editor*, *Focus the project
tree* and *Focus the console* move the keyboard, bringing the panel they name
back into view first — a control nobody can see cannot take it.

`SideBar` is a container and not a drawn surface, because the fold decides
while the window runs which of its two children shows: a drawn surface would
have to be laid out for both. The test for whether a container can be drawn is
unchanged — **can its size be derived from what is written down?**

`ConsoleBox` used to be one of those and is a `Notebook` now, for the reason at
the bottom of the list below. The label that used to sit over the output pane
went with the change: a tab already says what the page is, and two of them
saying it is the `forms` folder with a `Formularios` inside it.

Five things could not, and stayed containers:

- **The splits.** A draggable divider is not something an anchor can express, and
  the project tree, the console and the property panel are all resized with one.
  They are controls placed and anchored like any other; what they do with their
  two halves is their own business, the way a `Notebook`'s pages are.
- **`WorkArea`.** The divider between the pages and the side panel, dragged like
  any other.
- **`SidePanel`.** Its height is what the split leaves *minus the tab strip*, and
  the strip's height is the theme's to decide — so there is no coordinate for
  `PropGrid`'s bottom edge that is right on every desktop. Drawn against a
  measured 431 it overflowed a real 427 by 4px, and an anchor keeps the gap it was
  drawn with, so those 4px stayed at every window size. `tests/ide` now asserts
  that nothing in this panel hangs out of it — on each of the switcher's pages in
  turn, since what is not on screen has no allocation to check and a 0×0
  satisfies every one of those inequalities while saying nothing.
- **The views inside `Tabs`.** `Fill` keeps the gaps a control was *drawn* with, so
  it needs a design size to keep them from. A view is created by code with no idea
  how big its page will be, so a control put in one would keep its natural size.
  A box has no such question.
- **`ConsoleBox`.** Three declared pages and a fourth built in code, and only on
  a build that has a terminal backend — so how many there are is not something written down, and
  a notebook's pages are its own business exactly as a `Split`'s two halves are.
  `Problems` asks the notebook which page it is rather than counting, so a page
  added in front of it needs nothing told to it.

**Every page owns what is in it.** A code tab makes its own `SourceEditor`; a form
tab makes its own canvas — `Scroller` → `Overlay` → `Surface` + `Glass` — and its
own `Designer` driving them. Both die with the page. Nothing is moved between
pages and nothing is rebuilt on a switch, because switching a notebook is all the
showing and hiding there is.

`placeContent()` is what is left of the switching: it repoints the *names* —
`this.Editor`, `this.designer`, `this.Surface`, `this.Glass` — at the tab on
screen, and shows the side panel when that tab is a form. They are not controls
of the `.form` any more; they are words for "the active one", and `null` when
there is none.

The side panel is **not** one column of everything. A `Switcher` divides it —
**Properties**, **Events**, and **Controls** with the palette above the tree —
because 280 pixels of width cannot show a property grid, an event list, a palette
and a tree at once, and what it did instead was give each of them a share of the
height. The strip says which is on screen without anything having to be read.
`Properties` is the page it opens on: selecting a control is the commonest thing
anyone does here, and that page is where the answer shows. Nothing switches the
page by itself — a selection made from the tree would pull the tree out from
under the pointer.

**The order is Delphi's, and so is the reason.** `Properties` and `Events` are
the two questions about *the selection* — what it is, and what it does — so they
are neighbours; the palette and the tree are about the shape of the form and are
the other thing. Which is why the new page went in the middle rather than on the
end.

The design actions — delete, bring forward, send backward — go **inside** the
`Controls` page and not under the switcher, because that is what they are about:
the shape of the tree, not the value of a property. Under the strip they showed
up beneath the property grid too, which is a row of buttons answering a question
that page never asked.

**A project class that extends a runtime control is drawn as that control.**
`class MyList extends ListBox` placed on a form shows the list the base draws,
with its `Items` and `Index` in the grid; the tree and the saved `.form` still
say `MyList`.  The IDE reads the `extends` from the source and never runs the
class, which is the condition the feature was waiting for: a method the subclass
adds is not run on the canvas, and a class that paints itself in code still shows
the base's empty box.  A class only the subclass declares, and its `design`
values, live in the node and are shown in design mode.

The *Form* menu carries the alignment commands. **Centre horizontally** and
**centre vertically** work with one control -- it goes in the middle of its
container -- and with several, which are pulled onto the primary's centre line.
**Centre in form** centres every selected control in the container it lives in
(which is the form for the usual case), both axes at once. The board draws the
same 4-pixel lattice its moves snap to, one `DrawingArea` over the selection
chrome, so where a control lands is something one can see rather than infer.
*View > Design grid* hides it and brings it back, and the answer is remembered
for the next start.

**Saving is not one of them.** There is one `Save`, in the toolbar, and it saves
whatever the active tab is — a `.form` through the designer, a `.js` through the
editor. The design bar used to carry a second one that did exactly the same
thing, with an `Enabled` of its own that could disagree with the toolbar's about
whether there was anything to save; `refresh()` and `Ctrl+S` both read
`isDirty()`, and now so does the only button there is.

It is **not per tab** either. Palette, control tree and property grid are chrome
about *the selection*, and there is one selection because there is one active
tab; the designer being switched to takes them over in `adopt()`. Two things had
to be true for that to work, and neither was:

- The palette's buttons carry their own handlers (`button.On("Click", …)`), and
  each one must read `ide.designer` **when it runs** rather than closing over the
  designer that happened to build it — otherwise a click adds a control to a
  canvas nobody is looking at.
- Filling the grid assigns values to editors, and a `ColorButton` or a
  `FontButton` reports that change on GTK's own time, after the grid's `updating`
  flag is back down. So switching to a tab pushed three undo entries and marked it dirty.
  `applyEditor` now ignores an edit that changes nothing, which is true whoever
  caused it.

That second one was always there; it was invisible while every switch rebuilt the
surface and threw the undo stacks away. Which is the argument for per-tab in one
sentence: **what a widget keeps for itself is only kept by not rebuilding it.**
Undo, selection, caret and scroll now survive a switch because nothing touches
them. Measured, an editor is ~240 KB for a small file and ~550 KB for a 78 KB one
and a form's canvas ~1.5 MB, against a process that idles at 113 MB.
`saveActiveState`/`loadActiveState` no longer copy text, caret or tree in and out;
only the dirty flag is carried, because a tab label shows it while another tab is
on screen.

## The welcome page

With no project open there is no workspace to show: an empty tree, a dead
toolbar, a tab strip of no tabs and a line in the console asking for a project is
a window pretending to be busy. What it shows instead is what it can *do* —
open a project, start one, open an example, or go back to one it knows.

`Pages` is a `Switcher` with `Strip: "None"`, which is a bare stack: one page on
screen and nothing to click between them. `openProject()` moves it to the
workspace and nothing moves it back, because nothing closes a project.

The page itself is a column: one `Panel` arranged `Vertical`, with `HAlign` and
`VAlign` `Center` and `VExpand` on, which is all it takes to sit in the middle of
whatever room there is — no coordinates, and so no measurement of a menu bar
whose height is the theme's. (It was a `Fixed` with a centred anchor first,
because `HAlign` in a box did nothing yet; fixing that made this the shorter
answer.) Inside: an `Image` at 96px carrying the same icon the window does, the
name in `title-1`, a line in `dim-label`, the three commands, and the recent
projects as a `ListBox`.

The commands are not new ones. `BtnWelcomeOpen` calls `BtnOpen_Click` and
`BtnWelcomeNew` calls `newProject()`: this page exists because a window with no
project has nowhere else to put them. The list is the menu's, built in one place
(`showRecent()`) so the two cannot disagree about what was opened last, and
choosing a row drops the selection afterwards — GTK does not report selecting
what is already selected, so without that the same project could be chosen only
once.

**An example opens as a copy.** `BtnWelcomeExample` and *File > Open an
example...* show `ExampleForm`: the examples that came with the runtime in the
order they are meant to be read, chapter by chapter as
[`examples/README.md`](https://github.com/getbintana/bintana/tree/main/examples)
lists them, each chapter from basic to advanced. A row says the example's level
and whether it is a console one; selecting it shows its `description`, and
selecting a chapter shows what the chapter is about. `hello`, the first, starts
selected. Accepting copies the chosen one into the folder *New project*
uses -- `hello`, then `hello-2` -- and opens the copy at its startup form, or,
for a project with a `main` and no form, at the source that declares it. The
examples are installed under a prefix nobody writes to, and in the source tree
they are the repository's own, so the original is never the project edited.
The folder is found beside the shipped libraries (`Runtime.LibraryPath`),
where every layout puts it; an installation without one does not offer the
command. A project open *inside* the examples does not make them the base a
new project or the next copy goes into.

**That folder is `~/Bintana` until one is chosen**: beside the open project, or
the last folder *New project* created one in, or else `Bintana` in the home folder
-- made the first time a project or a copy goes in it, and never just for being
offered. Not home itself, where every example opened used to land loose beside
the person's own folders.

## What it says about itself

*Help > About Bintana* is `AboutForm`, and like every other dialog here it is a
Bintana form rather than a runtime primitive: GTK ships a `GtkAboutDialog` and
the IDE cannot have it, since what an about box is made of — an icon, three
labels and a button — is already there. A column with `Margin` on it, because a
`Margin` on a form sets GTK's margins on a window and a window has no outside.

It says two things a window title cannot, and only those two are filled in from
code:

- **the version**, `Runtime.Version`, which is what a bug report needs and which used
  to be printed to the console at startup, where it was gone the moment a project
  was opened;
- **the binary**, `Application.Executable`, which is not obvious on a machine carrying
  more than one build — `BINTANA=/other/bintana ./tests/run.sh` is a habit, and `bintana ide`
  is whatever the `PATH` found. Ellipsized, with the whole path in the tooltip, so
  a long one cannot push the dialog wider than it was drawn.

Everything else is prose in the `.form`, where the catalogue reads it: a label
whose text is a constant has no business being assigned from code, or the
translation of it would have nowhere to come from.

It found a runtime bug that had nothing to do with about boxes and everything to
do with being the last window alive — see *A finalised widget is still reachable
from GTK* in [`architecture.md`](https://github.com/getbintana/bintana/blob/main/docs/architecture.md).

## Where files go

**A project has a shape, and the IDE creates it rather than leaving it to be
tidied later.** A new form with nothing open goes to `forms/`, a new component to
`components/`, and a new project starts with `forms/Form1` already in place. With
a file open the new one lands *beside it*, which was always the rule and is the
one people expect: one creates a form while working on another.

**And the two kinds differ in their libraries too.** A new **form** project
starts with `uses: ["dialog"]` — the two questions every program asks, which were
five hand-written copies in this tree before they were a library. It is a
**default and not a requirement**: it is a list in `MainForm.js` (`NEW_FORM_USES`)
so the next library that earns one is a line rather than a second mechanism, the
dialog that edits libraries can drop it, and nothing checks that a project wants
what it was given. A project that starts at a **function** does not get it, and
that is not tidiness — a `main` project never initialises GTK, so it cannot make
a widget at all, and every class in `lib/dialog` is a `Form`.

**Unless the project has no window at all.** *New project* asks what it starts at**Unless the project has no window at all.** *New project* asks what it starts at
before where it goes — *a form* or *a function* — and a project that starts at a
function is a different set of files: `main` in the manifest, `Main.js` at the
root rather than in `forms/` (a folder is where several of a kind go, and a `main`
is one function in one place), and **no `app.css`**, since a stylesheet for a
program with nothing on screen is a file that can only ever be wrong. The hint
line under the fields names what will be created, so which kind was chosen is
visible before accepting and not discovered in the tree afterwards.

**It asks for the id too, and will not create a project without one**, since
the runtime does not start a project with no `id`. It proposes one from the
name — the words joined and capitalised (`My App` → `MyApp`), after the prefix
the last project used, or `io.github.<login>` the first time — and a value that
is not an application id is refused there, with the sentence, rather than at
the first run. The prefix of the id accepted is remembered for the next one.

The folder names are the categories the project view groups by, which is the
point — the directory ends up shaped like the view one reads it in.

**And having done that, the view stops drawing them.** `forms/` with a
*Formularios* inside it is one thing said twice, the second half a translation of
the first, and once the IDE writes there by default every project has it.
`TOOL_DIRS` in `Classes` names the four folders a *tool* chose — `forms`,
`components`, `modules` and the runtime's `po` — and `subfoldersOf` leaves them
off the tree (it is also what keeps them from becoming namespaces, below); their files are gathered as though they were at the root, into the
categories they would have had anyway. This is not a new rule but the old one
finally stated: **a folder the programmer organised is a node, a folder a tool
named is not**, which is what `po/` had been doing alone since translations
existed.

Only while the folder holds nothing but its kind, and only at the root. A `.png`
left in `modules/` puts the folder back on the tree — hiding it would be hiding
somebody's file from them — and a `src/forms/` somebody nested is theirs, drawn
like any other. The Files view is untouched by all of it: there the folder is
there, because on the disk it is.

**And a folder is not a namespace**, which is what makes this safe to do by
default: nothing about a folder's name reaches a class, so filing a file into
`forms/` changes where it lives and not what its class is called. `startup` in a new project is still `Form1`, and the runtime finds a
form by name wherever the file is.

The IDE's own tree is the first client: `ide/forms/` holds the twelve
`.form`/`.js` pairs, `ide/modules/` the eighteen loose classes, and the root is
`project.btp`, `icons/` and `po/`. It had thirty-five files in it.

## The tree, in two views

A chooser at the top of the tree, where the heading used to be: **Project** and
**Files** (and **Changes** for git and **Data** for the databases). They are worth having separately for the
reason Android Studio has them — the first is where one works, and the second is where
one goes when the *grouping* is what hides something. Both show every file of the
project: what they differ about is grouping, not membership. A folded panel
offers the same four as its strip, one icon button each.

**Project is a lie about the disk, deliberately.** A form's two files are one
node, catalogues from anywhere gather under one category, the folders a tool
named are not drawn at all, **the hierarchy is the namespaces and not the
directories**, and everything is grouped by what it *is*. What it is not is a
*short* list: a file no kind claims — a `.txt`, a `.bin`, the `.gpx` of a track —
sits under `Other`, so the file an application ships is never one the person who
put it there cannot see.

## The project tree

`listFiles()` rebuilds a `TreeView` from `Directory.List`: **every file of the
directory**, hidden ones aside. What `ide/modules/TabSet.js` names is not which files
the tree lists but **how one opens** — the extensions edited here (`.js`, `.form`,
`.json`, `.css`, `.xml`, `.md`), the ones shown but never in a tab (a catalogue, an
image, a record's shape, a sound), and, for anything the table does not name, the
desktop's own answer: text opens in a tab, everything else is handed out. Each form is
grouped with its code, because a form is one thing that happens to live in two files:

```
widgets              a folder: its own categories inside
  Forms
    Stepper          key "form:widgets/Stepper"
      design         key "widgets/Stepper.form"
      code           key "widgets/Stepper.js"
Forms                the top level's own
  Form1              key "form:Form1"
    design           key "Form1.form"
    code             key "Form1.js"
Components           the same, for classes that extend Component
Modules              loose .js
Other                everything else
```

Past the sketch, the same bargain covers the other kinds a project ships:
`Translations`, `Images`, `Documents`, `Records` and `Sounds`. Each is a category
rather than the `Other` pile because those are not opened the way everything else is —
a `.po` goes to the translation editor, a `.png` to the viewer, a `.record` to the
dialog that edits its fields, a `.wav` to the desktop's player — and **`Other` is where
every file the list does not know ends up**, shown and handed out like the rest.

**Selecting a row shows its file; activating it goes in.** A click (or the
arrows) opens a file that edits here in its tab and leaves the keys in the tree,
so walking it with the arrows previews one file after another. Double click or
Enter on the row of the file on screen puts the keys in its editor, or on the
designer's canvas -- on the next turn, because the release that ends a double
click hands the focus back to the row. Before that, typing after a double click
on *code* went to the tree: its arrows moved the selection and Enter opened
whichever file they had reached.

`listFiles()` walks the project with `Classes.scan()`, so **every file is a path
relative to the project** — `"widgets/Stepper.form"` — and that path is its key and
what every operation takes. `addFolder()` is recursive: subfolders first, then the
categories of that folder (`cat:forms:widgets`, so they cannot collide with another
folder's). Leaf keys are the file path; grouping nodes carry a `cat:` or `form:`
prefix so they cannot collide with one. `byKey` maps a key to the file to open,
which is how the group node itself opens the design.

A form and its code are a pair because they are **beside each other**, not because
they share a name: `sibling(file, ext)` is what `pairOf`, the handler writer and the
designer all use, so two folders may each have a `notes.js` without either becoming
the other's code.

## Tabs

One `Notebook` page per open file, and **the page owns what is in it**:
`openInTab` makes a code tab's `SourceEditor`, or a form tab's canvas and the
`Designer` driving it, and `closeTab` destroys the page with both. Each page is a
`Panel` arranged as a column.

`this.Editor`, `this.designer`, `this.Surface` and `this.Glass` are names for
whichever is on screen, repointed by `placeContent()` and **`null` when there is
no tab, or when the tab is the other kind**. Everything that reads them is about
the active tab, so that is the right shape; what touches them elsewhere has to
say so. See [the window](#the-window) for why per-tab, and what it cost.

**A tab can be dragged along the strip, and the notebook is what answers for the
order.** `Tabs_Switch` reads the page at the index out of `Tabs.Children` rather
than `tabOrder[index]`, and `TabSet.reordered` rebuilds `tabOrder` from the
notebook on the runtime's `Reordered` — a list kept beside the strip is a cache,
and it is only as fresh as the last event. The first version of this feature read
the list and was reverted: `nameOfPage`, which built it, was a `for...in` over
the `openTabs` `Map` and named no page at all, so the list emptied on the first
reorder and every tab click after it did nothing while the notebook went on
switching. See [`docs/widgets.md`](widgets.md#notebook) for what the capability
costs in the runtime, and the entry in `AGENTS.md` for how it was found.

The strip ends in a button carrying a menu — *Close tab*, *Close others*,
*Close all*, *Save all*. The commands are on the File menu too, but that is
across the window from the tabs they act on, and a strip that has filled up is
where one is looking when the thought arrives.

**Closing several tabs asks once, naming the unsaved ones** — discard, or save
and close — and so does every way out of the project (Open, a recent one, New,
Clone), before anything moves. Both used to close with *force* and no question.
A change the IDE makes to a `.js` by itself — a handler written by a double
click, a control or a form renamed — lands in the open tab as well as in the
file, on top of whatever was typed there and without saving it: see the
`force` entry in `AGENTS.md`.

It is **declared in `MainForm.form`**, on the notebook, with `"strip": "End"` —
menu and all, since `Menu` is an ordinary property. It was built in code until
the format had a word for it, and that was the problem: opening the IDE's own
window in the IDE's own designer and saving it deleted the button, silently.

Per-tab state lives in `openTabs`, keyed by file name:

```js
{ name, mode: "edit" | "design", view, label,
  text, language, line, column,     // edit
  document,                         // edit, and a .md: the preview in front of it
  root,                             // design: the .form node as read
  dirty }
```

Switching saves the outgoing tab's state and loads the incoming one's, so no unsaved
change is ever lost by switching. For the active tab the source of truth is the live
widget (`Editor.Modified`, `designer.dirty`), not `state.dirty` — `liveDirty()` is
that distinction. A dirty design tab is re-serialised on the way out, so the
inactive tab holds the real positions.

**A page belongs to the file that opened it**: made by `openInTab`, destroyed by
`closeTab`, and with nothing open there are none. The `.form` used to declare a
first page with the editor inside it, kept forever so the notebook never ran out
— which cost a nameless tab that opened nothing, and a notebook with no pages is
not nothing either: it is an expanding widget with an empty body, and it took
209px between the toolbar and a blank editor. So `renderTabs` hides the strip
when there is no page, and the single `SourceEditor` waits in `WorkArea` — where
the `.form` declares it — between files.

## A document, rather than its source

`.md` is a file of the project like any other -- it is in `TabSet`'s table, so
the tree lists it, under a **Documents** category for the reason the catalogues
and the images have one: it is opened as a different kind of thing, and it is the
category a stranger looks in first. What opens is the **document**,
drawn by [`lib/markdown`](llm/markdown.md). Every project here has a `README.md`
and the IDE could not show it: the one file a project writes for a person to
*read* was the one file it pretended was not there.

**A document tab is an ordinary code tab with a preview in front of it**, and
that is the whole of the design. The tab still owns its `SourceEditor` holding
the text, so the modified flag, saving, reloading when the file changes on disk,
the find bar, the session and the recovery of unsaved work are the ones every
other code tab has, with nothing added to any of them. `Document` adds a bar
with a *Source* toggle and a `Markdown` beside the editor, and decides which of
the two is on screen; `this.document` is the one on screen, repointed by
`placeContent()` beside `this.Editor`, and `null` when the tab is anything else.

A viewer that could not edit would be the wrong answer here -- the IDE would be
listing a file of the project and refusing to let anybody fix a typo in it -- so
the preview is what a `.md` opens on and the editor is one click away. Going back
to the preview renders **what has been typed**, not what was on disk.

**A stretched component asks for its floor and not for the size it was drawn
at.** `Markdown`'s own `.form` says 480x640, which is where a designer would
place one; in a page it would be a 640px floor under the editor pane, and the
console divider stopped 238px short of where the session had left it. `HAlign`
and `VAlign` of `Fill` make the request `MinWidth`/`MinHeight` -- nothing -- which
is the same rule a control drawn in a `.form` and stretched already follows.

**What a link does is the IDE's**, not the library's: the component reports the
click and `Document.follow` decides. A `#anchor` never gets that far -- the
component scrolls to it on its own, which is what makes a table of contents in a
README work with no code at all. A file of this project opens the way clicking it
in the tree would, which makes a project's documentation browsable here the way
it is on a forge; a file that is not one the IDE opens goes to the desktop; and an
address is nobody here -- a URI wants a browser, and the runtime hands one over
through a `LinkButton` and nowhere else -- so it is said in the log rather than
swallowed.

**And a project nobody has opened here before opens on its README.** Only when
the session gave nothing back: a project one was in the middle of reopens what
was being worked on, and a welcome page in front of that would be the IDE having
an opinion about where somebody left off.

What is not here yet is the *runtime's* documentation -- the widgets, their
properties -- shown the same way. That is the same page with a different source
of text, which is why the rendering is a module of its own rather than four lines
inside `TabSet`.

## F1, and the reference in a window

`docs/reference/` is a page per class, per global and per component the shipped
libraries publish, and the IDE can already draw a Markdown document — so the help
is not a viewer somebody had to write: it is
[`lib/markdown`](llm/markdown.md) pointed at those files.

**A window of its own and not a tab.** A tab belongs to a file of the *project* —
watched, saved, remembered in the session — and a page of the reference is none
of those: it is the manual, open beside the work and staying open while somebody
switches files. `HelpForm` has `HideOnClose`, so the one window keeps its page
between openings; Qt Creator and Delphi both put help in a place of its own for
the same reason.

**What F1 is about is `MainForm`'s to answer**, and it is three answers in the
order the question is usually asked: a selected control asks about its class, an
editor with the focus asks about the word the cursor is on — `File.Load` opens
`File` and lands on `Load` — and neither asks about the index. The type comes
from `ControlTree.typeOf`, which knows a stand-in from a control, so a component
of the project falls through to the word rather than opening nothing. A handler
is named after the event it answers, so `Btn_Click` is about `Click` on the
class of `Btn`, not about a method called `Btn_Click`.

**And the help works with only the runtime installed.** The reference pages are
a package of their own (`bintana-docs`), and when it is not beside the build
F1 falls back to `Completion.reference`: `Widget.Members` and
`Widget.EventDoc` answer what the class declares, the same descriptions the
pages would carry, and the window renders the generated Markdown in the same
place. The last line points at the package's page for the long form. So an
installation with no documentation still describes every member — one paragraph
instead of one page.

**With no package, the window is still a reference, not an empty box.** F1 on
nothing opens an index, and the tree on the left is built from the runtime: a node
per control and per global that has members (`Completion.referenceNames`, asked of
the runtime, so a class added to it is listed the day it is built), each opening the
same generated topic. Back goes between generated topics and pages alike, and a link
to the web -- *More detail* at the foot of a topic, the index's address of the long
form -- is handed to `xdg-open` where there is one, and shown where there is not.

**Accessibility is a check, and the project says how loudly.** The runtime can name a control to a screen reader (`AccessibleName`, `Label.For`, an icon-only button's short `Tooltip`), and nothing in it makes anyone do so; so the project check (`Check`, the same pass as names and properties) reads every `.form` and says, as a row in *Problems*, which controls Orca would call just "button", "text box" or "image". Three rules, each with a real fix: **a field** (`TextBox`, `SpinBox`, `DecimalBox`, `ComboBox`, `DatePicker`, `Slider`, `Switch`, the editors) with no `AccessibleName` and no `Label.For` pointing at it -- and when the label just above it has no `For`, the row says so, since that is almost always the fix; **a button** with no `Text`, no `Action` that has words and no `Tooltip` of 60 characters or fewer; **a picture** with no `AccessibleName`. **Every row is the severity `project.btp` chose** -- `"accessibility": "warning"` (the default), `"info"`, or `"off"` -- one word for all three, because a project that thinks of it as advice thinks so about every rule. **A control that is only decoration says so with `AccessibleHidden`**, which is what a screen reader needs in order to skip it, and so the one way to quiet a row that is also the truth. It sees what a `.form` declares and nothing a program builds in code; `AccessibleInfo()` on the live control answers for those.

**Landing on a member is a search and not an anchor.** The finest anchor a page
has is its class, and what F1 on a property means is *the row that describes it*:
`Markdown.Find(text)` selects the first run holding it and scrolls it into view.
The first mention is the member's own row, and that is not luck — every page
opens with `## Every member` before any prose. Searching for the name in
backticks would find nothing: a code span's backticks are markup by the time the
document is laid out.

The window is the tree of pages, the document, a back button and a find box.
Links between pages are followed in place — `Doc_Link` resolves them against the
page being read — which is what makes the *see also* lists and the neighbour
tables worth having, and it is the same event any other host of that component
gets.

**Where the pages are is looked for, not configured**: `<repo>/docs/reference`
from the IDE's own directory, one hop from the binary for anything else in a
source tree, and — installed — `share/doc/bintana/docs/reference` or
`share/doc/bintana-docs/docs/reference`, the package the pages now come from. It
is the argument `lib_candidates` makes in the runtime, applied here — `bin/` and
`share/` move together under a prefix and under a packager's DESTDIR, where a
path baked in at configure time does not.

**And the pointer resting on a name describes it.** `Tooltip` arms a 400 ms
dwell on every `MouseMove`, and `Editor.PositionAt` says which character is under
the point; the same `Completion.topic` that answers F1 answers the tooltip,
so `File.Load` and `Chart.Select` read the same in both. Any movement, a leave,
a click or a key puts it away, and the popover does not hide itself (`Autohide`
off) because an autohide one takes the keyboard — the pointer may rest over a
name while the person goes on typing underneath it.

## Find and replace

A bar under the notebook, hidden until `Ctrl+F` (or `Ctrl+H`, which opens the
second row as well). A bar and not a dialog for the reason a find bar always is
one: the text has to stay visible while one types in it.

Walking the matches is `F3` / `Shift+F3`, **or** `Ctrl+G` / `Ctrl+Shift+G`, and the
second pair is not a convenience: this desktop opens its application finder on a
bare `F3`, so the key never reaches the application at all. `Escape` closes the
bar, from the field or from the text.

The searching is **not** here. `SourceEditor.Search` and the four methods around it
are the runtime's, so any application gets them; this is the chrome over them,
which is why it is a `Panel` in `MainForm.form` and its logic is a handful of
handlers. `runFind()` re-runs what the bar says and reports the count; it is called
on every keystroke, on every option change, and after a tab switch.

**The bar is a view of the active tab's search.** The search belongs to the editor
and a code tab owns its editor, so `placeContent()` -- which repoints `this.Editor`
-- calls `syncFind()`: the count is re-taken in the tab now on screen, and a form
tab, having no text, closes the bar. Closing it clears the search, which is what
takes the highlight off; hiding a bar says nothing to an editor.

Two behaviours worth knowing, both of which fall out of the runtime's API:

- `Search()` does not move the cursor, so typing in the field does not drag the
  view around. `F3` is what moves.
- `Replace` acts on the match one is standing on, so with none the first press
  finds and the second replaces -- and after replacing it walks to the next, which
  is what makes the button pressable in a row.

A regex half typed is not an error to report: `(` is a pattern nobody has finished,
and it stops being one on the next keystroke. The counter says `bad regex` and that
is the whole of it.

## Find in project

`Ctrl+Shift+F`, or *Edit → Find in project...*: the same term against every file
the project owns, in a window of its own (`SearchForm`).

**A window and not a bar**, which is the opposite of what the find bar is and for
the opposite reason. A find bar has to be a bar because the text it searches must
stay visible while one types in it; this one searches files that are *not* on
screen, so there is nothing to keep visible -- and what it has instead is a result
set, which is a list, a count, a file filter and somewhere to go from each row.
None of that fits in a strip under the editor.

**Not modal**, like the catalogue editor and for the same reason: the point of a
result is to be gone to, and going to it means working in the window behind this
one. One at a time -- `Ctrl+Shift+F` raises the one that is up rather than
stacking a second answer to the same question -- so the last search is still
there when it comes back, and an empty term leaves it alone. It opens on the
selection the way `Ctrl+F` does, and falls back to whatever the find bar was last
looking for: the two searches start from the same place without being the same
search.

**The file filter is the project's own extensions**, built when the window is
raised and not a table written down here: a project with no catalogues is not
offered `*.po`, and one holding something this IDE never heard of is. What was
chosen survives the rebuild, or coming back to the window would silently widen
the search. `*.js` is matched as a *suffix* and not as a glob, which is the same
bargain `Dialog.OpenFile`'s filters make -- two spellings of "which files" in one
program is one too many. Only the first entry (*Every file*) is prose; the rest
are values, filled from code, because putting keywords in a `ComboBox.Items` from
a `.form` is what sends them through the catalogue.

The searching is JavaScript's here, and that is the honest split rather than a
shortcut. `SourceEditor.Search` is a *widget's* search over the buffer a person is
looking at -- it highlights, it walks matches, it belongs to the view. A file that
is not open has no widget, and loading a hundred of them into editors nobody asked
for, to reuse that code, would cost far more than a `RegExp` over the text. What
the runtime is asked for is what only it can answer: `Directory.List` and `File.Load`.

The results are a tree, a node per file and a node under it per hit, and
**activating** one -- double click or Enter, never selection -- opens the file in
the IDE and takes the editor to the match with `Editor.Select`. Selection
would open a tab per row walked through with the arrow keys, which is the same
reason a catalogue is opened on `Activate`. A `.form` opens in the designer, which
has no text to point at; that is the same answer the IDE gives everywhere else
about a form being a drawing rather than a file one reads.

Two things it says out loud rather than silently:

- **the empty-match guard.** `\b`, `x*` and a half-typed group all match nothing
  at all, and a `lastIndex` that does not move is an infinite loop with the window
  frozen.
- **the cap.** Five hundred hits are listed and the count is the real one, said in
  the label when the two differ. A list that silently stops reads exactly like a
  project with nothing else in it.

**And it replaces.** The same window, because a search whose results one cannot
act on sends one to each file by hand. Two buttons, and the difference is what
they act on: *Replace* writes the one occurrence the selected row stands on, and
*Replace all* writes every one in the files the filter picked, **after asking
with the count** -- it is the one edit here with no undo, since a file that is not
open has no editor history to take it back with.

Four things it is careful about, and each is a file it must not write:

- **a `.form`** is a drawing and **a catalogue** has its own editor, so neither is
  text this window edits -- `opensInTab` is the table that already says so;
- **a file that is not UTF-8** opens read-only everywhere in the IDE, and this
  road is no exception;
- **the match is re-found in the text it is about to write**, not trusted by
  offset: a file that changed since the search is left alone rather than edited a
  line off;
- and with *Regular expression* off the replacement is **literal**, `$` included,
  which is a function replacer rather than a string -- `Regex`'s own expansion
  reads `$1` and `$$`. With it on, the expansion is the runtime's and `$1` is a
  group.

Writing goes through `TabSet.rewriteSource`, so the file on disk and the tab that
has it open move together, as they do for a rename the IDE performs itself.

## F12, and where a name is declared

The gesture every environment in this family has — Shift+F2 in Visual Basic,
Ctrl+click in Gambas and Lazarus, F12 everywhere since — and the one this IDE
could only answer with *Find in project*, which is a search and not an answer: it
finds the mentions and leaves the choosing to whoever asked.

It is the same doctrine as the completion below, word for word: **table lookups,
never inference, and silence where nothing says what a name is.** Five questions,
asked in this order:

| the word under the caret | where it goes |
|---|---|
| a name the file imports from a path | the file the `import` names, at the declaration of what it imports — before any class of the same name elsewhere, since the import says whose it is; an import from a library is not followed |
| `this.greet` | the method declared in the file being edited |
| `this.Ok` | the control on the `.form` beside it — which opens the designer and **selects** it, since a designer has no lines to scroll to |
| `Child`, or `Whatever.Child` | the class of that name, wherever the project declares it — the tail of a qualified name is the class |
| `greet` | a method of the file being edited |

`this.` is the one prefix worth understanding, because it is the one whose answer
is not ambiguous: inside a form's class, `this.X` is either a method of that class
or a control of its form, and nothing else.

**What it refuses is the point.** A name nothing in the project declares goes
nowhere and says so in the log, because a key that silently does nothing is
indistinguishable from a key that is not bound. `const x = makeThing(); x.` goes
nowhere for the same reason the completion proposes nothing for it: answering
would mean writing a JavaScript analyser, and **a wrong jump is worse than no
jump**. And the runtime's own names — `TableView`, `File` — are not here either,
which is not a gap: they have no definition in this project to go to, and F1
already opens their page. Two keys, two questions.

**A declaration is not a mention.** The methods come from
`Source.Symbols` — the compiler's own parse with nothing run — so
`this.greet()` in a call is not one, and neither is a `greet()` inside a comment:
two things four patterns anchored at four spaces could not tell between them.

**What a tab says beats what the file says.** A method written a moment ago and
not yet saved is still a method, and jumping to where the file on disk has it
would land on the wrong line. Same bargain as the handler marks.

### Go to... (`Ctrl+Shift+O`, `Ctrl+L`)

The other half of the same question. F12 answers *where is the name I am looking
at*; this one answers *where is the method called something*, which a long file
makes somebody ask twenty times an hour and which, before this, was answered by
scrolling.

A list of the methods the open file declares, **in the order they are written** —
which is the order somebody scrolling would meet them, and the only order that
needs no explaining; alphabetical would put `Form_Open` between two things it has
nothing to do with. Typing narrows it, Enter takes the first one still showing.

*Prior art:* Visual Basic's procedure drop-down over the code, Lazarus's Code
Explorer, and `Ctrl+Shift+O` in every editor since.

**One box and not two.** A line number is the same gesture with a different kind
of answer, so digits offer the line instead of filtering — `2` is a line and `t2`
is a search, which is the rule that lets one box do both with no mode to be in —
and `Ctrl+L` is a second key on the same command rather than a second window. A
number past the end of the file is not a line, and the bar under the list says how
many there are instead.

**The filter and Enter ask one function.** `matches(index)` is what the list calls
per row while it filters and what Enter calls to find the first row still showing.
A second expression for the second question is how the two come to disagree — the
same argument the design commands' `Action` settled elsewhere in this file.

Which methods and functions there are is `Navigator.symbols`, which asks the runtime's parser,
so there is one answer to *what is a declaration* and `SymbolForm` does no
parsing: it is handed a list and hands back a line. The permanent version of this
is [the outline](#the-outline-beside-the-code).

**And `Ctrl+T` asks the same question of the whole project.** *Edit → Go to
symbol in project...* lists every class, top-level function and method the
project declares -- the three kinds a name can be -- with the file and line each
is at, in load order and in the order they are written. Typing matches the name
and the path, so two `greet`s are told apart by where they live. It is the only
way to reach a name in a file nobody has open, which is exactly what the outline
and `Ctrl+Shift+O` cannot do.

It is the same `SymbolForm` in a mode of its own, and only one thing differs: the
line-number half is off, because a number names a place in *a* file and here the
file is the question. What feeds it is `Navigator.projectSymbols`, the parser
over every `.js` of the listing, once per press and never kept -- the bargain F12
makes and for the same reason.

**Nothing is cached**, and that is deliberate. An index of the project's classes
would have to be thrown away whenever a class is renamed, a file is added or a tab
is edited, and getting that wrong sends F12 to a line that no longer declares
anything — which is the one outcome worse than none. What it costs instead is
reading the project's `.js` files and stopping at the first declaration: 40 files
and 20 000 lines for the IDE's own project, once per keypress, which is less than
*Find in project* does on every search.

### Shift+F12, and the rename

F12 answers *where is this declared*; **Shift+F12** answers *where else is it* —
the question somebody asks before touching a name at all, and one the same
doctrine answers without an analyser: a reference is a word in code, and
`Lex` is what says which words are code. A mention in a comment or in a
string is not one, which is the whole difference between this and *Find in
project*.

The list is a window of its own (`RefsForm`, raised rather than opened twice and
not modal, because the point of a result is to be gone to). Declarations come
first and are labelled with their kind, then the uses by file and line; a row
opens its file at its line, and a `.form` row opens the designer, which is where
a control is. Nothing is cached: a file that changed since is a reference that
moved.

**The rename is the same search asked to write**, and it goes through
`TabSet.rewriteSource`, so the disk and the open tab move together. What it
refuses is the design, because a rename that guessed would be right until the
day two objects shared a name — and a program that runs and does the wrong thing
is worse than one that refused:

| Written | What the rename does |
|---|---|
| `this.greet()` | renamed — a method, or the two halves of a `get`/`set` property, in any file, since `this` is the receiver it can attribute |
| `greet()`, bare, in the file that declares it | renamed; **refused** from another file, where the name resolves somewhere else |
| `other.greet()` | **refused**: without a resolver this cannot tell whose member it is |
| `Class.Make()`, a `static` | **refused**: a member of its class, and the receiver is not something this attributes |
| `{ greet: 1 }`, `greet:` as a label, `cond ? greet : other` | **refused**: a key, a label or a ternary, and not a use this can attribute |
| a name already declared, or a class of a library the project `uses` | **refused**: the two would collide at load |
| a local variable or a parameter of the same name as a class, a function or a method | **refused**: a bare use could be either |
| a local variable or a parameter, with the caret on it | renamed in its function, and only there: see below |
| `<control>_<event>` | **refused**: rename the control, which carries its handlers along |
| a form class | **refused**: F2 renames it, and moves its `.form` and `project.btp` with it |
| a control | **refused**: the designer's rename is the one that carries its handlers |
| a class a `.form` places as a control | renamed too: the form's `type` is rewritten through the same `retypeForms` F2 uses |

**A local is renamed by asking the compiler and not by matching words.** `this.name`,
`row.name` and `{ name: 1 }` stay as they are, `{ size }` becomes `{ size: len }`, in
an object and in a destructuring alike, and a function inside that declares the name
again keeps its own. Then the result is compiled and what it leaves undeclared is
compared with what was undeclared before: a missed use or a captured name shows there.
It is **refused**, with the file untouched, when the name is declared twice in the
function (two loops with the same variable), when a use shares its line with another
declaration of the name, when the new name already means something in the function,
when a top-level name is exported or another file mentions it, and in a file that
does not compile.

A class whose file is named after it **moves with it**, because the file is where
a project's class is looked for; one that shares its file with others stays where
it is. **What `project.btp` starts at moves too**: `main` and `startup` name a function and
a class with no code around them, and a program whose manifest kept the old name does
not start. And the libraries are read and never written: a rename that reached into
one would edit it behind every other project that has it.

Nothing is written before every refusal has been checked, so the two outcomes are
a count or a sentence — never half a rename. `tests/ide`'s `refs` phase drives
both, and every refusal in that table is one wrong edit that would otherwise
have been written.

## What the editor proposes

Two providers, and the difference between them is the whole point.
`SourceEditor.Completion` offers the words already in the file -- no knowledge of
the language, so typing a control's name a second time is a keystroke and
nothing more is claimed. `ide/modules/Completion.js` answers the other half, through the
`Complete` event, and everything it says is a **lookup**:

| typed | answered with |
|---|---|
| `this.` | everything the `.form` beside this file names -- its controls, its **menu items** and its **commands** -- and the methods this file declares |
| `this.Btn1.` | `PropertyNames()` on a real `Button` -- the class's own, not a list kept here |
| `this.MnuSave.` | the same, on a real `MenuItem`: `Enabled`, `Visible`, `Items`, `Value` |
| `Btn1_` | `EventNames()`, most derived first, so `Ok_Click` comes before the mouse events |
| `File.`, `Timer.`, `Confirm.` | `Widget.Members(name)` -- a global, a class of the runtime or a class of a library this project `uses`, statics included, each with its signature, what it answers and what it is for. A global that gains a member in C gains it here |
| `Ide.` | what the project's own sources assign into that namespace |
| `btn.`, `this.lbl.` | what a `new Foo()` **written in this file** says the name is: a widget class answers from the runtime, one of the project's from its own two files |
| `this.ide.` | what a `/** @param {MainForm} ide */` line says. Nothing else can say it -- a constructor parameter has no `new` |

### A menu item is a thing a form has

It was not, for three flatteners at once. `Completion`, `Names` and
`Check` each walked a `.form`'s `children`, and `menus` and `actions` are
**not among them** -- they are blocks of their own, and the loader binds what
they name on the form exactly as it binds a control. So `this.MnuSave.` proposed
nothing, `MnuSave_Clik()` went unremarked, a menu item called `Actions` was a
collision nothing looked for, and a command declared twice lost the first
silently.

One walk now, `Names.tableOf`, over all three blocks; the other two read it.
Which is the rule this repository has kept about `Git`'s commands, about
`SOURCE_LINK` and about `Navigator.symbols` -- a second copy of *what does this
form have* is a second answer to drift from the first -- and here there were
three copies and they had already drifted to the same wrong answer.

**What a `MenuItem` has is asked of a real one**, which took a runtime addition:
neither it nor an `Action` is a widget, so `Widget.New` cannot make one and
nothing else can either -- the only thing that builds one is a `.form` loader
reading a `menus` block. Both now answer `PropertyNames()` and `EventNames()`
like a control, and the sample the IDE asks is borrowed from **its own menu bar**,
which has both.

## The project's images

A `.png` used not to be in the tree at all: the IDE lists what it can *open*, and
an image is not something one edits here. Which left *the IDE cannot show you
your own file*, a worse answer than a window that can.

They get a category of their own for the reason the catalogues do — they are not
opened the way everything else is — and it is there **even in a folder that holds
nothing but images**. Dropping it in that case was tried and put back: this is a
view of the *project* and not of the disk, which is why a form's two files are
one node in it, so the categories are the vocabulary it speaks in and one that
comes and goes with what else is in the folder is a vocabulary with a hole. What
the folder is called is a different question, and the answer to it is a different
view.

**Activating one opens a modal viewer**
(`ImageForm`), built out of the runtime's own `Picture` in a `Scroller`: the IDE
using what it ships. Selecting one opens nothing, because the arrow keys walk a
tree and a viewer per row walked through is unusable.

Modal is the decision rather than the default: a viewer one can leave open behind
the designer is a second thing to keep track of, for a gesture that is *look at
this and go back*. The catalogue editor is the opposite case and is not modal —
one edits in it for an hour.

**Fit is a zoom, not a mode.** Inside a `Scroller` a picture is the size its zoom
makes it, so fitting means working the number out from the room — and asking
again until there *is* a room, since a window on its way up has no allocation and
a fit computed then leaves the zoom at zero, which draws nothing and reads as a
file that failed to load.

Not SVG: a `Picture` reads what `GdkTexture` reads, so a project's `icons/` stays
out of the tree rather than offering a viewer that would fail on every file in
it.

## A file that changed underneath

An editor open on a file somebody else rewrote had no way to know, and the only
cure was remembering to reload by hand. Each open tab watches its file
(`File.Watch`), and a change puts a bar over the editor with a **Reload**
button.

**The IDE writes these files itself**, so the question is never *did it change*
but *did somebody else change it*. What answers that is the bytes: each tab
keeps what it last read or wrote, and a change that matches it is the IDE's own
save. Comparing content rather than timestamps answers a second question for
free — a rewrite with identical content has changed nothing worth a notice — and
does not depend on a modification time whose resolution is a second.

A bar and not a dialog, because what it says is *there is a newer version of
this*: news, not a question, and a modal over an editor one is typing in is the
wrong shape for news. It is a `Panel` wearing the theme's toolbar class rather
than a `GtkInfoBar`, which GTK4 deprecated — a bar here is a box with a label
and two buttons, which is what that widget was.

Three things it is careful about:

- **It belongs to the tab on screen.** A file that changed behind a tab nobody
  is looking at has nothing to interrupt; the bar comes up when that tab does.
- **Reloading with unsaved work asks first**, in the words the rest of the IDE
  uses for losing changes.
- **And one can decline.** Keeping what is open puts the bar away for that
  change, because saying it twice would make it something one closes without
  reading.

### A file that is not UTF-8

`File.Load` answers text, and an invalid byte cannot be text: it comes back as
U+FFFD. So a Latin-1 `.js` opened and saved lost every accented letter, for good
and without a word. **Such a file opens read-only** -- as text, even a `.form`,
since a designer would serialise it back -- the log says it is not UTF-8 and will
not be saved from the IDE, and the status bar says *read-only: not UTF-8* for as
long as it is on screen. The test is the bytes' (`Bytes.ToText()` refuses what is
not valid UTF-8), not a search for U+FFFD, which a UTF-8 file may hold on purpose.
No road writes one: saving, saving everything, the IDE's own rewrites of a source
(a control's handlers following a rename), a recovery snapshot and its restore.
**What would have to write one is refused before anything changes**, naming the
file: renaming a symbol, a form or a control that it mentions, writing a handler
into it, and editing `project.btp`, a record, a connection, `app.css` or a
translation saved in another encoding. Convert it to UTF-8 first
(`iconv -f latin1 -t utf-8`). `bintana check --fix` leaves such a form alone too.

## What a save says about the file

Saving a `.js` compiles it -- `Source.Check`, which does not run it --
and where it stopped making sense becomes a mark in the editor's gutter, on the
line, and a `Diagnostic` under the word the parser was at, both carrying the
compiler's own message as the tooltip. The console gets the same thing as
`<file>:<line>: <message>`, where `SOURCE_LINK` makes it clickable: the mark and
the underline are for the file one is looking at, the line for the file one is
not.

**On save and not on every keystroke.** Half a line is not a syntax error, and an
editor that says so while one is still typing it is an editor nobody leaves
switched on. Saving is the moment the file becomes something another process would
read.

**And it never refuses the save.** Code that does not compile is exactly what one
has written when one stops to go and look something up.

## What a crash would have taken

Every thirty seconds — or whatever **File > Autosave...** says — the dirty tabs
are copied into
`~/.config/io.github.getbintana.Ide/recovery/<digest>.json` (the IDE's
`Application.ConfigDirectory`, named by its id), one file per project,
named after a digest of the project's path — not its name, since two directories
can share one and recovering the wrong `hello` is worse than recovering nothing.

**A save rewrites it at once**, with what is still dirty, or takes it away when
nothing is: an IDE that died within the interval after a save would otherwise
offer, next time, work older than the file it had just written.

**The project directory is never written to.** That is the whole design and not a
detail of it: an autosave that saved *in place* takes away the one thing closing
without saving is for, and takes it away silently. So what a crash costs is at
most thirty seconds of typing, and what an ordinary session costs is nothing at
all — the files on disk are exactly what the user last saved. VS Code's hot exit,
LibreOffice's AutoRecovery and vim's swap files are the same bargain.

**A tab travels as what it is.** A code tab is its text, read from the live
`SourceEditor` and not from `state.text` — the active tab is the one whose saved
state is stalest and the one a crash is most likely to take. A form tab is its
tree, `serializeForm()` of the surface, so a design half-moved is a design and
not a `.form` that was never written.

**The snapshot is read once, when a project opens**, and only if one was left
behind. Every ordinary way out throws it away first: `quit()` after *quit without
saving*, `leaving()` when the X closes a window with nothing dirty, and
`leaveProject` once opening another project has settled the question. Each is an
answer, and offering to undo it next time would be second-guessing the user. The
X used to be missing from that list -- it closes by *returning* from
`Form_Close` and never reaches `quit()` -- so saving and closing within thirty
seconds left the last snapshot behind, and the next open offered older text back
as "recovered". What is left behind is therefore what the IDE never got
to ask about — a crash, a kill, a power cut, a session that ended. The dialog
offers **Recover** or **Discard**; recovering opens the tabs and leaves them
dirty, because what is on screen is not what is in the file and the asterisk is
the honest answer. Nothing is written to the project by recovering either.

**Closing that dialog is *later*, not an answer.** The tick is already running
when a project opens, and the project it opens has nothing dirty yet -- so the
tick used to read *nothing to recover* and delete the very file the dialog was
asking about, and anybody who took thirty seconds to read it, or closed it to
decide later, lost the work. An offer nobody answered is now held: a tick with
nothing dirty leaves its file alone, a tick with dirty tabs writes them *and* the
held files under every name the session has not written over, and the doors out
(`quit()`, `leaving()`, `leaveProject`) write the held snapshot back as it was
offered, so the next open asks again. Only **Recover** and **Discard** end it.

**How often is the user's**, under **File > Autosave...**, kept in `Settings` as
`recovery.seconds` beside the external translation editor — the IDE's other
preference about how it behaves rather than about a project. Thirty seconds by
default, five the least (below that the tick stops being a net and becomes a
process writing files while somebody types), and **`0` turns it off**, which is a
real answer: a snapshot is a copy of your source in a directory you did not
choose. A prompt and not a preferences window, which the IDE does not have and
should not grow for one number. Turning it off **leaves any snapshot behind** —
it may be the only copy of that work, and deleting it because a setting changed
would be the one unforgivable thing this could do. A value under the floor reads
as the floor rather than being refused: it is somebody saying *as often as you
can*.

Two smaller decisions worth knowing. A tick whose content is identical to the
last write does nothing, so thinking between bursts of typing costs a
`JSON.stringify` and no disk. And a session that ends with nothing dirty deletes
the snapshot rather than leaving one that would offer to restore what is already
in the project.

What this is **not** is a history: one snapshot per project, replaced in place.
Versions of a file over time are a feature about the past, and this is a net
under the present.

## The desk, as it was left

The window comes back the size it was, with its four dividers where they were
left, and a project reopens with the tabs it was closed with — each code tab on
the line **and in the column** its caret was in, and the tab that was in front
in front. `Session.js`, and it is two memories rather than one, which is the
whole design:

| | |
|---|---|
| `session.window` | the size, whether it was maximised, the four dividers — **and what each half that keeps its size is worth**, the folded project panel, and what the View menu left showing — **the person's**: one screen, one pair of eyes, and the same answer in every project |
| `session.projects` | one entry per project: the open files in the order the strip had them, the active one, and a line and a column each — **the work's**, and the next project has its own |

**It is kept in `Settings` and never beside the project.** Delphi writes a `.dsk`
next to the `.dpr` and Lazarus an `.lps` next to the `.lpi`, and the first thing
every one of their users does is put it in `.gitignore` — because a project is a
thing one hands to somebody else, and where *my* divider is is not part of it.
`Recovery` settled the same question the same way; this is the cheaper half of
it, since what it protects is a minute of rearranging and not work.

**The map is pruned to the recent list.** The IDE remembers a session for exactly
the projects it offers to reopen, so a directory that has fallen off the menu
takes its session with it and the file cannot grow without end. One list decides
which projects the IDE knows about, and `loadRecent` already drops the ones that
are gone.

**The size is the one seen while the window was not maximised.** A maximised
window reports the screen, and remembering *that* and restoring it un-maximised
gives back a window with no frame left to grab — the bug every toolkit's users
know and none of them can name. `Form_Resize` keeps the last ordinary size, the
flag goes down beside it, and restoring does both: the size first, because it is
what un-maximising has to give back.

**There is no position.** GTK4 cannot place its own window and Wayland will not
let it, so a remembered X and Y would be a setting that lies: written every
time, read every time, obeyed by nothing.

**It is restored in `Form_Open`**, which runs before the window is presented — so
what is written down is the size the window is *mapped* at, and never a resize
somebody watches happen. That is the same moment the `.form`'s own `Width` and
`Height` take effect, which is why this can simply take their place. The
dividers are read the other way round from what one would expect, and on
purpose: the four names are a list in the code, and what the file holds is what
each of them is worth. A file edited by hand — or left by a version that had five
— can then say nothing that reaches a widget this one did not mean to move.

**Reopening a project is no longer a reset.** The tabs come back whenever that
project is opened, by the recent menu or by the tree, which is what `.dsk` and
VS Code both do; what changed with it is that `openProject` saves the session of
the project it is *leaving* before it closes anything. A file that is gone since
is skipped **silently** — a dialog is right when a person asked for that file by
name and wrong six times over when a `git checkout` has taken half of them away.

**And nothing it opens is ever dirty.** Unsaved work is `Recovery`'s, and the two
meet in the right order: the session opens the tabs, then the recovery offer
lands in those same tabs. What is *not* remembered is the selection in a
designer, an editor's scroll and its undo history — those belong to a tab that is
being kept, which is how `TabSet` gives them back across a switch for free;
across a restart there is no tab to keep them in, and writing them down would be
inventing a second, staler notion of what the widget holds. The line survives
because it is the one of them a person can name: *I was at line 400*.

**Both doors write it, and one of them is easy to miss.** `Form_Close` closes by
*returning* — a true answer keeps the window open, a falsy one lets it go — so
the X, which is how most windows are closed, never reaches `quit()`. What is
owed on the way out is therefore a list of its own, `leaving()`: the terminal's
shell, and the desk. The first real session this was tried on left an empty
settings file, which is how the gap was found.

What is **not** remembered either, and is a decision rather than an omission:
the IDE does not reopen the last project on its own. The welcome page is what
starts a session with no argument, and the recent list is one click away on it.

## Running

`BtnRun` saves every dirty tab first — a `.form` and its `.js` travel together, and
running with either unsaved would execute something other than what is on screen —
then spawns the runtime on the project with `Exec`:

```js
this.job = Exec.Run([Application.Executable, ...this.options(), ide.project],
                    { Directory: ide.project },
                    (line) => ide.log(`${line}\n`),
                    (code) => this.finished(code));
```

### Run configurations

*Project → Run configuration* is a list of named ways to start this project, and
*Run configurations...* is where they are written. Each one holds what `Run`
could not say before: **arguments**, a **working directory**, and additions to
the **environment** — plus the two switches, strict checks and stop-on-throw.

They live in three places and none of them means two things:

| | where | versioned |
|---|---|---|
| the configurations themselves | `project.btp`'s `launch` | **yes** — what a project needs to start is the project's |
| which one is chosen | `Settings` | no — two people on one project may run different ones |
| a *suggestion* for new ones | `Settings` | no |

**The suggestion is copied, not inherited**, and that is the decision the whole
shape rests on. When a configuration is made, the two switches are copied out of
the suggestion and are the configuration's own from then on; changing the
suggestion later changes nothing that exists. It is `git init`'s pattern rather
than `git config`'s — `init.defaultBranch` seeds a new repository and never
renames anybody's branch — and `/etc/skel`'s for a new Unix account.

What it buys is the property that matters for a file a team shares: **what will
run is written down whole**, and nothing in it depends on the machine of whoever
opens it. What it costs is that changing your suggestion does not propagate, and
that is the trade taken on purpose.

It also removes a shape the alternative would have needed. A cascade resolves at
read time, so every value has to be able to say *nothing* — and a `Record` cannot:
`Field.Bool` is `{ def: false }`, so a field always says something. Copying at
creation means no value ever has to mean *ask my parent*, and every field of
`LaunchConfig` is an ordinary one.

A project that declares none is the ordinary case, and Run does for it exactly
what it always did.

### Strict checks, which are a property of the run

*Project → Strict checks while running* is a tick, and what it does is add one
argument: `bintana --strict`. Under it a control or a `Record` **refuses a
property its class or shape does not have**, so `this.Lbl.Txt = "x"` or
`row.Nmae = "x"` throws where it is written instead of doing nothing forever -- which is the half of that question
[`Live` and `Check`](#the-names-a-file-uses-checked-while-it-is-written)
cannot answer, because it needs the program to be running. The other half is
theirs and stays theirs: a handler nobody calls is a mistake no execution
reaches.

**Two things can turn it on, and they are not the same thing.** The chosen
configuration may say a run is strict: that is the project's, it is versioned,
and the whole team gets it. The tick is yours and says *strictly anyway*, on top
of whichever is chosen — so they are an `||`, and the tick only ever **adds**
strictness. A development switch that could quietly make checking *looser* than
the project asked for would be worse to have than not to have, and there is
already a way to say that: edit the configuration, which is where the project
said it.

This tick was the first caller launch configurations had -- an argument decided
here and nowhere else is exactly what one would hold, and one switch was not a
reason to build them. The arguments a project needs in order to start were the
second, and two was.

What it cost to make possible, and why a widget's own properties are now exactly
its properties, is [`notes/strict-checks.md`](https://github.com/getbintana/bintana/blob/main/docs/notes/strict-checks.md).

**The output pane is a log view, not a console**, and that is the whole of what
changed here. It ran in a `Terminal` — a real pty — for a consumer that never
typed into it, never coloured anything and never ran `less`: audited, the IDE did
two things, launch a child and show what it printed, and neither needs a pty. So
the child is `Exec`'s and the pane is a read-only `TextEditor` whose `Append`
writes at the end and scrolls there, which is what its own documentation says a
log pane wants.

Two things follow, and both are simplifications. `log()` no longer translates
`\n` to `\r\n` — a terminal is a grid of lines and wanted CRLF; a text buffer
takes the newline it is given. And `findErrorLine` no longer retries: `Exec`
calls the exit callback only once both pipes have seen EOF and `Append` puts a
line in the buffer as it arrives, so everything the child printed is in `Text` by
the time the run is reported over. It used to be ten tries thirty milliseconds
apart, because VTE digests what it is fed on its own time.

**The child's lines are batched into one append per turn**, because a program
that prints in a tight loop otherwise asked the pane for one `Append` — and one
full-buffer copy — per line. And **the pane has a ceiling**: past `LOG_MAX`
characters the oldest half goes in one cut, not a line at a time, since replacing
the buffer is O(n) and trimming per append would make a runaway child quadratic.
The running length is kept in `MainForm`, so the check does not read the buffer
it guards, and `clearLog()` resets it. Every click still reads the whole text
back to find the token under it, which is the other reason for the ceiling.

`Runner.stop()` is what the Stop button means — `if (this.job && this.job.Running)
this.job.Stop();` — and `Stop` reaches the child's whole **process group**, which
matters because the child is the runtime running somebody's program.

A real terminal is still one tab away: see [*the terminal
tab*](#the-terminal-tab).

### Run with profiling

A run that ends while the IDE is behind another application -- the program
under test, or another one -- sends a desktop notification; clicking it brings
the IDE forward. When the IDE is in front, the Output already says so. "In
front" is the IDE's window being `Focused`: `Application.ActiveForm()` stays
the IDE's own window while another application is in front. And what the run
wrote is in the project tree when it ends, as after a save.

*Project → Run with profiling* is *Run* with `--profile <file>` added, the file
in the temporary directory and not in the project: a capture is a measurement of
one run, not a file of the program. The run is otherwise the same one -- the
same configuration, arguments, directory and environment. The capture holds the
runtime's own marks: the start-up, each script loaded, each form built, each
event dispatched, each `Draw` and each `Task`, and every `Profile.Begin`/`End`,
`Mark` and `Counter` the program makes ([`Profile`](reference/globals/Profile.md)). When
the run ends the log names the file, and it opens in Sysprof, which is what reads
the format; with no Sysprof installed the path is the answer. A runtime built
without `sysprof-capture` refuses `--profile` with a sentence, and that sentence
is what the log shows.

### Preview: the form as somebody else sees it

*Form → Preview…* (`Ctrl+Shift+V`) runs **the form in the active tab on its
own**, the way a person with another desktop will see it:

| | |
|---|---|
| Language | *As written*, or one of the project's catalogues in `po/` |
| Text size | as the desktop says, 125%, 150% or 200% — what *Large Text* does |
| Theme | as the desktop says, light or dark |
| Right to left | the direction an Arabic or Hebrew desktop lays out in |

A form drawn by coordinates breaks in exactly the combinations its author never
sees: a translation a third longer, a larger text, a colour that only reads on
one theme, a `Fixed` surface that does not mirror. This is the cheapest way to
look.

**It runs the real form and draws nothing of its own**: the runtime takes the
four as options of a run — `bintana --form <Class> --text-scale 1.5 --theme
dark --rtl` with `LANGUAGE=es` — and the console shows that line. It is a child
**beside Run, not instead of it**: it neither clears the console nor takes the
Stop button, a second preview replaces the first, and closing the IDE closes it.
The chosen run configuration's arguments and environment still apply, so a
project that needs them to start still starts. What was chosen is offered again
next time.

### Tests

*File → New test…* writes `tests/<Name>Test.js` with one test that fails until
it is written — a template that passes says something untrue. *Project → Run
tests* (`Ctrl+Shift+T`) runs `bintana test --json` on the project with the
chosen run configuration, and the **Tests** page of the bottom panel fills with
a row per test: failures first, each with its message, the passing ones with
their time. The tab says how many failed. Double-click a failure to go to its
line. What the run prints that is not a result goes to Output.

*Project → Debug tests* runs the same thing under the debugger --
`bintana test --debug --json` -- so a breakpoint inside a test stops it, with
the stack, the values, the steps and the pointer's values as for the program,
and the results still arrive on the Tests page. A finished run is a Toast over
the window, or a desktop notification when the IDE is elsewhere; either says
how many passed and failed. **With the caret inside a test
method, only that test runs**: a failing test is the one being debugged, and
the other forty would only pass on the way to it.

The runtime runs the tests and the IDE reads its answer, so what the IDE shows
is what CI gets. `tests/` is not in `sources` and Check does not ask for it to
be: a normal run never loads it. See [`Test`](reference/globals/Test.md).

### From the error to the line

A traceback names a place -- `at Boom_Click (/path/Form1.js:42:30)` -- and
clicking it goes there. `LinkPattern` and VTE's `Link` event used to do that;
with an ordinary `TextEditor` it is four published properties
(`Selection`, `Line`, `Column`, `Text`), one event, and ten lines of JavaScript:

```js
LogView_MouseUp() { this.runner.followClick(); }             // MainForm

followClick() {                                              // Runner
    const view = this.ide.LogView;
    if (view.Selection !== "") return false;                 // a drag, not a click

    const link = this.linkAt(view.Line, view.Column, view.Text);
    return link ? this.clicked(link) : false;
}
```

A click in a `ReadOnly` editor **moves the insertion cursor**, so `Line` and
`Column` say where it landed and `linkAt` takes the token around that column --
the run of characters a place can be made of -- and matches `SOURCE_LINK` inside
it. Not against the whole line: `at Form_Open (/tmp/Main.js:42:9)` holds one
place, and a click at either end of that line is on neither of them.

`SOURCE_LINK` is one string for the two who need it: the click, which reads the
token back, and the scan that finds the frame a failed run died in.

Three things about the gesture, each of them measured rather than assumed (a real
pointer, on an Xvfb of its own):

- **`MouseUp` and not `Cursor`.** `Cursor` fires on the click and would have been
  the obvious handler -- but it fires on every arrow key too, so reading the log
  with the keyboard would open a file per keystroke.
- **`Selection` is the guard.** A click leaves none; a drag leaves the text it
  covered, and dragging across a place to copy it must not go there.
- **And a drag usually produces no `MouseUp` at all**, because GTK's own drag
  gesture claims the sequence -- the same trap VTE's `LinkPattern` work hit from
  the other side. That is a second line of defence and not one to lean on, which
  is why the guard is there as well.

The cursor clamps to the end of a line, which is the one case a column cannot
tell apart on its own: a click in the empty space to the right of a traceback
reads as a click on its last character. `linkAt` refuses a column past the end
for that reason, and still points at the word before a space *inside* a line,
which is where a click one pixel wide of a place lands.

Clicking one is one way in. The other is a run that ended badly,
which goes there on its own: pressing Run and being left in front of a wall of text
with the file it names one click away is what that fixes. `errorLocation()` takes
the **innermost** frame of the **last** traceback that belongs to this project -- a
traceback is printed innermost first, so the first frame naming a file of ours is
the one that threw, and what is under it is `(native)` or the runtime's. `Run`
clears the console, so anything found is from this run.

Only files of the project: a traceback runs through the runtime's own frames and
through whatever else the program read, and those are not the IDE's to open.

`findErrorLine` looks **once** and gives up quietly, which is the right answer
when the program died of something that named no line at all. It looked ten times
thirty milliseconds apart while the pane was a terminal, because VTE digests what
it is fed on its own time and the exit signal could arrive before the last of the
traceback was on screen. `Exec` and a text buffer have nothing to wait for.

## Problems, in one list

`ConsoleBox`'s third page, and **it finds nothing of its own.** Every check
behind a row already existed and already ran; none of them had anywhere to be
seen:

| What found it | Where it went before | Where it goes now |
|---|---|---|
| `TabSet.checkSyntax`, on save | a gutter mark, and a line in the log | both, an underline, and a row |
| `Strings`'s lint, on a translation pass | `Logger.Warning` | a row per warning |
| `Runner.findErrorLine`, after a failed run | the file opened at the line | that, and a row |

The gutter mark is for the file one is looking at; the panel is for the file one
is not — and it is the one that survives closing the tab and running something
else. `Logger.Warning` is worse than that: it is the terminal the IDE was
launched from, which nobody who started it from a desktop menu has. The lint has
been finding real things and telling nobody since it was written.

Prior art, and it is old: Visual Basic's *Messages*, Delphi's and Lazarus's,
Visual Studio's *Error List*, VS Code's *Problems*. All four are the same object
— a docked list of places, worst first, each row a jump — and all four sit
*under* the editor rather than beside it, because a problem is about a line and
the line is what one wants to keep looking at.

### The order, the count, and what a row does

Worst first, then by file, then by line — the order one reads a list of places
in. `Locale.Compare` for the file names, which is this project's rule everywhere
a person sees an order.

The count is **on the tab**, through `Locale.Plural`, because a panel one has to
turn to before it can say whether anything is wrong is a panel one stops turning
to. It is the one thing all four of the prior art above agree on. The label has
to be a `Label` widget and not a string: `Notebook.Tabs` replaces *every* label
with a plain one, and would take the Terminal's with it.

Activating a row goes there through **`Runner.open`**, which is already what a
click on a traceback in the log does: it refuses a file outside the project,
opens the tab, moves the cursor and takes the focus. A second way to go to a line
would be a second set of those four decisions. `Activate` and not `Select`, so
that walking the list with the arrow keys to read it does not open a file per
row — the same mistake `Cursor` would have been on the log.

### The one repair a row can apply

One kind of row carries a repair and not a suggestion: a field whose caption
sits immediately above it and has no `For`. The check writes the pair into the
finding (`Fix: { label, field }`), and the same method the command line runs
(`bintana check --fix`) is the panel's secondary-click *Fix* — disabled until a
row with one is selected, so the menu says what it is about before it opens.
There is one `Check.applyFix`, so the bytes a shell writes and the bytes the
panel writes cannot disagree.

A form open with unsaved changes is refused rather than overwritten: the pass
reads the disk, and a repair applied now would fix the old file only for the tab
to write its buffer back. Save the form first; the row is still there. After a
successful repair the open tab is brought up to the file, and the project check
runs again, which is what takes the row away.

## The names a file uses, checked while it is written

`Live`, and **it is not a live syntax check** — refusing to be one is the
design.

`TabSet.checkSyntax` runs on save and [says why](#what-a-save-says-about-the-file):
*half a line is not a syntax error, and an editor that says so while one is still
typing it is an editor nobody leaves switched on.* That argument is right, and a
debounce does not answer it: one pauses in the middle of an expression all day.

What it answers instead is a different question, and the line between the two is
exact. Measured, against a runtime built today:

| Written | What happens |
|---|---|
| `this.Lbl.HAlign = "Centre"` | `RangeError`, naming the five valid values |
| `this.Lbl.Width = "ancho"` | `RangeError`: not a number |
| `this.Lbl.Txt = "hola"` | **accepted, the label never changes, nothing ever says so** |
| `Btn_Clik() { … }` | **loaded, never called, nothing ever says so** |

**The runtime validates the value and never the name** — the assignment lands on
the widget as an ordinary JavaScript property, which is what a widget is. So the
one thing a caret-side check can be trusted with is names, and the reason is that
a name is a *finished fact* about a control the `.form` next door already
describes. Nothing is inferred, parsed or guessed.

### Where it shows

Both places, and they say different things. The gutter gets a `Warning` mark on
the line — `Error` stays the save's, so a line carrying both says both — and the
[Problems panel](#problems-in-one-list) gets a row, under the source
`names:<file>`.

The pass is put off by 400 ms on every keystroke and run on the pause; switching
tabs drops a pass that is pending, because by the time it fired it would be
reading a different file, and **closing a tab takes its rows back**. That last is
a rule and not a convenience: the check reads the *active* editor, so a row about
a file nobody has open could never be corrected — it would sit in the panel being
wrong.

Prior art: this is the shape of what Visual Basic did with `Option Explicit`, and
of what Delphi's compiler does for nothing, in a language that has no compiler to
do it. VS Code's TypeScript service does far more and needs a type system; this
needs none, because **the `.form` is the type declaration**.

## The outline, beside the code

The editor and the outline share `EditSplit`. Its divider starts at the room the tabs
have less 260 -- the outline gets a column of its own width -- and not at the
editor's width, which left the outline wider than the code and almost empty. A
divider the person dragged still wins (`Session.divider`).

`Outline`: the methods and top-level functions the file on screen declares, in
the side panel, for the tabs that never had one. A console project's `Main.js`
has `function Main()` and no class, and with methods alone its panel was empty;
a function declared inside another is not listed, and an exported one is its
`export` row, once.

That panel spoke about a *selection* — properties, events, the control tree — so
`placeContent` hid it whenever a form was not being designed, which is to say on
every code tab. Two hundred and eighty pixels of nothing, next to the one kind of
file where a list of what is in it has been standard equipment since 1991.

It holds two things now and **`Outline.place()` decides which**, because *which
half belongs there* and *what is in it* are the same question:

| The tab | The panel |
|---|---|
| a `.form` | `SideTabs`, as before |
| a `.js` | `OutlineBox` |
| a `.md`, a `.json`, nothing open | hidden |

A document tab has an editor too, so the test is the extension and not the
editor: a README has no methods to list.

**In a module** — a file that says `export` — the list also has a row
`export <name>` for each name it publishes, at the line that declares it, so the
file says what other files see. Rows stay in line order, which is what marking
the method the caret is in reads them by.

**And what a module does not export is its own here too**: completion offers a
module's private names inside that file and nowhere else, offers what the file
imports, renames a private name in its file only (and refuses a name two files
declare), and underlines a name two modules export where it is used with no
`import` — the sentence the runtime refuses to start the program with, said
while typing.

Prior art, and it is the oldest thing in this IDE: Visual Basic's **procedure
dropdown**, the pair of combos over every code window. Delphi's *Code Explorer*
and Lazarus's are the tree version; VS Code calls the panel *Outline*. All of
them answer *what is in this file, and take me there* — **without a search box**,
which is exactly what separates it from [`Ctrl+Shift+O`](#go-to-ctrlshifto-ctrll):
that one asks you to know the name already.

## Quick open, and the palette

`Ctrl+P` for a file of the project, `Ctrl+Shift+P` for a command — and they are
**one window, a character apart**. `QuickForm` opens on the files; a `>` in the
box turns it into the palette, and `Ctrl+Shift+P` is the same window with the `>`
already typed.

That is [`SymbolForm`'s rule](#go-to-ctrlshifto-ctrll) applied again: *one box and
two kinds of answer, decided by what is typed* — digits against letters there,
`>` against everything else here. A second window that looked the same and
behaved the same would be a second set of the same decisions.

Prior art: TextMate's `Cmd+T` is where a fuzzy file box came from, Sublime put a
command palette behind `Ctrl+Shift+P`, and VS Code took both and made them one
box. Visual Studio's *Quick Launch* and Delphi's *IDE Insight* are the same idea
in this family. **Gambas and VB6 have neither**, which is the gap this closes for
anybody arriving from an editor written after 2004.

### It invents no commands

The list is the IDE's own menu bar, read out of **`Form.Menus`** — the spec the
`.form` was loaded from. So a menu item added to that file appears in the palette
with nothing told to it, carrying:

- **the accelerator it declares**, written the way a person reads it
  (`<Control>r` → `Ctrl+R`) rather than the way GTK spells it;
- **the submenu it is in**, which is what tells two *Refresh*es apart — the
  project tree has one and so does git;
- **the enabled state the IDE already computes.** `refresh()` decides whether
  *Save* can be pressed; the palette asks that same menu item the same question.

A command that would refuse is shown **greyed rather than hidden**, and Enter
will not run it either — *where did Save go* is a worse answer than a row that
says why by being dim. A separator has nothing to run, a submenu is not a
command, and an item that points at an `action` has no name of its own: the three
of those here are the designer's context menu, and a palette has no selection to
act on.

Matching is `Locale.Contains`, which folds accents — this project's own answer to
*should a search for this find that*, and the reason `Facturación.js` is found by
typing `factura`. A file is matched on its whole path, so `forms/main` finds what
`main` finds and narrows it.

### Three things using it found

Each of them read as a small thing and each made the window wrong:

- **The `>` was selected, so the first keystroke ate it.** `SetFocus` on a field
  selects what is in it — right for a box one is about to retype, wrong for one
  opened with a character already in it. The caret goes after it instead
  (`Select(1, 0)`), and deleting it on purpose still switches back, because it is
  the one character that says which half this is.
- **`Go` took the first match, not the chosen row.** That is `SymbolForm`'s rule,
  and there it is invisible because nothing in that dialog leaves a selection
  behind. Here it meant walking the list with the arrows and then pressing the
  button went somewhere else. `wanted()` is the two answers in order: the row that
  is chosen when one is, otherwise the first still showing — which is what keeps
  *type three letters and press Enter* the whole gesture. `SymbolForm` has the
  same two lines now.
- **Every row drew as `…` and nothing else.** Both labels of a row had
  `Ellipsize`, which caps a label's *natural* width — that is what it is for,
  stopping a long string from stretching its container — and a `RowList` row is
  sized from what is in it. Two of them left the row nothing to divide. Measured
  at **11 pixels** wide, which is the ellipsis alone; `tests/ide` asserts the
  drawn width now, because `Text` was right the whole time.

### What `Ctrl+Shift+P` used to be

*Project settings*, which gave the key up. A reflex brought from every editor
written since Sublime has to land on the thing it means, and project settings is
still in the Project menu and in the tree's own context menu — it lost an
accelerator, not a road.

### And a `Cancel` button needs a handler

Writing this one found that [*Go to...*](#go-to-ctrlshifto-ctrll) could not be
closed with Escape **or with its own Cancel button**, and had not been able to
since it was written. Escape emits `clicked` on whichever button carries
`Cancel` and stops there — [this runtime deliberately does not close a window on
a stray keystroke](formats.md) unless the window says so — and `SymbolForm` had
no `BtnCancel_Click`. Every other dialog in this IDE has the line. Nothing
noticed, the way nothing notices a handler that is never called: which is the
same silence `Live` exists to break, one floor down.

## Checking the whole project

`Check`, *Project → Check the project*, and once on its own when a project is
opened.

[`Live`](#the-names-a-file-uses-checked-while-it-is-written) reads the file
on screen, which is one file. Most of what this language accepts in silence is
not about the file on screen at all — a `.form` loses a control because another
one has its name, a manifest lists a source that is not there, a `.js` sits on
disk that nothing loads. Those are just as wrong in a file nobody has open, and
until this nothing looked.

**Ten checks, and every one of them was measured before it was written** — by
writing it wrong on purpose and watching what the runtime did:

| Written | What happens |
|---|---|
| two controls of one name | the first is **gone**: two nodes in the file, one control on the window. A menu item and a command are bound by name too, so two of either is the same loss |
| a control named `Actions` | `this.Actions` answers the *form's* actions, so the control has no name at all. The runtime refuses such a form now -- control, menu item and command alike -- so this reports it as an **error**: the program will not start, and saying so before it is run is the whole of what is left to do about it |
| a control named `Close` | a **method** of `Form`: binding the control over it used to succeed and the form lost its own `Close()`. A control's methods are not writable now, so the runtime refuses that form too, and this is an **error** |
| a property the class lacks | applied, ignored, never mentioned |
| a `.js` `sources` does not list | never loaded; the symptom is a `ReferenceError` in another file |
| a `startup`, a `uses` or an `import` with nothing behind it | the program stops with an error and no window |
| a key nothing reads | ignored — `"format"` was in one of this repository's own examples |
| source that does not compile | refused at the first line, **in every `.js` and not only in the ones with a `.form` beside them** — a module is most of a project, and the save-time check reads the tab in front of you, so a module was read by nobody at any point and its mistake arrived as a `ReferenceError` in whichever *other* file called it |
| a handler whose control is gone | `Btn1_Click()` after `Btn1` was renamed or deleted in the designer is called by nobody. Reported when the half after the underscore is **an event some control raises** — so `save_draft` is a helper and stays quiet — and not for a name the file builds itself (`this.Btn1 =` or `"Btn1"` in it), which binds by `Name` like a declared one |
| a handler for an event nobody raises | `Form_Load()` or `Clock_Tik()` is an ordinary method that nothing calls: the form, the part, the menu item or the control has no such event. A method with that shape that the program does call -- `this.List_Refill()`, or its name in a string -- is the program's own and is not reported |
| a call to a name this language took | `setTimeout(fn, 100)` says `setTimeout is not part of this language: use Timer.After(delay, tick) — the delay comes first`. The table is the runtime's own (`Runtime.Replacements()`), built out of the rows it deletes the names with, and the check is asked of **call targets and nothing else** — a member on somebody else's object, a declaration, a key and a mention inside a string are all quiet, because a check that reports those is a check somebody switches off |
| a name nothing declares | `helpr()` or `totl = 3` compiles, loads, and is a `ReferenceError` the day that line runs. The compiler says which names a file leaves to somebody else (`Source.FreeNames`), and the check reads them against what the project and its libraries publish: `helpr is not declared anywhere: did you mean helper?`, or, for a name another module declares and does not export, `MOD_IVA is declared in Prices.js and not exported`. A use behind `typeof **The collision is asked of a bare `Form`** -- the class, through
| a control misspelt in code | `this.Labl1.Text = "hi"` beside a `Label1` compiles, loads, and is *cannot set property 'Text' of undefined* the first time the line runs. Inside a class that extends `Form`, a `this.Name.` is read against what that form can answer to -- its controls, parts, menu items and commands, what `Form` has, what the class declares, a member the project assigns anywhere (`dlg.record = …` in a dialog's `ask`), and a name the file spells in quotes -- and anything else is `Form1 has no control or member Labl1: this line fails when it runs -- did you mean Label1?`, once per name. A form that extends another form of the project is not asked, since its controls are partly that one's |
| a member that hides a control's | a component or a form declaring `Expand(key)` hides the `Expand` every control has: it works until a `.form` says `Expand: true`, which puts a value on that control and the method is gone. Said when a method meets a property, or a method takes another number of parameters -- `Grid.Expand(key) hides Component's Expand, a property every control has`. The same shape is an override and is left alone, and so is an arity the base leaves open (`[x]`, `...rest`). It is the rule `tests/api.sh` holds the runtime's own classes to |
`Widget.Member`, and not the project's `MainForm`, which would answer yes for
every control and method the IDE itself has and flag a user's `Tabs` or
`Editor`. A read-only member or a method stops the program starting; a settable
property is shadowed, the form runs, and the warning is the only thing that
will ever say so.

tops the program
starting, a shadowed method does not.

The manifest's legal keys are **`ProjectFile`'s own**: it is a `Record`, so
what a `project.btp` may hold is a list this class does not have to keep.

### What it costs

It runs no compiler and opens no file in a tab — `File.LoadJson` and `File.Load`
are the whole of it. **Measured over the largest project there is, which is this
IDE: 19 forms, 311 nodes, 54 sources, 886 KB, in 156 ms.** That is a once-per-open
cost and it is why the pass keeps one control per *type* rather than building a
fresh `Button` for every `this.Btn.Text` — though that is the smaller half of it
(176 ms down to 156); most of the time is reading 886 KB and running two regular
expressions over it, which no cache helps.

Everything it finds goes in under one source, `project`, so running it again
replaces what it said last time and touches nothing else — the rule
[every source of the panel keeps](#a-source-replaces-its-own-rows-and-nobody-elses).

## Git, and the diff before the commit

The IDE has always had a way to *run* git: the Terminal tab is a real shell in
the project's directory, and it was kept for exactly this kind of thing. What
had no home is the one thing git is for in daily work -- **seeing what is about
to be committed** -- which was `git diff` read as monochrome text with no file
list, no staging and no way back to the editor.

**The engine is the git CLI**, which is the bargain `Translations` makes with
`msgmerge` and `Exporter` with `tar`: ask `Application.HasCommand`, say the
sentence when it is missing, run the tool. A binding would be a new dependency
for something every machine with a project in git already has. `Git` is the
only thing in `ide/` that runs one, so where the worktree is disagreed with is
one file.

**Questions block, the network does not.** `rev-parse`, `status`, `branch`,
`show` and `diff` answer in milliseconds and go through `Exec.Wait`, which is
what it was written for. Anything talking to a server would go through `Exec`
into the log pane, the `Runner` mould -- and none of it is built yet.

**`status --porcelain=v1 -z`, parsed on NUL.** The human output is translated
(this IDE would read `modificado` on the machine it is written on) and the
porcelain is a documented contract. `-z` is what survives a file name with a
space or an accent in it, which in a project written in Spanish is not an edge
case. Parsing it needed a runtime fix: `Exec.Wait` stopped at the first NUL, so
one such name read fine and a *list* of them read as one entry.

**A rename is still a record with two columns.** With `-z` a rename carries its
old name as the next record, and the parse used to consume it and file the path
as staged -- so `RM`, renamed in the index and edited since, had its edit on
neither side of the Changes window and could not be staged or discarded. The old
name is consumed and the two letters are then read like any other record's: the
rename staged, the edit unstaged, as `git status` shows it.

**The tree says what changed, the status bar says where you are.** A row gets
`name [M]` through `SetText`, put on after the rows exist -- the tree's job is
to say what the project holds and git's to say what has changed about it, and
only one of those costs a child process. A form's two files are one row, and
either of them changing changes the form. The branch and the counts join
`LblStatus` on the end of what it was already saying, because the bar is one
sentence about where you are and a branch is part of that.

Asking again is explicit (`Ctrl+Shift+G`) and never on a timer: a repository
changes because somebody did something, and a tree that redrew itself every few
seconds would move under the pointer.

### The Changes window

`Ctrl+Shift+D`, and a window of its own rather than a tab -- one raised rather
than stacked, which is `SearchForm`'s argument again: the point of reading a
diff is to go back to the code behind it. Two windows over one repository would
answer differently the moment one of them staged something.

The left switcher is the two questions: **Not staged** is what you have not put
in yet and **Staged** is what you have. Which is also where each half of the
diff comes from:

| | before | after |
|---|---|---|
| Not staged | the index (`git show :path`) | the file on disk |
| Staged | the last commit (`HEAD:path`) | the index |

**Side by side is the view that answers the question.** A unified hunk is a
format for sending a change somewhere; two panes in the file's own language are
how a person reads what they are about to commit. The unified tab is the net
underneath -- a rename, a binary, a file too big to put in two buffers -- where
saying so beats filling the panes with something unreadable. `diff` costs
nothing to highlight: it is a GtkSourceView id the machine already has.

**The diff shows on `Select` and not on `Activate`**, which is the opposite of
the project tree's rule and for the opposite reason. In the tree, selection
walks with the arrow keys and opening a file per row walked through would be
unusable. Here there is nothing to open: the panes *are* the answer, and a list
where one had to double click to see anything would make reading eight files
eight double clicks. Double clicking opens the file in the IDE behind, which is
where a diff is usually read on the way to.

**Staging is per file**, on purpose. Per-hunk staging needs a hunk parser and
`git apply --cached`, which is a second feature wearing the first one's name.
What would trigger it is file-level proving too coarse in use -- said by
somebody using it, not guessed here.

**Discard asks, and says which sentence it means.** It is the one thing here
with no undo, and it sits one button over from something harmless. An untracked
file is not restored but *deleted* -- `git restore` has nothing to restore it
from -- which is a different sentence and is said as one. A new file goes to the
desktop's trash where there is one, as every delete in the IDE does, and an
untracked **folder** -- which the porcelain names as one row, `?? d/` -- goes
whole; it used to reach `File.Delete`, which takes only an empty directory, and
throw after the restore beside it had already run. Git is asked what each file is
when the question is put and again at the answer, so a commit made from a terminal
is not a new file to delete; one that changed in between is left alone, and that,
or a file git refuses to restore, is said in a window. Whatever happens, the
window and the page refresh afterwards.

*Delete from project* is the same rule from the file tree: to the trash, and on a
filesystem with none (a share, a stick, a tmpfs) **a second question** --
*delete permanently?* -- rather than the `File.Delete` it used to fall through
to without a word. A delete that then fails is said in a dialog, not thrown.

**Every path is handed to git as a path.** `--` stops a file called `-f` being a
flag and does nothing about `[`, `*` or `?`, which git still reads as a glob: so
discarding `data[1].json` also restored `data1.json`. Every invocation passes
`--literal-pathspecs`, since every path the IDE hands git is one git named; the
`-- .` that scopes a listing to the project means the same read literally.

**A project need not be the root of its repository**, and that is not a detail:
`examples/clients` lives inside this one. git names a file from the root of the
*repository* and the IDE names it from the root of the *project*, so `Git`
keeps git's own answer to *where am I* and translates every path across that
boundary -- and every listing is scoped to the project with `-- .`, because a
repository can hold more than one thing and the panel must not offer to stage
somebody else's folder. What is committed is still whatever is staged, which is
git's rule and not something an IDE gets to narrow.

**And the panes are a diff, not two files.** The lines that changed are painted
-- green where something was added, red where something was taken away -- and the
two columns are **padded so they face each other**: an added line on the right has
a dim band opposite it on the left, so the pair stays level and the locked
scrolling keeps showing the same place. Without that padding the columns drift
apart at the first change and everything below it is compared against the wrong
line.

**The diff is git's own**, parsed out of the unified output that is already in
the tab beside it ([`Diff`](https://github.com/getbintana/bintana/blob/main/ide/modules/Diff.js)). Nothing here computes
one: a second opinion about the same two files would be a second opinion, and an
expensive one -- the pair can be four thousand lines and a table of that is
sixteen million cells. Where git offers no diff at all -- a file it has never been
told about -- the whole of it is shown as added, which is what it is.

The painting is `SourceEditor.Mark`, which grew three kinds for it: `Added`,
`Removed` and `Gap`. That is the one rule again -- what the IDE needed is a
capability every application has now, and a tint blended over the theme rather
than a colour, so it is right in a light scheme and in a dark one.

### The Changes page, beside the tree

The *Changes* window is where a diff is **read**; it is not a place to live. It
covers the editor, and three small commits over an afternoon meant opening and
closing it three times. So the same list also sits where the project tree is, as
the third entry of the side bar's chooser -- *Project*, *Files*, *Changes* --
because they all answer the same question, *what is on the left*, and a second
chooser stacked over one column is the shape that makes people hunt.

What is in it is a small commit and nothing else: the changed files as a **tree
of two branches** -- *versioned* and *unversioned*, the files the last commit
has and the ones it does not -- a **tick per file**, a multiline message box and
one button. **A tick is whether the file is in the index**: ticking runs
`git add`, unticking `git restore --staged`, and *Commit* commits what is
ticked, because what is ticked is what is staged. **A tick is not a commit**: a
new file waits under *unversioned* while it is ticked and crosses only when the
commit puts it in the repository. A file that is **both** -- staged and then
edited again -- keeps one row: it lives under *versioned* and the state column
spells git's own two letters, `MM`, part in the next commit and part not.

**A directory git has never seen shows the files inside it**, one row each
(`git status -uall`), so every one of them can be ticked, opened or ignored --
a folder is not a row anybody can do anything with.

**The list and the commit box are a pane**: the divider between them is dragged
like any other in the window, and the box keeps the height it was left at --
the next run opens with it (`Session`'s dividers, the same file the console's
height lives in). The list takes whatever is left, and the room the box is
given goes into the message, which is the control that expands -- a message
with a body is written in a box the person sized, under its own header.

**The header is a header**: it wears the theme's `heading`, and its tick takes
the whole branch in or out — ticking *Versioned* stages every file under it.
There is no third state in a box, so a branch that is only half in reads as
unchecked and one click puts it all in.

- **Double click** opens the *Changes* window on that file. A diff in a
  260-pixel column would be a worse answer than the one that already exists.
- **The row's menu** -- *Show the diff*, *Open the file*, *Discard changes...*,
  *Add to .gitignore*, *Stage everything*, *Changes window...* -- is the same
  commands the window's buttons press, and literally so: they are `Git`'s
  methods, so *discard* has one spelling and one set of guards wherever it is
  pressed. *Add to .gitignore* is offered for a file git has never been told
  about and written into **the project's own `.gitignore`** (made if there is
  none), anchored and with the glob characters escaped: `data[1].json` written
  as itself would take `data1.json` with it, and a root file written without
  the leading `/` would take every file of that name below it. An entry for a
  file git already tracks would change nothing, so the item is not offered
  there.
- **The button commits.** The box is a text editor, so Enter is a newline and a
  message with a body is written where the commit is made. There is no
  Ctrl+Enter here: a `GtkTextView` keeps Return for itself -- measured, with the
  plain key and with Ctrl -- so neither a handler nor a control's `Shortcut`
  hears it while the box has the focus. What gets committed is **what is
  staged**, never what is selected -- a button that quietly staged something
  first would make *Commit* mean two different things depending on where the
  pointer had been. **A successful commit empties the box and says so with a
  Toast**; the list below is the other half of the answer.
- *Discard* is the one command here with no undo, so it asks, by count, and says
  *deleted* rather than *restored* about a file git has never been told about --
  because that is what happens to it.

An empty tree says **which** kind of empty it is: *nothing has changed* is not
the same news as *this project is not in a git repository*, and a blank
rectangle is what an empty list must never be.

**And the first commit of a project works**, which is the state the plain
`restore --staged` cannot unstage in: with no `HEAD` to restore from, taking a
file back out of the index is `git rm --cached`, and `Git.unstage` picks by
asking whether the branch has a commit (`git rev-parse --verify -q HEAD`). The
file stays on disk either way; what goes is its place in the next commit.

Prior art: this is Android Studio's *Commit* tool window, IntelliJ's commit tree
-- whose checkboxes are the same gesture -- and Visual Studio's *Git Changes*
pane: a list of changed files and a message box docked beside the project tree
rather than floating over it.

**Saving is what changes the list**, so a save refreshes it -- along with the
tree's `[M]` and the counts in the status bar, which all come out of one
`git status`. Deliberately not the whole of *Refresh status*: the branch, the
remotes and how far ahead you are cannot change because a buffer was written, and
a save is not the place to spend four child processes.

### The Data page, beside the tree

A project that keeps its clients in SQLite, or on a server through ODBC, was developed without the IDE
knowing the schema: the only way to see a table was to run the program and read
the error. The **Data** view is the fourth page of the side bar, and the same
page name in the bottom panel is its console.

**Where a database is comes from the project.** Three things name one: a
`.conn` file (`{ "kind": "sqlite", "path": "data/clients.db" }`, or
`{ "kind": "odbc", "connection": "DSN=Ventas", "user": "billing",
"password_env": "VENTAS_DB_PASSWORD" }`, a *Connections* category of the
project tree, written and edited by [its own dialog](#a-connection-edited)), a
form's `Connection` part with its `Path` or its `Driver: "Odbc"` and
`ConnectionString`, and a `.db`/`.sqlite` file left in the tree. The path --
or the connection string with its user -- is the identity, so a `.conn` and a
form that name the same database are one entry, and the models of every form
are gathered onto it. **An ODBC password is never in the project**: a `.conn`
names the environment variable that holds it, read by the IDE and by the
program alike, and a form's part sets it in code, which the IDE cannot run --
so such a part opens in the IDE only when its DSN carries the password. **A database that is not there
yet is shown as not created**, and looking at it does not create it: a schema
browser that writes is not a browser. **A statement run from the console does
create it** -- folder and file -- since that is an order to write and not a
look, and it is how a new project makes its first table; a query on a file
that is not there is refused.

**The tree is the runtime's answer.** `Tables()` of `Database.Sqlite(path)` or
`Database.Odbc(connection)` is the list, `Columns(table)` gives `{ Name, Type, Required, Key }` for each, and the
connection is closed again when the tree is built. A model whose table has not
been created is listed by name -- that is the state a first run is in -- and a
record's fields come from the project's `.record` files through `Binding`, the
same answer the designer's `Record` and `DataField` rows read.

**Double-clicking a table previews it**, and a column previews that column:
the SQL appears in the console (`SELECT * FROM "clients" LIMIT 200`) and its
rows in the table below. The console is a `SourceEditor` with SQL highlighting
over a `TableView`; `SELECT`, `PRAGMA`, `EXPLAIN` and `WITH` go through
`Query`, everything else through `Execute`, whose answer is what changed. Over
ODBC a select is read a row at a time and stops at what the table shows, and an
engine with no `LIMIT` (SQL Server) previews with a bare `SELECT`.
**The connection is the console's and is closed after each run** -- this is a
window onto a file, not the application's session.

**The console keeps what it ran, copies a query and exports the answer.**
*History*, beside *Run*, holds the last twenty statements (newest first) and
selecting one puts it back in the box without running it, so a statement can be
changed before it is tried again. *Copy*, on the schema bar, puts the selected
table's or column's `SELECT` on the clipboard -- the same query the preview
builds, quotes and `LIMIT` included. *Export* writes the rows the query answered as CSV
(`File.SaveCsv`, header first), all of them and not only the page the table shows,
and is on only while there are rows; it asks for a file with `rows.csv`
suggested. A write that fails -- a folder that is not there, a path without
permission -- is a line in the console saying what the filesystem answered,
not a traceback: the chooser's callback runs inside a signal, where an
uncaught error would reach nobody. None of the three opens a connection: they
act on what the console already has.

#### A connection, edited

*File > New connection...* writes a `.conn`, and *Edit connection...* on the
project tree's menu opens one -- the double click stays the Data view's, since
looking at a database is what a connection is opened for. The dialog
(`ConnectionForm`) asks the kind -- an SQLite file, or a server through ODBC.
A file is where it is, relative to the project so it travels with it -- or
absolute for a database outside it -- with a chooser on the field. A server is
its driver's connection string, a user, and
the environment variable its password is in; a connection string with a `PWD`
in it is refused, and *Connect* asks the server now and says what it answered
(*Connected to PostgreSQL 16.0: 3 tables*, or the driver's refusal with its
SQLSTATE) -- the dialog never connects on a keystroke. **Under the fields it says what the path leads to**, asked of
SQLite: *a database with 3 tables*, *not created yet* -- and looking does not
create it; the program creates its database the first time it opens it -- or
why SQLite will not open it, and whether the file is outside the project.

A new connection is written **at the top of the project**, beside
`project.btp`, because that is where a form's `Source` looks for
`<name>.conn`; and its name takes **no dot**, because `sales.clients` is split
at the first one. A name another `.conn` already has is refused. Renaming one is
the tree's *Rename*, like any other file. OK keeps the keys the dialog does not
show, so a `.conn` that says more than the dialog knows is not written back
smaller.

What the page does not do is as deliberate as what it does: it does not edit
rows, does not write a schema, and does not create a database. Those are the
application's acts, and an IDE that performed them behind the program's back
would be a second program with the same file.

### Branches, and the history

*Git → Branch* is the branches as a menu, the one you are standing on marked
with the same bullet the Form menu marks a written handler with -- it is the
same kind of fact, *this one of the ones offered* -- and choosing another one
switches. It stays in the list, because a list that dropped it would make
*where am I* a question with no answer on screen. *Delete branch* is the other
list and never holds the current one: git refuses that anyway, and offering it
is offering an error.

**Switching saves first and asks second.** Saving is the Run and Export
precedent -- never operate on something other than what is on screen -- and the
question comes when git says there is something uncommitted, because a switch
can refuse halfway and leave the worktree spread across two branches. What
happens to the open files afterwards is nobody's special case: each tab watches
its own file, and the reload bar is what a file changing underneath already
looks like.

**`switch` and not `checkout`.** They overlap, and the overlap is the problem:
`git checkout <name>` moves to a branch *or* throws away a file's changes
depending on what the name turns out to be, which is the ambiguity `switch` and
`restore` were split out to end. A branch name that is also a path is not
hypothetical in a project whose folders are called `forms` and `modules`.

**Deleting uses `-d` and never `-D`**, so git refuses a branch whose commits are
on no other. Offering a force would be offering to ignore the one check that
matters; the refusal is shown, and somebody who means it has the Terminal tab.

*History* (`Ctrl+Shift+H`) is a window of its own and deliberately not a page of
*Changes*: that window is about the change you are **making** -- it stages, it
discards, it commits -- and this one is about changes that are over. Putting a
read-only history behind those buttons would make every one of them ask *does
this apply here*.

Three panes, in the order the question is asked: which commit, then which of its
files, then what it did to that file. The last is the same side-by-side pair the
Changes window has, between `sha^` and `sha` -- a file the commit *added* has no
version before it, which is the empty pane and is exactly what "added" means.
Double clicking a file opens **the version in the worktree**, not the one in the
commit: history is read on the way to changing something, and a read-only buffer
of an old version is not what anybody wanted to edit.

### The remotes

*Fetch*, *Pull* and *Push* are the only git here that is not a question answered
in milliseconds, so they are the only git here that does not block: an `Exec`
into the log pane, the same mould *Run* uses, with the IDE usable while they take
as long as the network does and the **Stop button reaching them** -- and reaching
the whole process group, since git spawns ssh and ssh is the one actually
waiting. One at a time: a second *Fetch* while the first is running is refused
rather than queued, and the menu is off while one is in flight so the refusal is
not something you can press.

**Pull saves first** -- the Run and Export precedent again -- and is `--ff-only`,
so a pull that would need a merge stops and says so instead of opening an editor
for a merge message inside a child nobody is looking at. **Push carries
`--set-upstream` on a branch that follows nothing**, because the alternative is
git refusing with an instruction to re-run the command with that flag, which is a
computer asking a person to retype what it already knows. **Which remote is the
repository's**: it used to be `origin` whatever the remotes were called, so a
clone whose remote was `upstream` could not push at all and a repository with two
pushed to the first by accident. A branch that follows something pushes plainly;
one remote is used; several is a question (`AskForm`, naming them). The remotes
are asked when *Push* is pressed and never in `refresh()`.

The status bar grows git's own arrows once the branch follows one: `↑2` is two
commits made here and not pushed, `↓1` one fetched and not merged. They count
what was **last fetched** and never go to the network -- a number that did would
put the status bar behind a round trip on every keystroke -- so *Fetch* is what
makes them current, which is what *Fetch* means everywhere else too.

**None of them can ask for a password.** A remote that wants one and finds no
credential helper would reach for an askpass program -- a window opening out of
the IDE -- or sit on a prompt in a child with no terminal to show it, with Stop
as the only way out and nothing on screen saying why. `GIT_TERMINAL_PROMPT=0`
and `SSH_ASKPASS_REQUIRE=never` make it fail fast and say so instead, in a line
in the log; a configured helper still answers, because a helper is not a prompt.
Somebody who has to answer like a person has the Terminal tab, which is where
that has always been.

*Clone a repository...* is the one git command that runs where there is **no
project**, which is how somebody with an empty IDE gets one. It asks twice --
where from, then where to with the desktop's own folder chooser -- works out the
name git would give it so it can say *that is already there* before anything
runs, and opens what lands as a project. A clone of something that is not a
Bintana project opens too, and says it has no `project.btp`, which is a sentence
the IDE already had.

### What git does not do

The plan is [plans/git-plan.md](https://github.com/getbintana/bintana/blob/main/docs/plans/git-plan.md), and all seven of its stages
are here: status, the viewer, staging and committing, branches and the history,
and the remotes. `git init` is here because a project without a repository is the
one case where a menu full of disabled items is a dead end. What is deliberately
not here is merging and rebasing: both are conversations with conflicts, and the
Terminal tab is a real shell in the project's directory. A pull that cannot
fast-forward therefore stops with a line in the log and a job for the shell —
which is the cost of that decision, said rather than left to be found out.

**Staging is per file**, and says so in the viewer: per hunk needs a hunk parser
and `git apply --cached`, and a file with one line you do not want is edited
before it is staged.

## Debugging

*Debug* (`Ctrl+F9`) runs the project the way *Run* does and stops it where you
said. What does the stopping is the runtime (`bintana --debug`, and
`runtime/src/bta_debug.c`); what is here talks to it and draws what it says.
The design, the measurements and what was refused are in
[plans/debug-plan.md](https://github.com/getbintana/bintana/blob/main/docs/plans/debug-plan.md).

| | |
|---|---|
| `F9` | toggle a breakpoint on the caret's line |
| `Ctrl+F9` | **Debug**, and **Continue** once it is stopped |
| `Ctrl+F8` | pause a program that is running |
| `F8` / `Shift+F8` / `Ctrl+Shift+F8` | step into, over, out |
| `Ctrl+F10` | run to the cursor, from a stop |

**And the same commands are buttons over the Debug page** -- Debug/Continue,
Pause, the three steps, Run to cursor and Stop -- because whoever comes from a
debugger with a toolbar looks for them there before looking in a menu. They are
`Action`s, so the menu item, the key and the button are one command each and
grey out together: a step is offered in all three places exactly while the
program is stopped. Stop is the toolbar's own Stop, the same command, since
there is one child to end whichever button started it.

**A condition or a log message is one dialog, on the breakpoint under the
caret.** *Debug → Breakpoint...* opens it; `Clear` is a third answer -- neither,
and the breakpoint stays. The runtime's `when` has evaluated in the frame since
conditions were built, and what the IDE owed it was the way in; the same dialog
writes a **logpoint**'s message, which the runtime evaluates the way a watch is,
sends as a line of the run and **does not stop on** -- so a breakpoint inside a
loop records every turn and holds none. Both settings, and the hit
count, travel with the breakpoint when the runtime moves it to a line that can
stop and when lines are typed or deleted above it, and both are read
back from the mark's tooltip, since one mark kind is one picture.

**Run to cursor is a one-shot breakpoint.** It is armed on the caret's line and
takes itself out when it is reached, which is what makes a loop below it stop
once rather than every pass; a second one replaces the first, because a second
one means the caret moved. It is offered while a session is on -- stopped or
running freely, both -- because there has to be a program for the line to be
reached by.

*Debug → Stop where something is thrown* is a switch, and it is **every** throw
and not only the uncaught ones: whether something above will catch it is not a
question the engine can answer at the moment it is raised. Which is what one
wants it for anyway -- catching the throw that should not be happening -- and
stopping at the `catch` instead would be useless, because by then the frames
that built the failure are gone.

**The keys are Visual Basic's**, which is the lineage this project claims, and
`F9` for a breakpoint is also Gambas's, Delphi's, Lazarus's, Visual Studio's and
VS Code's. *Run* gave it up and is `F5`, Visual Basic's *Start*, with `Ctrl+R`
beside it: `F9` meaning *run* was this IDE's alone, and `F9` meaning
*breakpoint* is what everybody who arrives here already knows. `F5` used to be
*Refresh*, the one key of the set that was not VB's -- pressed by habit on a
first project it re-listed the files and ran nothing -- and *Refresh* is on the
toolbar and the File menu now with no key of its own.

**The gutter mark is the state.** `SourceEditor.Mark` has had a `Bookmark` kind
since it was written, and its reference page says in as many words that a
breakpoint is what it is for. So there is no second list beside the marks to
disagree with them; what a file that is closed keeps is its lines, put back on
the editor that opens next. **An open tab is read live**, though: GtkSourceView
moves a mark when text is inserted above it, so the lines the editor carries are
the truth and the map is only the closed file's. Reading the map for an open tab
armed the line the file had when it was last remembered, and a file edited since
had moved them. A tab being closed writes its lines down first, and a rename
moves the map's entry with the file.

**A breakpoint can move, and says so.** QuickJS emits a line-number entry where
the line *changes*, so two statements it runs together share one -- `let total =
0;` right under `function Main() {` has none of its own and can never stop. A
mark beside a line like that is a lie the programmer then acts on, so the
runtime answers where it really landed and the mark follows, with a line in the
log saying what moved and why. It is what every editor does with a click on a
blank line. **It stays in its function**: one on a closing brace goes back to
that function's last line that can stop, not forward into the next function,
and one past the last line of the file that can stop is taken off, with a line
in the log saying so.

**Breakpoints go down before the program runs.** `--debug` stops the runtime
after the globals are installed and before a line of the project is read, and
waits; the IDE arms everything there and then says *continue*. A breakpoint
armed after the program had started would miss whatever it had already gone
past.

**The panel is the stack and the values**, on a page of the bottom notebook
beside *Output*. Choosing a frame goes to its line and shows **that frame's**
arguments and variables -- arguments in bold, because which names came in and
which the body made is the first thing anyone wants from such a list. The values
are text the child rendered: a live object is not serialisable in general, and a
debugger that could not show one would be useless exactly where it matters. An
object is rendered **by what is in it** -- `{ nombre: "Ana", saldo: 31 }`, one
level and a handful of fields -- because `[object Object]` is what a debugger
shows when it has given up.

**And a value with fields in it opens.** A triangle beside the row opens it onto
its fields, a level in, each of which opens in turn -- `client`, then
`client.address`, then `client.address.city`. An array opens onto its first 200
items and counts the rest. What is open stays open as the program is stepped,
and is asked again at every stop, since what is inside a value is the
program's and has moved on. A watch that holds an object opens the same way.
Each row is reached by an expression the runtime evaluates where the frame
stands, exactly as a watch is, so the panel never shows a value from a stop
that is over.

**And a field can stop the program when it changes.** Activate a field that
has nothing inside it -- `client.balance` -- and it wears a dot: the next time
the program writes a *different* value into it, it stops **on the line that
wrote it**, in the function that did, and the log says what it was and what it
is. Activating it again takes the watch off. It watches that object, the one
`client` was when you asked, not whatever `client` names later -- which is what
a watchpoint is in every debugger. A field the object only inherits, one that
is a getter and one that cannot be redefined are refused, with the reason in
the log. The program pays nothing for it anywhere but at that field.

**And the box under it asks.** An expression typed there is answered where the
program is standing, in the frame that is chosen; the answer goes to the log,
the way Visual Basic's immediate window keeps a conversation rather than one
label. *Watch* keeps the expression and asks it again at **every** stop, and the
watches sit above the frame's own values in the same list -- one list, because
they answer the same question, and a panel this tall cannot afford a second
heading. Activating a watch takes it off; activating a value offers to change
it, and the new one is an *expression*, so `n + 1` and `this.Ok` work and not
only literals.

**What the box can name is exactly what the list shows**, and that is not a
coincidence. The obvious way to evaluate in a frame is a *direct* eval -- the
one that sees an enclosing scope -- and it reaches arguments and `var`s and
stops there, because QuickJS compiles one against a lexical scope index the
compiler wrote into each `OP_eval` and there is no such number for an arbitrary
line. In a language where almost everything is `let`, a box that could read `n`
and not `total` is not an immediate window. So the runtime compiles the
expression as a function of the frame's own names and calls it with the frame's
own values: the panel and the box cannot disagree about what is in scope.

**And the pointer asks too.** While the program is stopped, resting the pointer
on a name in the editor -- `total`, `client.address.city`, `this.Ok.Text` --
asks it where the chosen frame stands and shows `name = value` in the tooltip,
the way Visual Basic and Delphi show a variable under the mouse. It is the same
question as the box, answered to the pointer instead of the log. A word the
frame cannot answer -- a keyword, a name that is not in scope there -- shows
what it is, as it does with nothing running, and moving away before the answer
comes drops it.

**A breakpoint can carry a condition**, evaluated in the frame before the stop
is reported -- so a breakpoint inside a loop stops on the turn that matters
instead of on all of them. One whose condition is broken does **not** stop: that
is a line in the log, not a stop on every pass. The dialog writes it, the arm
command carries it, and a setting changed on a running program is taken to the
runtime as a fresh breakpoint, since the protocol has no *change a breakpoint*.

**And one can carry a message instead of stopping.** A logpoint's text is an
expression, evaluated where the program is standing, printed as
`file:line: value` in the output pane and not answered with a stop -- the
program is still going, so it is a line of the run and not a row of the values
panel. An expression that throws records its message and carries on, the same
rule a broken condition follows.

**And one can say which pass it stops on.** The dialog's third field is a hit
count in the words Visual Studio taught everybody: `5` (or `== 5`) stops on the
fifth pass only, `>= 5` on the fifth and every one after, `% 10` on every tenth.
A pass is one the condition let through, so `i % 2 === 0` with `== 3` is the
third even turn; and the count decides for a logpoint as for a stop, so `% 100`
on a message is a sample of a long loop. The stop says which pass it is
(*Stopped on pass 9.*), and a count that is not one of the three is refused in
the dialog, beside the field, instead of reaching the runtime as a breakpoint
that comes off.

**A breakpoint inside a `Task` stops the task, not the window.** The worker
stops on its own thread and the stack, the values, the box, the pointer and the
steps are about it -- *Call stack: task Sum* says whose -- while the window keeps
running. A breakpoint in the window's code reached meanwhile waits its turn and
stops after the task is continued. *Pause* reaches a task too -- pressed while
the window waits and a task spins, it is the task that stops -- and a field of a
task's object can be watched like any other, stopping the task where it changes.

**Edit and continue, a member at a time.** A method, getter, setter or static
saved while the program runs under the debugger is put on the running class,
and **the next call runs it** -- a handler edited and saved answers the next
click with the new code. What is already running does not change: a call in
progress finishes with the code it started with (said when the program is
stopped inside it), and a function already made -- an arrow handed to a timer --
is the function it was. What a running program cannot take is said on its line
in Problems and the tab turns italic until the program is started again: a
field, the constructor, a class's heading or top-level code; a method using a
private field (`#x`); one using a name its module keeps to itself; a class its
module does not export.

**Every breakpoint is on one page, and one can be switched off.** *Breakpoints*,
beside *Debug* in the bottom panel, lists them all -- file and line, condition,
pass, message, and how many times each has been passed in this run (asked at
every stop, and kept readable after the run until the next one starts). The
tick switches one off without losing it: the gutter shows it **hollow** (the
editor's `Inactive` mark, which moves with the editing like any mark), its
condition, message and count stay, and the runtime is simply not told of it.
A double click goes to its line; the bar removes the chosen one, switches all of
them off or back on, or removes them all. F9 on a breakpoint, on or off, takes
it away.

**Breakpoints and watches are the project's, and they are remembered.** They
are kept with the project's session -- the open tabs and their lines -- in the
person's settings and never in the project, for the reason the session already
gives: where *I* stop is not part of what is handed to somebody else. Opening a
project puts its own back before its tabs reopen, and forgets the last
project's: before, a project opened after another inherited its breakpoints by
relative path, so `Main.js:12` of one armed in the other's `Main.js`.

**One Stop for both.** Whichever of *Run* and *Debug* started a child, the Stop
button is what ends it -- a second button for *stop the one being debugged*
would be a second answer to a question that has one.

### What it cannot do yet

- **A program being debugged runs two to four times slower** than one that is
  run: the runtime is asked at every new line whether to stop. A program run
  with *Run* pays nothing for the debugger existing.
- **A loop written entirely on one line stops once.** `for (let i = 0; i < 3;
  i++) total += i;` never leaves its line, and what the debugger watches is the
  line changing. Telling those apart wants the pc rather than the line.

## The terminal tab

`ConsoleBox`'s second page, and the only real `Terminal` left in the IDE. The
output pane above it is a log view because showing what a child printed needs no
pty; this one is Linux's actual terminal -- git, a service, a file to move -- and
it is why `Terminal` was not removed when the console stopped being one.

Three decisions, and each of them is a line of code:

- **It exists only where a child can be run in it.** `buildTerminal` asks
  `Widget.Available("Terminal")` and returns if the answer is no, so a runtime
  built without a terminal backend has a bottom panel of one page and no tab promising something
  that would refuse. Asked of the *class* rather than of a control, because
  building one to ask would be building the thing the answer says not to build.
- **The shell starts when the page is first looked at**, not when the IDE opens:
  a terminal nobody has turned to is a child process nobody asked for, started in
  whatever directory the IDE happened to be launched from. `ConsoleBox_Switch`
  runs `Environment.Get("SHELL") || "/bin/sh"` in the project's directory --
  which is the whole point of it being here -- or in the user's home when there
  is no project open.
- **And leaving asks it to end.** `stopShell()` sends SIGTERM (reaching the whole
  process group) on the way out, and every way out of the IDE owes it —
  `leaving()` is that list and both doors pass through it: `Form_Close` when
  there is nothing to ask, and `quit()` from the answer when there was. It is **not** what ends an interactive shell --
  bash ignores SIGTERM -- and what does is the pty being closed, which hangs up
  its foreground process group the way closing a terminal window always has.
  Measured: nothing is left behind. So the signal is for everything that does
  honour it, and there is deliberately no `Kill()` behind it, because what is in
  the terminal may be a build or an editor.

The control is called `Shell` and not `Terminal`, because `Terminal` is the
class: a field of that name in `MainForm.js` would read as the class in every
line that mentioned it. What the user sees is the tab, and the tab says Terminal.

Two shapes of failure, and one entry point each. A **load error** -- a syntax error,
a class that will not compile -- prints and exits non-zero, and that is the jump. An
**uncaught error in a handler** shows its error window and the program keeps running, so
there is no exit to notice: that one is the click.

## Renaming, which is refactoring

**Two renames, and they used to share a name.** `renameSelectedFile` is what F2, the
File menu and the tree's menu mean; `renameSelectedControl` is what the canvas's own
menu means. Both were called `renameSelected`, four hundred lines apart in the same
class — so the later definition won, F2 renamed a *control*, and the file rename was
unreachable code. Nothing said so: every assertion about renaming calls `renameForm`
directly, so the suite never went through a menu. `tests/ide` now drives that item,
and the prompt is kept as `ide.renamePrompt` so it can.


Renaming a form (`F2`) moves **both** files, rewrites the class name inside the
`.js`, and updates `sources` and `startup` in `project.btp`. Moving only the
`.form` would leave the runtime looking for a `<Class>.form` that no longer exists.

**It is the class that is renamed and not the word.** A form is often called what its
table is, so `"SELECT * FROM Cust"`, a label, `row.Cust` and the key of `{ Cust: id }`
stay as they are: [the compiler says](#shiftf12-and-the-rename) which uses are the
class. The lines where a string or a comment still says the old name are listed in the
output, since one of them may mean the form. A `.js` that does not compile, or that
uses the new name for something else, refuses the rename before anything is written.

**A handler is the control's name and one of its events, and nothing longer.**
Renaming `Btn` carries `Btn_Click` and leaves `Btn_Ok_Click` -- the handler of a
control called `Btn_Ok` -- where it is; the pattern used to be `Btn_(\w+)`, and
`\w` takes the underscore. The same rule answers *is this name free*: `Btn_Ok`'s
handlers do not make `Btn` taken.

**A form open in a tab behind another is rewritten with the file.** A rename, a
tidy into folders and a class renamed that the form places all rewrite `.form`
files the IDE may have open; the tab's own designer is what saves, and it used to
keep the old tree, class and path, so saving that tab wrote the old file back.
A tab not on screen is marked and its designer reloads when it is shown; one with
unsaved work gets the retype on top of that work and stays unsaved.

References from *other* files are deliberately **not** rewritten: the IDE lists
which files still name the old class and leaves them alone, rather than blindly
editing someone else's code.

**A third rename is not a file's.** A class, a top-level function or a method is
moved by [Shift+F12's rename](#shiftf12-and-the-rename), which rewrites every
reference it can attribute and refuses the rest -- the same search shown in the
list, asked to write.

### Deleting a control, and the code it leaves

Renaming a control carries its handlers along. **Deleting one keeps them and
takes the name out of circulation instead**, which is the pair that makes either
half safe:

- the `.js` is not touched, because those handlers are the user's code and a
  Delete is not a request to lose it. Undo brings the control back and finds
  them where it left them.
- and `uniqueName` treats a name the code still answers for as **taken**. It
  used to count up over the *live* controls only, so deleting `Button1` and
  drawing another button handed `Button1` straight back — and the new control
  silently ran whatever `Button1_Click` still did. A control that already does
  something, with nothing anywhere saying why.

The evidence lives in the file rather than in a counter, which is what makes it
survive closing the project: a counter would hand `Button1` back the next
morning. And the console names what stayed and where, because dead code nobody
knows about is exactly how the two halves met.

Reclaiming the old code deliberately is a **rename** — the gesture that says
*this control is that one* — and renaming already carries handlers along.

`FormFiles.handlersIn(source, name)` is the reader both halves use, and it asks
`Source.Symbols`: a method of the class counts and a `this.Button1_Click()`
in a call does not — a mention is not an answer.

Renaming a control from the property grid carries its handlers along in the `.js`,
with two precise patterns instead of a global replace:

```
this.Button1        ->  this.BtnSave        (access to the control)
Button1_Click(...)  ->  BtnSave_Click(...)  (handler, declared or called)
```

Since `_` counts as a word character, the first pattern does not tread on the
handlers, and neither touches a `Button10` that merely shares a prefix.

This is the one edit that is **not undoable**: the `.js` is rewritten on disk, and
undo only reverts the widget tree — it would put the old name back in the `.form`
while leaving the code with the new one, which is exactly the silent breakage the
feature exists to prevent. So the form is saved and the history cleared.

## Pages, and the page one looks at

A `Notebook` or a `Switcher` shows one page at a time and the designer edits
what is on screen, so the other pages have to be easy to reach — and reaching
one must not change the form. **Two things are kept apart**:

- **`Current` is the page the application opens on.** It is chosen in the
  property grid, where it is a drop-down of the pages by their tabs' names, and
  choosing one is an edit like any other: undoable, and the form is dirty.
- **The page the designer shows is a design value** (`design.Current` in the
  node), which no running application reads. Looking at another page does not
  mark the form dirty, goes on no undo stack and does not change where the
  program starts; the next save remembers it, so a form reopens where it was
  left. Delphi saves the page looked at as `ActivePage`, and the program then
  opens wherever the designer was left — the confusion this split avoids.

The ways to another page, none of which is an edit:

- **picking a control** in the control tree shows the page it is on, through
  every page container around it;
- **a click on a tab**, or on a switcher's button, shows that page and selects
  it — the page, not the container, so the grid shows the page;
- **the page bar** — `‹ 2 / 3 Datos › +` under the page container the selection
  is in — steps through the pages and adds one. It is the only thing to click on
  a `Switcher` with `Strip: "None"`;
- **`Ctrl+Page Up` / `Ctrl+Page Down`** on the canvas.

A page is something one works with and not an index:

- **a new `Notebook` or `Switcher` arrives with two empty pages**, the first one
  shown. Empty, the next control from the palette used to become a page instead
  of going on one;
- **with a page container selected, the palette puts the control on the page on
  screen.** A page is made by *Add page* — the page bar's `+`, or the canvas's
  context menu — and dragging onto the strip still makes one;
- **a selected page has a *Tab* row** in the grid, which edits that page's
  caption in its container's `Tabs` (prose, so it is the msgid). It replaced
  editing `Tabs` as a JSON list;
- **the control tree names a page by its tab** — `Datos — Panel2 (Panel)` — since
  picking a page there is how one gets to it.

A **`Split`** is the same story with two halves: it arrives with two empty
`Panel`s and its divider in the middle (`Position` is written), where it used to
arrive empty with its handle against the edge, where nobody could see or grab
it.

Moving a page is the arrow keys with the page selected, as for any child of a
container with an order, and deleting one is `Delete`.

Undo leaves the page on screen where it was: the view is not part of what was
undone. A drawing raises no events on the IDE by name (`Designing` on the
canvas), which matters here because the IDE's own controls are called `Tabs`,
`Pages` and `SideTabs`: a drawn `Tabs` that changed page used to run the IDE's
`Tabs_Switch` and move the IDE to another file.

## The menu editor

`Ctrl+M` opens `MenuForm`, one more Bintana form. Menus cannot be *built* on the
canvas -- a GTK4 menu is a `GMenu` wired to actions, so there is no widget there
to drag into place -- so what is edited is the spec: the same `menus` array the
`.form` carries. The board does show the bar, and clicking it is how most people
will get here (see [The bar on the board](#the-bar-on-the-board)).

The dialog works on a **copy**, so Cancel costs nothing and the designer records
exactly one undoable edit when OK hands the spec back (`Designer.setMenus`). The
tree addresses nodes by path -- `"2/0/1"` is the second child of the first child
of the third menu -- which is both the address and the identity, since the tree is
rebuilt after every change.

**Where a new node goes** is the selection's: *Item*, *Submenu* and *Rule* go
inside a selected menu, or after a selected item. *Menu* goes at the end of the
bar whatever is selected — a tree with rows always has a selection, so without it
there was no gesture left that made a second menu on the bar.

It refuses what the loader would refuse, and for the same reasons: an item that is
neither a submenu nor named has no action to raise, a name used twice would make
two items dispatch to one handler, and a name that is not an identifier could not
be a method prefix.

**What kind of item it is** is three check boxes, and they carry the loader's rules
as fields that go grey rather than as an error on OK: `check` is one command that
ticks, `dynamic` is many whose entries the application fills, and `radio` marks
which of those was chosen -- so `radio` is only offered with `dynamic` on, and
asking for `dynamic` takes a tick away. A shortcut goes grey for a dynamic item,
since an accelerator can only name a command that takes no argument.

Each box leaves before deciding: filling the fields assigns `Value`, which raises
`Click` exactly as a person would, so the handler compares against what the node
already says. **An edit that changes nothing is not an edit** -- the same lesson the
property grid learned from `ColorButton`, and it does not depend on when the signal
arrives.

Double clicking an item writes its `Name_Click` handler, the same gesture the
canvas has. The edit is applied first -- writing a handler for an item that a
Cancel would take away again is a trap.

## The command editor

*Form > Edit commands...* opens `ActionForm`: the form's `actions`, the commands a
button's and a menu item's `Action` point at. It is the menu editor's shape -- a
Bintana form working on a **copy** of the spec, handed back on OK -- with a list
of the commands on the left and, for the one chosen, its name, text, icon (the
same `IconForm` the property grid's `Icon` row opens), shortcut, and whether it is
enabled when the window opens. The fields apply as they are typed; a name is
checked on OK.

It refuses what the loader would: a command with no name, a name that is not an
identifier, two commands with one name, and a name something else on the form
already has -- a command is published on the form beside the controls and the
menu items, so the two would be one name for two things. **A command something
points at is not deleted**, and the refusal names what points at it; deleting it
would leave a control the loader refuses, which is the form not opening at all.

**Renaming one is the control rename's bargain.** A command's name is what the
controls and the menu items point at and the prefix of its handler, so the
designer carries a rename to every `Action` and every `{ "action": ... }` item --
the bar's, and a control's own `Menu` and `HeaderMenu` -- and moves `Old_Execute`
and `this.Old` to the new name in the `.js`. That half is not undoable, so a
rename saves the form and clears its history; a name the code already answers
for is refused first. Any other change is one undoable edit, and undo brings back
the commands together with the labels they lend.

Double clicking a command writes its `Name_Execute` handler.

### A control bound to a command, in a drawing

The designer draws a form inside the IDE's own window, so **anything a control
resolves against its form is resolved against the IDE** -- and `Action` is
looked up among the commands of the form the control is on. Bound for real, a
button pointing at a command the IDE has not got was refused and drawn as a
stand-in, and one pointing at a command the IDE has (`ActOpen`) was bound to the
IDE's own. So in a drawing `Action` is a note, like `Menu` and `HeaderMenu`: kept
as the file says and written back on save, never built.

The designer lends what the command would: its text and its icon, to a control
that declared none -- each only where the control has none of its own, and no
text beside an icon the control declared, which is the runtime's rule. The grid
says where they came from: **a lent `Text` or `Icon` row is empty, with the
command's value as its placeholder and a tooltip naming the command**, because the
file says nothing there. Typing a value gives the control its own; emptying it
gives the command's back. The `Action` row is a drop-down of the drawn form's
commands.

## The bar on the board

The form's own menu bar is drawn between the title bar and the canvas, which is
where the runtime puts the real one: `bta_menus_build` prepends it into a column
inside the window, above the surface.

**It is not the widget, and it does not have to be.** `MenuBar` is a `Panel`
with a `Label` per top level menu, and the drop-downs are real menus -- every
widget has a `Menu` and a `PopupMenu`. Left click an entry and its menu falls
open; click a leaf and you are writing its handler, the same gesture the canvas
and the editor's tree have. Double click or right click the bar itself and the
menu editor opens.

**And the bar is where both ways of finding a handler are visible at once.** The
panel and its entries are widgets and carry their own (`entry.On("MouseDown", …)`),
so they go when the bar is emptied. The **items inside the drop-downs are not
widgets** -- a GTK4 menu is a model, not a tree of controls -- so they have
nowhere to carry one, still dispatch as `<name>_Click` on the IDE's form, and are
the whole of what `MenuBar.clear()` is left taking back off.

**Where the look comes from, and where TitleBar's trick stops.** The title bar
can wear the theme's decoration because GTK styles it through *classes*. A menu
bar is styled through a **node name** -- `menubar`, `menubar > item` -- and a node
name is not something an application can put on a widget. `tests/styles.sh` says
so directly: it lists classes, and `menubar` is not among them. Some themes add a
`.menubar` alias (Greybird's GTK4 sheet does); the stylesheet GTK carries inside
`libgtk-4` does not, and that is the theme a desktop without one gets, and the
theme CI runs under. So the bar is built from what the theme *does* offer: the
`background` class is the window colour a menu bar is drawn on, and an entry says
the theme's own `padding: 4px 8px` by hand -- the same thing TitleBar does with
`windowcontrols`' 26.

**Why an entry is a `Label`.** A `Button` was the obvious choice and it is eight
pixels too tall: GTK gives `button` a `min-height: 24px` that applies to its
*content*, so with 4px of padding above and below and its border, the smallest
button there is comes to 34. A real bar is **27**. A label has no floor, and a row
of them with the same padding comes out at 27 exactly.

**The height is measured, not chosen**, because it is not decoration: `Width` and
`Height` are the size of the *window* (`gtk_window_set_default_size`), and the bar
is prepended inside it, so a form with menus has that much less room than it
declares. Before the board showed the bar the designer drew the form at its full
height, and a control placed against the bottom edge came out under the bar at run
time. `Designer.clientSize()` is what the canvas is sized to; `formSize()` stays
the window, and the property grid, the status bar and the form's own grips all
still read that.

The measurement is asked of a real bar: the IDE is itself a form with menus, so
its own window has a `GtkPopoverMenuBar` in it under this desktop's theme and
font, and `Bounds()` reports in window coordinates -- so how far down the IDE's
first control starts *is* a menu bar's height. Measured here: **27**, against the
28 the IDE's own `.form` was written with by hand. The preview is not given that
number, it comes out at it, so `tests/ide` compares the two and fails if a desktop
ever makes them disagree -- rather than quietly putting the canvas in the wrong
place.

Two differences are left, and closing either needs a stylesheet the IDE must not
grow (a rule of ours repaints the IDE itself, the same reason the canvas does not
wear the project's classes): an entry does not light up under the pointer the way
`menubar > item` does, and the 1px rule a real bar draws inside its own height is
not there -- a `Separator` would draw it at the cost of a 28th pixel, and the
height is the half the canvas depends on. What marks the boundary instead is
already drawn: the form's own border, which starts exactly where the bar ends.

**What is previewed is not live**, and it cannot be. The board belongs to the
IDE's own form, and a menu item lands on the form it is built on by name, then
dispatches to `<name>_Click` looked up there. Built as declared, a previewed
`MnuOpen` would replace the IDE's `MnuOpen` and clicking it would open a project;
a `shortcut` would go to `gtk_application_set_accels_for_action`, which is the
whole application, and a designed form with `<Control>s` would take Ctrl+S away
from the IDE. So `MenuBar.sanitise` renames every item after its path, drops
every shortcut, turns an `{ "action": … }` into a plain entry -- the IDE has no
such command -- and flattens a `dynamic` item, whose entries only exist once the
application fills them. A `check` survives: it is the shape of the item, and
ticking a preview costs nothing.

One thing travels that cannot be stopped from JS: a menu label goes through the
catalogue of the process that builds it, and that one is the IDE's. A designed
item whose text is a string the IDE translates is drawn translated in the preview.
The top level entries are not affected -- a `Text` assigned from code is not prose
the loader read.

## The project's own settings

`Ctrl+Shift+P`, or *Project settings...* from the menu bar or from the tree's own
menu, opens `ProjectForm`: the name, the form it starts at, the description, how
loudly the accessibility check speaks, the libraries it uses, and the order its
code is loaded in.

The dialog **checks nothing itself**. It assigns to a `ProjectFile` and reports
whichever setter refused, which is how the field that is wrong gets named without
this form knowing what any of the rules are — add a field to the record and the
dialog validates it for free. Like every other dialog here it works on a copy
(`Record.Clone()`), so Cancel costs nothing.

Two things it knows that a text field could not:

- **The startup is a choice, not a name to remember**: the drop-down is the
  project's own classes. A startup naming a class that is gone is still offered,
  because a project whose startup no longer exists is exactly the one being opened
  to fix it, and silently dropping the broken value would hide what is wrong.
- **What it starts at is asked before which one.** A project declares `startup` or
  it declares `main` — a form or a function, never both, since the runtime would
  call `main` and never open the form, which looks exactly like a form that will
  not show. So the row is a kind (*a form* / *a function*) and then a name, and the
  name control follows the kind: a `ComboBox` of the project's classes for a form,
  a text field for a function, because the IDE never loads the project's code and
  has no functions to offer. One is filled and the other emptied on the way to the
  file, so a manifest written from here cannot declare both.
- **The accessibility box is `"accessibility"`**: *warnings*, *notes* or
  *nothing*, the severity every row of the accessibility check
  takes. It shows what the check will do with what the file says, and an
  untouched box writes nothing -- a manifest that says no word keeps none, and
  one whose word is not a level keeps it for the project check to report.
  Choosing *warnings* takes the word out, since that is what no word means.
- **The libraries are ticked, and what is offered is what this machine has.**
  `uses` was the last thing in a manifest that could only be written in a text
  editor: the runtime resolved it and the palette offered whatever it found, but
  nothing in the IDE could add one. What was missing was the *other direction* of
  the same lookup — `Runtime.LibraryPath` answers about a name you already
  have, and a dialog that offers a choice needs the list — so
  `Runtime.Libraries` was added to the runtime, walking the same six places,
  and the IDE still owns no copy of that search path. See below for the two
  things the list has to get right.
- **The load order can only be arranged by a project that has one.** A project
  declaring no `sources` is loaded by directory, so the list is shown greyed with
  the order it *would* load in, and *Decide* writes that same order down — nothing
  changes today, and from then on it is arrangeable. That is the one place the
  choice to freeze the order is made on purpose.

### The libraries list

A `RowList` of `CheckButton`s, which is the shape `docs/llm/controls.md` names
for a list of check boxes and for the reason it gives: **the ticks live in the
record**, not in the list. A tick the view keeps is the wrong row's the moment
anything is rebuilt, and a dialog is exactly where that gets discovered late.

Two things it has to get right, and both are about honesty rather than
convenience:

- **A library the project names and the machine does not have is still shown**,
  ticked, dimmed, and saying it was not found — with a tooltip that says the
  runtime will refuse to start the project. It is the same argument the startup
  drop-down makes for a class that is gone: the project being opened is exactly
  the one somebody is opening to find out why it will not run, and a list that
  quietly dropped the name would hide the answer.
- **The ones in use come first, in the order they load.** A library's classes are
  evaluated before the project's own, and two libraries in the order `uses` names
  them — so a new tick is *appended*, never inserted, and unticking leaves the
  rest as they were. The order is a decision the file is making, not a way of
  showing the list.

Each row's tooltip is where that library is, which is the only thing that tells
one the project carries in its own `lib/` from one the system installed — and the
difference somebody about to tick a box wants to know.

**The palette is the other way in.** Its last tab, *More*, lists each library
this machine has that the project does not use and that brings a control —
`report: Report`, `charts: Chart, …` — and a click appends it to `uses`, the same
edit a tick makes, and shows the library's own tab. A `Report` is a component of
`lib/report`, so a palette built from `uses` alone never showed it, and the place
to tick it was a dialog one had to know to open.

Accepting re-lists the project (`Manifest.apply` ends in `listFiles`), so the
library's components are on the palette from the moment the box is ticked.

## Which form the project starts at

The tree marks it with a play triangle instead of the window icon: *this is the one
that runs* is a fact about the project that used to live only in a key of a file.
`listFiles` reads the manifest once per listing for it — a group node asking on its
own would read `project.btp` once per form.

Choosing it is *Set as startup form*, on the tree's context menu, which is where
one is looking when the thought arrives. What is written down is the **qualified**
name, because that is what the runtime looks a class up by: a form in a namespace
whose bare name was written would not be found.

**The item acts on the file that is open, not on the row under the pointer.** That
is what the File menu's Rename and Delete already do, and here it is not only
consistency: a right click does not move a `TreeView`'s selection, so an item
aiming at the row it was opened over would act on a different one. The left button
opens, so selecting a form and then asking is the gesture — and there is no *Open*
on the menu for the same reason, since clicking the row already did it.

## project.btp, as a record

Every mutation of the manifest goes through one funnel, `withConfig`, which reads
the file as a [`ProjectFile`](https://github.com/getbintana/bintana/blob/main/ide/modules/ProjectFile.js) — a `Record` — hands it to a
mutator and writes it back. Before that, what the file was *allowed* to say lived
in the mutators, one `Array.isArray(config.sources)` at a time, and what was wrong
with a broken one was discovered by whoever tripped over it.

```js
class ProjectFile extends Record {
    static Naming = "lower";                  // the file spells its keys that way
    static Fields = {
        Name:        Field.Text({ required: true, max: 120 }),
        Startup:     Field.Text({ max: 120 }),
        Main:        Field.Text({ max: 120 }),
        Sources:     Field.List(Field.Text()),
        Description: Field.Text({ max: 400 }),
    };

    /* One or the other: a field can only speak about itself. */
    Validate() {
        const out = super.Validate();
        if (!this.Startup && !this.Main) out.push("nothing to start: ...");
        else if (this.Startup && this.Main) out.push("declares both ...");
        return out;
    }

    /* Whether `sources` is the list that decides load order. */
    get Lists() { return this.Sources.length > 0; }
}
```

**Neither `Startup` nor `Main` is required, and the rule is in `Validate`** — a
project needs *something* to start, and no single field can say that about
another. A console project (`main`, no window) is an ordinary project to the IDE:
it opens, it runs in the console pane, and it is never told it is missing a
`startup` it was never going to have. Declaring both is the interesting mistake
and is reported as such.

Four things follow, and each of them used to be somebody's job:

- **A mutator cannot write a manifest the runtime would refuse to open**, because
  it assigns through the record's setters. `withConfig` catches a refusal, says
  what was wrong and leaves the file exactly as it was.
- **The four `sources` mutators assign instead of pushing** (`Sources.concat`,
  `.filter`, `.map`), since the setter is what checks the list and a `push` into
  the array it handed over goes around it.
- **`Lists` is the name for "this project decides its own load order".** A project
  without a `sources` list is loaded by directory, and writing one where there was
  none would freeze an order nobody asked for — which is why all four mutators
  start by asking.
- **`reportProject()` says what is wrong once, when the project opens**, into the
  console rather than a dialog: these are things to fix, not something to dismiss
  before working. A manifest that is broken is still opened — refusing would leave
  the one program that can fix it unable to.

And a key the record does not describe is written back untouched, so a project.btp
carrying a field from a newer version does not lose it to an older IDE that saved
it.

**Writing the edited record back asks the record which fields it has.** That claim
— *add a field to `ProjectFile` and the dialog validates it for free* — was only
two thirds true: `Manifest.apply` named `Name`, `Startup` and `Description` one per
line, so a fourth field was declared, shown, validated and then silently dropped on
the way to the file. `Version` is the field that showed it. It is a loop over
`edited.PropertyNames()` now, the same discovery a widget's property grid uses, with
`Sources` the one deliberate exception: assigning the list of a project that had
none freezes a load order nobody asked for, which is what *Decide* is for.

## Recent projects

A dynamic menu item (`MnuRecent`) filled from a list kept in `Settings`: most
recent first, no duplicates, eight at most.
Projects that no longer exist are filtered out on load, so the menu offers only what
can be opened. Empty, it shows one disabled entry rather than a submenu that opens
onto nothing.

The same list is the welcome page's, as a `ListBox`. `showRecent()` builds both,
which is the point: two lists of the same thing, filled in two places, are two
lists that will one day disagree. One that is gone by the time it is chosen drops
off and says so, rather than opening nothing.

## Exporting the project

*Project → Export project…* (`Ctrl+Shift+E`) writes the whole directory as one
`.tar` beside it. It is not the packaged application described under
[Package for Flatpak](#package-for-flatpak) -- an archive carries the project
tree, a package carries the program without it -- but the smaller question that
comes before it:
handing a project to somebody without either end needing the IDE to do it.

**Plain tar and nothing else.** A Bintana project is text, so what an archive of
one is *for* is holding the tree together, and which compressor to use is a
question nobody asked. One format is one code path, one filter in the chooser and
one sentence here.

`Exporter` is deliberately two halves, and the seam is the modal dialog:
- `run()` asks — `HasCommand("tar")` before trying, so a missing tar is a
  sentence and not three error lines; `saveAllDirty()` first, because an archive
  of what is on disk while something is unsaved hands over a project other than
  the one on screen, which is the reason `Run` saves too; then `Dialog.SaveFile`
  with the project's own name suggested and the parent folder to start in.
- `write(path)` does it. Everything worth asserting is on this side, because a
  file chooser is a surface nothing in JS can close — see
  [testing](https://github.com/getbintana/bintana/blob/main/docs/testing.md#what-the-tests-cannot-see). `tests/ide` puts a double in
  `Dialog.SaveFile`, presses the real menu item and reads back the arguments,
  which is how the item is driven without a window being left open.

Two decisions in `write` that are not obvious:

- **An archive inside the project is refused.** It would not *fail* — GNU tar
  notices the file it is writing and skips it — so what comes out is an archive
  quietly missing something, and every later export packs the earlier ones. The
  chooser opens beside the project for the same reason; the refusal is what says
  so when somebody navigates back in.
- **`tar -cf out -C parent name`, never the project's path.** What the archive
  holds has to be one directory named after the project. Handed the path, tar
  stores the components leading to it and unpacking spills a tree over whoever's
  current directory — and the archive still exists, is the right size and reads
  back fine. Only the member names tell the two apart, which is what the test
  asserts.

It is also the first caller of `Dialog.SaveFile`, and reads the way that call was
meant to: a name to suggest, a folder to start in, and a filter whose label is
the caller's own prose.

A successful export says where with a **Toast**; the Output keeps the `tar`
command and what it reported. If the IDE is not the active window when it ends
-- another application in front, or the window minimized -- the same answer is a
desktop notification, and clicking it brings the IDE back.

## Package for Flatpak

*Project → Package for Flatpak…* writes the build context a Flatpak is built
from, into a folder named `<project>-flatpak` inside the one chosen. It is the
IDE's door to [`lib/package`](llm/package.md): the metainfo (validated against
`project.btp`), the `.desktop` entry, the icon named after the id, a copy of
the project and `<id>.json` pointing at all of them.

`Exporter.package()` checks the metainfo first: a project that has never
opened *Application info* has none, and a package is described by it. The
sentence comes before any folder is chosen and *Application info* opens --
the same order *Windows installer…* uses for a missing id. With one, it asks
`Dialog.OpenFolder` -- opening beside the project, so choosing the projects
folder does not drop four files among the projects -- and `writePackage(folder)`
is the half with no dialog: it calls
`Package.Write(project, folder/<name>-flatpak)` and shows the refusal as a
sentence. Every refusal is `lib/package`'s and comes before the first write: no
id, a metainfo that disagrees with `project.btp`, no icon.

A Toast says where the build context went; if the IDE is elsewhere when it
ends, a desktop notification does, and a click brings the IDE back. On success
the Output carries the manifest and, under it, `flatpak-builder <manifest>`,
ready to copy. `tests/ide`'s `export` phase
replaces `Metainfo.find`, `Dialog.OpenFolder`, `Package.Write` and
`Message.Info` to assert the door without application info, the folder
suggested, the project's absolute path, the output path and the command; the
files themselves are `tests/pack`'s. The output is input:
`flatpak-builder <folder>/<id>.json` builds it, and the manifest is the JSON
[the package library](llm/package.md) describes.

## The Windows installer

*Project → Windows installer…* is the open project as a setup executable: an
NSIS script out of the project's metainfo ([`Nsis`](llm/package.md#nsis)),
the payload staged from the Windows runtime tree the IDE runs from, compiled
with `makensis` — per-user, with Start Menu entries and an uninstaller.
Outside Windows the same item writes the `.nsi` into a chosen folder and says
compiling is Windows, because the payload is a Windows tree and proving it
runs means running it.

The suggestion is best-effort (a project with no id yet still reaches the
chooser); the refusals live where they can name the fix — no metainfo, a
metainfo that disagrees with `project.btp`, a tree that is not a staged
runtime — and the compiler is the tree's own `share/bintana/tools/nsis` first,
a `makensis` on the PATH after it. `tests/ide` drives the item with a double
in the chooser and runs the script half on a scratch project; the mapping, the
payload and the refusals are `tests/pack`'s. A finished setup says where it is
with a Toast -- or a desktop notification when the IDE is not the active window
-- and when it carries databases from the project, the list stays a Message,
because what travels with the program is worth reading.

## Installing it in the menu

*Project → Install as user application…* writes one `.desktop` file into
`~/.local/share/applications` — `$XDG_DATA_HOME`, whatever the desktop spells it
— pointing at this runtime and this project. The application then appears in the
desktop's menu, for that one user: no root, no package, nothing to restart. The
same dialog removes it, because that is where one looks when the question
arrives. Installing or removing it says so with a Toast over the IDE.

Three fields: a name, a comment, an icon. The icon is either a name from the
desktop's theme or a path to an image, and the recommendation is the project's
own: an image in `<project>/icons` is offered by its **path**, because the
desktop drawing a menu is another process and knows nothing about this project's
icon search path.

**The runtime owns the format.** `Desktop.Entries`
([library](llm/library.md#desktopentries)) reads and writes the file through
`GKeyFile`, which is the platform's implementation of the Desktop Entry
Specification — the escaping and the localized keys (`Name[es]`) are not a second
interpretation of them. What the IDE adds is `Apps`: the id, which is a slug
of the name and never the file's; the command, which is *this* binary and *this*
project; and the `X-Bintana-Project` key that makes an entry recognisable as this
project's afterwards.

**A rename moves the entry instead of leaving the old one.** The id is the
file's name, so installing under a new name removes the file the old name wrote:
two entries for one program is a menu that offers it twice. What finds it is
`Desktop.Entries.Installed()` and the project path inside it — never the file's
name, which is what somebody typed.

**The command is not written here.** A desktop entry's `Exec` has a quoting of
its own — double quotes; `"`, `` ` ``, `$` and `\` escaped inside them; `%`
doubled, because it is the format's field-code marker — and all of it sits on top
of the key file's escaping, which doubles the backslashes again in the file.
`Desktop.Entries.ExecLine(argv)` is the whole of it; `tests/widgets` installs an
entry built with it, launches it through `gio` — a real `GDesktopAppInfo`, the
same road a menu takes — and reads the arguments back, a space, a percent, a
quote, a dollar, a backslash and an accent included.

**The window's identity is the project's id, when it declares one.** The runtime
hands `project.btp`'s `id` to `GtkApplication` — Wayland's app id — and to the
program name, which is what X11 builds `WM_CLASS` from; the entry then carries
the same string as `StartupWMClass`, and a dock groups the running window under
the entry that started it. A project with no id installs under a slug of the
name and claims **no** class: its window really is `bintana`'s, and an entry
claiming otherwise is one the dock can never match.

**A project with an id installs as `<id>.devel.desktop`**, and not as
`<id>.desktop`, which it used to. A desktop file's name is its desktop-file id,
and `<id>.desktop` is exactly what a Flatpak of the same application exports —
a user-level entry of that name wins, so installing from the IDE hid the
packaged application from the menu and the menu started the source tree
instead. `.devel` is the suffix GNOME's own development builds use; the window
is still matched by `StartupWMClass`, which is the id. An entry an earlier IDE
left under the bare id is still found — by `X-Bintana-Project`, as every entry
is — so *Update* moves it to the new name and *Uninstall* removes it.

**And it is the Linux desktop's for now.** A `.desktop` file is the freedesktop
format and nothing on Windows reads one; a Start-menu shortcut is the equivalent
there, and it is the packaging item in
[the portability plan](https://github.com/getbintana/bintana/blob/main/docs/plans/portability-plan.md#out-of-scope-here-and-why). The
runtime's `Desktop.Entries` compiles and answers on Windows because the XDG
directories do — what is missing is a format to write.

## The application's info

*Project → Application info…* edits the project's `<id>.metainfo.xml`, the
AppStream file a package, an installer and a software centre read. It is part of
the project and not of a packaging step: a project created with an id gets a
minimal one beside `project.btp`, and the dialog writes one the first time it
is opened on a project that has none.

The **id and the name are shown and not edited**: they are `project.btp`'s, and
they are one identity in three places — the window's class, the package's name
and what a software centre shows. The form writes them from the record on every
save, so the two files cannot drift while it is the writer; editing them is
*Project settings*, which renames the metainfo to follow and rewrites its
`<id>`, `<launchable>`, a stock `<icon>` and its primary `<name>` with it --
**after** `project.btp` is written, so a metainfo that cannot follow (one that
does not parse, or a file already at the new name) is reported and costs the
settings nothing. An open tab of the metainfo follows the file, as a form's tab
follows a rename; left alone it would save the old file back beside the new
one. A file the dialog creates is in the tree at once, Cancel or not. A
hand-edit that leaves the two
disagreeing is what `Metainfo.problems` reports — it is what a packaging
step refuses over, because an installer that shows one name and installs another
is not something a dock can explain.

**The form edits the common fields and keeps everything else.** Summary,
description (blank-line-separated paragraphs), developer, the two licenses,
homepage, bug tracker and categories; releases, screenshots, `<provides>` and
everything a person added by hand stay where they were, because the DOM keeps
what it is not asked about. Translations are the reason that matters: a
`<name xml:lang="es">` is a different element from the primary `<name>`, and an
editor that replaced the whole subtree would eat them in silence. The form only
touches the primary elements — and the raw XML tab, one double click away in the
tree, is where translations and the rest are written, now that
[`Xml`](reference/globals/Xml.md) can set `xml:lang`.

An empty summary is refused in the dialog rather than in a message box: the
sentence belongs next to the field it is about.

---

# The designer

Saving goes through `serializeForm()`, which rebuilds the file from the surface
but spreads the node it read underneath: the designer models the controls and the
form's properties, and everything else the file came in with -- `menus` above all,
which no amount of walking the surface could reconstruct -- is carried over
untouched. It did not always, and saving a form used to drop its menu bar without
a word.

`Designer.js` edits **real controls**, not a drawing of controls. `Surface` holds the
actual widgets built from the `.form`; `Glass`, a transparent `Panel` in the same
`Overlay`, sits on top and keeps the mouse — which is why clicking a `Button` selects
it instead of pressing it. Both layers are siblings of one overlay, so they share an
origin and a coordinate measured against one can be drawn in the other.

Events reach the form that owns the controls (`MainForm`), so the handlers live there
and delegate: `Glass_MouseDown` → `designer.mouseDown`.

## Two layout models on one surface

The surface lays its children out the way the running form will:
`buildSurface()` sets its `Arrangement` from the form's before filling it, which
is why every rebuild -- load, undo, redo -- goes through that one door. GTK only
allows the change while the container is empty, hence clear, arrange, fill.

In a `Fixed` form the designer is what it always was: coordinates, snapping,
guides. In a box there are no coordinates at all, so the same gestures mean
something else:

| | Fixed | box | stack |
|---|---|---|---|
| drag | moves, snapped to 4 px, with alignment guides | reorders, with a mark at the boundary | restacks |
| arrows | nudge by a pixel, or by the grid with Shift | move one place along | one layer up or down |
| drop from the palette | lands where the pointer is | inserted at the place in the row | on top of the layer under the pointer |
| what is saved | `X`/`Y` per child | order, and no coordinates | order, and no coordinates |

A **notebook** and a **split** are neither: adding to a notebook makes a page,
which is named after the control so the tab says something, and the page just
added is the one shown. A split holds exactly two halves, so a third child is
refused before anything is created -- the runtime would have thrown, and a throw
mid-gesture is not an answer a designer can give.

**Which of the six it is, the runtime says**: `Container.Placement` answers
`Coordinates`, `Order`, `Layers`, `Pages`, `Halves` or `Single`, and
`placementOf()` is the only place the designer asks. `reorders()` is the
question every gesture that moves a child asks first, and it is *not* "is it a
box": `Coordinates` is a position rather than an order, and `Single` — an
`AspectFrame`, one child and one place — has nothing to move a child to. It used to be decided here from `Arrangement` plus
a table of class names in `pages()` and `split()` -- and that table is how
`Overlay`, `Flow` and `RowList` reached the palette classified as rows: every
gesture reached for an order the runtime refused, *this container has no order to
give*, **raised after the control had been added**. So a drag read as failed and
left something behind -- a child nothing had selected, the insertion mark still
on screen, and the form not even marked as modified. The editor cannot keep a
second list of what the runtime's containers are; it asks.

`dropControl` is written in that order for the same reason: **decide, add,
commit, place**. Where the control goes is a function of the pointer and the
children already there, so it is worked out before anything exists; the selection
and the modified flag are set before the container is asked to do anything else.
From there a refusal can only leave a control in the wrong place -- a whole drop,
badly ordered -- and never a control nothing points at.

In a **stack** there is no line to draw a mark at, because every layer occupies
the whole container: what the drag chooses is *which layer it lands over*, so the
mark is that layer's outline (`Chrome.layerMark`, drawn with the band's own bars)
and `PickAt` is what answers it. X/Y are greyed with a sentence of their own --
*an overlay stacks its children: HAlign and VAlign place this one* -- because
telling somebody "the box decides" about a control in an `Overlay` sends them
looking for a box that is not there.

`Container.Reorder(child, index)` is the runtime primitive underneath, and it
refuses on a `Fixed`: there the order is the painting order, which `Raise` and
`Lower` already say. The index it takes counts siblings *without* the child being
moved, so dragging something forward has to account for the hole it leaves --
that off-by-one is in `mouseUp`. In a stack, index `0` is the base layer, so the
arrows reach *which layer fills* as well as which paints on top.

And the arrows take their undo snapshot **before** the move and push it after,
which is what `mouseUp` already did: pushing first left a dead step behind every
nudge that could not happen -- at either end of a row, and on every container
that used to refuse the move outright. **A run of nudges of the same selection is
one step**: `pushUndo` takes a merge key, and a held arrow key used to push a
snapshot per repeat until the 200-entry stack was full and real history fell out
the bottom.

Before this, an elastic form arrived piled at the origin with negative
coordinates, which is the concrete sense in which the IDE could not be written in
itself: its own window is a column of boxes and splits.

### From coordinates to boxes

*Format › Arrange in boxes* takes controls placed by hand and gives back the
rows, columns and grids they were a drawing of -- the step from a `Fixed` form,
where N controls are N anchoring decisions, to one that adapts to a translation,
a bigger font or a wider window. Two gestures, one command:

| selected | what happens |
|---|---|
| nothing (a `Fixed` form) | **the form itself becomes the box**: its `Arrangement` turns `Vertical` or `Horizontal`, the inset it was drawn with becomes its `Margin` |
| one `Panel` placed by coordinate | the same, for that panel; its inset becomes `Padding` |
| two or more siblings in a `Fixed` | they are wrapped in a new container **where they were**, and the rest of the form stays drawn — one region at a time |

How the drawing is read (`ide/modules/Arrange.js`, which takes rectangles and
answers a tree, with no form in it):

- **Bands, recursively** -- the XY-cut of document analysis: rows wherever
  nothing straddles the gap between them, each row into columns the same way.
- **Consecutive rows with the same columns, lined up, become a `Grid`**: the
  block of labels and fields every data-entry form has.
- **A gap three times the others (and at least 24 px) splits a row or a column**
  into a start group and an end group, and the end group expands and keeps to the
  end: the *Help ... OK Cancel* row, and buttons at the bottom of a column.
- **Where each control sits in its cell is read from where it was**: one that
  spanned the band fills it, one that touched an edge keeps to that edge, one in
  the middle is centred.
- **What grows is read from the class**: a list, an editor, a table, a picture
  takes the room along its box; a field (`TextBox`, `ComboBox`, `SpinBox` ...) in
  the last column of a grid, or in a row, takes the width.
- **Controls that overlap on both axes cannot be cut**, so they stay placed by
  coordinate in a `Panel` of their own -- the console says how many -- and a
  selection made only of those is refused.

It is done on the `.form`: the snapshot undo keeps is rewritten and restored, so
**it is one undo**, and every control keeps its name -- and with it the
handlers its form's code holds. Spacing is the smallest gap that was drawn,
so nothing comes out further apart than it was.

What does not survive is a drawing smaller than the controls: a `TextBox` drawn
24 tall is 32 by nature, which a coordinate let it overflow and a box does not,
so the rows under it come down by the difference. And a child that fills a grid
cell gets its drawn size as `MinWidth`/`MinHeight`, because under `Fill` the
runtime asks GTK for the minimum and not for `Width` -- without it a label
column drawn 80 wide collapses to its text.

### The tab order, as a list

`TabIndex` is a number in the property grid, and a tab order is a relation —
*before what* is the whole question and a number cannot say it. *Form → Tab
order...* is the dialog Visual Basic and Delphi have: a container's controls in
the order Tab takes them, with Move up and Move down, and one Ctrl+Z for the
whole reorder.

**The order shown is the runtime's own rule** — `TabIndex` ascending, ties in the
order they were drawn, which is what `bta_fixed_focus` sorts by when Tab is
pressed — so what the list says is what the keyboard does. With nothing selected
it edits the form; a selected container drawn in coordinates is edited instead;
a selected box is refused with a sentence, because `TabIndex` is read by a
`Fixed` surface and a box follows GTK's own child order.

**The rows are the children Tab can reach** — `Focusable`, which is the TabStop —
and asking that question is what found a property that read back wrong and
worked: the getter read the widget the parent lays out, and in GTK4 the outside
of a `TextBox` is not focusable at all, its focus being on the `GtkText` inside.
The dialog listed the buttons and skipped every field until the getter asked the
same three widgets the setter writes (see [`Widget.Focusable`](reference/widgets/Widget.md)).

**A dense renumbering is what the property refuses, not what this does.** VB and
Delphi shuffle every sibling whenever one `TabIndex` is set, which is why the
property here is sparse and never renumbered; a dialog is a deliberate bulk edit,
so it assigns `0..n-1` — **only when the list really moved**, and under a single
`pushUndo()`. Opening it and pressing OK leaves the `.form` exactly as it was,
which is what *an edit that changes nothing is not an edit* asks of every editor.

## The surface wears the form's own look

`buildSurface()` applies the form's `Arrangement` and then `FORM_LOOK` (in
`Designer.js`): `Spacing`, `Margin`, `Padding`, `Border`, `Font`, `Radius`, the
colours and the rest of what changes how the inside is laid out or drawn. Before
this a form declared `Horizontal` with `Spacing: 12` was drawn with no gap -- the
grid said 12, the canvas showed 0 and the running form was right. `applyFormLook`
runs on every rebuild (a key the form no longer has goes back to a fresh control's
value, so undoing a colour takes it off the board) and `setFormProperty` runs it
for a later edit. `Style` is deliberately not in the list, since the surface's own
`Style` is `background`. **A new form property that changes layout wants a line in
`FORM_LOOK`.**

`Margin` and `Padding` are one padding here, on the surface and on `Glass`: the
runtime puts both inside the window, and `Bounds()` is the content box, so a surface
padded alone put every outline padding-pixels off its control. `Border` insets too,
and its width is part of the inset: the surface wears the border, `Glass` wears the
whole inset as padding and no border, so the same border is not drawn twice. A sum
past the 1000 a `Padding` carries is clamped, and the form still opens.

**A control stays inside the content box.** `keepInside` is the one place that
knows the room, and all five roads that move or size a control ask it: dragging,
the handles, dropping from the palette, dropping a moved control into a container
and the arrow keys. Near edges hold at 0 and far edges at the content box, so with
a `Padding` nothing can be put where the running form would clip it. A container not
laid out yet (0x0) is no limit, and a control bigger than the room stays at 0.

## Selection and chrome

Four thin bars for the outline and eight squares for the handles, created once and
repositioned on every change, all inside `Glass`. Secondary selections get outline
sets from a pool, created on demand and reused. The selection rectangle borrows the
same pool, which is why a test asserts no bar is left switched on after a release.

Each handle carries the `Cursor` that says what dragging it does — the two
diagonals for the corners, the two axes for the edges — which is the property's
first user in this tree and the reason it exists as a property rather than a
note in the documentation. The form's own grips take theirs from the same table.

`selection` is an array whose **last element is the primary**: the one the grid
shows, the one that can be resized, and the one alignment is measured against —
every designer's convention, and the only one that lets the user decide the result.
Selecting a container drops its descendants from the set, or moving them as well as
the parent would shift them twice.

The chrome is placed on what a control **draws**, taken from `Bounds()` -- its face,
border and padding included, origin and size from the same measurement. `Width` is a
request, and a control can draw bigger than it. (Until 2026-11-28 `Bounds()` answered the
content box, 17 px inside each side of a `Button`, and the outline sat that far inside
every button.) Where the question is the room *inside* a container -- keeping a
dragged control in it -- the designer asks `ClientBounds()`.

Positioning uses `OriginIn`, which reads GTK's layout — so a control just created,
moved or rebuilt by an undo has none yet and would answer `(0,0)`. Every reposition
therefore schedules a second pass for the next frame: the first keeps the response
immediate, the second corrects it.

## Dragging, snapping, re-parenting

`beginDrag` records where the cursor grabbed the control, measured while its real
position is still allocated; that distance does not change during the gesture, so on
release the corner is known without measuring again.

Moves snap to a 4 px grid. Alignment guides appear when any of a control's three
lines of interest (leading edge, centre, trailing edge) comes within 5 px of the same
line of another control — which is what turns drawing by hand into something
repeatable. Holding Shift suspends snapping for single-pixel work.

Dropping a control on another container re-parents it. The coordinates have to be
recomputed with `LocalPoint` **before** the move, while the target still has its
layout: `X`/`Y` are relative to the container, so keeping them would teleport the
control. A container cannot be dropped inside itself, and a multi-selection is never
split across containers.

## Copy and paste

`Ctrl+C`, `Ctrl+X`, `Ctrl+V` and `Ctrl+D`, on the controls of a form.

**The clipboard carries `.form` nodes as text**, which is what makes this work
between forms, between tabs and between two IDEs on the same desktop without
anything having to be shared: the serialiser already writes a control as a node
and `AddNode` already builds one, so a control on the clipboard is the same
thing a file holds. It is readable too -- paste it into a text editor and it is
the block that would have been in the file.

```json
{ "format": "bta-clip/1",
  "nodes": [ { "type": "Button", "name": "Ok", "properties": { … } } ] }
```

**What does not travel is the code.** A pasted control gets a fresh name, so its
handlers would be `Button7_Click` and nothing wrote one. Copying `Ok_Click` into
it under the new name would be guessing that the body still means anything where
it landed. Renaming carries handlers along because a rename is the *same*
control; a paste is a second one.

**Names are made fresh all the way down.** A copied `Panel` brings its contents,
and a name is unique across the **form** rather than among siblings -- handlers
are `Name_Event` on the form, so two controls called `Button3` at different
depths collide in the dispatch while nothing on screen looks wrong. The runtime
refuses the second one outright, which is how this is known rather than assumed.
The names a paste has promised but not yet built are counted too, or both halves
of one paste would be given the same one.

**Paste follows the selection; duplicate does not.** Pasting into the selected
container is how one puts something *into* a `Panel`, so paste goes where a new
control from the palette would (`dropTarget`). Duplicating a selected `Panel`
under that rule would drop the copy inside the original, which is nobody's idea
of *one more of these* -- so a duplicate is a **sibling**, placed where the thing
it came from lives.

**A pasted control is selected, and the canvas has to say so.** The status bar
and the property grid read the selection; the outline reads the control's
*allocation* -- so a control GTK has not laid out yet comes out named as selected
and not drawn as selected, which looks exactly like the paste having selected
nothing. The chrome asks again until what is selected has a size, rather than
re-drawing once after a fixed delay: that delay was long enough for the palette,
whose click is followed by a layout pass, and not for a paste, whose control
arrives in a clipboard callback.

**Pasting is the one edit that cannot finish in its own call.** The clipboard's
contents belong to whoever owns the selection and arrive when that application
answers, so `Clipboard.Paste` takes a callback. `Duplicate` is the same code
without the round trip, which is also why it is the one the tests can drive
synchronously.

A clipboard holding something else is the ordinary state of a clipboard, not an
error -- but it does not pass in silence either: a `Ctrl+V` that appears to do
nothing is worse than one that says why, so the console gets a line.

**And the items are disabled over a code tab**, which is not decoration: they
carry `Ctrl+C` and `Ctrl+V`, and an item that stayed enabled would take those
keys away from the editor that is supposed to answer them. A disabled item loses
its accelerator with it -- the same mechanism `Ctrl+F` uses on a form tab.

## Undo

Snapshots of the serialised tree, not a list of inverse actions: `Serialize` and
`BuildChildren` already exist, and a snapshot cannot fall out of sync the way a
badly written inverse action can. A form being designed has dozens of controls, not
millions. The form's own properties are in the snapshot too, so resizing it is
undoable like anything else.

After a restore the controls are new objects, so the selection is recovered by
**name**. Consecutive edits of one property of one control coalesce into a single
entry — a spin sends an event per click, and one entry per event would make the
history useless.

**Undoing back to what was saved is not an edit.** The history remembers how deep
it was at the last save; an undo or a redo that lands there leaves the tab clean,
with nothing for Save to write and nothing for recovery to offer. A form opened
dirty (recovered work, a reload kept unsaved) has no such depth and stays dirty.

## What is drawn against what was asked for

`Width` and `Height` are a *request*: a minimum. Two consequences the designer
now says out loud instead of leaving to be discovered on screen.

**A control can come out bigger.** A `Label` declaring 120 with too much text
draws 433 and stretches its window by the difference. `Designer.overflow()`
compares `Bounds()` against the request and reports only that direction. The outline turns amber and the status bar says the real size.

**Aligning lines up what is drawn.** `align` compares the faces `Bounds()` gives and
corrects for any inset between a control's box and its face, and *same width* means
the same drawn width.

The inset is taken from the *size* difference and not from drawn positions,
because sizes are stable where positions are not: a control moved a moment ago
still reports last frame's position, and aligning against that would line things
up with where they used to be.

## The control tree

A `TreeView` of what the form is made of, sharing the switcher's `Controls` page
with the palette through a `Split` — how much of it either needs depends on the
form and on how many types the project adds, so the divider decides rather than
the `.form`.

It is the **other way in**, and for some controls the only one: a control behind
another, or inside a container too small to aim at, has nowhere to be clicked on
the canvas. Opening the IDE's own `MainForm` there gives 38 controls nested 8
deep — `PropGrid` and `BtnLower` live at the bottom of two splits and a box, and
from the tree each is one click away.

Its root stands for the **form itself**, which is what an empty selection edits,
so it is also how the form's own properties are reached without hunting for bare
canvas. The key is `@form`, which no control can be called.

Each node carries the **icon of its type**, from the same table the palette uses,
so a control looks the same wherever the IDE draws it. The table reaches past the
palette's types — `Form`, `TreeView`, `Terminal`, `Scroller` and the rest — because
the tree shows whatever the form holds, palette or not, and a component stand-in
gets the component icon since what it stands for has none of its own.

**The order is paint order**, so the control at the front is the *last* row:
*Bring forward* moves a row one place down the tree and *Send backward* one
place up. The design bar's arrows follow the row for that reason; a layers panel
that put the front at the top would be a different view, and the tree is not one.
The runtime's `Raise`/`Lower` still go all the way; the buttons are the
one-step, because that is the gesture a person repeats, and the *Form* menu and
the canvas's context menu carry the all-the-way pair as *Bring to front* and
*Send to back*.

**Right clicking** either the canvas or a node offers the commands that are
already there — rename, delete, bring forward, send backward, and on the tree
*Expand all* / *Collapse all* — reached from the
pointer instead of from across the window. They carry no command of their own and
go grey with the buttons they duplicate. Two sets of names (`MnuCv*`, `MnuTr*`)
because a menu item is exposed on the form by name, and two widgets cannot both
own a `MnuDel`.

**Double clicking a node renames** what it stands for, through the same
`renameControl()` the grid's `Name` row uses: the identifier is checked, the
handlers in the `.js` follow, and the undo history is cleared because undo cannot
take the code back. On the canvas a double click writes the handler and jumps to
it — different surface, different question.

Selecting from either side ends in `setSelection()` — the one funnel — so the
canvas and the tree cannot disagree about what is selected. Two details keep
that honest:

- **It is rebuilt only when the shape of the form changed**, decided by a
  signature over nesting, order, names and types. Rebuilding it on every edit
  would throw the tree away on each keystroke in the property grid, and take the
  selection with it.
- **Filling it makes the `TreeView` report selections of its own**, none of which
  is the user asking for anything, so `treeMuted` covers the rebuild — the same
  bargain `MainForm.muted` makes for the project tree.

### The board and the space around it

Inside the `Scroller` is a **board**: a column holding the form's title bar and the
canvas, with a margin around the two. So the form is not flush against the corner
of the room it is drawn in, and it is drawn with the decoration it will be shown
with. Nothing is positioned for that: a column stacks the two, neither is told a
size — the canvas is the form's size and the bar is as tall as the theme makes it
— and there is no spacing between them, because a window's title bar sits *on* the
window.

What surrounds the board is the **scroller's own background**, and the board
covers itself with the theme's window colour (`Style = "background"`) so that
background does not show through it. Nothing is laid out and nothing is updated: a colour on
the container covers whatever is not covered, at any size.

It was two panels on the glass, sized from the glass and moved on every layout.
That worked while the surface stretched to the whole canvas area — but once the
`Scroller` arrived the board became the size of the *form*, so `glass.Width -
form.Width` was zero and the shading was a strip of nothing, showing as a sliver
only when the glass happened to come out a few pixels wider than the form. It is
the shape of bug that a measurement cannot have: there is nothing left to measure.

Verified with `tests/probe.sh` on a form drawn 420x260 in a 514x427 view: inside
the board `srgb(246,245,244)`, outside it `srgb(222,222,222)`, the change falling
exactly on the board's edge in both directions, and the caption's own strip
(`Hello Bintana`, 8px in from the corner) sitting on the shade above it.

### The title bar, and where its design comes from

The bar over the canvas is not a label saying which form this is. It is the
decoration the form will be shown with: the window's title — its `Text` if it has
one, its class otherwise, the order a window title follows — its `Icon`, and the
buttons this desktop puts on a window. A component gets none, for the same reason
the property grid offers it no `Text`: a component is not a window.

**None of it is drawn by the IDE.** A picture of a title bar shipped with the IDE
would be one desktop's title bar drawn on every other one, and reading the window
manager's own theme would mean a different file format per window manager. What
the bar wears instead are the style classes GTK dresses a window's own decoration
with — `titlebar` and `default-decoration` on the bar, `title` on the label — so
the theme paints it here exactly as it paints the real thing, and it follows the
desktop when the desktop changes. Where the buttons go comes from
`Application.DecorationLayout`, the setting the window manager reads too, so a
machine that closes on the left is previewed that way.

That is [andreldm's xfwm4-theme-generator](https://github.com/andreldm/xfwm4-theme-generator)
turned around. It asks the GTK theme what a title bar looks like — building style
contexts for those same nodes, rendering them, and writing the pixels out as an
xfwm4 theme — because a window manager cannot run GTK's CSS. The designer is a GTK
application already, so it can skip the rendering and just wear the classes.

Measured on a desktop themed that way, the two agree to the pixel. The preview
comes out **37 px** tall against the **37 px** the window manager reports in
`_NET_FRAME_EXTENTS` for a real form's window, over the same gradient
(`srgb(225,222,219)` at the top to `srgb(218,214,210)` at the bottom) and closed
by the same border (`srgb(191,184,177)`).

**What a theme cannot be asked for is the window itself.** GTK draws one as
`window.csd { border-radius: 8px 8px 0 0; box-shadow: 0 3px 9px 1px rgba(0,0,0,0.5) }`
— a rule on a node named `window`, which is not something a form designer can
build, and CSS offers no way to read a computed value back out. So the board says
both itself, with `Radius` and `Shadow`: rounded by 8 on the top two corners and
square on the bottom two, which is what a window looks like where it meets its own
body, and casting the shadow that makes it sit *above* the desk rather than on it.

The 8 is not invented: it is what GTK's own decoration uses, what the generator
slices its corner images at, and what this desktop's window manager measures out
to — an 8 px arc, probed on a real form's window. The shadow is GTK's numbers
too, and the window manager says the same thing in its own words, which the
generator writes out as `shadow_opacity=50`.

Both go on the **board** and not on the title bar, because it is the board — bar
and canvas together — that is the window; and they are set from `TitleBar.js`
even so, because the corners of the shadow have to be the corners of the bar and
two places that each knew half of that would drift apart.

**The buttons are buttons**, not pictures of buttons: the theme lights them under
the pointer and presses them, which is what tells a person looking at the board
that this is a window. They wear `flat titlebutton`, since GTK's own live in a
`windowcontrols` node no application can build — and for the same reason they say
the rest of that node's rule themselves: `Padding = 0`, 26 square, and a `Radius`
of half that, so the highlight under the pointer is the circle GTK draws
(`windowcontrols button > image { border-radius: 9999px }`) and not a rounded
rectangle. Without the padding the bar comes out 43 px against the desktop's 37,
the button's ordinary padding and all.

Their icons are the desktop's — `window-minimize-symbolic`,
`window-maximize-symbolic`, `window-close-symbolic`, the same three the generator
screenshots — where the icon theme can be asked for them, and the IDE's own
(`ide/icons/bta-window-*-symbolic.svg`) where it cannot. **Name by name**, which
is the order every icon in the IDE follows: this desktop draws
`window-close-symbolic` and cannot be asked for the other two, so it gets its own
cross and two of the IDE's, rather than three of the IDE's because one name was
missing. The three shipped ones are drawn to sit beside a stranger for exactly
that reason — one span, one weight, no style of their own.

The fallback is for a desktop that simply has no such icon; on this one all three
come from the theme, and the runtime keeps them off GTK's icon thread so they can
— see [`runtime-api.md`](runtime-api.md), which has the crash they trip and the
one-road answer to it.

A title bar wider than its window would be no title bar, and a caption is as long
as somebody types, so the title `Ellipsize`s: the board stays the size of the form
whatever it is called. The bar answers one gesture — clicking it selects the form,
which is what the control tree's root does and what a user clicking a window's
title bar is pointing at. Its buttons do not: they are a picture of the window's,
and a preview that could be minimised would be lying about what it is.

## Resizing the form

The border was already drawn (`layoutBounds()`); what it lacked was something to
grab. Three grips sit *straddling* the border, so
either side of the line works: `e`, `s` and `se`. Only the far edges — the form's
origin is `0,0`, and dragging the near ones would move every control instead of
resizing anything.

The drag is its own state (`formDrag`) beside the one for controls, because what
it changes is not a widget: it goes through `setFormProperty()`, the same door the
grid's `Width` row uses, so the grid, the surface, the shading and the status bar
all follow as it moves. The snapshot taken on mouse-down is pushed on release,
and only if the size really changed — a click on a grip is not an edit.

A grip is **grey while a control is the selection and the selection's blue when the
form is**, so the form does not read as selected beside a selected control. No line
is drawn along the form's edge, which got in the way of seeing the application as it
will look. The grips are drawn on a tab just opened too: the glass has no allocation
yet, and the layout asks again until it has one.

**The children follow, and their coordinates are rewritten.** They have to be:
an anchor is measured against the form's *declared* size, so the moment that
changes, a control left at `X=210` in a form grown to 420 is no longer against
the right edge whatever its `HAlign` says. Moving it on screen and leaving the
`.form` alone would show one thing and save another. `adaptChildren()` is the
arithmetic of `bta_fixed.c` applied to the coordinates instead of to the
allocation — floors included: `MinWidth`/`MinHeight` when declared, and the
designer's own minimum when not, so nothing can be squeezed down to something
there is no way to grab again. A container that grew passes its own growth down
to what is inside it.

The baseline is taken when the border is **grabbed**, not read each frame. A
floor makes shrinking lossy — what bottoms out on the way in has no memory of
where it came from — so a drag measured from the last frame would not come back
where it started. Measured from the grab, dragging in past every floor and out
again is exact, which is also why `adaptChildren()` has no early return on a
zero delta: coming back to the starting size has to be *applied* to be undone.

## A component's own properties

A component is a class of the **project**, and the designer runs in the IDE's
process without it — so what it places is a stand-in, and for a long time the
grid could only offer what the designer itself owned: the name and the geometry.

It can offer more than that without the class, by applying the serialiser's rule
to the **text**: a property is an accessor with *both* a getter and a setter.
`Classes` reads the component's `.js` — the IDE already knows where it is, it
read the same file to decide the class was a `Component` at all — and pairs up
`get X()` with `set X(`. A getter without a setter is left out for the reason it
always is: the `.form` could never put the value back.

The value comes from the **node**, not from the stand-in: a `Label` wearing a
component's name has no `Value`. That also settles the editor, since the grid
chooses by the value — a number gets a spin. For a property being set for the
first time there is nothing to go on but the text, so it is read as the JSON it
is about to become: a `.form` *is* JSON, and `5` and `"5"` are not the same thing
to the setter that will receive it.

What this cannot do is know a default the node does not carry, or validate
against a setter it cannot call. It offers the property and writes what was
typed; the class decides what that means when it runs.

## Values that are picked, not typed

An `Icon` row is a field carrying a button inside it — the same `TextBox.Icon`
the folder chooser in `NewProjectForm` uses — which opens the IDE's own chooser.
A `Background` or `Foreground` row is not a field at all: it **is** a
`ColorButton`, because a swatch is what a colour looks like.

**The chooser and its clear are one control, and the theme says so.** A
`ColorButton` and a `FontButton` have no idea of *none*, and `""` — whatever the
theme says — is the state most controls are in; the clear beside them is the way
back, and it is the row's button rather than anything the runtime builds. The two
go in a `Panel` wearing `linked`, which squares off the corners where they meet
and drops the border between them.

Three conditions, and `tests/ide` asserts each, because a class that reaches
nothing is still accepted and saved:

- **The pair are the panel's own children.** Adwaita writes
  `.linked:not(.vertical) > colorbutton > button`, a *direct* child, so the class
  sits one level above the two and no further. On the row itself it would take in
  the name label, which is not part of the control.
- **The panel is a row.** `:not(.vertical)` is the half of the rule that is easy
  to lose.
- **The clear is a plain button.** It was `flat`, and `flat` is the class that
  takes away exactly what linking draws: those rules set radii and borders,
  `button.flat` blanks background and border-colour outright. A flat member of a
  linked pair is a squared-off swatch with empty space beside it — worse than
  either alone.

`ClassForm` has the same pair twice, declared in its `.form`, and it is built the
same way.

**And the same value is edited the same way wherever it turns up.** A
`ColorButton` and a `FontButton` are placed from the palette now, and the grid
was editing the very value they exist to pick as a line of text: `Value` on a
colour button is a colour for the same reason `Background` is one, so it gets the
swatch and the clear beside it. What decides is **the class of the control
selected**, asked with `instanceof`, not a list of type-and-property pairs — the
control's class is a fact and the list is an opinion that goes stale. A
`ProgressBar`'s `Value` is still a number, and stays a number.

### Numbers that are not whole

Every numeric row used to be a spin with no decimals, which took the edit, saved
it and destroyed it: `Opacity = 0.55` came back `1`, a `Slider`'s `Step = 0.05`
came back `0`. Setting `Decimals` on the spin is not cosmetic — it is what the
box *stores*, so a spin with two of them holds `0.125` as `0.13`.

**How precise a property is gets asked of the control, not written down here.**
Measured across the catalogue there are eight fractional names, and `Value` is
one of them with a different answer per class: fractional on a `LevelBar` and a
`ProgressBar`, which are readings, and whole on a fresh `SpinBox` and `Slider`,
which carry their own `Decimals`. A table keyed by the property name cannot say
that — and one keyed by name *and* class cannot either, because a `Slider` told
`Decimals = 3` really does hold `0.125` and its class says otherwise. **The
answer belongs to the control as it stands**, not to the name and not to the
class.

So the question goes to a throwaway wearing the selection's own properties,
straight off `Serialize()`, and it is a count rather than a yes or no: hand it a
number with six decimals and see how many come back.

| Came back | What it means | The row |
|---|---|---|
| none | the property is whole | the integer spin it always was |
| all six | it did not round at all, so it has no precision of its own | offers two to type into |
| in between | that is the control's own answer | takes it: a `Slider` at `Decimals = 3` says three, a `Terminal`'s `FontScale` says two, a `ProgressBar`'s `Value` says four, being a percentage kept as a fraction |

Never fewer than the number in hand carries, either, so a `.form` holding `0.125`
shows `0.125` rather than rounding it on the way to the screen.

The **live** control cannot be the one asked: assigning `Min` to find out about
it would clamp the `Value` beside it, and putting `Min` back does not put the
`Value` back. A copy can be disturbed freely, which is what it is for. It is
refreshed in `sync`, which is where both things that change the answer arrive —
another control selected, or an edit to this one — and since `applyEditor` ends
in `fill`, setting `Decimals` to 3 re-asks and the `Value` row grows its decimals
in the same beat. One `Serialize` per refresh and one widget per actual change of
state, ~0.3 ms.

**A `Style` row is typed, with a button that offers.** It was a drop-down, and a
drop-down was wrong twice over: the property takes a *list* of classes
(`"card title-3"`) and a combo can only put one in — across the thirty-nine
`.form` files here not one carries a combination, while the IDE's own code uses
three at a time, because from code you can — and which classes exist is the
theme's answer, the project's, and that of whatever theme the person has
installed, so a closed list was a menu claiming to be complete for a vocabulary
that is open by definition.

The button opens a chooser — `StyleForm`, a form like any other, the way the
icon row settled it: a list of names is widgets. It ticks, because `Style` is a
list; it shows the value being built; and what it offers comes from two places
neither of which is a list anybody typed here. The project's classes are read out
of `<project>/app.css` by `styleClasses()` — found by name, exactly as the runtime
finds it — fresh on every popup, so a class written in the editor beside the grid
is offered without reopening anything. The theme's come from `Styles`, which
is **generated** from the theme itself by `tests/styles.sh --json`.

**And it is ordered by what can actually reach the control**, which is the
difference between a chooser and a list of names. A class is applied to one CSS
node, and the theme writes most of its rules for a particular one: with a `Button`
selected the button classes come first; with a `ListBox`, they are further down,
under a heading of their own, each saying *"the theme writes this one for Button,
LinkButton, ToggleButton"* — **in controls, not in nodes**, because somebody who
selected a list and was told about a `scrolledwindow` has been answered a question
they did not ask. A class that dresses what a control keeps inside itself
(`boxed-list`, `data-table`) says that instead, and where to write it.

Nothing is hidden and nothing is refused: everything is still on the list, still
tickable, and the field behind the dialog is free text — which classes exist is
the theme's answer, and a stale row in the generated table costs ordering, never a
class you cannot write.

### Making one: the class editor

**A class of the project's own is made from the chooser** — *New…* — and it lands
in `<project>/app.css`, because that is what makes it a class rather than a
colour: one name, every control that wears it, changed in one place. `ClassForm`
edits a name and nine values, and a sample wears them while they are typed, which
is also what validates them: a value the runtime refuses is said on a line under
the sample rather than written into somebody's stylesheet.

**The font is typed rather than chosen whole, and the size is a factor.** That is
not a shortcut: the desktop's own type classes are a weight and a relative size
and never a family — `.heading` is `font-weight: 700; font-size: 110%` — which is
what lets them compose and follow whoever runs at a different text scale. A font
chooser can only hand over a whole font, which is the one thing a class should not
freeze. So `Font` takes what Pango takes (`Bold`, `Italic`, `Cantarell 12`),
`Font scale` is the 110%, and `Opacity` is there because `.dim-label` is not a
grey.

**The IDE writes no CSS.** The values go on a control nobody sees and
`Widget.StyleRule()` says what they come to; this adds a name and two braces. The
rest of the file is left exactly as it was — a stylesheet is somebody's, and a
tool that reformats it on the way past is one nobody trusts with theirs.

**And a class it cannot reproduce is not its to edit.** Rather than keep a list of
declarations it understands, `Sheet.owned` reads the rule back into
properties, regenerates it through the runtime, and compares: anything that does
not come out the same — a gradient, a transition, a `:hover`, a selector of
somebody's own — is left alone, and the editor says to open `app.css` and edit it
there. Which is also why only the project's classes can be edited: the theme's
belong to the desktop.

**And the row says which CSS node the class will land on**, asked of the selected
control through `Widget.CssNode()`. That is the fact that decides whether a class
can match at all: `button.suggested-action` reaches a `Button` and never a
`ColorButton`, whose node is `colorbutton`, and `.boxed-list > row` reaches
neither. A class written for another node is accepted, saved into the `.form` and
does nothing — the quietest failure the runtime has, and the node turns it from
*"it did not work"* into *"of course not"*. The table of them, and what each
control has inside it, is in
[widgets.md](widgets.md#styling-the-vocabulary).

What the canvas cannot do is **wear** them. The designer draws real controls in
the IDE's own process and a stylesheet belongs to a process, so a class of the
project's is offered here and shows up when the project is run; the theme's own do
show, because they are the IDE's too. Loading the project's sheet into the IDE
would style the IDE — a sheet is display-wide, and `button { … }` in it would
reach every button in this window.

That the two are different shapes is the rule the project runs on rather than an
inconsistency: a list of names is widgets, so the icon chooser is a Bintana
form; a colour wheel is not, so it is a control the runtime grew. `isColor(key)`
and the `Icon` check are the whole of the designer's knowledge about which is
which, and both go **by name** — a convention, like `Name` already being special
here.

What the chooser hands back is applied through the same door a typed value goes
through, so it is one undoable edit and nothing else has to know a chooser was
involved.

## A list of strings

`ComboBox.Items`, `ListBox.Items`, `Notebook.Tabs` -- any property whose value is
a list of strings -- carries a button in its field, the same `TextBox.Icon` +
`IconClick` the `Icon` row uses. It opens `ListForm`: the list one item per line,
blank lines left out. What comes back is written into the field as JSON and
applied as if it had been typed, so it goes through the same setter and is one
undo entry. The JSON stays in the field because it is the value and somebody will
want to paste one; the dialog is for adding a row without typing quotes and
brackets.

## A shortcut, pressed

`<Control>s` is GTK's spelling, and nobody knows it by heart. The `Shortcut` row of
the property grid and the shortcut fields of the menu and command editors carry a
keyboard at the end that opens `ShortcutForm`: press the combination, see it as
*Ctrl+S* with its spelling under it, and Enter writes it in the field. The last one
pressed is the one. Where there was a shortcut already, a tick says whether it is
kept beside the new one -- several are a list -- or replaced.

Three bare keys are the dialog's own: Enter accepts, Escape cancels, Tab goes to the
buttons. Those, and a combination the desktop keeps for itself (Alt+Tab, anything
with the Super key), are typed in the field, which stays editable. **Shift is left
out of a symbol**: Ctrl and `+` is `<Control>plus` on a keyboard where `+` needs Shift
and on one where it does not. A field that holds something that is not a shortcut
is refused on OK, naming it.

## The icon chooser

`Button.Icon` and `TextBox.Icon` take a name from the desktop's theme, and there
are 2589 of them here — so the only way to fill one in was to know it by heart
and type it. `IconForm` is an ordinary Bintana form, like every other dialog:
what it needed from the runtime was `Application.Icons()`, the one thing a form
could not do for itself.

The `Icon` row in the grid is a `TextBox` carrying a clickable icon — the same
property `NewProjectForm` uses for its folder chooser, which is what that
property is for. It is recognised **by name**, a convention rather than something
the runtime declares; `Name` is already special in the grid for the same kind of
reason.

Two things the chooser has to get right:

- **It reflows.** The gallery is a `Flow`, so what a line holds is the width's
  business: widening the dialog fits more across instead of leaving the space
  empty. Hand-rolled out of a row of `Panel`s it stayed ten across in a window
  twice as wide, wasting half of it — which is what `Flow` was added for.
- **A page, not the lot.** 2589 buttons is thousands of widgets, all of them
  built before anything appears. It shows 240 and says how many there are, and
  narrowing the search is the way to the rest.
- **What it shows, it has checked.** A theme can name an icon it does not really
  ship, so each one on the page is put through `HasIcon` — but only the page:
  asking it of all 2589 means rendering all 2589.

*Cancel* and *None* are not the same thing, and the callback is what says so:
choosing none calls it with `""`, cancelling calls nothing at all.

## The property grid

A `RowList`: the property name on the left, the control it is edited with on the
right. Which control is decided by the **value**, not by a table of names:

| Value | Editor |
|---|---|
| declares its accepted values (`PropertyOptions`) | `ComboBox` of those values |
| boolean | `ComboBox` of true/false |
| number | `SpinBox` |
| anything else | `TextBox`, applied on Enter or when the focus leaves it |

The rows come from `PropertyNames()`, the same discovery the serialiser uses. That is
what makes a property added in C appear here, edited properly, without the designer
knowing it exists.

### The order of the rows

Alphabetical was one list of forty names with `Name` somewhere in the middle of
it, which is the wrong order for every question anybody asks of this panel. They
are grouped now, and the order is: what a control **is**, what makes it **that
kind** of control, then how it **looks**, where it **sits**, and how it
**behaves**.

| Group | What is in it |
|---|---|
| **Essential** | `Name`, then `Text` — who this is and what it says |
| *the class's name* | what this kind of widget adds: a `Slider`'s `Min`/`Max`/`Marks`, a `CheckButton`'s `Active`/`Group` |
| **Appearance** | `Background`, `Foreground`, `Font`, `FontScale`, `Opacity`, `Style`, `Radius`, `Shadow`, `Padding` |
| **Layout** | `X`/`Y`, `Width`/`Height`, the minimums, `Margin`, `GridColumnSpan`, the alignments and expands |
| **Behaviour** | what is left: `Enabled`, `Visible`, `Focusable`, `TabIndex`, `Tooltip`, `Cursor`, `Menu`, drag and drop |

Three of those five are written down in `PropertyGrid.js`. **The one that
matters is not, and cannot be**: which properties are the widget's own has to
stay true of a class that gains a property in C, which is the bet the whole grid
is built on. So it is worked out — every concrete widget the runtime publishes is
asked what it has, and what they *all* have is the base every control inherits;
what a `Slider` has beyond that is a `Slider`'s. The runtime deliberately deletes
the reflection that could walk a prototype chain instead (`Object.getPrototypeOf`
among them), so the intersection is not a shortcut, it is the way — and it is
exact, because a property every widget has *is* base, whatever declared it. It
costs one pass over the catalogue, once per run.

A property none of the lists knows about lands in **Behaviour**, which is where
the rest of the general ones already are.

That catch-all is also how a property ends up in the wrong place quietly, and two
did: `FontScale` and `Opacity` are Widget's own, so they are not the control's,
and they were in neither written list, so they were "the rest". They are the two
things the desktop's own type classes are made of — `.title-1` is a weight and a
relative size, `.dim-label` is `opacity: 0.55` — which is appearance and nothing
else. They sit with `Font` now, where the class editor has had them all along.

### What the rows say about themselves

**Bold is "this is in the file".** Which is the same question as "is this not at
its default", asked the way the file itself asks it: `Serialize()` writes only
what differs from a fresh instance of the class, so the keys it hands back are
exactly the ones the `.form` will carry. Nothing in the IDE decides what a
default is — the runtime already does, and a second opinion would eventually
disagree with the file. In design mode it means the same thing about the other
dictionary: bold when the row has a design value of its own. `Name` is the one it
never marks, and rightly: a node carries its name as a field rather than inside
`properties`, and it needs no marking, being the first row of the first group.

**A row that does nothing is turned off, and says why.** A grey row with no
explanation is a bug report waiting to happen, so each of them names the property
responsible: *"Does nothing while `Wrap` is off."* The pairs are checked against
the widget rather than assumed — `Lines` is Pango's cap on a *wrapped* caption,
`ValuePosition` is where a number that is not drawn would go, a `ProgressBar`'s
`Text` is only shown when it is asked for, and a `Picture` under a `Zoom` is the
size the zoom makes it.

The pair that matters most is the one the **parent** decides. On a fixed surface
a control keeps the place and size it was given: the three `Expand` properties are
inert, while `HAlign` and `VAlign` are the anchor rule itself and `Fill` is the only
way a control there follows its window; inside a box the box places it and `X`/`Y` are. Each half is off in the
other's world, and this is measured rather than assumed: a `Button` given
`HExpand`, `Expand` and `HAlign = Fill` on a fixed surface is allocated exactly
the rectangle it had without them (`tests/widgets`).

**The filter box** over the grid is the way to a property in a list of forty. It
matches anywhere in the name, so `col` finds both `Columns` and `GridColumnSpan`; it
is a view setting and not an edit, so nothing is applied, nothing is saved, and
it survives selecting another control — one looks for `Margin` and then walks the
form with it still typed.

**Nothing is rebuilt to filter.** The grid holds every row its selection has and
the list hides the ones that do not match — `RowList`'s `Filter` event, which GTK
asks once per row when `Refilter()` says the answer may have changed. It used to
rebuild instead, because a list of controls had no way of hiding one: forty
editors destroyed and forty built per letter typed, which is also what made a
half-typed value unable to survive a search. A heading is shown while anything
under it is, so a group whose rows are all filtered out takes its title with it,
and `rowInfo` is what the grid answers from — GTK hands over a row index, and a
row says nothing about which key it edits.

The grid is rebuilt only when the *set* of properties changes: while dragging, `X`
and `Y` refresh dozens of times a second, and rebuilding the widgets each time would
take the focus and the cursor away from whoever is typing. Editors are created on the
fly, so **each carries its own handler** (`editor.On("Activate", …)` and friends).
That is what lets the grid be thrown away and rebuilt on every change of
selection without a list of names to take back off the IDE's form — which is
what it used to be, four `delete`s a key, and two families they did not cover.

With nothing selected the grid edits the **form**: its values are not a control's,
so they come from the root node and are written back there.

Which properties those are is *discovered*, not listed. The form being designed is
not running — the surface stands in for it — so there is no instance to ask, and a
hidden one (`formProbe()`) answers instead: `PropertyNames()`, `PropertyOptions()`
and the factory defaults all come from it, which puts a form's grid on exactly the
footing a control's is on. Only names a top-level window has no use for are held
back, each for a stated reason (`FORM_HIDDEN`): `X`/`Y`, the layout properties that
answer to a surface a window does not sit on, and `Visible`/`Enabled`, which saved
into a `.form` would open it hidden or dead.

This used to be three names written by hand — `Text`, `Width`, `Height` — which
meant a property added to `Form` in C was designable on every control and invisible
on the form. It is the easiest place to break the invariant and the hardest to
notice, since nothing fails: the property is simply not offered.

Three of them the surface has to answer to, because it is what stands in for the
form on screen: `Width`/`Height` resize it, `Background`/`Foreground` paint it, and
`Arrangement` **rebuilds** it — not because the widget cannot be re-arranged in
place (it can, and nothing moves when it is), but because the *file* changes:
whether a child writes `X`/`Y` depends on its parent's arrangement. So the tree is
serialised under the **old** arrangement, the surface re-arranged, and the tree
put back.

### Design values

A `CheckButton` at the head of the panel switches the grid to editing the node's
`design` block instead of its `properties` — what the *designer* shows, so a form
whose text the code fills in can still be laid out.

**One switch for the whole grid rather than a second row per property**, because
the two *are* two dictionaries on the node and editing one at a time is what they
are. Changing mode is not an edit: it must push no undo entry and mark nothing
dirty, which is the lesson `ColorButton` taught this file — and it needs no flag,
because `setDesignMode` returns at once when the mode already matches, so the
switch being filled in from `adopt()` can only ever be a no-op.

In that mode the grid shows **the properties that hold prose**, asked of the
control (`TextProperties()`) and never matched against a list of names here. Where
a control sits *is* the design, so a geometry has no design value to speak of —
which is what keeps the mode a short, unambiguous list, and what keeps a
`SourceEditor`'s source text out of it entirely.

**And one kind of row that is counted rather than named.** A design value is for
what the code fills in, and prose is the commonest shape of that rather than the
definition: a `Label` whose text arrives at run time lays out against a sample
sentence, and a `TableView` whose rows arrive at run time lays out against a
*count*. There is no sentence that can stand in for three rows. `Count` is
settable — it is the on-demand mode — so a design value for it puts that many
rows on the canvas with the columns already drawn over them, writes a real number
into the block, and reaches no running application like every other design value.
It is refused where it is typed if it is not a whole number, and the sample
button is not offered on it: a menu proposing *Lorem ipsum* for how many rows a
table shows would be the field saying something false about what it wants.

`DESIGN_NUMBERS` in `PropertyGrid.js` is that list, and it has **one entry**
(`TableView.Count`), which is the honest size of it: `ListBox.Items`,
`ComboBox.Items` and `Notebook.Tabs` are already prose, so those fill from the
mode as it stood, and a table's rows were the only list in the runtime counted
instead of named. It is a list in the IDE and not a question for the control on
purpose — `TextProperties()` exists because the *loader* consumes it, and nothing
in a running program would ever read "which properties may carry a design count".
The palette's list of types is in the IDE for the same reason: what the designer
offers is the IDE's business.

Three details make it work with no new widget:

- **An empty field means "no design value"**, and the `Placeholder` behind it shows
  what the real one is. Without that, "nothing set" and "set to nothing" would look
  identical and there would be no way to see what you were standing in for.
- **The button inside the field** is the same `TextBox.Icon` + `IconClick`
  the `Icon` row uses, and it is wired only where the icon is: the list drop-down
  is a `ComboBox` and a design *number* is given no sample button, so neither can
  raise it. Here it pops a menu of samples — Words, Sentence, Paragraph,
  Name, City, Email, Date, Number — and writes **literal words** into the block. So
  Lorem is not a runtime feature at all: the file holds text rather than an
  `@sample/lorem` the loader would have to understand, and the sample is stable
  between runs, which is what makes two screenshots comparable.
- **A design value is undoable and dirties the form**, a control's and the form's own alike:
  undo is a snapshot of the serialised tree, and `design` is part of that tree.

A stand-in is the honest exception: the designer does not have the component's
class, so it cannot know which of its properties are prose and offers all of them.
They go into the node either way, which round-trips because a stand-in's node is
written back as it came.

### What a list holds while it is being designed

Nineteen of this tree's fifty-one forms hold a list, and every one of them is
drawn as an empty box: a `RowList`'s rows are widgets the program builds, so
there is nothing in the file to show. The form is laid out *around* that box, and
how tall a row is decides whether the buttons under it collide.

Select the list, switch to **Design values**, and two rows appear that no control
has as a property — `Item.of`, a drop-down of the project's components, and
`Item.count`. Picking one draws that many rows, built from the component's own
`.form`; the count's placeholder shows the three it draws when the file does not
say. It is Android's `tools:listitem`, with the change this tree's shape forces:
it names a **class** and not a layout file, so the form's own code can build the
same component and the drawing stops being a fiction maintained by hand.

Four things make it safe, and each one is a place something could have leaked:

- **The rows are not controls of the form.** `allControls` does not walk into a
  list that is showing an item, so the control tree does not list them, a name
  cannot collide with one, and aligning or deleting cannot reach them.
- **A click on a row means the list.** `PickAt` answers with the topmost widget
  at a point *at any depth*, which inside a preview is a component's own label;
  `Designer.owner` maps it back to the list that is drawing it.
- **The file never gets them.** The runtime's serialiser writes the `item` key
  and no children while it is set — in the runtime and not here, because
  `Serialize` recurses past anything nested and the designer never sees it.
- **A list that holds controls of its own is refused.** It has nothing to preview
  and clearing it to draw a drawing would delete somebody's work.

[`examples/contacts`](https://github.com/getbintana/bintana/tree/main/examples/contacts) is the one project here that
declares one. Converting it is the argument in miniature: `row(contact)` was
forty lines building a `Panel` and three `Label`s, nothing else could use it, and
the designer drew the list it filled as an empty box. As a `Contact` component
the rows are drawn rather than assembled, the list shows three of them while the
form is laid out, and the running application is **unchanged to the pixel** —
608x19 rows at the same three offsets, the same window minimum, measured before
and after.

What it does not do is guess: a component that is gone, or whose `.form` cannot
be read, draws nothing and **keeps the name**, so the next save does not quietly
lose it. One level deep, too — a component whose own form shows a list of itself
would otherwise draw for ever, and two rows of a row is not a layout question
anybody has.

### The catalogues

`po/*.po` and the `.pot` are listed under a **Translations** category of their
own, at the top level — **the `po/` folder itself is not shown.** A folder is in
the tree because it is where the programmer put the file; `po/` is a place the
*runtime* looks in, so a node holding one category would say the same thing
twice. It is hidden only while everything under it is a catalogue: anything else
in there is somebody's own file and has to stay findable. They are the one kind of project file that **does not open in a tab**, and
`EDITABLE` says so with a `false`: a catalogue is text, so a tab would work, and
that is the hazard — Poedit saving underneath a stale tab, or *Update
translations* rewriting the file while a tab holds the old content, loses a
translator's work. The IDE runs `msgmerge` over these files itself, so the second
editor would be one it created. It is no longer alone in that: `TOOL_DIRS` applies the same rule to `forms/`, `components/` and `modules/`.

Single click selects and the status bar names the gesture; double click or Enter
opens the **catalogue editor** below — or, on the `.pot`, **starts a
translation**, since a template has no translations in it to edit and what it is
for is beginning one. The tree menu carries both, plus *Open in external editor*. **Selection cannot launch anything** — it moves with the arrow
keys, and a tree that spawned Poedit once per row walked through is unusable —
and a click that appears to do nothing is worse than either, which is what the
status line is for.

The tree's menu acts on the file that is *open*, for the reason in
[AGENTS.md](https://github.com/getbintana/bintana/blob/main/AGENTS.md) about right clicks not moving a selection. A catalogue
is never open, so it has a word of its own — `ide.selectedCatalogue`, set by the
left button, released the moment anything else is selected — which keeps *select
then ask* true without letting the item act on a row nobody pointed at.

Which *external* program gets it is chosen the way an icon is: `poedit`,
`gtranslator`, `lokalize`, `virtaal`, then `xdg-open`, first one installed
(`Application.HasCommand`). *Project > Translation editor…* overrides it, in
`Settings` rather than `project.btp` — a path to a program on this machine is
not a property of the project.

### Starting a translation

*Project > New translation…* copies the template into `po/<locale>.po`. It refuses
a name that is not a locale — `po/Español.po` is a catalogue nothing will ever
load — and it writes that language's own plural rule from `PLURAL_RULES`, which
also decides how many `msgstr[n]` slots each plural entry gets. A language's
plural rule cannot be worked out, so an unlisted locale starts at the English one
and says so in the header.

Without this there was no way to make a first catalogue with no external tool
installed, which is exactly when a project has no translation habit yet.

### The catalogue editor

`ide/forms/PoForm.js`, a window of its own like `MenuForm` — a third kind of tab would
touch how every tab is placed, saved, marked dirty and closed, for a file most
projects have two of. A list of entries marked `●` (nothing in it) or `~` (needs
work) over a pane with the source, one box per plural form, the fuzzy flag and
the `#:` references the extractor wrote.

It deliberately has no translation memory, no fuzzy matching and no format
checks: those are Poedit's, and Poedit is a menu item away. What it covers is the
case a RAD flow produces — your own application's strings, edited where you are.

The one thing it must not get wrong is losing what it does not model.
`Locale.Read` keeps every comment, flag and `#~` block, the editor changes only
the msgstr values and the fuzzy flag, and `Locale.Write` puts the rest back
untouched — the suite reads the hand-written `tests/widgets/po/zz.po`, writes it
back, and asserts that nothing was lost and that a second pass changes not one
byte. And a file that somebody else wrote while the window was open -- a `git
pull`, Poedit -- is not saved over without asking: a no leaves their file on the
disk and the work in the window.

Three shapes worth knowing: the boxes are `TextEditor`s -- the plain editor, which
is what this form used to fake with the source one -- because a translation may
contain a newline and a `GtkEntry` would drop it on save; they are built once and
shown or hidden per entry, because rebuilding one takes the focus and the undo
history from whoever is typing; and the window's **X saves** while **Close asks**,
because `on_close_request` returns `FALSE` and this runtime cannot veto a close —
so the ungovernable path is the one that keeps the work.

### Updating translations

*Project > Update translations* walks every `.form` and every `.js` of the project,
writes `po/<name>.pot`, and runs `msgmerge` over whatever catalogues are there.
There is no privileged API in any of it: which properties hold prose comes from
`Widget.New(type).TextProperties()`, and which types exist from `Widget.Types()`.

**Two classes, because they are two subjects.** `Strings` walks the project and
answers a list of entries; it knows nothing about `.po` files, and `tests/ide`
collects from a project that has no `po/` at all to say so. `Translations` is the
catalogues — the format, the quoting, the plural rules, the header a translation
must say for itself, the program the user edits one with, and msgmerge. They met
in one 828-line class for a while and the seam showed: the lint below warns about
a template literal in `Message.Info`, which has nothing to do with a catalogue.
`update()` is where the two meet and the only place they do.

It does not merge by itself. Keeping a translator's work while strings come and go
is `msgmerge`'s whole job; with gettext-tools absent the `.pot` is written anyway,
which is what Poedit's "update from POT file" wants.

**The answer says what is left.** After the merge each catalogue is counted the
way the catalogue editor marks its entries -- empty or fuzzy -- and a catalogue
with any left is named with the count, in a Message, since translating them is
the next step; with nothing left the answer is a Toast.

It also lints, for the two silent failures nothing else is in a position to see: a
**template literal** in a position that holds prose (the msgid arrives already
interpolated, so no catalogue can match it) and a **literal assigned to a text
property from code** (a caption that escaped the designer, in no `.form`, invisible
to a translator and to this grid). The first is only reported when the literal
parts contain letters — `` `${key}: ${e.message}` `` has nothing to translate, and
a lint that cries wolf gets switched off.

## The palette

Tabs of square icon buttons, one per type, built by `Palette` (`Palette.js`)
— none of it is declared in the `.form`. Each button is a real `Button` with an
icon, a tooltip and `DragData = type`, carrying its own handler
(`button.On("Click", …)`) the same way the grid's editors do. It needs no `Name`:
the handler belongs to the button and goes when the palette is rebuilt.

**It is one widget shared by every open designer, so it belongs to the IDE and not
to a designer** — which is why the class is the window's (`ide.palette`) and each
designer only asks it to `offer(components)` and to `mark(tool)`. Each of them used
to decide for itself: the constructor built it, `setComponents` built it again for
every open tab on every listing, and `adopt` built it on every switch. That came to
108 rebuilds of the same palette in one suite run, and a rebuild is ~25 widgets a
tab with every icon re-resolved — a hitch every time a user moved between two
forms. Now it is 23, and the guard is one comparison in `offer`.

Taking the panel over never needed a rebuild: the buttons act on `ide.designer`,
so they already dispatch to whoever is on screen. Only what the palette *offers*
changing needs one, and the project's components are the only thing that changes
it. A designer does not build it at construction either — a fresh one's component
list is `[]`, which is never what the palette should show, so building then threw
away a correct palette to rebuild it a moment later.

The buttons live with the palette (`ide.palette.buttons`), or a designer that
skipped a rebuild would find none of them and `mark()` would mark nothing.

Each tab is a **`Flow`**: how many buttons go on a line is the panel's business,
so widening the side panel fits more across instead of leaving the space empty,
and a tab with a project's worth of components scrolls rather than losing the
ones past the bottom — which is what rows of a fixed width did, with no way to
reach them. Measured with 14 components: three lines of six, the rest a scroll
away.

The tabs are `Basic` (`Button`, `Label`, `Image`, `Picture`, `Separator`,
`TextBox`, `CheckButton`, `ToggleButton`, `Switch`, `LinkButton`), `Data`
(`ComboBox`, `SpinBox`, `ListBox`, `Slider`, `DatePicker`, `Calendar`,
`ColorButton`, `FontButton`, `ProgressBar`, `LevelBar`, `Spinner`), `Views`
(`TreeView`, `TableView`, `TextEditor`, `SourceEditor`, `Terminal`, `RowList`,
`Flow`, `DrawingArea`, `Video`), `Boxes`
(`Panel`, `Grid`, `Frame`, `Expander`, `Scroller`, `AspectFrame`) and
`Split` (`Split`, `Notebook`, `Switcher`, `Overlay`) -- the containers a window
like the IDE's is actually built from -- plus `Project` when the project has
components of its own (see below).

**Every type that can be placed is on one of them**, and `tests/ide` asserts it
against `Widget.Types()` rather than against a list of its own. It has to, because
this table was six short and nothing said so: `TreeView`, `SourceEditor`,
`Terminal`, `RowList`, `Overlay` and `Flow` were classes of the runtime that no
button offered -- and the IDE's own forms are built out of five of them, eight
`RowList`s and four `TreeView`s among them. So the IDE was drawn with controls its
user could not place. The icons were already in the table (the control tree needs
one for whatever a form holds, palette or not), which is exactly why the gap was
invisible from the code.

`Views` is the tab that came out of fixing it, and it is what pulled `TableView`
out of `Data`: a table, a tree, an editor and a terminal are one kind of thing --
a window onto something the program has -- where `Data` is the controls that hold a
value. `Form` and `Component` are the two placeable classes deliberately left off:
a form is the surface being drawn on, and a project's components have their own
tab.

**And no two buttons may be the same picture**, which the suite also asserts,
because a palette is read by its pictures and four pairs were sharing one:
`ListBox` and `Separator` both drew `view-list-symbolic`, and `Panel`, `Grid` and
`TableView` all drew `view-grid-symbolic`. Every other assertion passed while that
was true -- each button had *an* icon, and it was the theme's.

**A `DrawingArea` placed on the canvas is empty, and that is correct.** Its content
is whatever its `Draw` handler paints, and the handler belongs to the application
being designed rather than to the IDE -- so the designer draws the control's box,
its selection chrome and nothing inside it. It is the one control whose appearance
cannot be previewed, for the same reason a component of the project cannot be: the
code that would answer is not in this process.

`ColorButton` and `FontButton` go next to `DatePicker`, and for the same reason
the property grid edits a colour with a swatch and a font in itself: all three are
a value a person **picks** out of the desktop's chooser rather than spells. Both
controls had existed in the runtime since the grid needed them, and were reachable
from a form only by writing `new ColorButton()` by hand -- a control the IDE uses
and does not offer.

Two roads to the same place:

- **Press** it: the control lands in the first free spot -- down a column from the
  corner, then the next column a grid step over, so it finds the room beside a
  narrow control; on a form with no room left, the place that hides the least of
  the others -- and the canvas scrolls to it; that type becomes what
  `Ctrl+Insert` repeats. With a container selected it goes into the container, and
  in a `Grid` whose neighbour declares no size it takes its cell like that
  neighbour instead of the palette's size. The active type is marked with the
  selection blue.
- **Drag** it to the form: `Glass_Drop(type, x, y)` puts it where it was dropped,
  centred on the pointer (which is where the drag stamp was), snapped to the grid,
  and inside whatever container it was dropped on.

Icons prefer the desktop's name and fall back to the IDE's own drawing in
`ide/icons`, chosen with `Application.HasIcon`. Both are in the icon search path, so
picking is a single `find` down a list of names.

**`HasIcon` renders the icon and looks for ink**, which is what makes that list
work at all: a theme in the wild ships SVGs that resolve and draw nothing -- 120 of
elementary's 258 symbolic icons position their artwork with a `transform`, which
GTK 4.20 and later do not apply -- so "the theme has it" and "the theme can draw
it" are two questions and only the second one matters. A name with no drawn
fallback behind it therefore leaves a button *empty*, and one did: the palette's
`ColorButton` on the machine this was written on, because `color-select-symbolic`
is embedded in GTK, overridden by this desktop, and blank. It has
`bta-color-symbolic` behind it now. `tests/icons.sh` answers the same question off
the disk for every icon named in a `.form` -- but not for this table, which is
JavaScript, so what it answered is written into the comments beside the names.

The desktop has no icon for a box, a split, a switcher, a toggle button, a progress
bar or a slider, so those are the IDE's own drawings and there is no theme name
worth trying first: a toggle is not a switch, a progress bar is not a scroller and a
slider is not a speaker, and reaching for the nearest theme name would put a picture
of the wrong control on the button. Two more are the same story in reverse -- the
theme *has* a name and it is the wrong picture, or the right one drawn illegibly:
this desktop's only radio is the *unchecked* one, an empty circle that at 16px says
nothing, and its nearest date icon draws a clock with a plus. So both list the
checked/proper theme name first, the IDE's own drawing next, and the ambiguous
theme name last or not at all. Which one each control ends up with is the desktop's
business and changes between them -- `tests/ide` asserts only that every palette
button gets an icon that renders.

## Double click writes the handler

The central gesture of a RAD. Double clicking a control opens its most likely event
(`Click` for a button, `Change` for a text box, `Select` for a list…), creating the
method if it does not exist, switching to the code tab and putting the cursor in the
empty body. On the background it opens the form's own event.

The method is inserted at the end of the class body, found by counting braces while
skipping strings and comments — a brace inside a string would throw the count off and
land the method anywhere at all. If the body cannot be delimited with confidence it
falls back to the start of the class, which is always correct even if the order reads
oddly.

The `.form` is saved first: the `.js` is about to be written, and the two files must
not end up describing different forms.

### And the events page, which is the list that gesture guesses at

A double click writes **one** event — the head of `EventNames()`, which is the one
the control is really about — and every other event a control raises was reachable
only through *Form → Write handler*, a dynamic menu. That is a fine way to reach a
command and a poor way to read a list: it says nothing until it is opened, and it
closes the moment it is used.

So the list is drawn, as the side panel's second page. One row per event the
selection raises, in `EventNames()`'s own order; the method each one would be
written as; and a bullet on the ones the `.js` already answers. Activating a row
calls `openHandler`, which is the same call the double click makes — so an event
already answered is **jumped to** rather than written twice, and the page never has
to know which of the two it asked for.

*Prior art:* the **Events** tab of Delphi's and Lazarus's Object Inspector, and
Visual Basic's right-hand procedure drop-down. Every environment this one is in the
spirit of shows a control's events beside its properties.

**It decides nothing.** Which events exist is `Designer.eventsOf`, which already
tells a project's component (`static Events`) from a control; which are written is
`FormFiles.handlersIn`; writing or jumping is `FormFiles.openHandler`. The page is
three lookups and a list of rows, which is why a control that grows an event in C
shows up here without the IDE learning anything — the same bargain the property
grid makes with `PropertyNames()`.

With nothing selected it is about the **form**, whose handlers are written under the
name `Form` — which is what a double click on the bare canvas already spells
(`openHandler("Form", "Open")`). The list comes from the probe the property grid
keeps: the form being designed is not running, so there is no instance to ask and
one is built and never shown.

**What makes it cheap enough to hang off `refresh()`.** That call runs on every
edit, every selection *and* every pixel of a form resize. The page answers *nothing
changed* twice over: it does nothing at all while it is not the page on screen, and
when it is, it compares a signature of what it last drew — the target, the events,
the written ones — before touching a row. Reading which handlers exist is **one**
read of the `.js` and not one per event, which is what `hasHandler` costs and what
the menu beside it still pays.

**One trap, measured, and closed in the runtime.** A `Switcher` raises `Switch`
when its first page makes `Current` go from nothing to zero, and the pages are built
by the `.form` — which is read inside `Form`'s own constructor, before a subclass's
field initialisers run — so `SideTabs_Switch` fired with every helper on `MainForm`
still `undefined`, and nineteen handlers across the IDE, the libraries and the
examples guarded against the same thing. A `.form` raises no handler by name while
it loads now, and the guards are gone.

## Components of the project

A component is a form that is not a window (`class X extends Component`, with its
own `X.form`). *File -> New component...* writes the pair and registers the source,
the same as a new form; the only difference in the file is that a component has no
`Text`, because it has no title bar.

The IDE finds them by reading the code: `componentsInProject()` looks for
`class <Base> extends Component` in each `<Base>.js` next to a `<Base>.form`. It
cannot ask the class -- that class belongs to the project and is loaded in the
project's process, not the IDE's. What the declaration says is what the runtime
will act on, so that is what the IDE reads.

The scan feeds two things, both from `listFiles()`:

- the tree, where components are a group of their own;
- `designer.setComponents(list)`, which rebuilds the palette with a `Project` tab,
  one button per component, sized from the component's own `.form`. Each is
  listed under the name a `.form` will use for it — `Partes.Chip`, not `Chip`.

Placing one creates a **stand-in**: the designer has the runtime's widgets and none
of the project's, so there is nothing to instantiate. The stand-in is a `Component`
carrying the original node in `__node`, and `nodeOf()` writes that node back with
the geometry and the name the designer gave it -- in a box, by the runtime
serialiser's rule: a size only when the node declared one or the designer resized
it, never the size it happened to be drawn at. Its property grid offers
`Name`, `X`, `Y`, `Width` and `Height` -- what the designer really owns -- and
`Visible`, which every control has and which lives in the node. Everything
else belongs to the component, and a property one could edit and lose on the next
save would be worse than one that is not shown.

**A stand-in is hidden like the control it stands for.** A built control is handed
its `Visible: false` and drops out of the drawing; a stand-in used to be handed
only its name and geometry, so a component a form keeps hidden -- a `Report` that
only ever prints -- sat on the board under everything that is shown. It stays in
the control tree, which is where a hidden control is selected from.

**And it is drawn rather than named**, out of the component's own `.form`, by the
machinery a list's [design-time item](#what-a-list-holds-while-it-is-being-designed)
already needed: the same `buildNode`, the same rule that nothing under it is a
control of this form. It is safer here than there and needs no mark at all -- the
widget is a `Component`, and the runtime's serialiser has written a component as a
black box since components existed, so what is inside cannot reach the file.

What the designer still cannot do is **run** the component's class, and three
cases come out of that looking identical: a type this project has no `.form` for,
a component whose form is empty, and the painted half -- a `Chart` declares one
`DrawingArea` and everything one recognises about it is painted by code. All three
would be a tinted rectangle with nothing in it, which says less than the
`[Chart]` box this replaced, so **a component whose drawing shows no prose says
what it is**: the component icon and its type, in a row. The icon is the pair
`Palette` and `ControlTree` already name a component with -- the desktop's
`application-x-addon-symbolic` first and the project's own
`bta-component-symbolic.svg` behind it -- so the canvas, the tree and the palette
cannot come to disagree about what a component looks like.

The tint stays either way, and it is the only thing left saying *this one is not
yours*: the grey box used to say it in words and a drawing cannot.

The same mechanism carries a form that uses a component the IDE cannot build:
opening it, moving things around and saving leaves the component exactly as it was.
