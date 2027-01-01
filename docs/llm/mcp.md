# mcp — an application an agent can call

`McpServer` lets a running application answer an agent: an MCP client (an
editor's assistant, a coding agent) connects to it and calls the **tools the
application chose to publish**, each one the application's own function. It
ships in the `mcp` library, reached the way any library is:

```json
{ "name": "Notes", "id": "io.github.you.Notes", "startup": "NotesForm", "uses": ["mcp"] }
```

```js
Form_Open() {
    // The application decides when to listen: here, when started with --mcp.
    if (!Application.Arguments.includes("--mcp")) return;

    const token = Random.Bytes(16).ToHex();
    this.mcp = new McpServer({
        Name: "notes",
        Version: Application.Version,
        Instructions: "Call notes_list first; notes_add takes a title and a text.",
        Token: token
    });
    this.mcp.Tool("notes_list", "Every note, newest first",
        { type: "object", properties: {} },
        () => ({ Notes: this.notes.map((n) => ({ Title: n.Title, Date: n.Date })) }),
        { Title: "List the notes", ReadOnly: true });
    this.mcp.Tool("notes_add", "Adds a note and shows it",
        { type: "object", required: ["title"],
          properties: { title: { type: "string" }, text: { type: "string" } } },
        (args) => this.add(args.title, args.text || ""),
        { Title: "Add a note", Destructive: false });
    this.mcp.Start(0);                                   // the system picks a port
    Logger.Info(`MCP: ${this.mcp.Url} with Authorization: Bearer ${token}`);
}

Form_Close() {
    if (this.mcp) this.mcp.Stop();
}
```

**The tools are the application's, and that is the design.** Publish the
actions that mean something in the application (`notes_add`,
`invoice_post`) with the checks the application already makes, not a generic
setter over the window: a tool is a door into the program, and the program
decides what is behind it. The one generic tool worth having is read-only --
the state an agent needs to choose what to call.

**The library is the protocol and nothing around it.** It has no command-line
flag, no stored token, no window and no log: when to listen, on which port,
where the token is kept and what the person is shown are each application's
decisions. Listen only when the person asked -- a flag, a menu item, a setting
-- and tell them the address and the token, since a client needs both. The
IDE's *Agent access* window is one such set of answers, written on this
library like any application's.

## McpServer

| Member | |
|---|---|
| `Image(bytes, [mimeType])` | An image for a tool to answer with: `bytes` are the file's, `mimeType` says what they are (`"image/png"` unless told). A handler returns it as its answer, or in an array beside strings -- `["the form", image]` -- and the client shows the model the picture, not its bytes. |
| `Serve()` | Serves on stdin and stdout, for a `main` project an MCP client launches as a command: one JSON-RPC message (or batch) a line in, one answer a line out, nothing else on stdout -- diagnostics go to stderr through `Logger` or `Console.Error`. **It answers when the input ends**, the client gone, so it is the last thing `Main` does. The origin, host and token checks are the HTTP transport's: here the client owns the process. A tool answers when it returns: stdin is read one line at a time, so a held call (`call.Hold`) is refused rather than left waiting for a loop that is not turning. |
| `Start([port])` | Starts listening. `port` is a TCP port, `0` (the default) for one the system picks, or a Unix socket path; the answer is `Url`. A second `Start` is refused. |
| `Stop()` | Stops listening and drops every connection. Answers `true` when it was running; a second `Stop` is not an error. |
| `Token` | The token every request must carry in `Authorization: Bearer <token>`, or it is `401`; `""` for an open loopback. It can be changed while the server listens: it is compared on every request, so a client holding the old one is refused from its next, and the port and a call already being answered stay as they are. Anything that is not a string is refused, rather than read as no token. |
| `Tool(name, description, schema, handler, [options])` | Adds a tool the client can call. `schema` is the JSON Schema of its arguments, and **the arguments are checked against it** before the handler runs; `handler(args, call)` is the application's function, and what it returns is the tool's answer -- or, after `call.Hold()`, what it later passes to `call.Answer`. `options` says what kind of tool it is, which a client uses to decide what to ask the person first: `Title` is a name for people, `ReadOnly` that it changes nothing, `Destructive` that what it changes is lost, `Idempotent` that calling it twice is calling it once, `OpenWorld` that it reaches outside the application. A name is one per server; a handler is required. |
| `Url` | The address a client connects to, `http://127.0.0.1:<port>/mcp` or `unix:<path>`, and `""` before `Start` and after `Stop`. |

`new McpServer(options)` makes one that is not listening yet. The options:

| Option | |
|---|---|
| `Name`, `Version` | what the server says it is (`serverInfo`); `"bintana"` and `"1.0"` unless told |
| `Instructions` | the sentence the client shows its model: which tool to call first, and what the others take |
| `Host` | `"local"` (the default) listens on loopback only; `"any"` on every interface -- for a network you trust, and only with a `Token` |
| `Token` | The token every request must carry in `Authorization: Bearer <token>`, or it is `401`; `""` for an open loopback. It can be changed while the server listens: it is compared on every request, so a client holding the old one is refused from its next, and the port and a call already being answered stay as they are. Anything that is not a string is refused, rather than read as no token. |
| `Origins` | the web origins whose pages may call it (`["http://localhost:5173"]`); none by default |

## A tool

`handler(args)` gets the arguments the client sent, an object, and **what it
returns is the answer**: a string as it is, anything else as indented JSON. A
`throw` is not a transport failure: the client receives the error's message as
the tool's answer, marked as an error, and that is what the model reads and
corrects -- so throw a sentence that says what to send instead:

```js
(args) => {
    const note = this.notes.find((n) => n.Title === args.title);
    if (!note) throw new Error(`no note called ${args.title}; notes_list names them`);
    return note.Text;
}
```

**A handler runs on the window's loop**, like an event handler: it can touch
the form, and while it runs the window does not repaint. So a tool that has to
wait -- a child process, a `Task`, another request -- does not wait there: it
**holds its call** and answers from the callback.

**The arguments are checked against the schema** before the handler runs:
`type` (one, or a list), `required`, `properties`, `additionalProperties:
false`, `enum` and `items`, nested. A call that does not fit is answered as
an error naming the place -- `notes_add: title is required`, `size must be
one of "small", "large"` -- and the handler never sees it. A keyword the
check does not know (`pattern`, `minimum`, `oneOf`) is not checked, so the
handler still checks what those would have said.

**What a handler returns** is the answer: a string as it is; a plain object
as its JSON **and** as `structuredContent`, which a client reads as data
without parsing text; anything else as JSON. `McpServer.Image(bytes)` is a
picture, alone or in an array beside strings:

```js
(args) => ["The chart as it is now:", McpServer.Image(this.Chart.Capture())]
```

**A tool says what kind it is** in a fifth argument, and a client uses it to
decide what to ask the person before calling. Only what you write is sent:

| Option | |
|---|---|
| `Title` | a name for people, beside the tool's identifier |
| `ReadOnly` | it changes nothing: a client may call it without asking |
| `Destructive` | what it changes is lost (a delete, an overwrite); `false` for one that only adds |
| `Idempotent` | calling it twice with the same arguments is calling it once |
| `OpenWorld` | it reaches outside the application -- the network, other programs; `false` for one that does not |

## A tool that waits: McpCall

The handler's second argument is the call. `call.Hold()` inside the handler
lets it return without answering; `call.Answer(value)` (or `call.Fail(error)`)
gives the answer later, from whatever callback had it:

```js
this.mcp.Tool("project_test", "Runs the tests and answers what they printed",
    { type: "object", properties: {} },
    (args, call) => {
        const lines = [];
        call.Hold(120000);
        Exec.Run(["make", "check"], {}, (line) => lines.push(line),
                 (code) => code === 0 ? call.Answer(lines.join("\n"))
                                      : call.Fail(`make check exited ${code}:\n${lines.join("\n")}`));
    });
```

| Member | |
|---|---|
| `Answer(value)` | The answer to a held call: a string as it is, anything else as JSON, like a handler's return. `true` when it reached the call; **`false` when the call had already ended** -- its time ran out, or the server stopped. Only after `Hold`; a second `Answer` or `Fail` throws. |
| `Fail(error)` | Ends a held call with an error: `error` is an `Error` or a sentence, and its message is what the model reads, as a handler's throw would be. Answers like `Answer`. |
| `Hold([timeout])` | Answer this call later: asked inside the handler, once, it lets the handler return without answering, and `Answer` or `Fail` gives the answer from a callback. **Gives up after 30 s** with an error that names the tool; `timeout` is in milliseconds, and `0` waits for ever. Answers the call. |
| `Tool` | The name of the tool this call is for. |

While a call is held the window keeps working and the client waits for its
answer. Past the deadline the client gets an error naming the tool, and the
`Answer` that comes after says `false` -- as it does after `Stop`. A handler
that held and then throws has answered with the throw. In a batch the client
gets every answer together, once the last held call has answered.

## Who may connect

The server listens on `127.0.0.1` unless `Host` is `"any"`. Every request is
then held to three things, in this order:

- **An `Origin` is refused** (`403`) unless it is in `Origins`. A web page the
  person has open can send a request to `127.0.0.1` -- it never reads the
  answer, but the tool would run -- and a browser marks it with `Origin`. An
  MCP client sends none.
- **On a loopback port, `Host:` must be loopback** -- `127.0.0.1`, `localhost`
  or `[::1]` with the port -- or it is `403`. A page can re-point a name of its
  own at `127.0.0.1` after it loaded; the request then arrives under that
  name, which this refuses. A Unix socket and `Host: "any"` skip it.
- **The `Token`**, when there is one: `Authorization: Bearer <token>`, or
  `401`.

Loopback and the flag are enough for a tool on a person's own machine; a
`Token` is what makes "anything running as the same user" not enough. Give one
whenever the tools change data.

## The client's side

The transport is MCP's **Streamable HTTP**: a client `POST`s one JSON-RPC
message, or a batch, to `/mcp` and reads the answer as JSON; a notification is
answered `202`. A client that asks only for `text/event-stream` gets the answer
as one event. There is no session: every call reads the application as it is
at that moment. The protocol versions spoken are `2025-06-18`, `2025-03-26`
and `2024-11-05`: `initialize` keeps the client's when it is one of them and
offers `2025-06-18` otherwise, and a request whose `MCP-Protocol-Version`
names another is `400`. A client that speaks remote MCP connects with the URL
the application logged; in OpenCode's configuration:

```json
{
  "mcp": {
    "notes": {
      "type": "remote",
      "url": "http://127.0.0.1:7333/mcp",
      "headers": { "Authorization": "Bearer <the token>" },
      "enabled": true
    }
  }
}
```

## A console tool: stdio

An application with a window is already running, so a client connects to it
over HTTP. A **console tool** (a `main` project) is the other case: the client
launches it as a command and owns its stdin and stdout, and `Serve()` is its
transport -- one message a line in, one answer a line out, until stdin ends:

```js
function Main() {
    const server = new McpServer({ Name: "inventory", Version: "1.0" });
    server.Tool("stock", "How many of an item are left",
        { type: "object", required: ["item"], properties: { item: { type: "string" } } },
        (args) => ({ Item: args.item, Left: Stock.Count(args.item) }),
        { ReadOnly: true, OpenWorld: false });
    server.Serve();          // answers when the client closes stdin
}
```

```json
{ "mcp": { "inventory": { "type": "local",
                          "command": ["bintana", "/path/to/inventory"] } } }
```

**Nothing but answers goes to stdout**: a `Console.WriteLine` there is a line
the client cannot parse, so diagnostics go to `Logger` or `Console.Error`.
There is no token or origin check -- the client started the process. **A tool
answers by returning**: stdin is read one line at a time and the loop does not
turn meanwhile, so `call.Hold()` is refused here with that reason.

A `main` can also listen on HTTP with `Start` -- `Http.Server` is in the
core -- which is what a service with no window is: the program runs while it
listens.

## What it needs

`Start` needs `Http.Server`, so libsoup: a build without it throws there, and
the application goes on without the server. `Serve` needs nothing but
`Console`. Only tools are served -- no MCP resources or prompts.

**The IDE is the first consumer**: `bintana ide <project> --control <port>`
publishes the designer's own actions as tools (see
[the IDE's guide](../ide/index.md#an-agent-at-the-ide)), and
[`examples/mcp-paint`](https://github.com/getbintana/bintana/tree/main/examples/mcp-paint)
is a canvas whose only drawing tool is the agent.
