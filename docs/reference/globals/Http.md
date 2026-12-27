# Http

A native HTTP client, and a server of its own.

`Http.Client(opts)` holds its own session; `Http.Get/Post/…` are shorthands on a
shared default client. Everything has a **callback** spelling and a **blocking**
one, and which to reach for is the first decision on this page.

**In a [`Task`](Task.md) only the `*Wait` verbs exist**, each on a session of
the worker thread. Handed `this.Cancellable` as their last argument, `Stop()`
cancels a flight that has not answered (over HTTP/2, only when the server next
sends something: see [cancelling over HTTP/2](#cancelling-over-http2)). `Http.Client`, `Server` and the callback
spellings are not there: their sources belong to the main loop.

```js
const c = Http.Client({ BaseUrl: "https://api.example.com/v1", Timeout: 60000 });
c.Get("/users", {}, (r) => Console.WriteLine(r.Body.ToText()), (e) => Console.WriteLine(e.Message));

const r = Http.GetWait("https://example.com/", { Timeout: 5000 });
```

## Every member

**Making requests**

| | | |
|---|---|---|
| `Client([options])` | a client with its own session | [the client](#the-client) |
| `Get(url, [options], onDone, [onError])` | the ordinary read | [the verbs](#the-verbs) |
| `Head(url, [options], onDone, [onError])` | the headers and no body, for *is it there* and *has it changed* | [the verbs](#the-verbs) |
| `Delete(url, [options], onDone, [onError])` | no body, like `Get` | [the verbs](#the-verbs) |
| `Post(url, body, [options], onDone, [onError])` | `body` is text, [`Bytes`](Bytes.md), an object (canonical JSON, `application/json`) or a [`Multipart`](#uploads) | [the verbs](#the-verbs) |
| `Put(url, body, [options], onDone, [onError])` | the same, for a replacement | [the verbs](#the-verbs) |
| `Patch(url, body, [options], onDone, [onError])` | the same, for part of one | [the verbs](#the-verbs) |
| `Request(method, url, [body], [options], onDone, [onError])` | any verb | [the verbs](#the-verbs) |
| `Stream(method, url, [body], [options], onLine, [onDone], [onError])` | the answer **as it arrives** | [following a stream](#following-a-stream) |
| `GetWait(url, [options], [cancellable])` | the blocking `Get` | [waiting](#waiting) |
| `HeadWait(url, [options], [cancellable])` | the blocking `Head` | [waiting](#waiting) |
| `DeleteWait(url, [options], [cancellable])` | the blocking `Delete` | [waiting](#waiting) |
| `PostWait(url, body, [options], [cancellable])` | the blocking `Post` | [waiting](#waiting) |
| `PutWait(url, body, [options], [cancellable])` | the blocking `Put` | [waiting](#waiting) |
| `PatchWait(url, body, [options], [cancellable])` | the blocking `Patch` | [waiting](#waiting) |
| `RequestWait(method, url, [body], [options], [cancellable])` | the blocking spelling: answers with the record, **throws** on transport failure — and what it throws carries the same `Kind` and `Status` the callback would have been handed | [waiting](#waiting) |

**On a client**

| | | |
|---|---|---|
| `Auth` | `{ User, Password }`, Basic and preemptive; reads back `null` when none is set | [the client](#the-client) |
| `BaseUrl` | what a relative path in a call is relative to, so the program's requests are one-liners | [the client](#the-client) |
| `Cookies` | `false` unless told | [the client](#the-client) |
| `FollowRedirects` | follow a `3xx` | [the client](#the-client) |
| `Http1` | ask for HTTP/1.1 rather than HTTP/2 | [cancelling over HTTP/2](#cancelling-over-http2) |
| `Headers` | sent with every request this client makes — an API key, an `Accept` | [the client](#the-client) |
| `Language` | the `Accept-Language` it asks with | [the client](#the-client) |
| `Proxy` | what to go through | [the client](#the-client) |
| `Timeout` | ms before a request is given up on | [the client](#the-client) |
| `IdleTimeout` | ms a pooled connection idles before soup closes it (`0` is soup's own 60 s); soup counts seconds, so anything under one becomes one | [the client](#the-client) |
| `Log` | `"none"` unless told | [the client](#the-client) |
| `MaxConns` | how many connections at once, `10` unless told | [the client](#the-client) |
| `MaxSize` | bytes an answer may hold in memory | [what an answer may hold](#what-an-answer-may-hold) |
| `MaxPerHost` | how many of those to one host, `2` unless told | [the client](#the-client) |
| `SocketPath` | a Unix socket every connection goes to instead of the URL's host and port, or `""`: an `Http.Server` with a `SocketPath`, Docker's `/var/run/docker.sock` | [the client](#the-client) |
| `Tls` | `{ Ca, Cert, ClientCert }`, or nothing | [a server the system does not trust](#a-server-the-system-does-not-trust) |
| `UserAgent` | sent as-is | [the client](#the-client) |

**Uploads and the server**

| | | |
|---|---|---|
| `new Multipart()` | a file upload as a value | [uploads](#uploads) |
| `Field(name, value)` | one text part; answers the upload, for chaining | [uploads](#uploads) |
| `File(name, filename, body, [contentType])` | one file part | [uploads](#uploads) |
| `Length` (ro) | how many parts | [uploads](#uploads) |
| `Part(index)` | one part read back | [uploads](#uploads) |
| `Server([options])` | a listener of its own, for a static file server, a local API, a callback endpoint | [the server](#the-server) |

## The verbs

| | |
|---|---|
| `Get(url, [options], onDone, [onError])` | the ordinary read. **`{ SaveTo: path }` writes the answer to that file as it arrives**, one block in memory whatever its size: the record then has `Saved` (the path) and `Length` (the bytes written) and an empty `Body`, and nothing is left under any name if it does not finish. A 2xx goes to the file; anything else is answered into `Body` with no file made. `Progress(received, total, handle)` beside it is told how far it got, at most ten times a second and once at the end (`total` `-1` with no declared length), and **`Timeout` is then the silence allowed, not the length** -- a download that keeps arriving is never cut. `Request` takes the same, with any verb but `HEAD`. **`MaxSize`** (256 MiB unless asked, `0` no ceiling) is what `Body` may hold: past it the answer is `Kind: "TooLarge"` |
| `Head(url, [options], onDone, [onError])` | the headers and no body, for *is it there* and *has it changed* |
| `Delete(url, [options], onDone, [onError])` | no body, like `Get` |
| `Post(url, body, [options], onDone, [onError])` | `body` is text, [`Bytes`](Bytes.md), an object (canonical JSON, `application/json`) or a [`Multipart`](#uploads) |
| `Put(url, body, [options], onDone, [onError])` | the same, for a replacement |
| `Patch(url, body, [options], onDone, [onError])` | the same, for part of one |
| `Request(method, url, [body], [options], onDone, [onError])` | any verb: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`; anything else is refused, in the blocking spelling too |

`onDone({ Status, Reason, Headers, Body, Url })` — **`4xx` and `5xx` come here**:
they are answers, not failures. `Headers` keys are lower-cased, and `Body` is
always [`Bytes`](Bytes.md), whose `ToText()` is strict UTF-8.

`onError({ Message, Kind, Status })` — `Kind` is `Timeout`, `Dns`, `Tls`,
`Refused`, `Cancelled`, `Redirect`, `TooLarge` ([what an answer may
hold](#what-an-answer-may-hold)) or `Error`. **The kind is there so a program
can answer differently**: a retry, a *check your connection*, a login.

**Both callbacks are handed the request's own handle as a second argument**, so a
form with more than one request in the air can tell whose answer arrived. The
handle answers `Running`, `TimedOut`, `Url`, `Method` and `Stop()` — and
`Stop()` **asks** rather than undoes: a cancelled request still answers a turn
later, with `Kind: "Cancelled"`.

Per-request `opts` carry `Headers`, `Query: {k: v}` (appended escaped), `Body`,
`ContentType`, `Timeout`, `FollowRedirects`, `Auth`, `Http1`, `MaxSize`
([what an answer may hold](#what-an-answer-may-hold)), `SaveTo` and `Progress`
([downloading to a file](#downloading-to-a-file)) — and **naming any of them
is what makes an object options rather than a JSON body**. A `Query` value of
`undefined` or `null` is not sent — `{ page: undefined }` used to go out as
`page=undefined` — and a header or query value that cannot become text is refused
by the call, not skipped with the conversion's error left pending.

**A header holds one line.** A value with a line break or a null character, and a
name with a space or a colon, are refused where they are written -- the request, the
client, a `WebSocket`, a server's `Answer`, a `Multipart`'s names. A key read from a
file usually ends in a newline, so trim it:

```js
const key = File.Load("key.txt").trim();
Http.Get(url, { Headers: { "X-Key": key } }, (r) => { /* … */ });
```

A `Post` body is text, `Bytes`, or an object — which is sent as canonical JSON
with `application/json`.

## Following a stream

| | |
|---|---|
| `Stream(method, url, [body], [options], onLine, [onDone], [onError])` | the answer **as it arrives**: `onLine(line, handle)` once per text line, the newline stripped, blank lines included. Method-first like `Request`, so a `POST` whose answer comes in pieces needs no second name. **A line may be 1 MiB**: one that grows past it with no end ends the stream with `Kind: "TooLarge"`, and an answer that is not a 2xx is read into `Body` up to `MaxSize` |

The other verbs answer **once, when the response is complete**. A server-sent
event stream is never complete — so read with `Get` it delivers nothing at all
while the feed is running, and read with `Stream` it delivers a line a second.

```js
this.feed = Http.Stream("GET", `${addr}/event`, { Timeout: 0 },
    (line) => { if (line.startsWith("data: ")) this.event(JSON.parse(line.slice(6))); },
    (res)  => this.ended(res),
    (err)  => this.failed(err));
```

Method-first, like `Request`, because a `POST` whose answer arrives in pieces
is the other half of this — it is how a completions endpoint talks — and one
name covers both rather than a `Stream` per verb.

**The end is the usual `onDone`**, with the usual record and an **empty
`Body`**: what already went out line by line is not sent a second time.
`Status`, `Reason`, `Headers` and `Url` are all there.

**Only a `2xx` streams.** A `4xx` or `5xx` is an answer, and its body *is* the
answer — an API's error JSON. So it is read whole and handed to `onDone` the
way `Get` would have, with `onLine` never called. A line arriving at all
therefore means the status was 2xx.

**A line may be 1 MiB.** One that grows past it with no end -- a server that
is not a feed, or one that never sends a newline -- ends the stream with
`Kind: "TooLarge"` instead of growing until the process dies.

**`Timeout` is the whole flight, not the gap between lines.** A feed meant to
stay open asks with `Timeout: 0`; a client with a `Timeout` of its own cuts one
at its deadline. What arrived before a deadline or a `Stop()` **stays
arrived** — which is exactly what the buffered verbs cannot do, since a
cancelled one answers with no body at all.

**`Stop()` is safe from inside `onLine`**, which is where an application
usually stops following: the line that says the turn ended. The answer still
comes a turn later, as `Kind: "Cancelled"`.

There is **no `StreamWait`**: a blocking spelling that calls back per line
while the loop is frozen is a contradiction. And there is no framing here —
`data:` is one `startsWith`, and teaching `Http` the SSE grammar would drag in
`event:`, `id:`, `retry:` and reconnection while leaving NDJSON and a log tail
second-class. A body that is not valid UTF-8 ends the flight through `onError`
rather than arriving as mojibake, the same bargain `ToText()` makes.

## What an answer may hold

**An answer read into `Body` may hold 256 MiB unless asked**: `MaxSize`, per
request or on the client (`Http.Client({ MaxSize })`, and the `MaxSize`
property), in bytes, with `0` (or `Infinity`) for no ceiling. Past it the
answer is `onError` -- or a throw, in the `…Wait` spelling -- with
`Kind: "TooLarge"` and the `Status` the server answered:

- **a declared length past it is refused before the body is read**, so a
  4 GB file costs nothing to turn down;
- **anything else is counted as it arrives, decoded** -- a small gzip that
  inflates to gigabytes is held to the same ceiling as an answer that says
  nothing about its size.

A file is what a large answer is for: [`SaveTo`](#downloading-to-a-file) is not
counted, and the refusal says so. A `Stream` line has a ceiling of its own
([1 MiB](#following-a-stream)); an error page a stream or a download is
answered with is held to `MaxSize`.

## Downloading to a file

`Body` is the whole answer in memory, which is right for an API's JSON and
wrong for a 4 GB image. **`SaveTo: path` writes the answer to that file as it
arrives**, one block in memory whatever its size, on `Get`, `Request` and their
`…Wait` spellings:

```js
Http.Get(url, {
    SaveTo:   Path.Join(dir, "debian.iso"),
    Progress: (received, total) => this.Bar.Value = received * 100 / total,
}, (r) => this.Done.Text = `${r.Length} bytes in ${r.Saved}`,
   (e) => this.Done.Text = e.Message);
```

- **The record says where it went**: `Saved` is the path and `Length` the bytes
  written, beside the usual `Status`, `Headers` and `Url`; `Body` is empty.
- **Only a 2xx is saved.** A `4xx` or `5xx` is an answer, read whole into
  `Body` the way `Get` gives it, and **no file is made** — the same rule
  [`Stream`](#following-a-stream) follows.
- **Nothing is left half written.** The bytes go to a `.part` beside the file,
  renamed over it at the end (an older file of that name is replaced only
  then), and removed if the download is stopped, times out or fails.
- **`Progress(received, total, handle)`** is told how far it got **at most ten
  times a second, and once at the end** with the whole. `total` is the declared
  length, or `-1` when the server does not say (or sends it compressed). It
  goes with `SaveTo` only.
- **`Timeout` is the silence allowed, not the length.** A download that keeps
  arriving is never cut, however long it takes; one that stops arriving for
  `Timeout` ms ends with `Kind: "Timeout"`. That holds for a `…Wait` too, whose
  default 30 s become *30 s with nothing arriving*. A failure of the disk —
  no space, no permission — is `Kind: "Error"` with a message that says
  *cannot save … to …* rather than *cannot reach*, and a server that answered
  and then went quiet is *answered 200 and then stopped: timeout*, with
  `Status` the answer it gave.
- Refused before anything is sent: a folder that is not there, a `SaveTo` that
  is a folder, a `HEAD` (it has no body), and `Stream` (which hands lines over).

**In a task**, the blocking spelling with `Progress` handing each report to
the window through `this.Report` is the whole of a download manager's worker
— `examples/downloads` is that:

```js
class Fetcher extends Task {
    Run(msg) {
        const r = Http.GetWait(msg.url, {
            Http1:    true,
            SaveTo:   msg.path,
            Progress: (received, total) => this.Report({ received, total }),
        }, this.Cancellable);
        return { size: r.Length };
    }
}
```

## Waiting

| | |
|---|---|
| `GetWait(url, [options], [cancellable])` | the blocking `Get`. `SaveTo` and `Progress` as on `Get`; in a task, `Progress` runs on the worker and `this.Report` hands it on |
| `HeadWait(url, [options], [cancellable])` | the blocking `Head` |
| `DeleteWait(url, [options], [cancellable])` | the blocking `Delete` |
| `PostWait(url, body, [options], [cancellable])` | the blocking `Post` |
| `PutWait(url, body, [options], [cancellable])` | the blocking `Put` |
| `PatchWait(url, body, [options], [cancellable])` | the blocking `Patch` |
| `RequestWait(method, url, [body], [options], [cancellable])` | the blocking spelling: answers with the record, **throws** on transport failure — and what it throws carries the same `Kind` and `Status` the callback would have been handed. A `Cancellable` last ends the flight when raised -- in a task, `this.Cancellable` is how `Stop` reaches it |

The `…Wait` spelling answers with the record and **throws** on transport failure,
and what it throws carries the same `Kind` and `Status` the callback would have
been handed.

It blocks the main loop, so it is for a console tool, a test, or a check that
decides what the next line does — never for a window, where the answer is the
callback form and a [`Spinner`](../widgets/Spinner.md).

A `…Wait` call also takes a [`Cancellable`](Cancellable.md) as its **last
argument** — after the options, or in their place — that cancels the flight
when it is raised: `Http.GetWait(url, { Timeout: 5000 }, stop)`. Inside a
task, hand it `this.Cancellable`, so `Task.Stop()` and the task's `Timeout`
reach a request that has not answered. A call handed none is not cancelled by
`Stop()` asking; the task's `Timeout` and `KillAfter` end it all the same.

## The client

| | |
|---|---|
| `Client([options])` | a client with its own session: `BaseUrl`, `Headers`, `Timeout` (ms, `0` waits forever for the callback verbs), `FollowRedirects` (default `true`), `Http1` (default `false`), `Language`, `UserAgent`, `Proxy`, `Auth`, `Cookies`, `IdleTimeout`, `MaxConns`, `MaxPerHost`, `MaxSize` (bytes an answer may hold in memory, 256 MiB unless asked). The options are an object — a bare URL is refused |
| `BaseUrl` | what a relative path in a call is relative to, so the program's requests are one-liners |
| `Headers` | sent with every request this client makes — an API key, an `Accept`. A name or a value a header cannot carry is refused here |
| `Timeout` | ms before a request is given up on; `0` waits forever for the callback verbs. The blocking ones use it when it is not zero and otherwise give up after 30 s — `{ Timeout: 0 }` on the call is the explicit *wait forever* |
| `FollowRedirects` | follow a `3xx`. Default `true` |
| `Http1` | ask for HTTP/1.1 rather than HTTP/2. Default `false`. Over HTTP/2 libsoup notices a cancel only when the server next sends something, so a `Stop`, a `Timeout` or a `Cancellable` ends a request late; a program whose requests must stop when told sets this. `{ Http1 }` on one call does the same for that call. Needs libsoup 3.4; before it a request asking is refused, naming `SOUP_FORCE_HTTP1` |
| `Language` | the `Accept-Language` it asks with |
| `Proxy` | what to go through: `"default"` (the system's, and the default), `null` (direct) or an `http(s)://` proxy of your own. The system's sends the machine's own addresses (`localhost`, `127.0.0.1`, `::1`) direct everywhere; on Windows it is `HTTP_PROXY`/`HTTPS_PROXY` and `NO_PROXY` first, then the user's Internet settings -- a fixed proxy and its exceptions, or automatic detection and a configuration script, answered by Windows itself |
| `Auth` | `{ User, Password }`, Basic and preemptive; reads back `null` when none is set. An explicit `Authorization` header wins over it, and an explicit `Content-Type` header wins over the one the body's shape implies |
| `Cookies` | `false` unless told: `true` keeps a jar of the session's own, so a login answers the next request. A `Cookie` written in `Headers` is dropped, as `Authorization` is, by a redirect to another host or port, and by one from `https` to `http` |
| `UserAgent` | sent as-is; `""` sends none — and some servers answer the nameless with an error |
| `Log` | `"none"` unless told: `"minimal"`, `"headers"` or `"body"` sends the traffic through `Logger` at `Debug` — so `Logger.Level = "Debug"` shows it and a `Handler` takes it; a `Wait`'s never reaches a `Handler`, since its context is private and its caller is blocked |
| `IdleTimeout` | ms a pooled connection idles before soup closes it (`0` is soup's own 60 s); soup counts seconds, so anything under one becomes one |
| `MaxConns` | how many connections at once, `10` unless told. **Constructor-only**: soup takes it once, so assigning later throws |
| `MaxSize` | bytes an answer may hold in memory: **256 MiB when nothing is said**, `0` (or `Infinity`) for no ceiling, and a request's own `MaxSize` speaks for that request. A declared length past it is refused before the body is read, and anything else once it passes it -- counted decoded, so a small gzip that inflates is held to it too -- with `Kind: "TooLarge"` and the status the server answered. An answer written to a file with `SaveTo` is not counted |
| `MaxPerHost` | how many of those to one host, `2` unless told. Likewise |
| `SocketPath` | a Unix socket every connection goes to instead of the URL's host and port, or `""`: an `Http.Server` with a `SocketPath`, Docker's `/var/run/docker.sock`. The URL still names the request -- `"http://localhost/info"` -- and its host is sent in `Host:`; no proxy is asked. **Constructor-only**, as soup takes it; Unix only: the constructor refuses it on Windows |
| `Tls` | `{ Ca, Cert, ClientCert }`, or nothing. `Ca` is a **certificate to verify the server's against** — the company's own CA on an internal network, or the server's own file when it is self-signed, which is exactly the case the system store cannot reach and a per-program file can. `Cert` is **the server's certificate, pinned**: it must be byte for byte that one. `ClientCert` is the client's own certificate **and its private key** in one PEM, presented when the server asks for one (a file with no key is refused); it does not change what the server is trusted against. All three files are read where they are assigned, so a wrong path is a mistake on the next line rather than on the first internal request. **The system's store is still trusted**, and a server it already accepts never reaches the check at all — this is a second opinion, not a replacement |

A client per service — with its base URL, its headers and its auth — is the shape
that keeps a program's requests one-liners.

## A server the system does not trust

| | |
|---|---|
| `Tls` | `{ Ca, Cert, ClientCert }`, or nothing. `Ca` is a **certificate to verify the server's against** — the company's own CA on an internal network, or the server's own file when it is self-signed, which is exactly the case the system store cannot reach and a per-program file can. `Cert` is **the server's certificate, pinned**: it must be byte for byte that one. `ClientCert` is the client's own certificate **and its private key** in one PEM, presented when the server asks for one (a file with no key is refused); it does not change what the server is trusted against. All three files are read where they are assigned, so a wrong path is a mistake on the next line rather than on the first internal request. **The system's store is still trusted**, and a server it already accepts never reaches the check at all — this is a second opinion, not a replacement |

An internal service signed by the company's own CA, a printer or a router with a
self-signed certificate: the system's store refuses them, and the answer is not
to turn verification off — there is no spelling for that — but to name the one
file that makes this server trustworthy, for this client.

```js
const intranet = Http.Client({ BaseUrl: "https://erp.internal",
                               Tls: { Ca: "certs/company-ca.pem" } });
const device   = Http.Client({ BaseUrl: "https://192.168.1.20",
                               Tls: { Cert: "certs/ups.pem" } });
```

- **`Ca`** is a certificate the server's chain has to reach, **and the host name
  is checked** against what the client dialled — a certificate for another name
  signed by the same CA is refused.
- **`Cert`** pins the server's own certificate: it must be that one, byte for
  byte. A pin is the stronger statement, so it is checked first.
- **`ClientCert`** is the client's own certificate **and its private key** in
  one PEM, presented when the server asks for one. It is not a trust anchor:
  the server is still trusted by `Ca`/`Cert` or the system store. A server that
  requires one is [`Http.Server`](HttpServer.md)'s
  `Tls: { ClientCA, RequireClientCert }`.
- Either may be given, or both, and **either accepts**. `{}`, `true` or nothing is
  the system's store alone, and the property reads back `null`.

All three files are read **where they are assigned** — in `Http.Client(…)` or by
setting `client.Tls` — so a wrong path is an exception on that line rather than a
failure on the first request. It is the client's and not a request's: there is no
per-request `Tls`.

**It only ever adds a file.** The system's store is still trusted, and a server
it already accepts never reaches this check at all. A server neither accepts is
refused exactly as it would be with no `Tls`: `onError` with `Kind: "Tls"`, or a
throw from a `…Wait`.

**A client with a `Tls` resumes no TLS session.** The TLS library keeps the
sessions of a whole process in one cache, and a resumed handshake presents no
certificate — so nothing is verified, and a server one client accepted with its
`Ca` would have been reachable by every other client in the process, a bare
`Http.Client()` included. Each connection such a client makes does a full
handshake, which is the price of the check meaning something.

## Uploads

| | |
|---|---|
| `new Multipart()` | a file upload as a value |
| `Field(name, value)` | one text part; answers the upload, for chaining |
| `File(name, filename, body, [contentType])` | one file part; `body` is text or [`Bytes`](Bytes.md), `application/octet-stream` unless told |
| `Length` (ro) | how many parts |
| `Part(index)` | one part read back: `{ Name, Filename, Type, Data }`, `Data` as `Bytes`. Past the end is refused |

Sent as the body of a `Post`/`Put`/`Patch`, which sets **its own**
`Content-Type` with soup's boundary — an explicit one beside it is refused.

## The server

| | |
|---|---|
| `Server([options])` | a listener of its own, for a static file server, a local API, a callback endpoint. Everything about it is on [`HttpServer`](HttpServer.md) |

## Cancelling over HTTP/2

**Over HTTP/2, a cancelled request ends when the server next sends something,
not when it is cancelled.** Almost every `https://` server today speaks HTTP/2,
and libsoup (3.6 to 3.8 at least) does not watch the cancellation signal of a
request that is waiting on an HTTP/2 stream: it looks at it only when a frame
arrives for that stream. So `Stop()`, `Timeout`, a `Cancellable`,
`Task.Stop()` and a task's `Timeout` all report the right ending, but **late** --
when the response comes:

| `https://httpbin.org/delay/6`, cancelled at 1.5 s | ends at |
|---|---|
| HTTP/2 (what the server offers) | about 7 s, with the response |
| HTTP/1.1 | 1.5 s |

A server that accepts the request and never answers keeps it waiting for good,
and a `Task` blocked in that `…Wait` is not ended by `Stop()` or its `Timeout`.
Plain `http://` is HTTP/1.1 and unaffected.

**When cancelling has to be prompt** -- a download manager with a stop button, a
task with a deadline -- ask for HTTP/1.1 on the requests that need it, with
`Http1`:

```js
Http.GetWait(url, { Http1: true }, this.Cancellable);    // one call
const api = Http.Client({ BaseUrl: base, Http1: true });  // every call it makes
```

Stopped at 1.5 s, the request above ends at 1.5 s; without `Http1`, when the
server answers. `Http1` needs libsoup 3.4 or newer: on an older one a request
asking for it is refused with a sentence that names the process-wide road
below. The cost is HTTP/2's multiplexing for those requests: several
connections to one host instead of one, which an application making a handful
of requests does not notice.
[`examples/downloads`](https://github.com/getbintana/bintana/tree/main/examples/downloads)
does it.

For **the whole process**, `Environment.Set("SOUP_FORCE_HTTP1", "1")` before
the first request does the same for every request on every thread, tasks
included: libsoup reads the variable once, at the first connection, so setting
it later changes nothing. It can equally come from outside, in the launcher or
the desktop entry's `Exec`.

## A client on a form

The client can be declared in a `.form` as a part, with no rectangle:

```json
"components": [
  { "type": "HttpClient", "name": "Api",
    "properties": { "BaseUrl": "https://example.com", "Timeout": 5000 } }
]
```

```js
this.Api.Get("/status", {}, (res) => this.Lbl.Text = res.Body.ToText());
```

`BaseUrl`, `Timeout`, `Http1` and `FollowRedirects` are the part's properties;
`Client` is the `HttpClient` itself, and `Get`, `Post`, `Put`, `Patch`,
`Delete`, `Head` and `Request` are its verbs. The session is made on first use
and dropped when a property changes or the form closes. See
[FormPart](FormPart.md) and
[forms.md](../../llm/forms.md#parts--objects-with-no-rectangle).

## What goes wrong

- **A 404 did not reach `onError`.** It is an answer: `Status` in `onDone`.
- **An object was sent as JSON when options were meant.** Naming an option key
  is what makes it options.
- **`Stop()` did not stop it.** It asks; the answer arrives a turn later as
  `Cancelled`.
- **`Stop()` or `Timeout` answered seconds late, or never.** The server speaks
  HTTP/2: ask for `{ Http1: true }` on the call or the client — see
  [cancelling over HTTP/2](#cancelling-over-http2).
- **A `Task`'s `Stop()` did not reach a `…Wait`.** The call was not handed
  `this.Cancellable` as its last argument: a stop that only asks reaches the
  calls that were, and the rest end at `KillAfter`.
- **The window froze.** A `…Wait` in a form.
- **A login did not stick.** `Cookies: true` on the client.
- **`MaxConns` threw.** Constructor-only.
- **`onLine` never fired.** The status was not `2xx`: an error page is an
  answer, not a feed. It is on `onDone`, whole.
- **A streamed `Body` was empty.** It already went out, line by line.
- **A feed stopped after a minute.** The client's `Timeout`. A feed asks
  `Timeout: 0`.
- **An internal server fails with `Kind: "Tls"`.** The system does not trust
  it: give the client a `Tls` with its CA or its certificate.
- **`Http` says a package is missing.** libsoup is optional at build time.

## See also

[`Bytes`](Bytes.md) · [`Logger`](Logger.md) ·
[`examples/http`](https://github.com/getbintana/bintana/tree/main/examples/http) ·
[`examples/jokes`](https://github.com/getbintana/bintana/tree/main/examples/jokes)
