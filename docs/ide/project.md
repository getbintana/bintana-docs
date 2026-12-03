# The project

A project is a folder: `project.btp`, a `.form` per window and a `.js` per
class. The **Project** tree shows every file the project declares, grouped by
what it is. Click a row to open it; right-click or the *File* and *Project*
menus are where things are added.

## project.btp

`project.btp` is the project itself:

```json
{
  "id": "io.github.you.MyApp",
  "name": "MyApp",
  "startup": "Form1",
  "sources": ["Form1.js"],
  "description": "My first Bintana app",
  "version": "1.0"
}
```

- `id` is the identity: the settings and data folders, the window class, the
  name a package and a `.desktop` entry carry. It is required for a project that
  runs.
- `startup` names the form class that opens. A project with a `main` instead
  runs without a window.
- `sources` is the order the files are loaded in; a class that extends another
  of the project needs its parent first.
- `uses` names the libraries the project names: `dialog`, `charts`, `report`,
  `markdown`, `xlsx`, `package` and the rest.

*Project → Project settings…* edits it in a form, and the file is also a text
file: the IDE opens it with highlighting and its own checks. The
[format reference](../formats.md#projectbtp) is the whole grammar.

## What can be added

| | |
|---|---|
| **Form** | A window: a `.form` and its class. `Ctrl+Shift+N` is a whole new project; this is a new form in it. |
| **Component** | A class of the project that a form can place: its own `.form` and code. |
| **Module** | A `.js` with no form: helpers, a model, a class the program shares. |
| **Test** | `tests/<Name>Test.js`, one class extending `Test`. |
| **Connection** | A database or a network part the form owns. |

The application's own information — name, icon, summary, screenshots, the
metainfo a package carries — is *Project → Application info…*. *Project →
Installed applications…* lists what *Install as user application…* put in the
menu.

## Text, images and styles

- **Translations** live in `po/`. *Project → Update translations* re-extracts the
  literals the program shows; *New translation…* adds a language; the external
  editor opens the catalogue.
- **Images** named in the project are copied into the tree and can be dropped on
  an `Image` or a `Picture`. The application icon is an SVG in `icons/`.
- **`app.css`** is the project's own stylesheet. It is edited like any file,
  with CSS completion, and it is where the designer's `Style` classes come from.

The rule for every one of them is the same as the code: what the program brings
travels in the project folder; what it makes goes in `Application.DataDirectory`.
[Your first app](../first-app.md#5-where-everything-lives) has the table.

## Git

*Git* reads the project's repository when the folder is one:

- **Changes** (`Ctrl+Shift+D`) is the diff of what is not committed, beside the
  tree; **History** (`Ctrl+Shift+H`) is the log.
- **Branch** creates, switches and deletes; **Fetch**, **Pull** and **Push** are
  one command each.
- **Start a repository here…** and **Clone a repository…** are the two ways in.

The IDE does not hide git: it runs the same `git` the terminal would, shows what
it printed, and refuses when the repository is in the middle of something.
The [Git section](../ide.md#git-and-the-diff-before-the-commit) says what it
does and what it deliberately does not.

## Export and package

| | |
|---|---|
| *Project → Export project…* (`Ctrl+Shift+E`) | The project as one archive, without the files git ignores. |
| *Project → Package for Flatpak…* | A manifest, the metainfo, the icon and a `.desktop`, ready for `flatpak-builder`. |
| *Project → Windows installer…* | An NSIS setup from the same project, on Windows. |
| *Project → Install as user application…* | One menu entry for this user, no root and no package. |

The packaging rules — what a metainfo must say, what an icon must be, what a
database has to declare — are in [Package](../llm/package.md) and
[Installing Bintana](https://github.com/getbintana/bintana/blob/main/docs/installing.md).
