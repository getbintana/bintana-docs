# Locale

The user's language, and their way of writing numbers, money, dates and names.

Two jobs in one object, and they are worth telling apart: **the catalogue**,
which is how the words of an application reach a person in their own language,
and **the conventions**, which are how a number, an amount, a date and an order
are written where they live.

## Every member

**The catalogue**

| | | |
|---|---|---|
| `Available` | the catalogue names this project ships, sorted — what a language menu is built from | [the catalogue](#the-catalogue) |
| `Context(ctxt, msgid, …args)` | gettext's `msgctxt`, for the word that is not translated the same way twice — *Open* the verb on a button and *Open* the state of a file | [the catalogue](#the-catalogue) |
| `Current` | which catalogue is in use, `""` for none | [the catalogue](#the-catalogue) |
| `Plural(one, many, n, …args)` | the form `n` takes **by the catalogue's own rule** — which is not *one or many* in every language, and is why this is not an `if` you write yourself | [the catalogue](#the-catalogue) |
| `Read(path)` | a catalogue as data, losing nothing: entries, contexts, plurals, comments and the fuzzy flags | [the catalogue](#the-catalogue) |
| `Text(msgid, …args)` | the catalogue's version of a string, with `{0}`, `{1}` filled in from the arguments | [the catalogue](#the-catalogue) |
| `Write(path, entries)` | those entries back as a `.po` — the same shape `Read` answers with, so the two are one pair | [the catalogue](#the-catalogue) |

**The conventions**

| | | |
|---|---|---|
| `Compare(a, b)` | `-1`, `0` or `1`, in the order this desktop puts names in | [order and search](#order-and-search) |
| `Currency(value, [decimals \| options])` | money, with the symbol where this desktop puts it — which is before the number in some places and after it in others — and the minus where this desktop puts that | [numbers and money](#numbers-and-money) |
| `Date(when, [format])` | `"Date"` `"Time"` `"DateTime"` `"ISO"` `"Weekday"` `"Month"` | [dates](#dates) |
| `DecimalPoint` | the character a decimal is written with here, for the rare case that has to parse one back | [numbers and money](#numbers-and-money) |
| `Contains(text, needle)` | whether `text` contains every word of `needle`, in any order, **accents and case folded** -- whether a search for `needle` should find `text` | [order and search](#order-and-search) |
| `Number(value, [decimals \| options])` | grouped, with this desktop's separators | [numbers and money](#numbers-and-money) |
| `Parse(text, [options])` | a [`Decimal`](Decimal.md), or `null` when the text is not a number | [numbers and money](#numbers-and-money) |

## The catalogue

| | |
|---|---|
| `Text(msgid, …args)` | the catalogue's version of a string, with `{0}`, `{1}` filled in from the arguments. **The msgid itself when there is no entry**, so an application with no catalogue at all still reads correctly |
| `Plural(one, many, n, …args)` | the form `n` takes **by the catalogue's own rule** — which is not *one or many* in every language, and is why this is not an `if` you write yourself. `n` also fills `{0}`. A fraction takes the plural, and `{0}` is all of it, spelled as `Locale.Text` spells a number. What is no number throws |
| `Context(ctxt, msgid, …args)` | gettext's `msgctxt`, for the word that is not translated the same way twice — *Open* the verb on a button and *Open* the state of a file. The context is part of the key and is never shown |
| `Current` | which catalogue is in use, `""` for none. **Assigning reloads it, and affects only what is built afterwards** — a form already on screen keeps the words it was built with |
| `Available` | the catalogue names this project ships, sorted — what a language menu is built from |
| `Read(path)` | a catalogue as data, losing nothing: entries, contexts, plurals, comments and the fuzzy flags. What a translation editor reads |
| `Write(path, entries)` | those entries back as a `.po` — the same shape `Read` answers with, so the two are one pair. **Nothing is lost in either direction**, which is what makes an editor built on them safe on a file it only half understands. The two are one pair: what the reader kept, the writer writes |

**Most text needs none of these calls.** What a `.form` declares — a caption, a
tooltip, a placeholder, the items of a list — goes through the catalogue by
itself, because the loader knows which properties hold prose. `Locale.Text` is
for the sentences a program *composes*, and
[`Fill`](../widgets/Widget.md#words-on-it) is for the declared one that needs a
number in it.

## Numbers and money

| | |
|---|---|
| `Number(value, [decimals \| options])` | grouped, with this desktop's separators. As many decimals as the value has, unless told. What rounds to zero has no sign |
| `Currency(value, [decimals \| options])` | money, with the symbol where this desktop puts it — which is before the number in some places and after it in others — and the minus where this desktop puts that: `-$ 5,00` in Argentina, `€ -5,00` in the Netherlands, `($5.00)` in Hong Kong |
| `Parse(text, [options])` | a [`Decimal`](Decimal.md), or `null` when the text is not a number. **`null` and not a throw**: a field being typed into is not an error. The same format read backwards, with the symbol, the prefix and the suffix read when they are there and not asked for. A thousands separator has to be where this desktop puts it: `1,234.56` is `null` where the comma is the decimal point |
| `Size(bytes, [options])` | a count of bytes as a person reads it: `"0 B"`, `"512 B"`, `"1,5 MB"`, with this desktop's decimal comma and one decimal. Units of 1000 (`kB`, `MB` -- what file managers show); `{ Binary: true }` is units of 1024 (`KiB`, `MiB`); `{ Decimals: n }` another precision |
| `Duration(seconds, [options])` | a length of time as a clock shows it: `"0:07"`, `"4:05"`, `"1:02:03"` -- minutes and seconds, and hours only when there are some. Rounded to the second; `{ Hundredths: true }` keeps two decimals with this desktop's decimal mark (`"4:05,27"`), cut rather than rounded, as a stopwatch reads. A negative length keeps its sign |
| `DecimalPoint` | the character a decimal is written with here, for the rare case that has to parse one back |

```js
Locale.Number(1234567.891)        // 1.234.567,891
Locale.Number(1234567.891, 2)     // 1.234.567,89
Locale.Number(km, { Decimals: 1, Suffix: " km" })   // 12,5 km
Locale.Currency(v, { Symbol: "US$" })               // US$ 1.234,56
Locale.Parse("1.234,56")          // → 1234.56
Locale.Parse("12,5 kg", { Suffix: " kg" })
```

```js
Locale.Size(1536000)                    // 1,5 MB
Locale.Size(1536, { Binary: true })     // 1,5 KiB
Locale.Duration(245)                    // 4:05
Locale.Duration(3723)                   // 1:02:03
Locale.Duration(245.27, { Hundredths: true })   // 4:05,27
```

**A size and a length of time are the two numbers every file and media
application shows**, and before these each example wrote its own -- nine
copies, one of them with `toFixed(1)`, which writes `1.5 MB` in a window that
says `1,5` everywhere else. The unit is chosen after rounding, so 999 950
bytes is `1,0 MB` and never `1000,0 kB`; a duration rounds to the second and
is not a time of day, which is what [`Date(when, "Time")`](#dates) answers.

**The options object is the same format a [`DecimalBox`](../widgets/DecimalBox.md)
keeps**, so a label and a field spell an amount the same way:
`{ Decimals, Group, Prefix, Suffix, Symbol, Before, Space, Currency }`. A unit is
format and not prose — a suffix that has to be translated goes through
[`Locale.Text`](#the-catalogue) at the call site.

**`Parse` reads what a person types, and does not guess.** The symbol, the prefix and
the suffix may be missing, and the sign may go on either side of the symbol. A
thousands separator has to be where this desktop puts it: in Spanish `1.234,56` and
`1234,56` are the same number, and `1,234.56` is `null`. With no decimal sign in the
text, one out of its place is read as the decimal point: `12.5` is twelve and a half,
and `1.234` is 1234.

**`Symbol` is another currency, and the side it goes on is still this desktop's.**
`{ Symbol: "US$" }` writes `US$ 1.234,56` here and `$1,234.56` on a US desktop,
which is what a finance app handling several currencies needs — the symbol and
the places are the currency's, the separators and the placement are the locale's,
and there is no table of currencies in the runtime.

**Both take a [`Decimal`](Decimal.md) and write it from its own digits**, never
through a double — which is the other half of the exact-money story and the
reason a total on screen and a total in the database are the same number.

## Dates

| | |
|---|---|
| `Date(when, [format])` | `"Date"` `"Time"` `"DateTime"` `"ISO"` `"Weekday"` `"Month"`. `when` is a `Date` **or** a `"YYYY-MM-DD"` string. The default -- `"Date"` -- is the desktop's own pattern **with the year in four digits** |

```js
Locale.Date("2026-12-25")             // 25/12/2026
Locale.Date("2026-12-25", "Weekday")  // viernes
Locale.Date(new Date(), "DateTime")   // lun 31 ago 2026 14:05:09
```

**The words and the order are the system's.** On Linux they are glibc's for
the desktop's `LC_TIME`; on Windows, Windows' own for the regional format the
person chose (`GetDateFormatEx`) -- so a Spanish desktop reads `31/08/2026`,
`lunes` and `agosto` on both. `LC_ALL`, `LC_TIME` or `LANG` name another
locale on either, and `C` is the known one: `08/31/2026`, `Monday`, `August`.
`Weekday` and `Month` are always the Gregorian calendar's names, since they
go in a sentence with a day and a year the program holds; `Date`, `Time` and
`DateTime` are in the person's calendar, which on Windows may be another (ar-SA's
is the Hijri).

**It takes a calendar date as it stands**, so nothing a [`Day`](Day.md) or a
`Field.Date` holds ever needs converting. Reaching for `new Date(y, m, d, 12)` to
get a month or a weekday out of one is the mistake this saves you — the noon is
there to dodge the time zone that borrowing an instant introduced, and the string
never had one.

## Order and search

| | |
|---|---|
| `Compare(a, b)` | `-1`, `0` or `1`, in the order this desktop puts names in. `localeCompare` is **refused** and its message points here: it compares code units and puts `Álvarez` after `Zapata` |
| `Contains(text, needle)` | whether `text` contains every word of `needle`, in any order, **accents and case folded** -- whether a search for `needle` should find `text`: `cordoba` finds `Córdoba`, `ver` finds `Echeverría` and `maria alv` finds `Álvarez, María`. `toLowerCase().includes()` does none of them. Was `Locale.Matches`, beside a `Regex.Matches` that answers a list |

```js
rows.sort((a, b) => Locale.Compare(a.Name, b.Name));
```

**A [`Task`](Task.md) gets the whole `Locale`, in a catalogue of its own.**
The worker builds it from the same `po/` directories, pinned to the language
the application had when `Start` was called; `Locale.Current` inside the task
reloads only that task's copy, and changing the language on the main thread
does not move the words under a running task. So a worker can sort ten thousand
names *and* translate the report it is writing — and `Read`/`Write` are there
too, because they are file I/O and touch no catalogue.

## What goes wrong

- **A sort put the accented names at the end.** A plain `<`, or a bare `sort()`
  with no comparator — `localeCompare` refuses now and says so, but the other
  two are silent and give the same wrong order.
- **A bare `sort()` put `10` before `9`.** With no comparator it compares text, so
  numbers want `sort((a, b) => a - b)`; and `Locale.Compare` is not a natural
  order either (`a10` before `a9`).
- **`toLocaleString()` printed `1234567.891`.** There is no `Intl`, so it, and
  `toLocaleDateString`/`toLocaleTimeString`, wrote the engine's format whatever the
  desktop; they are refused now, naming `Number`, `Currency` and `Date`, the
  words that follow it.
- **A search box could not find a name with an accent in it.** `Matches`.
- **The window kept the old language after switching.** Assigning `Current`
  affects what is built afterwards: rebuild the form, or restart.
- **A number came out with a dot where the user expects a comma.** `String(n)`
  instead of `Locale.Number`.
- **A total was a cent out.** A double got in; see [`Decimal`](Decimal.md).
- **A translated sentence had `{0}` in it.** Nothing filled it: the arguments go
  to `Text`, or the control's own `Fill`.

## See also

[`Decimal`](Decimal.md) · [`Day`](Day.md) ·
[resources.md](../../resources.md), for catalogues and what goes in one ·
[`examples/i18n`](https://github.com/getbintana/bintana/tree/main/examples/i18n)
