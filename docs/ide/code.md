# Writing code

[![The code editor, beside the outline](assets/code-tutorial.png)](assets/code-tutorial.png)

A form's code is one class. The designer writes the `.form`; this writes the
`.js`, and the two meet at the names: a control called `BtnSave` raises `Click`
at `BtnSave_Click` on the form that owns it.

## The handler is the name

```js
class Form1 extends Form {
    Form_Open() {
        TextBox1.SetFocus();
    }

    Button1_Click() {
        let name = TextBox1.Text.trim();
        if (!name) {
            Message.Warning("Type a name first.");
            return;
        }
        Message.Info("Hello {0}!", name);
    }

    TextBox1_Activate() {
        this.Button1_Click();
    }
}
```

- `<Control>_<Event>` is connected by its name. Nothing is registered, and
  there is no `addEventListener`.
- `Form_Open` is the first moment the controls exist.
- The controls a `.form` declares are in scope in the instance methods, so it is
  `TextBox1.Text`, not `this.TextBox1.Text`; `this.` is for the form's fields and
  methods, a menu item or an action, and a control made in code.
- A command is `<Name>_Execute`; a menu item is `<Name>_Click`.

Double-clicking a control on the designer writes the handler the event will
call. Renaming the control renames the handler with it.

## What the editor does

| | |
|---|---|
| **Outline** | The classes and methods of the file, beside the text. Click one to go there. It is built while you type. |
| `F1` | The reference for the control or member under the cursor, in a window. |
| `Ctrl+Space` | Completion: the members of what is on the left, the names in scope, and the runtime's globals. |
| `F12` | Go to the declaration of a name. |
| `Shift+F12` | Find the references of a name. |
| `Shift+F6` | Rename a symbol in the project. |
| `Ctrl+P` | Go to a file. |
| `Ctrl+Shift+O` | Go to a symbol in the open file. |
| `Ctrl+T` | Go to a symbol in the project. |
| `Ctrl+F` / `Ctrl+H` | Find, and find and replace, in the open file. |
| `Ctrl+Shift+F` | Find in the project. |
| `Ctrl+Shift+M` | Show the problems. |

The editor is a `SourceEditor` from the runtime: syntax highlighting, line
numbers, a minimap, folding and completion are the runtime's, not the IDE's
private machinery. The same control is available to any application.

## The checks while you type

The editor knows the project's classes, the runtime's surface and the names in
scope. It underlines:

- a name that is not declared anywhere;
- a member the class does not have;
- a handler that names a control the form does not declare;
- a syntax the language refuses, `async`, `await`, `import()` or `var`.

**Problems** collects them with the compiler's, the run's and the debugger's,
each with the file and line to go to. *Project → Check the project* asks the
same question of the whole tree without opening every file; `bintana check`
asks it from a terminal, with no window.

Nothing here is a separate build step: the project is the files, and the editor
is reading them.

## Without the IDE

The same files are the whole program. A model or a person can write them by
hand and run `bintana check` before `bintana .`; the
[compact contract](../llm/controls.md) is the same surface in fewer words. The
IDE is a convenience, not a privilege: everything it does a project can do.

See [The IDE](../ide.md#what-the-editor-proposes) for what the editor proposes
and how, and the [reference](../reference/) for every member.
