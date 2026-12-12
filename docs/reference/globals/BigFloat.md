# BigFloat

Floating point at the bits asked for, **correctly rounded** in the way asked
for. For the digits a double loses.

```js
const x = new BigFloat("1e-8");
new BigFloat(1).Sub(x.Cos()).ToText(6);        // "5.00000e-17" -- a double says 0
BigFloat.Pi(256).ToText(30);                   // "3.14159265358979323846264338328"
```

A double has 53 bits, about sixteen digits, and a subtraction of two close
numbers throws most of them away. This type does the same operations with as
many bits as the calculation needs, and every one of them -- `Exp`, `Sin` and
`Pow` included -- answers the exact result rounded once. It is not money: for
an invoice, [`Decimal`](Decimal.md).

## Every member

| | | |
|---|---|---|
| `new BigFloat(value, [bits], [how])` | from a number (exactly), a text or another `BigFloat` | [making one](#making-one) |
| `Abs()` | its magnitude, exactly | [the operations](#the-operations) |
| `Acos([bits], [how])` | the arccosine in radians; outside -1..1, `NaN` | [the operations](#the-operations) |
| `Add(x, [bits], [how])` | the sum, rounded once | [the operations](#the-operations) |
| `Asin([bits], [how])` | the arcsine in radians; outside -1..1, `NaN` | [the operations](#the-operations) |
| `Atan([bits], [how])` | the arctangent in radians | [the operations](#the-operations) |
| `Atan2(x, [bits], [how])` | the angle of the point (x, this), as `Math.atan2(this, x)`, in radians, correctly rounded | [the operations](#the-operations) |
| `Bits` | the precision it was made with, and what an operation on it uses unless told otherwise: 128 unless asked | [bits and rounding](#bits-and-rounding) |
| `Compare(x)` | `-1`, `0` or `1` as this is below, equal to or above `x` (a `BigFloat` or a number) | [comparing](#comparing) |
| `Cos([bits], [how])` | the cosine, as `Sin` | [the operations](#the-operations) |
| `Div(x, [bits], [how])` | the quotient, rounded once; by zero it is an infinity, and zero by zero `NaN`, as in a double | [the operations](#the-operations) |
| `Equals(x)` | whether the two are the same number, at any bits | [comparing](#comparing) |
| `Exp([bits], [how])` | e to this power, correctly rounded | [the operations](#the-operations) |
| `IsFinite` | whether it is a number, neither an infinity nor `NaN` | [comparing](#comparing) |
| `IsNaN` | whether it is `NaN`: a square root or a logarithm of a negative number and an arcsine past 1 answer it, rather than throwing | [comparing](#comparing) |
| `Log([bits], [how])` | the natural logarithm, correctly rounded; of zero `-Infinity`, of a negative number `NaN` | [the operations](#the-operations) |
| `Mul(x, [bits], [how])` | the product, rounded once, as `Add` rounds | [the operations](#the-operations) |
| `Neg()` | the same value with the other sign, exactly | [the operations](#the-operations) |
| `Pow(x, [bits], [how])` | this to the power `x`, correctly rounded; a negative base with a power that is not whole is `NaN` | [the operations](#the-operations) |
| `Round([how])` | a whole number | [the operations](#the-operations) |
| `Sign` | `-1`, `0` or `1`, and `NaN` for `NaN` | [comparing](#comparing) |
| `Sin([bits], [how])` | the sine of this many radians, correctly rounded, however large | [the operations](#the-operations) |
| `Sqrt([bits], [how])` | the square root, correctly rounded; of a negative number, `NaN` | [the operations](#the-operations) |
| `Sub(x, [bits], [how])` | the difference, rounded once, as `Add` rounds | [the operations](#the-operations) |
| `Tan([bits], [how])` | the tangent, as `Sin` | [the operations](#the-operations) |
| `ToNumber([how])` | the double it rounds to | [leaving the type](#leaving-the-type) |
| `ToText([digits], [how])` | the value in decimal | [leaving the type](#leaving-the-type) |
| `toJSON()` | its text, as `ToText()` writes it | [leaving the type](#leaving-the-type) |
| `toString()` | its text, as `ToText()` writes it, so `${x}` is the value | [leaving the type](#leaving-the-type) |
| `BigFloat.Pi([bits], [how])` | π at `bits` (128 unless asked), rounded by `how` | [the operations](#the-operations) |

## Making one

| | |
|---|---|
| `new BigFloat(value, [bits], [how])` | from a number, a text or another `BigFloat`; with nothing, zero |

**A number is read exactly**: every double is a binary fraction, so
`new BigFloat(0.1)` is the double nearest a tenth, `0.1000000000000000055…`,
to the last digit. **A text is read at the bits asked**, rounded by `how`, so
`new BigFloat("0.1")` is a tenth to 128 bits. Text takes an exponent
(`"1.5e-30"`), `Infinity` and `NaN`, and hexadecimal with a binary exponent
(`"0x1.8p+1"` is 3), which writes a value exactly; anything else is refused.
Another `BigFloat` keeps its value and its bits unless `bits` is given.

## Bits and rounding

| | |
|---|---|
| `Bits` | the precision it was made with, and what an operation on it uses unless told otherwise: 128 unless asked |

A value is 128 bits unless asked, and up to 65536 (about 19,700 digits). An
operation answers at the larger of its operands' bits (a plain number counts
as 53), or at the `bits` it is given.

`how` is one of the five names [`Decimal.Round`](Decimal.md#rounding) uses:
`"Even"` (the default: to nearest, a tie to the even neighbour), `"Away"`
(to nearest, a tie away from zero), `"Zero"`, `"Up"` (towards +infinity) and
`"Down"` (towards -infinity). **The last two are why each operation takes
it**: the same operation rounded `Down` and `Up` gives two values that hold
the exact answer between them, so a calculation can carry an interval and
know which of its digits are right.

```js
const lo = new BigFloat(1).Exp(64, "Down");
const hi = new BigFloat(1).Exp(64, "Up");     // e is between lo and hi
```

## The operations

| | |
|---|---|
| `Add(x, [bits], [how])` | the sum, rounded once. `x` is a `BigFloat` or a number (read exactly); `bits` defaults to the larger of the two's, `how` to `"Even"` -- `"Away"`, `"Zero"`, `"Up"` and `"Down"` are the others, and `Down` and `Up` give the two ends of an interval that holds the exact sum |
| `Sub(x, [bits], [how])` | the difference, rounded once, as `Add` rounds |
| `Mul(x, [bits], [how])` | the product, rounded once, as `Add` rounds |
| `Div(x, [bits], [how])` | the quotient, rounded once; by zero it is an infinity, and zero by zero `NaN`, as in a double |
| `Pow(x, [bits], [how])` | this to the power `x`, correctly rounded; a negative base with a power that is not whole is `NaN` |
| `Atan2(x, [bits], [how])` | the angle of the point (x, this), as `Math.atan2(this, x)`, in radians, correctly rounded |
| `Sqrt([bits], [how])` | the square root, correctly rounded; of a negative number, `NaN` |
| `Exp([bits], [how])` | e to this power, correctly rounded |
| `Log([bits], [how])` | the natural logarithm, correctly rounded; of zero `-Infinity`, of a negative number `NaN` |
| `Sin([bits], [how])` | the sine of this many radians, correctly rounded, however large |
| `Cos([bits], [how])` | the cosine, as `Sin` |
| `Tan([bits], [how])` | the tangent, as `Sin` |
| `Asin([bits], [how])` | the arcsine in radians; outside -1..1, `NaN` |
| `Acos([bits], [how])` | the arccosine in radians; outside -1..1, `NaN` |
| `Atan([bits], [how])` | the arctangent in radians |
| `Neg()` | the same value with the other sign, exactly |
| `Abs()` | its magnitude, exactly |
| `Round([how])` | a whole number: `"Away"` (the default, a half away from zero, as `Decimal.Round`), `"Even"`, `"Zero"` (truncate), `"Up"` (ceiling), `"Down"` (floor) |
| `BigFloat.Pi([bits], [how])` | π at `bits` (128 unless asked), rounded by `how`: `"Down"` and `"Up"` are the two ends of an interval that holds it |

**A value never changes**: each operation answers a new one. What a double
does at the edges, this does too, rather than throwing: a division by zero is
an infinity, and a square root or a logarithm of a negative number is `NaN`.

## Comparing

| | |
|---|---|
| `Compare(x)` | `-1`, `0` or `1` as this is below, equal to or above `x` (a `BigFloat` or a number); `NaN` when either is |
| `Equals(x)` | whether the two are the same number, at any bits. **`===` compares two objects by identity**, so this is the comparison; `NaN` equals nothing |
| `Sign` | `-1`, `0` or `1`, and `NaN` for `NaN` |
| `IsFinite` | whether it is a number, neither an infinity nor `NaN` |
| `IsNaN` | whether it is `NaN`: a square root or a logarithm of a negative number and an arcsine past 1 answer it, rather than throwing |

A text tenth and the double tenth are different numbers: `new BigFloat("0.1").Compare(0.1)` is `-1`.

## Leaving the type

| | |
|---|---|
| `ToText([digits], [how])` | the value in decimal. With no `digits`, the fewest that read back as this value at its `Bits`; with them, that many significant digits, rounded by `how` (`"Even"` by default), and an exponent (`1.5e-30`) when zeros would otherwise fill them. `String(x)` and `JSON.stringify` write the first form |
| `ToNumber([how])` | the double it rounds to: `"Even"` by default, `"Down"` and `"Up"` for a double that is surely below or above it |
| `toString()`, `toJSON()` | its text, so `${x}` and `JSON.stringify` write the value |

## What goes wrong

- **There are no operators.** `x + 1` and `x * 2` throw, rather than joining
  the text of `x` and a `1`: the operations are methods. `` `${x}` `` and
  `String(x)` are fine.
- **A value does not cross a [`Task`](Task.md).** It works inside one -- a
  worker has its own -- and its text crosses: send `ToText()` and make it
  again on the other side.
- **More bits are not free.** An `Exp` and a `Sin` are microseconds at 128
  bits and tens of them at a thousand; ask for what the answer needs.
