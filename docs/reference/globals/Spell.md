# Spell

The words and sentences behind the wavy underlines, and the checker a surface
that draws its own text calls.

`Spell` is [liblanguage](https://github.com/liblanguage/liblanguage) and the
language packs or Hunspell dictionaries installed on the machine. One engine
answers both halves: `Scan` is the misspelt words of a text, which is all a
[`DrawingArea`](../widgets/DrawingArea.md) needs while the person types, and
`Grammar` is what is wrong with its sentences -- agreement, tense, punctuation
-- for after a pause or for a `Task`. `SpellCheck` and `GrammarCheck` on an
[`Editor`](../widgets/Editor.md) draw those same ranges and open the menu on a
right-click. The engine has no widget in it, so the console host and a `Task`
have it too.

```js
Spell.Available                    // true with a language loaded
Spell.Language                     // "es_AR", the desktop's own
Spell.Languages                    // [{ Code: "es_AR", Name: "Español (Argentina)", Group: "Español", Grammar: true }, …]
Spell.Scan("una frse con errres")  // [{ Word: "frse", Start: 4, End: 8 }, …]
Spell.Grammar("Las rectas es paralela.")
                              // [{ Start: 11, End: 13, Message: …, Corrections: ["son"], Rule: …, Category: … }, …]
```

**A language is one code, and a region needs no dictionary of its own.** `es_MX`
is checked with the Spanish pack, and `Languages` lists every code and what it
brings: `Grammar` is `false` when only a Hunspell dictionary is installed, and
then `Scan` works and `Grammar` answers `[]`. The codes and their names are
`Languages`.

**It is optional at build time.** Without liblanguage the name is still there:
`Available` is `false`, `Languages` is empty, `Scan` and `Grammar` answer `[]`,
`Check` answers `true` and assigning `Language` says what is missing. That is
the same bargain [`Cipher`](Cipher.md) makes with GnuTLS.

## Every member

| | | |
|---|---|---|
| `Add(word, [language])` | adds the word to the person's **own dictionary**, where it stays across runs and counts in every language and every program that uses it | [adding and ignoring](#adding-and-ignoring) |
| `Available` | `true` when this build has liblanguage and the language in use is on the machine | [the language](#the-language) |
| `Check(word, [language])` | whether the word is right | [checking words](#checking-words) |
| `Corrections(word, [language])` | the suggestions for a word, best first, at most ten | [checking words](#checking-words) |
| `Grammar(text, [options])` | what is wrong with the sentences of a text rather than its words: agreement, tense, punctuation | [checking sentences](#checking-sentences) |
| `Ignore(word, [language])` | stops marking the word, in that language, until the program ends | [adding and ignoring](#adding-and-ignoring) |
| `Language` | the language in use, such as `es_AR` or `en`: the desktop's own until one is assigned, and `""` goes back to it | [the language](#the-language) |
| `Languages()` | the languages on this machine as `{ Code, Name, Group, Grammar }`, sorted by `Name`, which is what the language calls itself | [the language](#the-language) |
| `Scan(text, [options])` | the misspelt words of a text as `{ Word, Start, End }`, in order | [checking words](#checking-words) |
| `Supports([language])` | whether that language can be used here, also when `Languages` lists it under another region; with none or `""`, the one in use | [the language](#the-language) |
| `WordAt(text, at, [options])` | the misspelt word the JavaScript index `at` falls in, with the same `{ Word, Start, End }` shape, or `null` when that place is not one | [checking words](#checking-words) |

## The language

| | |
|---|---|
| `Available` | `true` when this build has liblanguage and the language in use is on the machine. When it is false nothing is underlined and `Scan` and `Grammar` are empty; assigning `Language` says what is missing |
| `Language` | the language in use, such as `es_AR` or `en`: the desktop's own until one is assigned, and `""` goes back to it. **A region needs no dictionary of its own** when its language is here: `es_MX` is checked with `es`. Assigning one that is not on the machine throws |
| `Languages()` | the languages on this machine as `{ Code, Name, Group, Grammar }`, sorted by `Name`, which is what the language calls itself. `Code` is what every `language` here takes, `Group` the name without the region, and `Grammar` is `false` when there is only a dictionary: then `Scan` works and `Grammar` finds nothing. The one in use is always there |
| `Supports([language])` | whether that language can be used here, also when `Languages` lists it under another region; with none or `""`, the one in use |

The default language is the desktop's own, or `en_US` when the desktop asks for
none and English is installed. It is resolved against the languages that are
actually here. On a machine with no language at all `Available` is false and
nothing is marked, rather than every word being marked by a checker that has
nothing to compare against. A region of a language that is here is the same
language: `es_MX` is Spanish, with whatever Spanish dictionary is installed.

## Checking words

| | |
|---|---|
| `Check(word, [language])` | whether the word is right. **No language means `true`**, so a missing one marks nothing rather than everything; ask `Available` first |
| `Corrections(word, [language])` | the suggestions for a word, best first, at most ten. Empty when there are none rather than `null` |
| `Scan(text, [options])` | the misspelt words of a text as `{ Word, Start, End }`, in order. **`Start` and `End` are JavaScript string indices** -- UTF-16 units, the ones `String.indexOf` and `slice` use -- and the range is `[Start, End)`. This is the call a surface that draws its own text uses, and it is quick enough to make while the person types. One letter alone and a word with a digit in it are never marked. `Skip` is what is not prose, as `Grammar` takes it, and a string instead of the options is the `Language`. **The first call loads the language**, up to a second or two; from a `Task` it does not stop the window, and the whole program shares what it loads |
| `WordAt(text, at, [options])` | the misspelt word the JavaScript index `at` falls in, with the same `{ Word, Start, End }` shape, or `null` when that place is not one. What a right-click asks before `Corrections`. The options are `Scan`'s |

The scanner is the runtime's own, not a call into the dictionary: it walks the
UTF-8 once, treats an apostrophe or `·` as a joiner between letters (`don't`,
`l’école`, `col·legi`), and accepts a compound the speller does not know when
its pieces are right. A single letter, a word with a digit in it and scripts
that write no space between words are left alone. `Skip` is what is not prose,
as `Grammar` takes it, and it cuts a word it touches.

The words of a language are loaded by the first call that needs them, in about
a tenth of a second for Spanish; its grammar rules wait for the first
`Grammar`. Both stay loaded for the rest of the program and are shared with
the editors and every `Task`.

```js
const bad = Spell.Scan(paragraph);
for (const word of bad)
    canvas.Underline(paragraph, word.Start, word.End);
```

## Checking sentences

| | |
|---|---|
| `Grammar(text, [options])` | what is wrong with the sentences of a text rather than its words: agreement, tense, punctuation. In order, with `Start` and `End` as `Scan` answers them, a `Message` for the person and up to ten `Corrections` for the range. Spelling is left to `Scan`. **`Skip` is what is not prose**, a list of `{ Start, End }` in order and apart: a formula or a piece of code keeps its place in the sentence, nothing inside it is reported and no correction rewrites it; with `Hidden: true` the sentence reads as if it were not there, as for a footnote mark. `IgnoreRules` is a list of `Rule` names to leave out, and a name without its `[2]` is every rule of the group. A string instead of the options is the `Language`. Empty when the language has no grammar here. **It costs far more than `Scan`**, about a quarter of a second for a page: call it after a pause, or from a `Task` |

`Grammar` reads whole sentences: agreement, tense and punctuation. Each match
carries `Start` and `End` in JavaScript's own indices, a `Message` for the
person, up to ten `Corrections` for the range, and the `Rule` and `Category`
that named it. Spelling is left to `Scan`.

`Skip` marks what is not prose: a formula or a piece of code keeps its place in
the sentence, nothing inside it is reported and no correction rewrites it.
With `Hidden: true` the sentence reads as if the span were not there, as for a
footnote mark. `IgnoreRules` is a list of `Rule` names to leave out; a name
without its `[2]` is every rule of the group.

**It costs far more than `Scan`** — about a quarter of a second for a page in
Spanish — so call it after a pause, or from a `Task`. The first call that needs
the grammar of a language loads its rules in place: its speller, the words
already added and the personal dictionary stay, and a language that is only a
dictionary answers `[]`.

```js
const issues = Spell.Grammar(note, {
    Skip: [{ Start: formulaAt, End: formulaEnd }],
});
for (const issue of issues)
    canvas.Underline(note, issue.Start, issue.End);
```

## Adding and ignoring

| | |
|---|---|
| `Add(word, [language])` | adds the word to the person's **own dictionary**, where it stays across runs and counts in every language and every program that uses it. The explicit "add to dictionary" of a correction menu; use `Ignore` for this session only. Throws when it cannot be saved |
| `Ignore(word, [language])` | stops marking the word, in that language, until the program ends |

Both are for a correction menu: *replace*, or make the next suggestion
unnecessary. `Add` writes the word to the person's one personal dictionary
(`liblanguage/personal.dic` under the user's data directory) through
liblanguage, so it survives restarts and counts in every language. The words
Enchant kept before are taken over the first time. `Ignore` is in memory, in
that language's speller, and is gone when the program exits.
