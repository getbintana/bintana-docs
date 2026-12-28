# Source

What the compiler answers about a JavaScript text, with nothing run: whether it
compiles, what it declares, which names it leaves for the rest of the program,
and which are a form's controls. It is what an editor or a checker is built
from — the IDE and `bintana check` are — and it was `Application`'s until the
second audit of the language: `Application.CheckSource` is now `Source.Check`,
and each old name refuses with the new one.

## Every member

| | | |
|---|---|---|
| `Check(text, [class], [names])` | `null` when the text is valid JavaScript, else `{ Message, Line, Column }` | [a text](#a-text) |
| `Symbols(text)` | what the text declares — `[{ Name, Kind, Line, Parent, Super, From, Optional, Params, End, Doc, Returns, Options }]`, out of the parser and with nothing run | [a text](#a-text) |
| `FreeNames(text)` | every name the text reads, writes or calls that nothing in it declares and the runtime does not answer — one row per use, in the order of the code, out of the compiler and with nothing run | [a text](#a-text) |
| `FormUses(text, class, names)` | every bare name the compiler resolves to a `.form`'s scope in `text`, with the names of the form passed in | [a text](#a-text) |

## A text

| | |
|---|---|
| `Check(text, [class], [names])` | `null` when the text is valid JavaScript, else `{ Message, Line, Column }`. What an editor checks a file with before saving it, and the answer `new Function(src)` is not allowed to give.  With a form's class and the names its `.form` declares, a bare `Btn = 1` or `delete Btn` is refused here, before the form loads |
| `Symbols(text)` | what the text declares — `[{ Name, Kind, Line, Parent, Super, From, Optional, Params, End, Doc, Returns, Options }]`, out of the parser and with nothing run. **`Kind` is `"Class"`, `"Function"`, `"Method"`, `"Static"`, `"Getter"`, `"Setter"`, `"StaticGetter"`, `"StaticSetter"` or `"Field"`** (a public instance field of a class, `total = 0;`, with `Parent` the class), or **`"Assigned"`** (a function assigned at the top level, named by its target as written — `File.LoadJson`, `Widget.prototype.Dump` — and each function an object literal holds when the literal is assigned there, as `Target.Name`), or **`"Variable"`** (each `let`/`const`/`var`, destructured name, `for...of` variable and `catch` binding, at its line) and **`"Scope"`** (every function, anonymous ones included, with its `Params` and the lines it spans, `Line` to **`End`**; one that fails to parse spans up to where it broke) — together, what a name can mean where the cursor is — or, in a module, **`"Export"`** (one per name it publishes, at its `export`: `Name` the exported name, `default` or `*`, `Parent` the local name it stands for) and **`"Import"`** (one per binding, at its `import`: `Name` the local name, `Parent` the name imported, `default` or `*`), each with **`From`**, the specifier, `""` for an export of the file's own, and **`Optional`** true for an `import optional` — the member kinds are what separates `Value: T` from `Value(): T`, and a property of the class from one of the instance. **`Params` is the parameter list in the spelling a declaration uses** — `(message, [options], ...rest)`, `()` for a member that takes none, `""` for a class — for members and top-level functions, and **it is the function's own**: an arrow in its body or in a default value does not replace it. It is the one answer a host cannot get elsewhere, because ECMAScript discards a parameter's name at parse time and `Function.length` is a lower bound the moment one has a default. **`Super` is the name in a class's `extends`** and `""` for everything else, including an `extends` that is not a bare identifier. **`Doc` is the JSDoc comment touching the declaration** — the text before its first `@tag` — and **`Returns` the type in its `@returns {T}`**, both `""` when there is none, and **`Options` the keys its `@options A, B` names**, `[]` when none; a comment that does not end on the line above or the same line documents nothing. What an editor lists a file with, and the answer a pattern is not allowed to guess at |
| `FreeNames(text)` | every name the text reads, writes or calls that nothing in it declares and the runtime does not answer — one row per use, in the order of the code, out of the compiler and with nothing run. **What is left is what the rest of the program has to answer**: another file's export, a library's class, a script's top-level declaration — or nothing, which is a `ReferenceError` on the day that line runs. The runtime's answer is the one it had before the program's first file, so an editor asking about another project is not answered out of its own scope, and a name the language took away (`setTimeout`) is listed. **`typeof X` is not a use**, since it asks whether a name exists. In a script the file's own top-level names are listed too, because a script's top level is the global scope; in a module they are bound. `[]` for a text that does not compile — `Source.Check` says why |
| `FormUses(text, class, names)` | every bare name the compiler resolves to a `.form`'s scope in `text`, with the names of the form passed in. What an editor's rename moves: a local, a parameter, a static member, a constructor, a string and a comment look like a name and only the compiler knows which ones are the control. |

**`Symbols` is `Source.Check`'s compile asked a different question.** `Kind` is
`"Class"`, `"Function"`, or one of the member kinds below, `Parent` is the class a method is in and
`""` otherwise, and the parser is the one that would run the file — so a
declaration in a comment or a string is not one, and a method is a method at any
indentation.

**`Params` is what a host cannot get any other way.** ECMAScript discards a
parameter's name when it compiles the declaration, so the function object keeps
the count and not the names, and the count is a *lower bound* the moment one
parameter has a default — `(a, b = 1, c)` reports 1. The parser has the names,
in order, with which are optional and which is a rest, and reports them in the
spelling a declaration uses — `(message, [options], ...rest)`, separated by
`, ` — with `""` for a class, `()` for a member that takes none, and a
top-level function's own list (`""` when it takes none). **The list is the
function's own**, whatever its body holds: an arrow in the body or a function
in a default value has a list of its own and does not replace it — which is
exactly what it did before, when `Ask(message, options)` with a
`map((x, y, z) => x)` inside reported `(x,y,z)`. A function whose list does not
parse is still listed, with what was read of it.

**`Kind` carries the ways of not being a plain method.** `Static`, `Getter`,
`Setter`, `StaticGetter` and `StaticSetter` were all `Method` before the parser
learned to tell them apart, and a reader that cannot say which is the
difference between `Value: T` and `Value(): T` — or, for `static get Fields()`,
between a property of the instance and one of the class.

**`Variable` and `Scope` are what a name can mean where the cursor is.** A
`Variable` is every declared name at its line -- a `let`, a `const`, a `var`, a
`catch` binding, each name a destructuring declares, a `for...of` variable -- and
a `Scope` is every function, arrows and function expressions included, with its
`Params` and the lines it spans, `Line` to `End` (`End` is 0 for every other
kind). An editor puts them together: the scopes that contain a line give their
parameters, and the variables declared inside them above it are the locals. A
function that does not parse is a scope up to where it broke -- which is where
somebody is typing.

**`Super` is what makes the answer a shape and not a list of names.** It is the
name in a class's `extends` clause, and `""` for a class that declares none,
for a method, and — deliberately — for an `extends` that is not a bare
identifier, which reports no name rather than a wrong one. It matters because a
class declared in a file the process never runs is a lexical binding and not a
class, so nothing can ask the runtime what it has: an editor reading a library's
source was offered the 2 members a class declares and none of the 66 it
inherits. A class that breaks in its own body still reports the supertype it
read before the break, and one that breaks *in the heritage* is listed with none.

Text that does not compile answers what the parser reached before
the error: an editor reads this while somebody types, and the complaint is
`Source.Check`'s to give. Nothing runs.

## See also

[`Runtime`](Runtime.md), whose `Replacements()` is what `FreeNames` lists a
taken name against · [`Application`](Application.md)
