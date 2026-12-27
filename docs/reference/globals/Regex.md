# Regex

A pattern, with nothing remembered between questions.

```js
const pair = new Regex("(?<key>\\w+)\\s*=\\s*(\\d+)");

pair.IsMatch(text)
pair.IsMatchAt(text, i)               // starting exactly at i, nothing copied
const m = pair.Match(text);           // the first, or null
m.Value; m.Index; m.Length; m.Group("key"); m.Group(1); m.Group(0)
for (const m of pair.Matches(text)) …
pair.Replace(text, "${key}")          // .NET substitution: $1, ${name}, $&, $$
pair.Split(text)
Regex.Escape(name)                    // a name as a literal inside a pattern
```

## Every member

| | |
|---|---|
| `new Regex(pattern, [options])` | a pattern. `options` is `{ IgnoreCase, Multiline, Singleline, Unicode, IgnorePatternWhitespace }` |
| `IsMatch(text)` | whether it matches at all |
| `IsMatchAt(text, index)` | whether it matches starting exactly at `index` -- the text is not copied, and what must come before is a lookbehind: `(?<=\bof )` |
| `Match(text, [start])` | the first match at or after `start`, or `null` |
| `Matches(text)` | every match, for a `for…of`. A match of nothing is never inside an emoji |
| `Replace(text, with, [count])` | the text with the matches replaced. **All of them** unless a count says how many. The replacement is a text (`$1`, `${name}`, `$&`, `$$`) or a function handed **one argument, the `Match`** -- a group is `m.Group(1)`, not a second parameter -- that answers text or a number; a function declaring more parameters, or answering anything else, is refused |
| `Split(text)` | the pieces between the matches |
| `Regex.Escape(text)` | the text as a **literal** inside a pattern |

**On a match**: `Value`, `Index`, `Length`, `Group(n)` or `Group("name")` --
one door for both kinds, `""` for a group that took no part -- and
`GroupCount`. A `Groups` array used to answer the numbered ones as well; it
is gone, and reading it says to use `Group`.

## No `lastIndex`

**Nothing is remembered between questions**, which is why a `Regex` can be a
`const` at the top of a file and used from anywhere. A JavaScript `RegExp` with
`/g` carries a cursor, and the bug that comes of it — every second call failing,
or a loop that never ends — is a rite of passage this type does not have.

## Unicode

`Unicode` is JavaScript's `u`, and it is worth asking for: without it `\p{L}`
does **not** fail — it compiles and matches the literal text `p{L}` — and `.`
counts one UTF-16 unit, so an emoji is two matches rather than one.

```js
new Regex("\\p{L}+").IsMatch("ñ")                     // false, and silently
new Regex("\\p{L}+", { Unicode: true }).IsMatch("ñ")  // true
new Regex(".").Matches("🙂").length                    // 2
new Regex(".", { Unicode: true }).Matches("🙂").length // 1
```

A match of **nothing**, which `x*` or an empty pattern makes at every place, is never
found inside an emoji, with `Unicode` or without it: `new Regex("x*").Replace("a🙂", "-")`
is `-a-🙂-`.

## The engine, and the name that is gone

`RegExp` is **not in the language**: `close_hatches` takes the name, and
`RegExp.prototype.constructor` with it so `(/(?:)/).constructor` cannot hand the
function back. **A literal is a way to write the pattern, and only a `Regex`
runs it**: `new Regex(/\d+\.\d+/i)` takes it -- its `i`, `m`, `s` and `u` as
the options, its `g` meaning nothing since every verb here sees every match --
with no backslash doubled. Its own `test` and `exec`, and `replace`, `split`,
`match`, `matchAll` and `search` of a string handed one, refuse naming the
`Regex` call to write (`text.replace(/x/g, …) is not part of this language:
use new Regex(/x/g).Replace(text, replacement)`), and `bintana check` says the
same where the literal is. A pattern **built from a string** is the other
spelling, for what is only known at run time: `` new Regex(`\\b${Regex.Escape(name)}\\b`) ``. `rad.js` captured the constructor before the name
went, which is what `Regex` is built on — see
[language.md](https://github.com/getbintana/bintana-llm/blob/main/docs/llm/language.md#what-is-not-installed).

## Replacing

`Replace` uses the .NET substitution syntax: `$1`, `${name}`, `$&` for the whole
match, `$$` for a dollar. A **function** may be given instead, and it is handed
the `Match` — which is how a replacement that has to look something up is
written.

## `Regex.Escape`

**The one that is easy to forget**: any pattern built around a name the program
did not choose needs it. A file called `a.b` matches `a?b` as a pattern and only
`a.b` as a literal, and a search box where somebody typed `(` is an exception
waiting to happen.

## What goes wrong

- **`/x/.test(s)` threw.** A literal runs nothing on its own: `new Regex(/x/).IsMatch(s)`.
- **`new Regex(undefined)` threw.** The pattern is text or a literal; it used to search for the text `"undefined"`.
- **A user's search text threw.** `Regex.Escape`.
- **`\p{L}` matched nothing.** `Unicode` was not asked for, and the pattern meant the literal `p{L}`.
- **Only the first match was replaced.** It replaces all — unless a `count` said
  otherwise, or what was used was `String.replace` with a plain string.
- **A named group came back `undefined`.** It did not participate in that match;
  groups are per match.

## See also

[`Text`](Text.md) · [`Locale`](Locale.md), whose `Matches` is what a search box
usually wants instead
