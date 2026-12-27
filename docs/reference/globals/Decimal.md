# Decimal

Exact base-10 arithmetic, with the ordinary operators. **This is what money is.**

```js
const price = new Decimal("19.99");
const total = price * qty + tax;             // exact, to the cent
```

A double cannot hold `19.99`, and three of them added up are a cent out often
enough to be noticed by the one person whose invoice it happened to. This type
holds the digits somebody wrote and does arithmetic on them.

## Every member

| | | |
|---|---|---|
| `new Decimal(value, [decimals])` | from text, a number or another decimal | [making one](#making-one) |
| `Abs()` | its magnitude | [asking about one](#asking-about-one) |
| `Equals(other)` | whether the two are the same number | [asking about one](#asking-about-one) |
| `IsExact` | whether the value is exactly what its digits say | [asking about one](#asking-about-one) |
| `ToNumber()` | the nearest double, asked for **by name**: for a chart, a width, a percentage — anywhere the value stops being money | [leaving the type](#leaving-the-type) |
| `Round(decimals, [how])` | `"Away"` (the default — the half goes away from zero, which is what an invoice does), `"Even"` (banker's), `"Zero"`, `"Up"`, `"Down"` | [rounding](#rounding) |
| `Scale` | how many decimal places it carries — `2` for money that came from `"19.99"` | [asking about one](#asking-about-one) |
| `Sign` | `-1`, `0` or `1` | [asking about one](#asking-about-one) |
| `Trim()` | drops trailing zeros | [rounding](#rounding) |
| `toJSON()` | its own text, so a file reads back as itself | [leaving the type](#leaving-the-type) |
| `toString()` | its own text, so `${d}` is exact | [leaving the type](#leaving-the-type) |
| `Decimal.Split(total, parts)` | pieces that add back up to the total, **exactly** | [splitting](#splitting) |

## Making one

| | |
|---|---|
| `new Decimal(value, [decimals])` | from **text**, a number or another decimal. `decimals` fixes the scale |

**Construct from text, not from arithmetic on numbers.** A plain number is read
through the shortest text that is the same double -- which is what its literal
says -- so `new Decimal(0.1)` is a tenth and `price + 0.2` works. What cannot be
recovered is a double that is already wrong: `0.1 + 0.2` worked out as numbers is
0.30000000000000004 before the decimal ever sees it, and a **number** with more
than nine places is refused. A **text** may have up to eighteen. Everything that arrives as text — a field, a JSON file, a
database column — should stay text until it is a `Decimal`.

## The operators

`+ - * /`, `< > <= >=` and unary `-` all work, and they mix with ordinary numbers
and strings: `price * 3`, `price - "0.99"`. That is the whole reason this type is
worth having rather than a library of `add(a, b)` calls — the arithmetic in a
program reads like arithmetic.

## Rounding

| | |
|---|---|
| `Round(decimals, [how])` | `"Away"` (the default — the half goes away from zero, which is what an invoice does), `"Even"` (banker's), `"Zero"`, `"Up"`, `"Down"`. `decimals` is a whole number, and anything else throws |
| `Trim()` | drops trailing zeros: `2.50` → `2.5` |

**Round where the money is decided and not on the way to the screen**: a total
rounded for display and stored unrounded is a total that disagrees with itself
the next time it is added up.

## Asking about one

| | |
|---|---|
| `Scale` | how many decimal places it carries — `2` for money that came from `"19.99"` |
| `Sign` | `-1`, `0` or `1` |
| `Abs()` | its magnitude |
| `IsExact` | whether the value is exactly what its digits say. `false` for a third, written at nine places, and for one that needs more than eighteen places or more digits than fit: its text, its JSON and what a database stores are rounded, and the value in memory is not |
| `Equals(other)` | whether the two are the same number. **`===` compares two objects by identity** — `new Decimal("1") === new Decimal("1.0")` is `false`, while `<=` and `>=` answer true because those are operators this type implements (`==` is `===` here) — so **this is the comparison**. It reads a number or machine text as the operators do, at any scale; a third is never equal to the nine-place text it rounds to. What is not a number (`null`, `""`, `"abc"`) is **refused**, as the operators refuse it, and not answered `false` |

### What its text can hold

The value is a fraction and stays exact; its **text** has room for eighteen
decimal places and for about nineteen digits in all (a whole count up to
9223372036854775807 in the last place). So a value is written:

| | |
|---|---|
| whole, when it ends within that | `1234.567891 * 1.2345` is `1524.0740614395` |
| at nine places, when it never ends | `10 / 3` is `3.333333333` |
| at the places that fit, when it is large | `50000000000 / 3` is `16666666666.66666667` |

`IsExact` is `true` for the first and `false` for the other two. **Writing one of
those down rounds it, and nothing says so**: in a label, in JSON and in a database
column alike. `Round` before storing decides the places yourself.

## Leaving the type

| | |
|---|---|
| `toString()` | its own text — which is why `${d}` in a template is exact and never a double's spelling |
| `toJSON()` | the same, so `JSON.stringify` writes the digits and **a decimal in a file reads back as itself** whenever [`IsExact`](#what-its-text-can-hold) is `true`. A JSON *number* would be a double again |
| `ToNumber()` | the nearest double, asked for **by name**: for a chart, a width, a percentage — anywhere the value stops being money. Was `Number()`; a conversion is `To…`, as `Bytes.ToText()` and `ToHex()` are |

The naming is the safety: nothing turns a decimal into a double by accident, and
the one place that does it says so.

## Splitting

| | |
|---|---|
| `Decimal.Split(total, parts)` | pieces that add back up to the total, **exactly** |

Three ways of 10.00 is not 3.33 three times, and the cent that is left over has
to go somewhere; this decides, so that the pieces and the total agree.

## What goes wrong

- **A total is a cent out.** A double got in: a literal, a `Number()`, a `+`
  with something already double.
- **`JSON.parse` gave back a number.** JSON has no decimal type; read the field
  as text and construct one — which is what a [`Record`](Record.md)'s
  `Field.Decimal` does for you.
- **A sum came out with four decimal places.** Multiplication adds scales;
  `Round(2)` where the money is decided.
- **A comparison with a string failed.** It should not: `price > "20"` works.
  A comparison with `NaN` is another matter, and that came from a double.

## See also

[`Locale`](Locale.md), which writes one for the user ·
[`Record`](Record.md), whose `Field.Decimal` keeps the type through a form ·
[`Database`](Database.md), which stores the digits ·
[`examples/quote`](https://github.com/getbintana/bintana/tree/main/examples/quote)
