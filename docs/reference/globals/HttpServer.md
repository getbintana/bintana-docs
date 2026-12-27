# HttpServer

Serving over the same transport, on the loop the application already runs.

A static file server, a local API, an endpoint something else calls back — with
no second process and no framework.

```js
const srv = Http.Server({ Port: 0 });   // 0 is ephemeral: read it back
srv.Request = (req) => {
    if (req.Path === "/hi") req.Answer(200, "hola");
    else req.Answer(404, "nope");
};
srv.Start();
```

## Every member

**The server**

| | | |
|---|---|---|
| `Allow` | a list of **exact IPs or CIDR blocks**, or nothing (open) | [who may reach it](#who-may-reach-it) |
| `Auth` | `{ Realm, Users }` | [who may reach it](#who-may-reach-it) |
| `MaxBody` | bytes of request body accepted | [who may reach it](#who-may-reach-it) |
| `Host` | `"local"` is loopback only and the default | [listening](#listening) |
| `Port` | `8080` unless told | [listening](#listening) |
| `SocketPath` | a Unix socket path, or `""` | [listening](#listening) |
| `Request` | assign `(req) => …` | [answering](#answering) |
| `WebSocket` | assign `(socket) => …`: a `WebSocket` already open, for the upgrade path `/` (which matches every path) | [answering](#answering) |
| `WebSocketOrigin` | the only `Origin` a WebSocket handshake may come from | [websocket](#websocket) |
| `WebSocketProtocols` | the subprotocols the server selects from | [websocket](#websocket) |
| `WebSocketKeepalive` | seconds between keepalive pings, `0` (the default) off | [websocket](#websocket) |
| `Running` | `Port` is declared until `Start`, actual after | [listening](#listening) |
| `ServerName` | the `Server:` header | [listening](#listening) |
| `Start()` | listens until `Stop`, whether or not the program keeps the object; throws naming the reason (a busy port says which one) | [listening](#listening) |
| `Stop()` | `true` while something was listening, `false` after — like signalling a reaped child | [listening](#listening) |
| `Tls` | `{ Cert, Key, ClientCA, RequireClientCert }` files, or nothing | [listening](#listening) |
| `Url` → string | `""` until `Start`, the real one after, and empty again after `Stop` | [listening](#listening) |

**The request**

| | | |
|---|---|---|
| `Answer(status, [body], [options])` | `body` follows the client's rules — an object serialises as canonical JSON — and `opts` carries `Headers` and `ContentType` | [answering](#answering) |
| `Hold([timeout])` | **answer this request later**: asked inside the handler, it lets the handler return without the `500` an unanswered request gets, and hands back the request to `Answer` from a callback — a `Task`'s `Done`, an `Exec`'s exit, another `Http` reply | [answering](#answering) |
| `Body` | always [`Bytes`](Bytes.md) | [what arrived](#what-arrived) |
| `Headers` | lower-cased | [what arrived](#what-arrived) |
| `Method` | `GET`, `POST`, … | [what arrived](#what-arrived) |
| `Multipart()` | the upload parsed: a `Multipart` to read with `Part(index)`, or to re-post | [what arrived](#what-arrived) |
| `Path` | the path, dot-segments already normalised | [what arrived](#what-arrived) |
| `Query` | the query string as an object | [what arrived](#what-arrived) |
| `Remote` | the caller's IP | [what arrived](#what-arrived) |

## Listening

| | |
|---|---|
| `Port` | `8080` unless told; **`0` is ephemeral** — read it back after `Start` to learn which one it got, which is how a test or a one-off tool avoids fighting for a number |
| `Host` | `"local"` is loopback only and the default; **`"any"` is an explicit word**, because opening a port to the network should be something somebody typed |
| `Port` | `8080` unless told; **`0` is ephemeral** — read it back after `Start` to learn which one it got, which is how a test or a one-off tool avoids fighting for a number |
| `SocketPath` | a Unix socket path, or `""`. A server with one listens there instead of `Host`/`Port`, and `Url` reads `unix:<path>`; `Stop` removes the file. **A socket a crash left behind is cleared at `Start`**; one another server listens on, a file that is not a socket, and a path past the 107 bytes a socket can name are refused. An `Http.Client` with the same `SocketPath` talks to it. Unix only: `Start` refuses it on Windows. Set before `Start` |
| `ServerName` | the `Server:` header; `""` for soup's own |
| `Tls` | `{ Cert, Key, ClientCA, RequireClientCert }` files, or nothing: `https` when set, `null` when not. **Missing files fail at `Start`, naming them**. `ClientCA` validates client certificates and asks for one; `RequireClientCert` makes it mandatory, and needs a `ClientCA` |
| `Start()` | listens until `Stop`, whether or not the program keeps the object; throws naming the reason (a busy port says which one). A second `Start` is refused |
| `Stop()` | `true` while something was listening, `false` after — like signalling a reaped child. **From inside its own handler it waits for the handler**: `Answer` fills the message in and soup sends it when the handler returns, so `req.Answer(200, "bye"); srv.Stop();` answers first and disconnects after; so does an answer it gave late that is still being written. `Running` stays true until the deferred disconnect runs. **Another server's traffic never delays it**: a `Stop` from inside another server's handler disconnects at once |
| `Running` | `Port` is declared until `Start`, actual after; `Url` is `""` until then, and empty again after `Stop` |
| `Url` → string | `""` until `Start`, the real one after, and empty again after `Stop` |

A listening server **counts like a watch**: a console project that returned from
`main` with one running stays alive for its requests. **It listens until
`Stop()`**, whether or not a variable still names it: a form that starts one stops
it in `Form_Close`. **A `Stop` from inside its own handler waits for the
handler**: `Answer` fills the message in and soup sends it when the handler
returns, so disconnecting during the dispatch cut the response the handler had
already written — `req.Answer(200, "bye"); srv.Stop();` answered with a closed
connection. It waits the same way for an answer it gave late (`Hold`) that is
still going out. `Running` stays true until the deferred disconnect runs,
because the port is still held. **Another server's traffic never delays it**:
an API stopped while a webhook beside it streams an answer is stopped when
`Stop` returns.

## Who may reach it

| | |
|---|---|
| `Allow` | a list of **exact IPs or CIDR blocks**, or nothing (open). A refused remote gets `403` before the handler runs, and before `Auth` asks it for a password. Exact means exact: on a dual-stack `"any"` server, `::1` is not `127.0.0.1`; `127.0.0.0/8` matches any IPv4 loopback address |
| `Auth` | `{ Realm, Users }`: Basic over the whole server, `401` with the realm until the right password. Nothing set is open, and it reads back `null`. Like `Allow`, it takes effect at once |
| `MaxBody` | bytes of request body accepted. **1 MiB when nothing is said**, `0` for no limit; a declared `Content-Length` past it is answered `413` **with the body never read**, and a body that arrives without one (chunked) stops being kept once it passes the number and is refused the same way. The handler runs for neither. With `Auth`, a request without the password gets its `401` whatever its size, and its body is not kept. A `WebSocket` message is held to it too, as that socket's `MaxSize` |

A CIDR entry in `Allow` is matched against `Remote` with a `GInetAddressMask`,
and an invalid one is refused where `Allow` is assigned. `::1` and `127.0.0.1`
remain different addresses; `127.0.0.0/8` covers the IPv4 loopback.

**`Tls.ClientCA` asks for a client certificate and verifies its chain against
that CA; `RequireClientCert` makes one mandatory.** The client side is
[`Http`](Http.md)'s `Tls: { ClientCert }`, one PEM with the certificate and its
private key. `RequireClientCert` without a `ClientCA` is refused where `Tls` is
assigned; a CA file that cannot be read fails at `Start`.

## Answering

| | |
|---|---|
| `Request` | assign `(req) => …`. **Required before `Start` unless `WebSocket` is set**, and replaceable while running — even from inside the handler: the running one finishes its request and the next goes to the new one. **An `Upgrade: websocket` it leaves unanswered is offered to `WebSocket`**; any other request left unanswered is a `500` |
| `Answer(status, [body], [options])` | `body` follows the client's rules — an object serialises as canonical JSON — and `opts` carries `Headers` and `ContentType`. **The second argument is always the body and the third always the options**. Answers `true`; **`false` for a held request that already ended** — the deadline answered first, or the server stopped — since answering after that is an ordinary outcome. **A client that closed its end is noticed only when the answer is written**, so `true` means handed to the connection, not read. A second `Answer` throws |
| `Hold([timeout])` | **answer this request later**: asked inside the handler, it lets the handler return without the `500` an unanswered request gets, and hands back the request to `Answer` from a callback — a `Task`'s `Done`, an `Exec`'s exit, another `Http` reply. **Gives up after 30 s with `503`**; `timeout` is in milliseconds and `0` waits for ever. A held request the program lets go of unanswered is answered `500`, and one whose server stops ends there. Only inside the handler, once |

**A route that must ask something first holds the request.** A `…Wait` inside
the handler freezes the loop the server answers on; `req.Hold()` lets the
handler return without the `500` and hands back the request to answer from a
callback — a `Task`'s `Done`, an `Exec`'s exit, another `Http` reply:

```js
srv.Request = (req) => {
    const later = req.Hold(5000);                 // 503 after 5 s if nobody answers
    api.Get("/price", (r) => later.Answer(200, r.Body));
};
```

A second `Answer` is refused. A late one on a request that was not held is
refused too; on a held one it answers `false` once the request has ended — the
deadline answered `503`, or the server stopped. **A client that closed its end
is not noticed while the request waits**: soup sees it only when it writes, so
`true` means handed to the connection. A held request dropped unanswered is a
`500`, and a `Stop` right after a late `Answer` waits for it to be sent.

Why that is so, and what was deliberately left out — CGI shapes, a server of
our own over sockets, per-path registrations — is in
[the runtime's network notes](https://github.com/getbintana/bintana/blob/main/docs/agents/network.md#httpserver-what-it-does-not-do-and-what-was-rejected), with the argument for each.

**An upgrade is a request too.** `Request` runs first for it; if it returns
without answering and the request is `Upgrade: websocket`, the `WebSocket`
handler gets it. Any other unanswered request is a `500`, and `h2c` or a custom
upgrade is an ordinary request this server cannot switch.

## WebSocket

Assign `srv.WebSocket = (socket) => …` before `Start`, and the server upgrades
`/` to a WebSocket instead of answering it as HTTP. The handler is registered
at `/`, so it matches every path. The handler is the open event: the connection
it is handed is already open, and its `OnMessage`, `OnClosed` and `OnError` are
set there.

`Request` still runs first: answer the upgrade (`401`, `404`, a page) to refuse
it, or return without answering to hand an `Upgrade: websocket` here.

```js
const srv = Http.Server({ Port: 7000 });
srv.WebSocket = (ws) => {
    ws.OnMessage = (bytes, isText) => ws.Send(bytes, isText);
};
srv.Start();
```

A server with `WebSocket` and no `Request` is a WebSocket-only listener: no
HTTP route and no body guard are installed. A server with neither is refused
at `Start`. The server holds each connection until it closes; `Stop` closes
the live ones. The client side is [`WebSocket`](WebSocket.md).

| | |
|---|---|
| `WebSocket` | assign `(socket) => …`: a `WebSocket` already open, for the upgrade path `/` (which matches every path). Set its `OnMessage`/`OnClosed` handlers here; **the handler itself is the open event**. `Request` is not required when this is set. **`Request` runs first**: answer (401, 404…) to refuse, or return without answering to hand the upgrade here |
| `WebSocketOrigin` | the only `Origin` a WebSocket handshake may come from; `""` (the default) accepts any. **Read at `Start`**; assigning it while running is refused |
| `WebSocketProtocols` | the subprotocols the server selects from; `[]` (the default) offers none. **Read at `Start`**; assigning it while running is refused |
| `WebSocketKeepalive` | seconds between keepalive pings, `0` (the default) off. Applies to connections made after the assignment |

The socket handed to the handler carries the handshake's `Headers`, `Query` and
`Origin` (see [`WebSocket`](WebSocket.md)); `Protocol` is the selected
subprotocol. A browser's constructor cannot set an `Authorization` header, so
the usual tie between a page and its socket is a token in the path, written
into the page: another site's page cannot read ours, so it cannot open the
socket. **It is not a login** — whoever can load the page has the token; that
is `Auth`'s job, or a proxy's. A cookie or an `Origin` can be checked here too.

## What arrived

| | |
|---|---|
| `Method` | `GET`, `POST`, … |
| `Path` | the path — **dot-segments are already normalised by soup**, which is why a ten-line static server needs no `".."` refusal of its own |
| `Query` | the query string as an object; a repeated key keeps one |
| `Headers` | lower-cased, like the client's answers |
| `Body` | always [`Bytes`](Bytes.md) |
| `Remote` | the caller's IP — what `Allow` compares against |
| `Multipart()` | the upload parsed: a `Multipart` to read with `Part(index)`, or to re-post. **Refused on a plain body** |

## What goes wrong

- **`Start` threw.** The port is busy — it says which — or a TLS file is missing.
- **Every request got a `500`.** A handler that returned without answering.
- **A `…Wait` inside the handler froze everything.** The server answers on the
  same loop.
- **`Url` was empty.** Before `Start`, or after `Stop`.
- **`Allow` let nobody in on a dual-stack server.** `::1` and `127.0.0.1` are
  different addresses.
- **A WebSocket client never opened.** The `Request` handler answered the
  upgrade, or there is no `WebSocket` handler; only an unanswered
  `Upgrade: websocket` is handed off. `h2c` and custom upgrades are ordinary
  requests, and an unanswered one is a `500`.
- **A console tool exited immediately.** It does not, while a server is
  listening — but it also never returns on its own.

## See also

[`Http`](Http.md) · [`Bytes`](Bytes.md) ·
[`examples/http`](https://github.com/getbintana/bintana/tree/main/examples/http) ·
[`examples/dash`](https://github.com/getbintana/bintana/tree/main/examples/dash) ·
[`examples/webhook`](https://github.com/getbintana/bintana/tree/main/examples/webhook) ·
[what it does not do](https://github.com/getbintana/bintana/blob/main/docs/agents/network.md#httpserver-what-it-does-not-do-and-what-was-rejected)
