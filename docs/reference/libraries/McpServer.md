# McpServer

A running application an agent can call: the application publishes tools, an
MCP client calls them.

It is **not a control**: it ships in the `mcp` library, is reached with `uses`,
and is a class over the runtime's [`Http`](../globals/Http.md) server that
speaks the Model Context Protocol. What it adds is the protocol and a registry;
**the tools are the application's own functions**, and nothing else of the
application is reachable through it.

```json
{ "name": "Notes", "id": "io.github.you.Notes", "startup": "NotesForm", "uses": ["mcp"] }
```

```js
if (Application.Arguments.includes("--mcp")) {      // when to listen is the app's
    const token = Random.Bytes(16).ToHex();
    this.mcp = new McpServer({ Name: "notes", Version: Application.Version, Token: token });
    this.mcp.Tool("notes_add", "Adds a note and shows it",
        { type: "object", required: ["title"], properties: { title: { type: "string" } } },
        (args) => this.add(args.title));
    this.mcp.Start(0);
    Logger.Info(`MCP: ${this.mcp.Url}, Authorization: Bearer ${token}`);
}
```

What it is for is an application a person already has open that an agent can
work in: the agent decides, the application does what it always does. The IDE
is the first such application (`bintana ide <project> --control <port>`), and
[`examples/mcp-paint`](https://github.com/getbintana/bintana/tree/main/examples/mcp-paint)
is a canvas whose only drawing tool is the agent.

## Every member

| | | |
|---|---|---|
| `Image(bytes, [mimeType])` | An image for a tool to answer with | [what-a-tool-answers](#what-a-tool-answers) |
| `Tool(name, description, schema, handler, [options])` | Adds a tool the client can call | [tool](#tool) |
| `Serve()` | Serves on stdin and stdout, for a `main` project an MCP client launches as a command: one JSON-RPC message (or batch) a line in, one answer a line out, nothing else on stdout -- diagnostics go to stderr through `Logger` or `Console.Error` | [serve](#serve) |
| `Start([port])` | Starts listening | [start-and-stop](#start-and-stop) |
| `Stop()` | Stops listening and drops every connection | [start-and-stop](#start-and-stop) |
| `Token` | The token every request must carry in `Authorization | [start-and-stop](#start-and-stop) |
| `Url` | The address a client connects to, `http://127.0.0.1:<port>/mcp` or `unix:<path>`, and `""` before `Start` and after `Stop` | [start-and-stop](#start-and-stop) |

## The constructor

`new McpServer(options)` is a server that is not listening yet:

| Option | |
|---|---|
| `Name`, `Version` | what the server says it is to the client (`serverInfo`); `"bintana"` and `"1.0"` unless told |
| `Instructions` | the sentence the client shows its model: which tool to call first, and what the others take |
| `Host` | `"local"` (the default) listens on loopback only; `"any"` on every interface -- a network you trust, and only with a `Token` |
| `Token` | The token every request must carry in `Authorization: Bearer <token>`, or it is `401`; `""` for an open loopback. It can be changed while the server listens: it is compared on every request, so a client holding the old one is refused from its next, and the port and a call already being answered stay as they are. Anything that is not a string is refused, rather than read as no token. |
| `Origins` | the web origins whose pages may call it, such as `["http://localhost:5173"]`; none by default |

## What it leaves to the application

The library is the protocol and its transports, and nothing around them: **no
command-line flag, no stored token, no window, no log, no shared control.**
Each of those is a decision only the application can make --

- **when to listen**: a flag (`--mcp`), a menu item, a setting. A server the
  person did not ask for is a door they did not open;
- **on which port**: a fixed number a client is configured with once, or `0`
  and the address told each time;
- **the token**: made per run, or kept in the application's
  [`ConfigDirectory`](../globals/Application.md) so a client is configured
  once -- and how it is revoked;
- **what the person sees**: the address and the token they must give the
  client, and what the agent did, if the application keeps a record (wrap the
  handlers you register).

The IDE's `--control`, its kept `control-token` and its *Agent access* window
are one set of answers, written on this library like any application's;
[`examples/mcp-paint`](https://github.com/getbintana/bintana/tree/main/examples/mcp-paint)
is a smaller one.

## Tool

| | |
|---|---|
| `Tool(name, description, schema, handler, [options])` | Adds a tool the client can call. `schema` is the JSON Schema of its arguments, and **the arguments are checked against it** before the handler runs; `handler(args, call)` is the application's function, and what it returns is the tool's answer -- or, after `call.Hold()`, what it later passes to `call.Answer`. `options` says what kind of tool it is, which a client uses to decide what to ask the person first: `Title` is a name for people, `ReadOnly` that it changes nothing, `Destructive` that what it changes is lost, `Idempotent` that calling it twice is calling it once, `OpenWorld` that it reaches outside the application. A name is one per server; a handler is required. |

`description` is what the model reads to decide whether to call it, so it says
what the tool does and what it answers.

**The arguments are checked against `schema`** before the handler runs, so the
handler reads the shape it declared: `type` (one, or a list of them),
`required`, `properties`, `additionalProperties: false`, `enum` and `items`,
nested to any depth. A call that does not fit is answered as an error naming
the tool and the place -- `notes_open: title is required`, `at.x must be a
number, not a string ("3")`, `colour is not an argument; the arguments are
title, text` -- which is what the model reads to correct it. A keyword the
check does not know (`pattern`, `minimum`, `oneOf`) is passed over rather than
refused, so a handler still checks what those say.

`options` says what kind of tool it is, and a client uses that to decide what
to ask the person before a call -- one that only reads may go through. Only
what the application writes is published; the protocol's assumption for a
tool that says nothing is that it changes things, destructively, and reaches
outside:

| Option | published as | |
|---|---|---|
| `Title` | `title` | a name for people, beside the identifier |
| `ReadOnly` | `readOnlyHint` | it changes nothing |
| `Destructive` | `destructiveHint` | what it changes is lost: a delete, an overwrite. `false` for a tool that only adds |
| `Idempotent` | `idempotentHint` | calling it again with the same arguments changes nothing more |
| `OpenWorld` | `openWorldHint` | it reaches outside the application. `false` for one that does not |

## What a tool answers

| | |
|---|---|
| `Image(bytes, [mimeType])` | An image for a tool to answer with: `bytes` are the file's, `mimeType` says what they are (`"image/png"` unless told). A handler returns it as its answer, or in an array beside strings -- `["the form", image]` -- and the client shows the model the picture, not its bytes. |

What `handler(args)` returns is the answer: a string as it is; a plain object
as indented JSON **and** as `structuredContent`, the same data for a client to
read without parsing text; anything else (an array, a number) as JSON text
only, since `structuredContent` is an object. **`McpServer.Image(bytes)` is a
picture**, the image content a client shows its model -- alone, or in an array
beside strings, each item its own content in order:

```js
this.mcp.Tool("chart_view", "The chart as the window shows it",
    { type: "object", properties: {} },
    () => ["The chart now:", McpServer.Image(this.Chart.Capture())],
    { Title: "Look at the chart", ReadOnly: true, OpenWorld: false });
```

**A `throw` is an answer too**, marked as an error, with the
error's message as its text -- and that sentence is what the model reads to
correct its next call, so it says what to send instead:

```js
this.mcp.Tool("notes_open", "Shows the note with that title",
    { type: "object", required: ["title"], properties: { title: { type: "string" } } },
    (args) => {
        const note = this.notes.find((n) => n.Title === args.title);
        if (!note) throw new Error(`no note called ${args.title}; notes_list names them`);
        this.show(note);
        return `showing ${note.Title}`;
    });
```

**A handler runs on the window's loop**, like an event handler: it can touch
the form, and while it runs the window does not repaint. **A tool that has to
wait holds its call**: the handler's second argument is an
[`McpCall`](McpCall.md), and `call.Hold()` lets the handler return while a child
process, a [`Task`](../globals/Task.md) or another request finishes, and
`call.Answer` gives the answer from its callback.

Adding a tool after `Start` is allowed; the next `tools/list` the client sends
names it. A second tool with the same name is refused.

## Start and Stop

| | |
|---|---|
| `Start([port])` | Starts listening. `port` is a TCP port, `0` (the default) for one the system picks, or a Unix socket path; the answer is `Url`. A second `Start` is refused. |
| `Stop()` | Stops listening and drops every connection. Answers `true` when it was running; a second `Stop` is not an error. |
| `Token` | The token every request must carry in `Authorization: Bearer <token>`, or it is `401`; `""` for an open loopback. It can be changed while the server listens: it is compared on every request, so a client holding the old one is refused from its next, and the port and a call already being answered stay as they are. Anything that is not a string is refused, rather than read as no token. |
| `Url` | The address a client connects to, `http://127.0.0.1:<port>/mcp` or `unix:<path>`, and `""` before `Start` and after `Stop`. |

`Start` answers the address to give the client, with the port the system chose
when it was asked for `0`. **Log it**, with the token: the person copies both
into the client's configuration. A port somebody else holds, or a build with no
libsoup, throws -- catch it and let the application go on without the server.

**To revoke a token, assign another**: `server.Token = Random.Bytes(16).ToHex()`.
There is no need to stop the server and start it on the same port, and it is
better not to: between the two the port can be refused, which Windows does, and
then the application is left with no server.

Stop it when the form that owns it closes; a server left running keeps
answering with handlers whose form is gone.

## Serve

| | |
|---|---|
| `Serve()` | Serves on stdin and stdout, for a `main` project an MCP client launches as a command: one JSON-RPC message (or batch) a line in, one answer a line out, nothing else on stdout -- diagnostics go to stderr through `Logger` or `Console.Error`. **It answers when the input ends**, the client gone, so it is the last thing `Main` does. The origin, host and token checks are the HTTP transport's: here the client owns the process. A tool answers when it returns: stdin is read one line at a time, so a held call (`call.Hold`) is refused rather than left waiting for a loop that is not turning. |

**The transport of a console tool**, a `main` project an MCP client launches
as a command: each line of stdin is one JSON-RPC message or a batch, and each
answer is one line of stdout. It returns when stdin ends -- the client closed
it, or went away -- so it is the last thing `Main` does, and the program ends
then.

What the HTTP transport does is done here too: the arguments checked against
the schema, each tool's kind published, the protocol version negotiated, an
object answered as `structuredContent`. What it does not do is the HTTP
transport's own: there is no token, origin or host to check, since the client
started the process and nothing else holds its stdin.

**stdout is the protocol.** A `Console.WriteLine` from a tool is a line the
client cannot parse; diagnostics go to [`Logger`](../globals/Logger.md) or
`Console.Error`, which is stderr.

**A tool answers by returning.** Stdin is read one line at a time, and
while the next line is awaited the loop does not turn: a timer, a child's exit
or a task's `Done` would not arrive until the input ended. So
[`McpCall.Hold`](McpCall.md) is refused here, with that reason, rather than
left waiting. A tool that needs a long job does it in the call -- an
`Exec.Wait`, a `…Wait` -- which is the console's ordinary shape.

`Serve` and `Start` are one or the other: a second transport is refused while
one runs.

## Who may connect

Every request is held to three things, in this order, before any tool runs:

| | answered |
|---|---|
| an `Origin` header that is not in `Origins` | `403` |
| on a loopback TCP port, a `Host:` that is not `127.0.0.1`, `localhost` or `[::1]` with the port | `403` |
| with a `Token`, an `Authorization` that is not `Bearer <token>` | `401` |

The first two are about the browser. **Loopback is not a boundary against a web
page**: a page the person has open can send a request to `127.0.0.1` -- it
cannot read the answer, but the tool would run -- and it can re-point a name of
its own at `127.0.0.1` after it loaded, so the request arrives under that name.
An MCP client sends no `Origin` and names the address it was given, so neither
check is in its way. A Unix socket and `Host: "any"` skip the `Host:` check.

The token is the third: without one, any program running as the same user can
call the tools. Give one whenever the tools change data.

## The protocol

The transport is MCP's **Streamable HTTP**, at `/mcp`:

- a `POST` carries one JSON-RPC message or a batch, and the answer is JSON;
- a notification is answered `202` with no body;
- a client that accepts only `text/event-stream` gets the answer as one event
  and the connection closes;
- `DELETE` is `204`, and any other method `405`.

`initialize`, `ping`, `tools/list` and `tools/call` are answered; there are no
resources and no prompts. **There is no session**: every call reads the
application as it is at that moment.

The protocol versions are `2025-06-18`, `2025-03-26` and `2024-11-05`.
`initialize` keeps the client's when it is one of them and offers `2025-06-18`
otherwise -- the client then decides whether it can talk to that -- and a
request whose `MCP-Protocol-Version` header names another is `400`.

A window application is already running, so a client reaches it over HTTP; a
console tool a client launches as a command speaks on stdio instead -- see
[Serve](#serve).

## What goes wrong

- **The client says it cannot connect**: the port is the one `Url` names, not
  the one asked for, when `0` was asked; and with `Host: "local"` only this
  machine reaches it.
- **Every call is `401`**: the client sends no `Authorization`, or a token from
  an earlier run -- a token made per run changes every start, so an
  application that wants a client configured once keeps it (the IDE writes its
  token to its configuration folder).
- **Every call is `403`**: the request comes from a web page, or through a
  name that is not loopback. A page that should call it goes in `Origins`.
- **The window freezes during a call**: the handler is doing the waiting; hold
  the call ([`McpCall`](McpCall.md)) and answer it from the callback.
- **The client gets "did not answer within 30 s"**: a held call's deadline;
  `call.Hold(timeout)` sets a longer one, and `0` none.

## See also

[`Http`](../globals/Http.md) · [`Task`](../globals/Task.md) ·
[`Random`](../globals/Random.md) ·
[`examples/mcp-paint`](https://github.com/getbintana/bintana/tree/main/examples/mcp-paint) ·
[llm/mcp.md](../../llm/mcp.md), the short form
