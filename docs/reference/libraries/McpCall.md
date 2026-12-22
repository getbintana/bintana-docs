# McpCall

One call of an [`McpServer`](McpServer.md) tool: what a handler that cannot
answer at once holds, and answers later.

It is **not made by the application**: the `mcp` library hands one to every
tool handler as its second argument, `handler(args, call)`. A handler that
returns has answered and never looks at it. One that has to wait -- for a child
process, a [`Task`](../globals/Task.md), another [`Http`](../globals/Http.md)
request, a person -- asks `call.Hold()` before it returns and answers from the
callback that has the result:

```js
this.mcp.Tool("project_test", "Runs the tests and answers what they printed",
    { type: "object", properties: {} },
    (args, call) => {
        const lines = [];
        call.Hold(120000);
        Exec.Run(["make", "check"], {}, (line) => lines.push(line),
                 (code) => code === 0 ? call.Answer(lines.join("\n"))
                                      : call.Fail(`make check exited ${code}`));
    });
```

It is [`HttpRequest.Hold`](../globals/Http.md)'s bargain one level up: a
handler runs on the window's loop, so waiting inside it -- an `Exec.Wait`, a
`…Wait` of any kind -- freezes the window for as long as the wait; a held call
lets the loop go on, and the client gets its answer when there is one.

## Every member

| | | |
|---|---|---|
| `Answer(value)` | The answer to a held call: a string as it is, anything else as JSON, like a handler's return | [answer-and-fail](#answer-and-fail) |
| `Fail(error)` | Ends a held call with an error | [answer-and-fail](#answer-and-fail) |
| `Hold([timeout])` | Answer this call later: asked inside the handler, once, it lets the handler return without answering, and `Answer` or `Fail` gives the answer from a callback | [hold](#hold) |
| `Tool` | The name of the tool this call is for | [hold](#hold) |

## Hold

| | |
|---|---|
| `Hold([timeout])` | Answer this call later: asked inside the handler, once, it lets the handler return without answering, and `Answer` or `Fail` gives the answer from a callback. **Gives up after 30 s** with an error that names the tool; `timeout` is in milliseconds, and `0` waits for ever. Answers the call. |
| `Tool` | The name of the tool this call is for. |

**Inside the handler, and once**: a `Hold` from a callback, or a second one, is
refused -- by then the handler has answered by returning. After `Hold`, what
the handler returns is ignored.

**Not on stdio.** A server running [`Serve`](McpServer.md#serve) reads its
stdin one line at a time, and the loop does not turn while it waits for the
next: a held call's answer could not arrive until the input ended. `Hold`
is refused there, saying so, and the tool answers by returning.

**The deadline is the call's**, 30 s unless told. Past it the client receives a
tool error, `<tool> did not answer within <n> s`, which its model reads like
any other; the application's callback can still come later, and its `Answer`
then says `false`. Give the deadline the work needs -- the child's own
`Timeout` plus a margin -- rather than `0`: a call held for ever is a client
waiting for ever.

A handler that holds and then throws has answered with the throw, as an
unheld one does.

## Answer and Fail

| | |
|---|---|
| `Answer(value)` | The answer to a held call: a string as it is, anything else as JSON, like a handler's return. `true` when it reached the call; **`false` when the call had already ended** -- its time ran out, or the server stopped. Only after `Hold`; a second `Answer` or `Fail` throws. |
| `Fail(error)` | Ends a held call with an error: `error` is an `Error` or a sentence, and its message is what the model reads, as a handler's throw would be. Answers like `Answer`. |

`Answer` takes what a handler would have returned; `Fail` what it would have
thrown. Either may come before the handler returns -- the call is then
answered at once, as if it had not been held.

**`false` is an ordinary outcome**, not an error: the deadline passed, or
[`Stop`](McpServer.md#start-and-stop) ended every held call. **A throw is a
mistake in the program**: `Answer` on a call that was never held (return the
answer instead), or a second `Answer` or `Fail`.

In a batch the client gets every answer together, in the batch's order, once
the last held call of it has answered.

## See also

[`McpServer`](McpServer.md) · [`Exec`](../globals/Exec.md) ·
[`Task`](../globals/Task.md) · [`Http`](../globals/Http.md) ·
[llm/mcp.md](../../llm/mcp.md#a-tool-that-waits-mcpcall), the short form
