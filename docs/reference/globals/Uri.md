# Uri

Percent-encoding, for one part of an address: a value going into a query, a
`mailto:` subject, a name in a path.

```js
const subject = "Invoice 12/2026 & receipt";
Desktop.OpenUri("mailto:ana@example.com?subject=" + Uri.Encode(subject));

Uri.Decode("caf%C3%A9%20y%20t%C3%A9")   // "café y té"
```

## Every member

| | | |
|---|---|---|
| `Encode(text)` | the text percent-encoded as one part of an address: every character but letters, digits and `-_.!~*'()` becomes `%XX` of its UTF-8, so `&`, `=`, `/`, `?` and a space travel as data | [encoding](#encoding) |
| `Decode(text)` | the text a percent-encoded part stands for: every `%XX` back to its character, UTF-8 read as such | [encoding](#encoding) |

## Encoding

| | |
|---|---|
| `Encode(text)` | the text percent-encoded as one part of an address: every character but letters, digits and `-_.!~*'()` becomes `%XX` of its UTF-8, so `&`, `=`, `/`, `?` and a space travel as data. A number is taken as its digits |
| `Decode(text)` | the text a percent-encoded part stands for: every `%XX` back to its character, UTF-8 read as such. A `%` that is not followed by two hex digits, or bytes that are not UTF-8, are refused rather than passed through. `+` stays `+`: a form's space-as-plus is not this encoding |

**`Http` encodes its own query.** A request's `{ Query: { q: "a&b" } }` goes
out as `q=a%26b` with nothing asked of you, so a request never needs this; it
is for the address nothing builds for you.

**An address is built from parts, each encoded**, which is why there is no
verb for a whole one. JavaScript's `encodeURI` encodes an address and leaves
`&`, `=` and `?` as they are — exactly what a value put into a query must not
keep. `encodeURIComponent`, `decodeURIComponent`, `encodeURI` and `decodeURI`
are gone from this language, and each names `Uri` when it is used.

## What goes wrong

- **A `+` came back as a `+`, not a space.** A form posted as
  `application/x-www-form-urlencoded` writes a space as `+`; this encoding
  writes `%20`, and `Decode` reads each as itself.
- **`Decode` refused.** A `%` not followed by two hex digits, or bytes that
  are not UTF-8, are refused naming the text, rather than passed through half
  decoded.

## See also

[`Http`](Http.md) · [`Desktop`](Desktop.md), whose `OpenUri` takes the address
