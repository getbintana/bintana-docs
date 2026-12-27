# WebSocket

A WebSocket client, and the server-side connection `Http.Server.WebSocket`
hands to its handler.

```js
const ws = new WebSocket({ Url: "wss://example.com/feed" });
ws.OnOpen    = () => ws.Send("subscribe");
ws.OnMessage = (bytes, isText) => { if (isText) this.add(bytes.ToText()); };
ws.OnClosed  = (code, reason) => this.Lbl.Text = `closed ${code}`;
ws.OnError   = (e) => this.Lbl.Text = e.Message;
ws.Open();
```

On the server:

```js
srv.WebSocket = (ws) => {
    ws.OnMessage = (bytes, isText) => ws.Send(bytes, isText);
};
srv.Start();
```

`Send` sends text or `Bytes`, with an optional type override. `Close` starts
the close handshake; `OnClosed` arrives when it completes, and also when the
connection was never made. `Protocols`,
`Headers` and `Origin` are applied to the client handshake; `Protocol` reads
the one that was agreed. On a server-side connection, `Headers`, `Query` and
`Origin` carry the handshake, and `Http.Server`'s `WebSocketOrigin`,
`WebSocketProtocols` and `WebSocketKeepalive` shape it.

## Every member

| | |
|---|---|
| `Close([code], [reason])` | start the close handshake, code `1000` by default; answers the socket |
| `Headers` (ro) | the handshake's request headers on a server-side connection, lower-case like `req.Headers`; the constructor's `Headers`, or `null`, on a client |
| `OnClosed` | assign `(code, reason) => …`: the connection ended, from either side or before it was made -- a `Close` while it connects, an `Open` that failed. `code` is `0` when no close frame said one. The socket may `Open` again from here |
| `OnError` | assign `(err) => …` with `{ Message, Kind, Status }`; a fatal error is followed by `OnClosed`. `Kind` is `"Dns"`, `"Refused"`, `"Timeout"`, `"NotAllowed"`, `"Tls"`, `"Handshake"` (the server did not switch: `Status` is what it answered instead, `401` from its gate for one), `"Protocol"` (a broken frame once open), `"TooLarge"` (a message past `MaxSize`) or `"Error"`; `Status` is `0` when no answer came |
| `OnMessage` | assign `(bytes, isText) => …`: one message; `isText` is the frame's type, not a guess from the bytes |
| `OnOpen` | assign `() => …`: the handshake finished and `Send` is allowed. On a server-side connection the handler itself is the open event |
| `Open()` | connect a client, again if it was closed: the same address and the same handlers. Answers the socket |
| `IsOpen` (ro) | whether it can `Send` now. Was `Opened`, which reads as *was opened*; `IsOpen` is the one word for the state, as on a `SerialPort` |
| `Origin` (ro) | the `Origin` the client sent on a server-side connection, or the one the constructor set on a client; `""` when there is none |
| `Protocol` (ro) | the subprotocol the handshake agreed on, `""` when there is none |
| `Query` (ro) | the query parameters the upgrade arrived with, on a server-side connection; `null` on a client |
| `Send(data, [text])` | one message: text or `Bytes`; `text` overrides the type the value implies. Answers the socket |
| `State` (ro) | `"Connecting"`, `"Open"`, `"Closing"` or `"Closed"` |
| `Url` (ro) | the `ws://` or `wss://` address the client opens; a server-side connection answers the path it arrived on |

**`OnClosed` is where to connect again.** It comes once for every `Open`, however
that one ended, unless `OnError` has already called `Open`:

```js
ws.OnClosed = () => { if (!this.leaving) Timer.After(2000, () => ws.Open()); };
```

**A message has a limit**, `MaxSize`: 256 MiB on a client, and the server's `MaxBody`
(1 MiB unless told) on its side. Some builds of libsoup take 128 KiB from a client and
no more (Fedora 44's does), and there a server's `MaxSize` says `131072`. What is
bigger goes in pieces, or as an ordinary request.

On the server, the handshake is readable before the first message:

```js
srv.WebSocket = (ws) => {
    if (ws.Origin !== "https://dash.example.com") { ws.Close(1008, "origin"); return; }
    const token = ws.Query.token || ws.Headers["x-token"];
    if (token !== TOKEN) { ws.Close(1008, "token"); return; }
    ws.OnMessage = (bytes, isText) => ws.Send(bytes, isText);
};
```

