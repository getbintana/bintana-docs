# Spell

The dictionary behind the wavy underline, and the checker a surface that draws
its own text calls.

`Spell` is [libspelling](https://gitlab.gnome.org/GNOME/libspelling) and the
dictionaries Enchant finds on the machine. The two halves are separate on
purpose: `Scan` answers the misspelt ranges of a string, which is all a
[`DrawingArea`](../widgets/DrawingArea.md) needs, and `SpellCheck` on an
[`Editor`](../widgets/Editor.md) uses the same ranges to apply a `GtkTextTag`
and to open the correction menu on a right-click. The checker itself needs no
widget.

```js
Spell.Available                    // true with a dictionary loaded
Spell.Language                     // "es_AR", the desktop's own
Spell.Languages                    // [{ Code: "es_AR", Name: "español (Argentina)", Group: "español" }, …]
Spell.Scan("una frse con errres")  // [{ Word: "frse", Start: 4, End: 8 }, …]
```

**A language is an exact dictionary code.** `es` is not a dictionary even when
`es_AR` is; the codes and their names are `Languages`. The runtime does not
guess a variant, because a region's spelling is the person's choice and not a
prefix match.

**It is optional at build time.** Without libspelling the name is still there:
`Available` is `false`, `Languages` is empty, `Scan` answers `[]`, `Check`
answers `true` and assigning `Language` says which package is missing. That is
the same bargain [`Cipher`](Cipher.md) makes with GnuTLS.

## Every member

| | | |
|---|---|---|
| `Add(word, [language])` | adds the word to the user's **personal dictionary**, where it stays across runs | [adding and ignoring](#adding-and-ignoring) |
| `Available` | `true` when this build has libspelling and the current language has a dictionary | [the dictionary](#the-dictionary) |
| `Check(word, [language])` | whether the dictionary has the word | [checking words](#checking-words) |
| `Corrections(word, [language])` | the dictionary's suggestions, best first, at most ten | [checking words](#checking-words) |
| `Ignore(word, [language])` | stops marking the word until the program ends | [adding and ignoring](#adding-and-ignoring) |
| `Language` | the dictionary code in use, such as `es_AR` or `en_US` | [the dictionary](#the-dictionary) |
| `Languages()` | every installed dictionary as `{ Code, Name, Group }`, where `Code` is what `Language` and the optional `language` arguments take | [the dictionary](#the-dictionary) |
| `Scan(text, [language])` | the misspelt words of a text as `{ Word, Start, End }`, in order | [checking words](#checking-words) |
| `Supports(language)` | whether that exact dictionary code is installed | [the dictionary](#the-dictionary) |
| `WordAt(text, at, [language])` | the misspelt word the JavaScript index `at` falls in, with the same `{ Word, Start, End }` shape, or `null` when that place is not one | [checking words](#checking-words) |

## The dictionary

| | |
|---|---|
| `Available` | `true` when this build has libspelling and the current language has a dictionary. When it is false nothing is underlined and `Scan` is empty; assigning `Language` says what is missing |
| `Language` | the dictionary code in use, such as `es_AR` or `en_US`. It is an **exact code from `Languages`**, not a bare language: `es` is not a dictionary even when `es_AR` is. Assigning a code with no installed dictionary throws; assigning `""` asks for the desktop's own |
| `Languages()` | every installed dictionary as `{ Code, Name, Group }`, where `Code` is what `Language` and the optional `language` arguments take. What a language menu is built from; the order is the provider's. **The one in use is always there when `Available` is true**: libspelling below 0.4.5 lists none under `LANGUAGE=C`, and then that one is the list, named by its code |
| `Supports(language)` | whether that exact dictionary code is installed. `false` for `es` on a machine that only has `es_AR`; `""` asks about the current one |

The default language is the one the desktop asks for, resolved against the
dictionaries that are actually installed. On a machine with no dictionary at
all `Available` is false and nothing is marked, rather than every word being
marked by a checker that has nothing to compare against.

## Checking words

| | |
|---|---|
| `Check(word, [language])` | whether the dictionary has the word. **No dictionary means `true`**, so a missing language marks nothing rather than everything; ask `Available` first. `language` is one `Code` from `Languages` |
| `Corrections(word, [language])` | the dictionary's suggestions, best first, at most ten. Empty when there are none rather than `null` |
| `Scan(text, [language])` | the misspelt words of a text as `{ Word, Start, End }`, in order. **`Start` and `End` are JavaScript string indices** -- UTF-16 units, the ones `String.indexOf` and `slice` use -- and the range is `[Start, End)`. This is the call a surface that draws its own text uses: Math Paper maps the ranges through `Pdf.textSelection` and draws the wavy line itself. The last word of a text is included |
| `WordAt(text, at, [language])` | the misspelt word the JavaScript index `at` falls in, with the same `{ Word, Start, End }` shape, or `null` when that place is not one. What a right-click asks before `Corrections` |

`Scan` is the one member that is not a straight libspelling call: the checker
answers about one word, and the runtime walks the text with Pango's log
attributes to find the words, including the last one when the text ends without
whitespace. It is what Math Paper uses to draw its own squiggles, and what the
editors use to place their tag.

```js
const bad = Spell.Scan(paragraph);
for (const word of bad)
    canvas.Underline(paragraph, word.Start, word.End);
```

## Adding and ignoring

| | |
|---|---|
| `Add(word, [language])` | adds the word to the user's **personal dictionary**, where it stays across runs. The explicit "add to dictionary" of a correction menu; use `Ignore` for this session only |
| `Ignore(word, [language])` | stops marking the word until the program ends. It is not written to the personal dictionary; `Add` is what survives a restart |

Both are for a correction menu: `Get the suggestions, replace the range, and
offer the two words that make the next suggestion unnecessary`. `Add` writes
through Enchant to the user's own word list; `Ignore` is in memory and gone
when the program exits.
