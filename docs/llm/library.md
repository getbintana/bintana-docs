# The library

Every name here is a global: ambient, always present, no import.

## Application

| | |
|---|---|
| `Name` | from `project.btp` |
| `Id` | from `project.btp`: the application's identity in reverse DNS — `io.github.you.App`. **Every project that runs declares one**, and a project without one, or with one that is not an application id, does not start. It is **one name in five places**: the window's own class (the runtime hands it to `GtkApplication` for Wayland and to the program name for X11's `WM_CLASS`), the `<id>` of the project's metainfo, the Flatpak app id, on Windows the process's AppUserModelID -- what the taskbar groups by and what a toast belongs to -- and the name of `ConfigDirectory`, `DataDirectory` and `CacheDirectory`. **Changing it leaves those folders behind** under the old name: nothing moves them |
| `Version` | what the **project** calls its release; `""` when it declares none. **`Runtime.Version` is the runtime's** and is not this — showing the wrong one is what an About box does until it knows the difference |
| `Directory` | the project directory, absolute. What a relative path in a project resolves against — an image a report draws, a document a viewer opens, a data file that ships with the application |
| `CurrentForm()` | the form whose event handler is running, or `null` outside one (a timer callback, an action, a library function called later). It is the form `this` would be in a handler, without needing `this`; a component's handler answers with the form that hosts it. A closed form is `null`. Under a project with a `main` it is always `null` |
| `ActiveForm()` | the form of the application's active window, or `null` when that window is not one of the program's forms (a `Message`, a dialog of another kind). It is what a timer callback has when it wants the window a person was last looking at: **the application's last focused window, which stays so while another application is in front** -- whether the person is looking at it now is that form's `Focused`. A project with a `main` has no window, so it is always `null` |
| `ConfigDirectory` | `~/.config/<id>`, **created at startup**: the application's configuration -- what a person chose, kept apart from what the application made. [`Settings`](../reference/globals/Settings.md) writes there. On Windows it is `%LOCALAPPDATA%\<id>`, the same folder as `DataDirectory`, which is what GLib answers for both. Nothing of yours should go in the project directory, which is a thing people hand to each other |
| `DataDirectory` | `~/.local/share/<id>`, **created at startup**: what the application makes and keeps -- a database, a saved document, a download -- as against what a person configured. On Windows `%LOCALAPPDATA%\<id>`, local and not roaming, since a database copied around with a profile is a database that breaks; in a Flatpak, the sandbox's own |
| `Executable` | the `bintana` binary that is running this, so a project can re-invoke it — which is how the IDE runs a project and how the test runner runs the suites |
| `Arguments` | whatever followed the project directory on the command line, as an array |
| `OnSecondInstance` | assign `(args, directory) => …`: called in the **first** instance of a project that declares `"singleInstance": true` when it is started again. `args` is what followed the project directory on the second command line, as `Arguments` is, and `directory` is where that run was started. The second process then exits `0`, and **the first's window is brought forward after the handler returns**, whether or not one was assigned. On Windows a local mutex and a named pipe carry the same message, so no session bus is needed. `null` until assigned |
| `HasIcon(name)` | whether that icon will actually **draw** something. Not whether the theme claims it: an icon that cannot be rasterised here is the same nothing as one that is missing |
| `IconFolders` | folders of icons added to the theme after the project's own `icons/` and its libraries'. **Assigning replaces the list** — the folders assigned before are taken out — and a relative folder is the project's. What a program that shows another project's forms needs to draw that project's icons. Default `[]` |
| `HasCommand(name)` | whether that program is on the PATH. **The question that does not need an exception**, since [`Exec`](../reference/globals/Exec.md) throws when the program is not there |
| `Icons([contains])` | every icon name available, sorted, narrowed by substring — what an icon picker is built from |
| `DecorationLayout` | how this desktop arranges a title bar — which buttons, and on which side. What a drawn title bar reads to look like the real one |
| `Theme` | `"dark"` or `"light"` to draw the whole application in that variant of the theme whatever the desktop prefers, `""` (the default) to follow it. Assignable at any time: open windows follow, a `Form` raises `ThemeChange` and `Dark` answers the new ground. `""` puts back what the desktop said. **The program outranks `--theme`**, which sets the starting value; a word that is not one of the three is refused. A theme forced with the `GTK_THEME` variable (`Adwaita:dark`) is beyond it. On Windows `""` follows the system's *app mode* (Settings → Personalization → Colors), live, which GTK alone does not |
| `OnError` | assign `(message, stack) => …` to take over uncaught errors — **two strings, not the `Error`**. Without it an uncaught error goes to the terminal and to a window of the runtime's own; with it, to the handler instead. An error raised inside the handler reaches only the terminal. `null` until assigned |
| `Inhibit(reason, [what])` | keep the session from doing something while work runs — a backup, an export, a long download. `what` is any of `"Suspend"`, `"Idle"` (the screen blanking), `"Logout"`, `"Switch"` (switching user), and `["Suspend"]` when left out; `reason` is what the desktop shows the user. Answers `{ Active, By, Release() }`: **`Active` says whether this machine agreed**, and `false` is an answer, never a throw — a console project, or a platform that cannot hold all of `what` (macOS holds only `"Logout"`, Windows has no `"Switch"`), asks nothing and answers `false`. `By` is `"Portal"` on Linux, `"PowerRequest"` on Windows, `"AppKit"` on macOS, `""` when not active. **On Linux the portal's refusal is not visible**: `Active` is *asked*, and a desktop whose portal has no Inhibit (XFCE's, by default) refuses it silently. `Release()` lets go, and twice is harmless; quitting releases everything |
| `Quit(code)` | quit with that exit status. `0` is *it worked*, and a console tool that answers a question answers with this. A `code` that is not a number is **refused** — `Quit("fail")` used to exit `0`, which a runner reads as success; `Quit()` is `0`. **An uncaught error makes a `main` project exit `1` unless `Quit` said otherwise** — a traceback that leaves the status at `0` is a failure a runner reads as success too |

`Runtime.Version` is the **runtime's** version, and is not
`Application.Version`. Showing the wrong one is what an About box does until it
knows the difference.

`HasCommand` is the question that does not need an exception: `Exec` throws when
the program is not there.

## Runtime

The runtime the program runs on, as it answers about itself. These were
`Application`'s until the second audit; `Application.RuntimeVersion` is
`Runtime.Version`, and each old name refuses with the new one.

| | |
|---|---|
| `Version` | the version of the Bintana runtime the program is running on, as `major.minor.patch`, out of the one number CMakeLists declares. A bug report wants it beside `Version`, which is the project's own |
| `Worker` | `true` inside a `Task`, which runs on a thread and in a context of its own, and `false` everywhere else. A library asks it before saying why its native half is missing: in a task, a plugin that did not declare itself safe on a thread is left out rather than not built |
| `Globals()` | every name on the global object: the runtime's own, the ones a library installed, and the JavaScript builtins -- `Math`, `JSON`, `Date`, `Map`, `Timer`, `File`, `Logger`. **A top-level `class` is a lexical binding and not a property of the global object**, so a library's and a project's classes are *not* in it -- nor what a module exports, which is on the global object and left out on purpose: it is the program's and not the runtime's -- read those out of the sources, which is what the IDE does. It exists because the alternative is a hand-written list of global names, and there are a hundred and sixty-four of them |
| `Parts()` | the runtime's own parts this host can have -- `media` (GStreamer: `Video`, `AudioPlayer`, `Media`), and in a `main` also `drawing` -- **whether each is here**: `File` where it was found (or `null`), `Ready` whether it opened, `Error` why not, as a sentence: not installed (naming every place looked at), from another build, or a runtime built without the library. Asking opens each part and installs none. A packaged application may leave a part out; this is how it tells which, and `bintana --parts` is the same from a shell |
| `Replacements()` | every name this language takes away, and what to write instead. It is a bag keyed by the name that went: `{ setTimeout: "Timer.After(delay, tick) — the delay comes first", "Object.assign": "{ ...a, ...b }", … }`. **`""` where there is no word for that thing here**, which is an answer rather than a gap in the table. An editor asks it of an identifier nobody can find, so a beginner meets `Timer` at the token rather than a `ReferenceError` at the next run. **The same sentence is in a caught `ReferenceError`'s `message`**, because the engine asks the table while it builds the error |
| `Libraries([project])` | the names of every library those same six places offer, sorted, each one once. The other direction of the lookup: `LibraryPath` resolves a name you already know, this is what a dialog that offers a choice needs |
| `LibraryPath(name, [project])` | where a library by that name is, or `""` — **the same six-place search the runtime does for `uses`**. Published so that a tool which opens *other* projects asks about theirs rather than keeping a second copy of the path |
| `Uses([project])` | the libraries a run of that project loads, as directories, dependencies first -- what `uses` resolves to, **a library's own `uses` included**, out of the same walk the run makes. With no project, the running one; `[]` for a project that uses nothing. A library that is not installed, or a cycle, throws the sentence the run would stop with |

## Source

What the compiler answers about a JavaScript text, with nothing run — what an
editor or a checker is built from. `Application.CheckSource` is `Source.Check`.

| | |
|---|---|
| `Check(text, [class], [names])` | `null` when the text is valid JavaScript, else `{ Message, Line, Column }`. What an editor checks a file with before saving it, and the answer `new Function(src)` is not allowed to give.  With a form's class and the names its `.form` declares, a bare `Btn = 1` or `delete Btn` is refused here, before the form loads |
| `Symbols(text)` | what the text declares — `[{ Name, Kind, Line, Parent, Super, From, Optional, Params, End, Doc, Returns, Options }]`, out of the parser and with nothing run. **`Kind` is `"Class"`, `"Function"`, `"Method"`, `"Static"`, `"Getter"`, `"Setter"`, `"StaticGetter"`, `"StaticSetter"` or `"Field"`** (a public instance field of a class, `total = 0;`, with `Parent` the class), or **`"Assigned"`** (a function assigned at the top level, named by its target as written — `File.LoadJson`, `Widget.prototype.Dump` — and each function an object literal holds when the literal is assigned there, as `Target.Name`), or **`"Variable"`** (each `let`/`const`/`var`, destructured name, `for...of` variable and `catch` binding, at its line) and **`"Scope"`** (every function, anonymous ones included, with its `Params` and the lines it spans, `Line` to **`End`**; one that fails to parse spans up to where it broke) — together, what a name can mean where the cursor is — or, in a module, **`"Export"`** (one per name it publishes, at its `export`: `Name` the exported name, `default` or `*`, `Parent` the local name it stands for) and **`"Import"`** (one per binding, at its `import`: `Name` the local name, `Parent` the name imported, `default` or `*`), each with **`From`**, the specifier, `""` for an export of the file's own, and **`Optional`** true for an `import optional` — the member kinds are what separates `Value: T` from `Value(): T`, and a property of the class from one of the instance. **`Params` is the parameter list in the spelling a declaration uses** — `(message, [options], ...rest)`, `()` for a member that takes none, `""` for a class — for members and top-level functions, and **it is the function's own**: an arrow in its body or in a default value does not replace it. It is the one answer a host cannot get elsewhere, because ECMAScript discards a parameter's name at parse time and `Function.length` is a lower bound the moment one has a default. **`Super` is the name in a class's `extends`** and `""` for everything else, including an `extends` that is not a bare identifier. **`Doc` is the JSDoc comment touching the declaration** — the text before its first `@tag` — and **`Returns` the type in its `@returns {T}`**, both `""` when there is none, and **`Options` the keys its `@options A, B` names**, `[]` when none; a comment that does not end on the line above or the same line documents nothing. What an editor lists a file with, and the answer a pattern is not allowed to guess at |
| `FreeNames(text)` | every name the text reads, writes or calls that nothing in it declares and the runtime does not answer — one row per use, in the order of the code, out of the compiler and with nothing run. **What is left is what the rest of the program has to answer**: another file's export, a library's class, a script's top-level declaration — or nothing, which is a `ReferenceError` on the day that line runs. The runtime's answer is the one it had before the program's first file, so an editor asking about another project is not answered out of its own scope, and a name the language took away (`setTimeout`) is listed. **`typeof X` is not a use**, since it asks whether a name exists. In a script the file's own top-level names are listed too, because a script's top level is the global scope; in a module they are bound. `[]` for a text that does not compile — `Source.Check` says why |
| `FormUses(text, class, names)` | every bare name the compiler resolves to a `.form`'s scope in `text`, with the names of the form passed in. What an editor's rename moves: a local, a parameter, a static member, a constructor, a string and a comment look like a name and only the compiler knows which ones are the control. |

## Environment

The context the program was started in.

`Get(name)` (or `null`), `Set(name, value)` (`null` removes; it is `export`, so
it affects everything started afterwards), `Variables`, `CurrentDirectory`
(assigning enters, and **throws** if there is no such directory), `HasDisplay`,
`ProcessId`, `ProcessorCount`, `HomeDirectory`, `TempDirectory`, `UserName`,
`HostName`, `OS`, `OSVersion`, `Platform`.

`Platform` is the build's tag — `"linux"`, `"windows"` or `"macos"`, or `""` on
another system — and the same spelling a source file's suffix uses
(`Foo.linux.js`); `OS` is the machine's own word (`"Darwin"` on macOS).

`HasDisplay` asks the environment — `DISPLAY` or `WAYLAND_DISPLAY` — and not
this process, which is what a program about to start something else needs to
know. On Windows there is no such variable and a session always has one, so it
answers `true` there.

The command line is `Application.Arguments` and quitting is `Application.Quit`:
those belong to the application, not to the system.

## Desktop

The session this program is running in: where a user's own things go, by the
freedesktop conventions every Linux desktop follows. `DataDirectory`,
`ConfigDirectory`, `CacheDirectory` and `Entries`; on Windows the Start Menu is
`Shortcut`, where the entry is a `.lnk` instead. `OpenUri` hands an address
(`https:`, `mailto:`) to the program the desktop opens it with -- the verb for a
link held in a string; a file is `Desktop.OpenFile`'s.

| | |
|---|---|
| `DataDirectory` | `$XDG_DATA_HOME`, or `~/.local/share` when the desktop has not moved it. Application data that belongs to this user: a database, a saved document, an installed menu entry |
| `ConfigDirectory` | `$XDG_CONFIG_HOME`, or `~/.config`. Settings, kept apart from data because a backup or a sync usually wants one and not the other |
| `CacheDirectory` | `$XDG_CACHE_HOME`, or `~/.cache`. Anything that can be thrown away and rebuilt. On Windows GLib answers the browser's cache (`...\Microsoft\Windows\INetCache`); an application's own cache is `Application.CacheDirectory` |
| `Entries` | the module below |
| `Shortcut` | the Windows `.lnk` object below; `Available` says whether it is there |
| `OpenUri(uri)` | hands the address to whatever the desktop opens that kind with — a browser for `https:`, the mail program for `mailto:`. **It answers before anything is open**: the request was made, and a failure after it goes to the log. An address with no scheme is refused here, since a path is `OpenFile`'s; so is any address under a `main`, which has no desktop in either host |
| `OpenFile(path)` | hands the file to whatever the desktop opens that kind with. **It answers before the file is open**: launching is asynchronous and the program that opens it is somebody else's, so what this promises is that the request was made. A file that is not there is refused *here*, which is the failure a caller can do something about; so is any file under a `main`, which has no desktop in either host |

`ConfigDirectory` and `DataDirectory` are the roots and **not**
`Application.ConfigDirectory` and `Application.DataDirectory`, which are this
application's own directories inside them, named by its `id` (`~/.config/<id>`,
`~/.local/share/<id>`).

## Desktop.Entries

The `.desktop` files a **user** installs for themselves, in
`DataDirectory/applications`. That directory is where a menu entry put there by a
program appears in the desktop's menu — with no root, no package and nothing to
restart. The format is the freedesktop *Desktop Entry Specification*, read and
written through GLib's own key-file implementation, so the escaping and the
localized keys (`Name[es]`) are the platform's and not a second interpretation
of them.

| | |
|---|---|
| `Directory` | `DataDirectory/applications`, created on first use. Write an entry there and the desktop's menu offers it; there is nothing to register and no index to update |
| `ExecLine(argv)` | the value for the `Exec` key: the arguments as an array — the shape `Exec` and `Terminal.Run` already take — quoted and escaped the format's way. It runs nothing: it was `Exec`, which beside the `Exec` that runs a program read as a verb |
| `Installed()` | the ids in `Directory`, sorted, `.desktop` removed. Only this user's: a system entry is never listed, and asking whether an entry is installed is one `includes` on this |
| `Read(id)` | one entry as data, exactly what `Install` takes, or `null` when there is no such file |
| `Install(id, entry)` | writes `Directory/<id>.desktop` and answers the path. Atomic — a temporary beside it, renamed over — so a failure leaves whatever was there |
| `Write(path, entry)` | the same entry and the same checks at a path the caller names, **making the directory** when it is not there. For the entry a package installs, which is not one this user's menu has; answers nothing |
| `Uninstall(id)` | removes it, answering whether there was one. A file that is there and cannot be removed throws |

An id is the file's name without `.desktop` — letters, digits, `-`, `_` and `.`
— and an entry is the file as data, group by group:

```js
const exec = Desktop.Entries.ExecLine([Application.Executable, Application.Directory]);

Desktop.Entries.Install("hello", {
    "Desktop Entry": {
        Type:    "Application",
        Name:    "Hello",
        Comment: "A greeting",
        Exec:    exec,
        Icon:    "applications-development",
    },
});
```

`Read` answers the same shape, so an entry is read, changed and written back.

**An entry that is not one is refused instead of written.** The `[Desktop Entry]`
group is required, with a `Type` and a `Name`; a `Type=Application` without an
`Exec` is refused too. Every desktop skips a file that breaks those rules, and it
skips it in silence — which is the one failure this cannot leave a caller to
find by looking at a menu that has nothing in it. Values must be text.

**The `Exec` string is not the shell's.** It is the desktop entry format's own
quoting, and it sits on top of the key file's escaping — an argument with a
space, a `"`, a `$`, a `` ` ``, a `\` or a `%` in it is exactly the case that
cannot be written by hand. `Desktop.Entries.ExecLine(argv)` is the whole of the
answer, and what a program should use.

## Message

`Message.Info(text, ...args)`, `Message.Warning(…)`, `Message.Error(…)`.

**They show and return.** They do not block and there is no answer. The first
argument is a text position, so it takes `{0}` holes and goes through the
catalogue — never a template literal there. **A function last is `done`**, run
once the message is closed — quit there, not on the next line, or the program
ends before it is read. With no display they print to stderr and `done` runs at
once.

```js
Message.Error("Cannot open {0}: {1}", path, e.message);
Message.Error("Cannot open {0}", path, () => Application.Quit(1));
```

A question that needs an answer is a form: [forms.md](forms.md#a-dialog-that-asks-something).

## Network

`Connectivity` (`"Unknown"`, `"None"`, `"Local"`, `"Routed"`, `"Limited"`,
`"Portal"`, `"Full"`), `Online` (`"Full"` only), `Metered`, `OnChange = () => …`
(read again inside). `Reach(host, port, callback(ok, why), [{ Timeout }])` — a real
connection; `why` is `""`, `NotFound`, `Refused`, `Unreachable`, `Timeout`,
`NotAllowed` or `Error`. `Probe(callback({ Connectivity, Url, Why }), [{ Url, Timeout }])`
finds a captive portal with a plain-HTTP request to a `204` URL (needs `Http`).
**A machine that cannot check says `"Routed"`, so `Online` is `false` there**;
decide with `Reach` or `Probe`. Advice, never a guarantee.

## Socket

A TCP or Unix connection; `OnData` is bytes, `Line: true` is lines, `Tls` is the trust.

| | |
|---|---|
| `Close()` | close now; `OnClosed` is raised once. Answers the socket |
| `Connect([host], [port])` | start connecting; the optional arguments are a TCP shorthand for the properties. Answers the socket |
| `Connected` (ro) | whether the connection is up now |
| `EndOfLine` | the line separator `Line` uses, `"\n"` by default: `"\r\n"` for many devices |
| `Host` | the name or address to connect to. Set before `Connect`; a Unix socket uses `Path` instead |
| `Line` | `true`: buffer and raise `OnLine` for each complete `EndOfLine`; `false` (the default): `OnData` with the bytes one read returned. **TCP has no messages**, so a chunk is not a frame |
| `LocalHost` (ro) | the local address once connected, `""` before |
| `LocalPort` (ro) | the local port once connected, `0` before |
| `OnClosed` | assign `() => …`: the connection ended, by the peer, by `Close`, or after `OnError`. It is raised once per connection |
| `OnConnected` | assign `() => …`: the connection is ready, and the first `Write` belongs here. `null` takes it off |
| `OnData` | assign `(bytes) => …`: bytes arrived, **not** a message. `Line: true` uses `OnLine` instead |
| `OnError` | assign `(err) => …` with `{ Message, Kind }`, `Kind` one of `"Dns"`, `"Refused"`, `"Unreachable"`, `"Timeout"`, `"Tls"`, `"NotAllowed"`, `"Cancelled"` or `"Error"`. `OnClosed` follows |
| `OnLine` | assign `(line) => …`: one complete line, without the separator, in `Line: true` mode |
| `OnWritable` | assign `() => …`: the write queue is empty and the socket can take more. `Write` never blocks, so this is the flow-control answer |
| `Path` | a Unix domain socket path, instead of Host/Port. A path longer than a Unix socket can name (107 bytes on Linux) makes `Connect` refuse rather than cut it. On Windows it makes `Connect` refuse; the portable local road is `Ipc.Pipe` |
| `Port` | the TCP port to connect to, 1 to 65535. `0` is refused by `Connect` |
| `RemoteHost` (ro) | the peer's numeric address (or Unix path) once connected |
| `RemotePort` (ro) | the peer's port once connected, `0` for a Unix socket |
| `Server` (ro) | the `ServerSocket` that accepted this socket, or `null` for one the program connected itself |
| `Timeout` | how long `Connect` may take, in milliseconds; `0` is none. The read side waits as long as the peer takes, which is what a scale or a printer does |
| `Tls` | `true` trusts the system's store; `{ Ca, Cert }` names a CA file and/or a certificate to pin; `null` (the default) is a plain socket. Read back as what was set |
| `Write(data)` | queue text (UTF-8) or `Bytes`; answers the socket. It throws when the socket is not connected, which is a mistake and not a late answer |

## SerialPort

A serial port -- a tty on Linux, a COM handle on Windows -- read and written
on the main loop. `PortName` is `/dev/ttyUSB0` there and `COM3` (or
`\\.\COM3`) here; the events and the configuration are the same.

| | |
|---|---|
| `Clear()` | discard what has arrived but not been delivered, and anything queued to write. Answers the port |
| `Close()` | close it; the next `Open` starts again. `Write` on a closed port throws |
| `DataBits` | `5` to `8`, default `8` |
| `EndOfLine` | the line separator `Line` uses, `"\n"` by default: `"\r\n"` for many devices |
| `FlowControl` | `"None"` (the default), `"Hardware"` or `"Software"` |
| `IsOpen` (ro) | whether the port is open now |
| `Line` | `true`: buffer and raise `OnLine` for each complete `EndOfLine`; `false` (the default): `OnData` with the bytes one read returned. **A serial port is a byte stream**, so a chunk is not a frame |
| `OnData` | assign `(bytes) => …`: bytes arrived, **not** a message. `Line: true` uses `OnLine` instead |
| `OnError` | assign `(err) => …` with `{ Message, Kind }`; `Kind` is `"Error"` or `"Closed"`. The port is closed when it arrives |
| `OnLine` | assign `(line) => …`: one complete line, without the separator, in `Line: true` mode |
| `Open()` | open and configure the port. Answers the port; a second `Open` on an open port does nothing |
| `Parity` | `"None"` (the default), `"Even"`, `"Odd"`, `"Mark"` or `"Space"`; the last two need the driver's support |
| `PortName` | the device path, `/dev/ttyUSB0` or `/dev/ttyACM0` on Linux, `COM3` (or `\\.\COM3`) on Windows. Set before `Open` |
| `Speed` | the baud rate, 1 to 4000000. A rate the driver refuses is refused by `Open`, which names it |
| `StopBits` | `1` (the default) or `2` |
| `Write(data)` | queue text (UTF-8) or `Bytes`; answers the port. It throws when the port is not open, which is a mistake and not a late answer |
| `WriteLine(data)` | `Write` followed by `EndOfLine` |

The C class is also a `FormPart`: `PortName`, `Speed`, `DataBits`, `Parity`,
`StopBits`, `FlowControl`, `Line` and `EndOfLine` are serialised, and the
form's close closes the port.

On Windows `Open` asserts DTR and RTS, as a tty driver does; `Hardware` flow
control hands RTS to the handshake.

## ServerSocket

A listener; `OnConnection` hands a connected `Socket`, and `Stop` closes what it holds.

| | |
|---|---|
| `Count` (ro) | the connections that are alive now |
| `Host` | `"local"` (loopback, the default) or `"any"`, the same two words `Http.Server` uses |
| `Listen([port])` | start accepting; the optional port is shorthand for the property. Answers the server |
| `Listening` (ro) | whether it is accepting now |
| `OnConnection` | assign `(client) => …`: a `Socket` already connected. Set its handlers here; `client.Server` is this listener |
| `OnError` | assign `(err) => …` with `{ Message, Kind }`; an accept error does not stop the listener |
| `Path` | a Unix domain socket path, instead of Host/Port. `Listen` clears a socket file a crash left behind and refuses a live server's socket, a file that is not a socket, and a path longer than a Unix socket can name (107 bytes on Linux); `Stop` removes the file it made |
| `Port` | the TCP port to listen on, 0 to 65535. `0` asks the system for one; read it back after `Listen` |
| `Stop()` | stop accepting and close every connection the server still holds. Answers the server |
| `Timeout` | how long a client has to finish its TLS handshake, in milliseconds: 30 000 unless told, and `0` waits forever. One that does not is closed, and `OnError` says so with `Kind` `"Timeout"`. It says nothing about a connection already open, nor to a listener with no `Tls` |
| `Tls` | `{ Cert, Key }`: the PEM files every accepted connection is wrapped with, or nothing for a plain listener. A file that cannot be read is refused where it is written |

## UdpSocket

A datagram port; one `Send` is one `OnData`.

| | |
|---|---|
| `Bind([port])` | hold a local port and start receiving; the optional port is shorthand for the property. Answers the socket |
| `Bound` (ro) | whether it holds a local port now |
| `Broadcast` | whether `Send` may reach a broadcast address. Set it before `Bind` (or later; the socket takes it while it is open) |
| `Close()` | release the port; answers the socket |
| `Host` | `"local"` (loopback, the default) or `"any"`, the interface the socket binds to. This stage binds IPv4 |
| `OnData` | assign `(bytes, from) => …`: one datagram and its sender as `{ Host, Port }`. Datagram boundaries are the kernel's, not this file's: one `Send` is one `OnData` |
| `OnError` | assign `(err) => …` with `{ Message, Kind }`; a receive error does not close the socket |
| `Port` | the local port, 0 to 65535. `0` asks the system for one; after `Bind` this is the port really held |
| `Send(data, host, port)` | send one datagram of text (UTF-8) or `Bytes`. `host` is an IP address, not a name; `from` is a record an `OnData` was handed, and `Send(data, from)` is the same call with its two fields. Sending before `Bind` binds an ephemeral port first |

## WebSocket

A client, and the connection `Http.Server.WebSocket` hands to its handler.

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

## SmtpClient

A mail client over `Socket`: one `Send` speaks SMTP, plain on 25 or implicit TLS on 465.

```js
const mail = new SmtpClient({ Host: "smtp.example.com", Port: 465,
                              Tls: "Tls", From: "app@example.com" });
mail.User     = Settings.Get("smtp.user");
mail.Password = Keyring.Get("smtp");
mail.Send({ To: "person@example.com", Subject: "Backup finished",
            Body: "It finished.", Attachments: ["/tmp/report.pdf"] },
          () => this.Lbl.Text = "sent", (e) => this.Lbl.Text = e.Message);
```

| | |
|---|---|
| `From` | the envelope sender, used when the message does not name one |
| `Host` | the SMTP server's name or address |
| `Password` | the AUTH LOGIN password; keep it out of the `.form` |
| `Port` | the port; 25 plain, 465 for implicit TLS |
| `Send(message, onDone, onError)` | send one message. `message` is `{ From, To, Cc, Bcc, Subject, Body, Html, Attachments, Headers }`; `onDone()` or `onError(err)` answers on a later turn. Answers the client |
| `Stop()` | stop the message in flight, answering `onError` with `"Cancelled"` |
| `Timeout` | how long one reply may take, in milliseconds; 0 waits for ever |
| `Tls` | `"None"`, `"Tls"` (implicit), `true`, or a `Socket.Tls` trust object |
| `User` | the AUTH LOGIN user, or "" for a server that needs none |

`Html` beside `Body` makes `multipart/alternative`; `Attachments` (a path,
`{ Name, Path }` or `{ Name, Bytes }`) makes `multipart/mixed` with base64
parts, and a subject that is not printable ASCII is RFC 2047 encoded.
`"StartTls"` is refused -- `Socket` cannot upgrade mid-stream. As a
`FormPart`, `Host`, `Port`, `Tls`, `From` and `Timeout` are serialised and
`User`/`Password` are not.

## Notification

A desktop notification: for when the window is **not what the user is looking
at** — a long job that ended while they were somewhere else. [`Message`](#message)
is the other way to say something, and it is modal, so it takes the window.

```js
Notification.Send(Locale.Text("Backup finished"), Locale.Text("{0} files", n))
const id = Notification.Send("Disk almost full", "3% left",
                             { Urgency: "Urgent", Icon: "drive-harddisk-symbolic" })
Notification.Withdraw(id)
```

| | |
|---|---|
| `CanActivate` (ro) | whether this platform delivers a click: `true` on Linux (the daemon or the portal), macOS, and Windows 10+ where the first `Send` can register the toast's shortcut |
| `MaxButtons` (ro) | how many `Buttons` the platform shows: 3 on Linux and Windows, 1 on macOS. Extra buttons are ignored; the notification still arrives |
| `OnActivate` | assign `(id, action) => …`: a notification was clicked. `id` is the one `Send` answered; `action` is `null` for the notification itself or the `Action` of the button. `null` takes it off. The handler is looked up when the click arrives. On Windows it is called while the program runs; a click that launches a closed program carries no action yet |
| `Send(title, [body], [options])` | shows a desktop notification and answers its id. With no body, the second argument may be the options: `{ Id, Urgency, Icon, Buttons }`. `Urgency` is `"Low"`, `"Normal"` (the default), `"High"` or `"Urgent"`; `Icon` is a theme icon name (the Windows toast uses the shortcut's icon and ignores it); `Buttons` is `[{ Label, Action }]`, where `Label` is prose and `Action` is the key `OnActivate` is handed. Sending again with the same `Id` **replaces** what is showing. The title, body and labels are not looked up in a catalogue -- wrap them in `Locale.Text`. Refused in a project with a `main`, which has no application to send from. On Windows the first send also writes a Start Menu shortcut with the project's `id`, which is what registers the toast's AppUserModelID |
| `Withdraw(id)` | takes a notification back, by the id `Send` answered or was given. An id nothing is showing under is not an error. On Windows this hides the WinRT toast |

**A notification is sent in the name of the project's `id`**, which every
project that runs declares (the runtime does not start one without it); with no
id GLib would fail an assertion and send nothing. **A project with a `main` has no
application at all** and refuses too; a tool says it is done on stdout.

The options are `Id` (sending again with the same one **replaces** what is
showing), `Urgency` — `"Low"`, `"Normal"` (the default), `"High"`, `"Urgent"` —,
`Icon`, a theme icon name, and `Buttons`, `[{ Label, Action }]`. With no body the
second argument may be the options. An option that is not one of these is refused,
so `{ Urgancy: "High" }` is an error and not a quiet normal one. **On a freedesktop
desktop `High` and `Normal` look the same**: the daemon knows low, normal and
critical, and only `"Urgent"` is critical.

**A click is `Notification.OnActivate = (id, action) => …`**, looked up when the
click arrives: `action` is `null` for the notification or the button's `Action`.
`Notification.CanActivate` says whether the platform delivers one and `MaxButtons`
how many buttons it draws — 3 on Linux and Windows, 1 on macOS. **Windows does
this through a WinRT toast**: the first `Send` writes a Start Menu shortcut with
the project's `id` (an unpackaged toast needs an AppUserModelID), buttons and
`Withdraw` work, and `OnActivate` is called while the program runs. A click with
the application closed is not a supported path.

**The title, body and button labels are not looked up in a catalogue here.** Wrap
them in `Locale.Text` at the call site, which is where the extractor looks and
where `{0}` interpolates. [`examples/backup`](https://github.com/getbintana/bintana/tree/main/examples/backup) sends one when its window is
not the one the user is in.

## Tray

A status icon: one per application, with a native menu. On Linux it is a
`StatusNotifierItem` with `dbusmenu`; the menu is drawn by the desktop, not by a
window of ours. **GNOME needs the AppIndicator extension**: without a
`StatusNotifierWatcher`, `Tray.Available` is `false` and `Show` says so.

```js
const tray = new Tray({ Icon: "org.example.Monitor-symbolic",
                        Tooltip: Locale.Text("Monitor PZEM") });
tray.Menu = [
    { Text: Locale.Text("Abrir"), Action: "show" },
    { Separator: true },
    { Text: Locale.Text("Salir"), Action: "quit" },
];
tray.OnClick = () => this.Show();
tray.OnMenu = (action) => { if (action === "quit") Application.Quit(); };
tray.Show();
```

| | |
|---|---|
| `Tray.Available` (static, ro) | whether this platform can show a tray icon now: Linux needs a StatusNotifierWatcher; Windows and macOS answer true when built |
| `Tray.CanMenu` (static, ro) | whether the platform can show the menu; false is a documented limit |
| `Icon` | a theme name, or a `.ico`/image path. On Windows the theme name is resolved through the icon theme and a `.ico`/PNG/SVG path is loaded directly; an empty value falls back to the executable's icon. Set before or after `Show` |
| `Menu` | an array of `{ Text, Action, Enabled, Checked, Separator, Items }`; assigning it validates the whole tree and rebuilds the native menu. `Text` and button labels are prose -- wrap them in `Locale.Text` |
| `OnClick` | assign `() => …`: the primary click. On macOS with a `Menu`, the click opens the menu and this is not called |
| `OnMenu` | assign `(action) => …`: a menu item was chosen; `action` is its `Action`. The menu is data and actions, never callbacks |
| `Show()` / `Hide()` | add the icon and its menu; answers the tray. Refused with no application, or with no status-notifier host on the desktop. The icon stays until `Hide`, whether or not the program keeps the object |
| `Tooltip` | the text the platform shows on hover |
| `Visible` (ro) | whether the icon is shown now |

**The menu is data and actions, never callbacks.** The desktop can keep it for
the life of the icon; `OnMenu` is looked up when an action arrives. `Text` and
the labels are prose -- wrap them in `Locale.Text`; `Action` is a short key and
is not translated. A second `new Tray()` is refused: an application has one
status icon. A tray with no watcher is a sentence from `Show`, not a silent
nothing.

**The Linux and Windows backends are built; macOS is a stub** in this version:
on Windows the icon is `Shell_NotifyIcon` and a theme name (or a `.ico`) becomes
an `HICON`; on macOS `Tray.Available` is `false` and `Show` names the missing
backend. The full plan is `docs/plans/tray-plan.md` in the runtime.

## Locale

| | |
|---|---|
| `Text(msgid, ...args)` | the catalogue's version of a string, with `{0}`, `{1}` filled in from the arguments. **The msgid itself when there is no entry**, so an application with no catalogue at all still reads correctly |
| `Plural(one, many, n, ...args)` | the form `n` takes **by the catalogue's own rule** — which is not *one or many* in every language, and is why this is not an `if` you write yourself. `n` also fills `{0}`. A fraction takes the plural, and `{0}` is all of it, spelled as `Locale.Text` spells a number. What is no number throws |
| `Context(ctxt, msgid, ...args)` | gettext's `msgctxt`, for the word that is not translated the same way twice — *Open* the verb on a button and *Open* the state of a file. The context is part of the key and is never shown |
| `Current` | which catalogue is in use, `""` for none. **Assigning reloads it, and affects only what is built afterwards** — a form already on screen keeps the words it was built with |
| `Available` | the catalogue names this project ships, sorted — what a language menu is built from |
| `Read(path)` | a catalogue as data, losing nothing: entries, contexts, plurals, comments and the fuzzy flags. What a translation editor reads |
| `Write(path, entries)` | those entries back as a `.po` — the same shape `Read` answers with, so the two are one pair. **Nothing is lost in either direction**, which is what makes an editor built on them safe on a file it only half understands. The two are one pair: what the reader kept, the writer writes |
| `Number(value, [decimals \| options])` | grouped, with this desktop's separators. As many decimals as the value has, unless told. What rounds to zero has no sign |
| `Currency(value, [decimals \| options])` | money, with the symbol where this desktop puts it — which is before the number in some places and after it in others — and the minus where this desktop puts that: `-$ 5,00` in Argentina, `€ -5,00` in the Netherlands, `($5.00)` in Hong Kong |
| `Parse(text, [options])` | a [`Decimal`](../reference/globals/Decimal.md), or `null` when the text is not a number. **`null` and not a throw**: a field being typed into is not an error. The same format read backwards, with the symbol, the prefix and the suffix read when they are there and not asked for. A thousands separator has to be where this desktop puts it: `1,234.56` is `null` where the comma is the decimal point |
| `Date(when, [format])` | `"Date"` `"Time"` `"DateTime"` `"ISO"` `"Weekday"` `"Month"`. `when` is a `Date` **or** a `"YYYY-MM-DD"` string. The default -- `"Date"` -- is the desktop's own pattern **with the year in four digits** |
| `Compare(a, b)` | `-1`, `0` or `1`, in the order this desktop puts names in. `localeCompare` is **refused** and its message points here: it compares code units and puts `Álvarez` after `Zapata` |
| `Contains(text, needle)` | whether `text` contains every word of `needle`, in any order, **accents and case folded** -- whether a search for `needle` should find `text`: `cordoba` finds `Córdoba`, `ver` finds `Echeverría` and `maria alv` finds `Álvarez, María`. `toLowerCase().includes()` does none of them. Was `Locale.Matches`, beside a `Regex.Matches` that answers a list |
| `DecimalPoint` | the character a decimal is written with here, for the rare case that has to parse one back |

```js
Locale.Number(1234567.891)        // 1.234.567,891
Locale.Number(1234567.891, 2)     // 1.234.567,89
Locale.Number(km, { Decimals: 1, Suffix: " km" })   // 12,5 km
Locale.Currency(v, { Symbol: "US$" })               // US$ 1.234,56
Locale.Parse("1.234,56")          // → 1234.56
Locale.Parse("12,5 kg", { Suffix: " kg" })
Locale.Size(1536000)              // 1,5 MB  -- { Binary: true } for KiB
Locale.Duration(3723)             // 1:02:03 -- { Hundredths: true }: 4:05,27
Locale.Date(new Date())           // 31/08/26
Locale.Date(when, "DateTime")     // lun 31 ago 2026 14:05:09
Locale.Compare("Ñanculeo", "Ortiz")
Locale.Contains("Echeverría", "ver")   // true
```

**The minus of an amount goes where this desktop writes it**: `-$ 1.234,56` in
Argentina, `-$1,234.56` in the United States, `€ -1.234,56` in the Netherlands,
`(HK$1,234.56)` in Hong Kong. `Locale.Parse` with `Currency` or `Symbol` reads any
of them. A value that rounds to zero is written with no sign.

**`Locale.Size(bytes)` and `Locale.Duration(seconds)` are the size and the
length of time a file or media application shows** -- write them with these,
not by hand: `toFixed(1)` writes `1.5 MB` in a window that says `1,5`
everywhere else. `Size` counts in 1000s as file managers do (`{ Binary: true }`
for `KiB`, `{ Decimals: n }` for another precision); `Duration` is `m:ss`, or
`h:mm:ss` once there is an hour, rounded to the second, and `{ Hundredths: true
}` keeps two decimals with this desktop's mark, as a stopwatch reads.

**In a `Task`, `Locale` is the whole object and its catalogue is the worker's
own.** It is built from the same `po/` directories and pinned to the language
the application had when `Start` was called: `Locale.Text`/`Plural`/`Context`
translate, `Read`/`Write` read and write a `.po` as data, and `Locale.Current`
inside the task reloads only that task's catalogue. Changing the language on the
main thread does not move the words under a running task.

**The options object is the same one a `DecimalBox` keeps as its format** —
`{ Decimals, Group, Prefix, Suffix, Symbol, Before, Space, Currency }` — so a
label, a report and a field spell an amount the same way, and `Locale.Parse` is
the same format read backwards. `Symbol` is another currency's symbol and the
side it goes on stays this desktop's (`US$ 1.234,56` here, `$1,234.56` there).
A `Decimal` goes through its own digits in both directions, and `Parse` answers
`null` rather than throwing: text that is not a number yet is an ordinary state
in a field somebody is typing into.

**`Locale.Date` takes a calendar date as it stands**, so nothing a
[`Day`](#day) or a `Field.Date` holds ever needs converting:

```js
Locale.Date("2026-12-25")             // 25/12/2026
Locale.Date("2026-12-25", "Weekday")  // viernes
Locale.Date("2026-12-25", "Month")    // diciembre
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

Reaching for `new Date(y, m, d, 12)` to get a month or a weekday out of one is the
mistake this saves you — the noon is there to dodge the time zone that borrowing an
instant introduced, and the string never had one.

**Use `Locale.Compare`; `localeCompare` is refused**, because here it compares
code units and puts `Álvarez` after `Zapata`. **A bare `list.sort()` and a plain
`a < b` give that same wrong order and do not refuse** — they never claimed to
know about language, and they are the right thing for paths, extensions and the
keys of a bag. Over text a person reads, write `list.sort(Locale.Compare)`.
`Locale.Contains` is its half for a search field. `Locale.Number` and
`Locale.Currency` take a `Decimal` and write it from its own digits, never
through a double.

**A bare `numbers.sort()` answers wrongly and says nothing**: it compares
*text* (`[10, 9, 1, 100]` becomes `1, 10, 100, 9`), so write `sort((a, b) => a - b)`.
**`n.toLocaleString()`, `toLocaleDateString` and `toLocaleTimeString` are refused**,
naming what to use: there is no `Intl`, so they wrote the engine's format whatever
the desktop -- `1234567.891` stayed `1234567.891` and a date was always the US
spelling. Use `Locale.Number`, `Locale.Currency` and `Locale.Date`. `Locale.Compare` is a collator
and not a *natural* order: `a10` sorts before `a9`.

Most text needs none of this: see
[forms.md](forms.md#text-a-person-reads).

## File

A **path is a string** and `Save`'s text is a string: anything else is refused
with a sentence. It used to convert, so `Save(undefined, t)` wrote `./undefined`,
`Delete(undefined)` deleted it, and a record without its `Serialize()` replaced
the file with `[object Object]`. The same holds for every verb here and in
[`Directory`](#directory) that touches the disk, and for `Database.Sqlite`,
`DrawingArea.Save`/`SavePdf` and `Printer.ToFile` — `Directory.Make(undefined)`
made a folder called `undefined`. The one exception is the question:
`Exists`/`IsDir` of something that is not a string answer `false`.

| | |
|---|---|
| `Load(path, [cancellable])` | the whole file as a string. **Throws if it cannot be read**, and the message names the file: there is no `null` to test for and no silent empty string. A **UTF-8 BOM is dropped** and a **UTF-16LE/BE or UTF-32LE/BE BOM is decoded**, so a `.btp`, `.form` or source file written by Notepad or PowerShell reads as the text it is; bytes with no BOM are returned unchanged. `LoadBytes` is the byte-for-byte road. A `Cancellable` last ends a read that is stuck |
| `Save(path, text)` | writes it **atomically** — a temporary beside it, renamed over — so a failed write leaves the old file intact and a reader never sees half a file. On Windows a read-only target is refused; elsewhere the folder's permission decides, as a rename does, and a read-only file in a writable folder is replaced |
| `Append(path, text)` | adds `text` to the end, and creates the file when it is not there. A log or a CSV written line by line wants this: `Save(path, Load(path) + line)` is the whole file through memory for every line, and a window in which another writer's line is overwritten |
| `LoadJson(path)` | the file, parsed. **The error names the file**, which is the whole reason to use it over `JSON.parse(File.Load(p))` — a syntax error in *something* is not an answer. A UTF-8 BOM, or a UTF-16LE/BE file a Windows editor wrote, arrives as the text it looks like: `File.Load` normalizes it before this parses it |
| `LoadCsv(path, options)` | the rows of a CSV file, as [`Csv.Parse`](../reference/globals/Csv.md) reads them, with the same `options`. **The error names the file** |
| `SaveCsv(path, rows, options)` | rows as a CSV file, atomically, as `Csv.Stringify` writes them with the same `options` |
| `SaveJson(path, value)` | one canonical shape: indented by two, one trailing newline. Every `.form` and every `project.btp` in this tree is written by it, which is why a file saved by the IDE and one written by hand look the same. **What JSON cannot hold is refused**, naming where it is: `NaN`, `Infinity` and `-Infinity`, an invalid `Date`, and `undefined` or a function inside a list -- all of which `JSON.stringify` writes as `null` without a word. To write those nulls on purpose, `File.Save(path, JSON.stringify(value, null, 2))` |
| `LoadXml(path)` | the file as a [`Xml`](../reference/globals/Xml.md) document. **The error names the file**, and the document's own declaration says what encoding it is in: this reads bytes, unlike `Load` |
| `SaveXml(path, node)` | the canonical XML shape, atomically, honouring neither locale nor encoding guesses |
| `Exists(path)`, `IsDir(path)` | `false` for anything that is not a string, rather than asking about a file called `undefined` |
| `Delete(path)` | a file, or an **empty** directory. Throws on failure. On Windows a delete refused because another program holds the path a moment -- the antivirus or OneDrive right after it was written -- is tried again for up to a second; a read-only file or directory is refused at once, and a directory that is not empty is never taken. Elsewhere the folder's permission decides, as `unlink` does: a read-only file in a writable folder goes |
| `Trash(path, [cancellable])` | to the desktop's trash, whole for a folder. Throws where there is no trash. A `Cancellable` last stops it |
| `Rename(from, to)` | also moves; refuses to clobber. On Windows a rename refused because another program holds the file a moment -- the antivirus or OneDrive right after it was written -- is tried again for up to a second |
| `LoadBytes(path, [cancellable])` | the whole file as [`Bytes`](#bytes), untouched — what `Load` cannot do, since it answers text. A `Cancellable` last ends a read that is stuck |
| `SaveBytes(path, bytes)` | those bytes, exactly; the pair of `LoadBytes` |
| `Hash(path, [algorithm], [cancellable])` | the checksum as hex, `"Sha256"` unless told — see [`Hash`](../reference/globals/Hash.md). **Read in blocks**, so a video costs 64 KB of memory and not the video. A `Cancellable` last stops it between two blocks |
| `Copy(from, to, [cancellable])` | **byte for byte**, so it works on images; refuses to clobber. A `Cancellable` last stops a large copy part way |
| `Info(path, [cancellable])` | `{ Size, Modified, Type, Icon, IsDir }`, or `null`. `.Type` is a content type you can test (`"image/png"`), `.Icon` is the name the desktop draws for that kind of file, and `.Modified` is a real `Date`, to the millisecond. Where the platform has no shared MIME database, the common media types are answered from the extension instead of a bare `.pdf`. A `Cancellable` last ends a query that is stuck, and throws rather than answering `null` |
| `Watch(path, callback)` | `callback(event, path)` — `"Changed"`, `"Created"`, `"Deleted"` — and answers something with a `Stop()`. A save is reported once as `"Changed"`: a deletion the monitor reports before a replacement is held for a moment and becomes that one change -- as does a `Created` for a path that was already there -- while a path still gone is `"Deleted"` after the moment |

**`Trash` is what *Delete* usually should mean.** A program that offers Delete
and means `unlink` is harsher than the desktop it runs on — and one that offers
the trash needs no confirmation dialog, because the answer is recoverable. It
throws where the filesystem has no trash (a stick, tmpfs, a share); that is the
one case worth a confirmation.

`Info().Type` is a content type you can test (`"image/png"`); `.Icon` is the
name the desktop draws for that kind of file; `.Modified` is a real `Date`, to
the millisecond. `.Icon` is the one field that needs a display — in a console
project (`main`) it answers `""` and the other four still work.

`Watch` reports only settled events — a save is a burst, and many editors write
a temporary and rename it over. Both roads arrive as one `"Changed"`. A watch may
be stopped from inside its own callback.

Text is UTF-8 throughout, which is why `Copy` exists: `Save(to, Load(from))` is
right for source and destroys a PNG.

## Path

The arithmetic on a path, which **asks nothing of the disk**: what reads, writes
or asks about a file is [`File`](#file), and what is in a folder is
[`Directory`](#directory). These were `File`'s in earlier releases, and `File.Join`
refuses with `Path.Join`.

```js
const config = Path.Join(Application.Directory, "data", "config.json");
Path.Name(config);       // "config.json"
Path.Stem(config);       // "config"
Path.Extension(config);  // "json"
Path.Parent(config);     // ".../data"
```

| | |
|---|---|
| `Join(a, b, …)` | one path out of pieces, with the separator the platform uses, **and normalised**: `.` and `..` are worked out by the letters, so `Join(root, "../../etc/x")` answers `/etc/x` -- a name that is data cannot hide where it leads. Whether it is still inside is `Within(path, root)`. It **concatenates**: a piece that is itself absolute does not replace the ones before it, so ask `IsAbsolute(path)` when a path may already stand on its own. A relative path keeps the `..` it cannot climb out of; nothing is asked of the disk, so `..` after a link goes back up the name |
| `Absolute(path)` | the path resolved against the working directory |
| `IsAbsolute(path)` | whether the path stands on its own, by the **platform's** rule and not by a leading slash: `/x` on POSIX; `C:\x`, `C:/x` and a UNC share on Windows, where `C:` and `C:x` are drive-relative. Purely lexical, so a path that does not exist yet answers like any other |
| `Within(path, root)` | whether `path` is `root` or under it, by whole path components — `/a/proj2` is **not** inside `/a/proj` |
| `Relative(path, root)` | `path` with `root` taken off, written with `/` on every platform; the path unchanged when there is no relative spelling, and `""` for the root itself |
| `Name(path)` | `/a/b/c.js` → `c.js` |
| `Parent(path)` | `/a/b/c.js` → `/a/b`: the folder the path is in. Was `File.Parent`, and before it `File.Directory`, which read as the `Directory` global |
| `Extension(path)` | `js` — no dot, `""` when there is none |
| `IsExtension(path, ext)` | whether the name ends in that extension, **case-insensitively**. `"js"` and `".js"` are both taken, and a suffix like `"tar.gz"` is refused: the extension is what [`Extension`](../reference/globals/Path.md) answers, which stops at the last dot |
| `Stem(path)` | `/a/b/c.js` → `c`: the name without its extension. Was `File.Stem`, and before it `File.BaseName`, which everywhere else is the name *with* it |

`Within` and `Relative` are **lexical** and touch no disk, and they are the pair
`HasCommand`/`Exec` are: the question, and the spelling. The one thing they get
right that a hand-written prefix test does not is that a path is components:
`/home/u/proj2` starts with `/home/u/proj` and is not inside it. `.`, `..`, `//`
and a trailing slash are settled on the way in, and what is compared is the
canonical bytes -- `GFile`'s own rule, on every platform.

## Xml

```js
const doc = File.LoadXml("plan.xml");        // or Xml.Parse(text)
const tasks = doc.Root.Find("Tasks").FindAll("Task");

tasks[0].Find("Name").Text = "Analyse";      // or .SetAttr("Kind", "x")
File.SaveXml("plan.xml", doc);
```

**XML is a document and JSON is a value, and that is the whole design.** JSON
and JavaScript are the same model — object, list, scalar — which is why a
`Record` survives it; XML has attributes, order (an MSPDI schema is an
`xsd:sequence`), namespaces and mixed content, and none of those has anywhere to
go in a plain object. So `Xml.Parse` answers a tree, and a
[`Record`](#record-and-field) maps onto an element by **declaring** it —
[`static Xml`](#a-record-over-xml), beside what `Table` declares for a row.

| | |
|---|---|
| `Xml.Parse(text)` | the document, or a `SyntaxError` naming línea and columna |
| `Xml.ParseBytes(bytes)` | the same, and the declaration's encoding is honoured — what `File.LoadXml` uses |
| `Xml.Stringify(node)` | the canonical text: declaration, indented by two, one trailing newline. A detached element is written with a document of its own |
| `Xml.Element(name)` | a detached element; its own tree, not in any document |
| `Xml.Schema(source)` | compiles an XSD **once** -- from its text, a document or an element in one -- so a file can be checked as often as it arrives. A schema that includes or imports another document is refused, because compiling it would fetch a file or an URL from inside what is meant to be a check; `Validate` is the question and it never writes to the document |
| `XmlSchema.Validate(source)` | checks a document, or an element in one, against this schema. An empty array means valid; each problem carries the line it is on -- libxml2 reports the element and not a column, so `Column` is `0`. **Nothing is written into the document**, so a schema's default stays out of the tree and out of the next save |
| `Xml.Available` | whether this build has libxml2; the verbs refuse with a sentence when it does not |

A **document** answers `Root` (→ element, or `null`). An **element** answers:

| | |
|---|---|
| `Name`, `Prefix`, `Namespace` | the local name, the prefix, the URI — `""` when there is none |
| `Text` → string | all the character data under an element; assigning replaces the children. **Text XML cannot carry is refused**, naming the character: a NUL, a control character other than tab, newline and return, U+FFFE/FFFF or half a surrogate pair -- written, each was a document `Xml.Parse` could not read back, and a NUL cut the text short in silence |
| `Attr(name)` | the value of an attribute **with no namespace**, `""` for one that is present and empty, `null` for one that is not |
| `SetAttr(name, value)`, `RemoveAttr(name)` | both as text |
| `AttrNS(uri, name)`, `SetAttrNS(uri, name, value)`, `RemoveAttrNS(uri, name)` | the same for an attribute in a namespace — `xml:lang` is `AttrNS("http://www.w3.org/XML/1998/namespace", "lang")`, since an unprefixed name means no namespace at all. `SetAttrNS` refuses a namespace not declared in scope |
| `AttributeNames()` | the local names, sorted as the file had them |
| `Children` → XmlNode[] | its element children, in order |
| `IsEmpty` → boolean | whether the element has nothing inside at all: no element, no text, no comment, no processing instruction. Attributes do not count. **The one question `Children` and `Text` cannot answer together** -- an element holding only a comment reads as both empty on them |
| `Comments` → string[] | the text of the comments directly under this element, in order -- what `Text` cannot carry, so a change to one can be reported |
| `Find(name)`, `FindAll(name)` | direct children by local name — `Find` answers `null` |
| `Add(child)`, `Insert(index, child)`, `Remove()` | see below |
| `Parent` → XmlNode | the parent element, or `null` for a root or a detached node |
| `Copy()` | a detached subtree of its own |
| `SetNamespace(uri, [prefix])` | puts the element in that namespace, reusing a declaration already in reach -- in a detached tree too, where it used to declare it again. What is under it keeps the namespace it had, and what had none takes a default one, as with `Add` |
| `DeclareNamespace(uri, prefix)` | binds `prefix` to `uri` on this element, for its attributes and what is under it, **without putting the element in that namespace** -- what `SetAttrNS` then finds, as OOXML's `xmlns:r` on a workbook and `r:id` on each sheet. A prefix is required (a default namespace is `SetNamespace`'s); one already bound to the same URI in scope writes nothing, and one bound to another URI here or above is refused |

**A node from another tree is copied in, and `Add` answers the node that is in
*this* tree.** Within one tree `Add` moves, as a DOM does; across trees it
copies, because moving a subtree would have to repoint every wrapper under it
and one that was not repointed is a dangling pointer. The idiom that always
reads right is `const el = parent.Add(Xml.Element("Task"))`. `Remove()` takes the
node out and *that* wrapper stops answering — `Copy()` first to keep it; another
wrapper of the same element still answers, detached, and can `Add` it back.
`SetNamespace` twice with one URI is one declaration; another URI for a prefix
the element already declares throws, naming the one it has.
`DeclareNamespace(uri, prefix)` binds a prefix without moving the element, which is
how `r:id` is written (`book.DeclareNamespace(RELS, "r")`, then `SetAttrNS(RELS, "id",
…)` on a sheet); one bound to another URI in scope is refused. **An element added
under a default namespace takes it**, with what is under it -- the tree says what the
text will. What has a namespace keeps it when it is moved or its parent gets another:
the declaration is written where it is missing. `SetAttrNS` needs a *prefix* in scope
(a default namespace does not apply to attributes), and `SetAttr("xmlns", …)` throws. **What `Xml` writes, `Xml` reads**: `Text`, `SetAttr` and `SetAttrNS` refuse a
NUL, a control character other than tab/newline/return, U+FFFE/FFFF and half a
surrogate pair, naming it -- each used to be written into a document `Xml.Parse`
refused, and a NUL cut the text short in silence.
A broken name (`Add("a b")`) throws rather than writing a document no parser can
read.

**The canonical shape is `SaveJson`'s decision repeated.** A parsed document is
rebuilt with a declaration, indentation of two and a trailing newline, so
whitespace between elements and the order of attributes are not preserved —
both are insignificant to XML, and one shape is worth more than byte fidelity.
Comments are nodes in the tree and are written back where they were. An element
that is present but empty is *not* something the canonical writer can promise:
an empty text is what a field starts from, which is the record mapper's
business and not the DOM's.

**A document can be checked against its schema before anything reads it.**
`Xml.Schema` compiles the XSD once — 70-90 ms for the 240 KB MSPDI schema — and
`Validate` is the cheap question (`~2.9 us` a task, 23 ms for eight thousand).
An empty array is valid; a problem is data, with the line and a sentence, not an
exception. The schema has to be **self-contained**: an `xs:include`, an
`xs:redefine` or an `xs:import` with a `schemaLocation` is refused, because
compiling it would fetch a file or an URL from inside what is meant to be a
check. Validation never writes to the document.

```js
const xsd = File.Load("mspdi_pj12.xsd")
                .split("http://schemas.microsoft.com/project/2007")
                .join("http://schemas.microsoft.com/project");
const schema = Xml.Schema(xsd);
const plan   = File.LoadXml("plan.xml");

for (const p of schema.Validate(plan))
    Console.WriteLine(`${p.Line}: ${p.Message}`);
```

That replacement is the caller's, and it is there because the official schema
declares a namespace the files do not write — see `docs/plans/xml-plan.md`.

**Nothing here reads a DTD, an entity, a schema or the network.** Parsed with
`XML_PARSE_NONET` and without entity substitution or DTD loading, so an external
entity, a billion laughs and a 2 GB text node are negatives rather than
configurations to get right; a document that is not well formed throws with its
position, and nothing goes to stderr. HTML is not XML and is not this.
`XPath` and a streaming reader are deliberately absent — each is a language or
a contract of its own, and `docs/plans/xml-plan.md` names the trigger that would
bring each back.

XML is **optional at build time**, like `Database.Sqlite`: without libxml2,
`Xml.Available` is `false` and every verb refuses naming the package. The class
is installed in a worker too, so a big file can be parsed off the main thread.

## Directory

| | |
|---|---|
| `List(path, [pattern], [cancellable])` | the **names**, sorted, with no `.` or `..` — what a tree of one folder shows. A `Cancellable` last stops the listing |
| `Files(path, [pattern-or-options], [cancellable])` | the **full paths** of the files, sorted. A folder it cannot read throws, as `List` does; one met on the way down is skipped. A `Cancellable` last stops the walk |
| `Folders(path, [pattern-or-options], [cancellable])` | the same for the directories |
| `Make(path)` | creates it **and any missing parent**, so there is no loop to write |

Every path is a string, refused otherwise — see [File](#file).
| `Copy(from, to, [options], [cancellable])`, `Delete(path)`, `DeleteTree(path, [cancellable])` | |

```js
Directory.Files(dir)
Directory.Files(dir, "*.form")
Directory.Files(dir, { Pattern: "*.c", Recursive: true })
Directory.Folders(dir, { Recursive: true })
```

Sorted at each level and depth-first, so two runs list the same tree the same
way. A symlinked directory is listed and not entered; a symlink to a file is an
ordinary file. Inside a `Task`, the three walks and `Copy`/`DeleteTree` take
the job's cancellation signal and throw rather than answering part of a tree.

**All three throw when the path is not a directory** — `cannot list <path>` — and
do not answer an empty list. Ask `File.IsDir(path)` first. What *is* forgiven is a
directory the walk finds and cannot read: that one is skipped rather than ending
the walk.

## Popover

A control floated over another — the list of suggestions under a field, the rows
a button drops, a small form that belongs to whatever it points at — **opened by
a verb and in no form's tree**.

```js
class Suggestions extends Component { /* Suggestions.form: a Panel with a RowList */ }

Txt_Change() {
    this.sug ??= new Suggestions();
    this.sug.Fill(this.matches(this.Txt.Text));
    Popover.Show(this.sug, this.Txt, { Autohide: false });
}
Txt_KeyPress(key) {
    if (key === "Escape") { Popover.Close(this.sug); return true; }
    return false;
}
```

| | |
|---|---|
| `Show(content, anchor, [{ Rect, Position, Arrow, Autohide, Closed }])` | opens `content` — any control, usually a component with a `.form` of its own — floating over `anchor`. **Not in the form's tree**: it takes no room, appears in no `Children`, and nothing in the form being drawn mentions it. A control that is in a container is taken out of it, as `Add` would; it comes back out, free-standing, when the popover closes, and can be shown again. The options: `Rect` (`{ X, Y, Width, Height }` in the anchor's own coordinates — what `Editor.CursorBounds()` answers — points at a place in it instead of the whole of it), `Position` (`Top`, `Bottom`, `Left` or `Right`, the side it **prefers**; default `"Bottom"`), `Arrow` (the tail pointing back at the anchor, default `true`; `false` for a list flush against a field), `Autohide` (a click outside or Escape closes it, default `true`) and `Closed` (a function called once when it went down, **by any road**, the window going included). A misspelt option is refused. Showing a control that is already open moves it, with the options given this time. The anchor must be on screen, which it cannot be before the window is shown. The point is taken once: an anchor that moves afterwards leaves the popover where it opened |
| `Close(content)` | closes it. Nothing happens when it is not open; `Closed` is called once it is down |
| `IsOpen(content) -> boolean` | whether `Show` opened it and it has not closed since |

**The content is any control**, usually a [component](forms.md#components--a-form-that-is-not-a-window)
with a `.form` of its own, drawn in its own tab like any other form; a `Label`
built in code is as good. It is in nobody's `Children`, takes no room and appears
in no `.form`. A control that is in a container is **taken out of it**, as `Add`
would move it, and comes back out free-standing when the popover closes — so the
same control can be shown again, or put somewhere else.

**Options.** `Rect` is `{ X, Y, Width, Height }` in the anchor's own coordinates
(`Editor.CursorBounds()` answers one) and points at a place inside it instead of
at the whole of it. `Position` is the side it *prefers*, `"Bottom"` by default;
`Arrow` draws the tail pointing back at the anchor, **on by default** — a list flush against a field wants `false`; `Autohide` — `true` by default — closes
it on a click outside or Escape, and **takes the keyboard into the content** while
it is open, which is what a menu wants and a suggestion list under a field does
not. `Closed` is a function called once when it went down, **by any road**: `Close`,
Escape, a click outside, the anchor leaving the screen, or its window closing. A
misspelt option is refused by name.

**`Show` on something already open moves it**, with the options given this time —
a hint that follows the cursor calls it on every move.

**The anchor must be on screen**, which it cannot be before the window is shown, nor
inside a hidden page or a collapsed `Expander`; `Show` refuses with a sentence. The
point is taken once. **An anchor that is deleted or hidden closes the popover**,
and `Closed` is told. `Closed` arrives **a turn after** `Close()`, never from inside
it: `IsOpen` is false at once and the function runs on the loop.

A worker has none of it: it is a widget verb.

## Probe

What a file *is*, read from its header **without decoding it** — no widget, no
display, no pixels in memory.

```js
Probe.Image("logo.png")          // { Width: 640, Height: 200 }
Probe.Image("notes.txt")         // null
```

| | |
|---|---|
| `Media(path)` | what an audio or video file is, without playing it: `Duration` in seconds (`-1` when it cannot say), `Seekable`, `Bitrate` in bits per second (the file's declared one, else its size over its length), `Container` (`"Ogg"`, `"Matroska"`, `"MP4"`, `null` for a bare stream such as FLAC or MP3), and `Title`, `Artist`, `Album` (`""` when it has none). `Cover` is the picture it carries -- its front cover when it says which -- as `Bytes`, for `Bitmap.FromBytes(info.Cover)`, and `CoverType` its MIME type (`"image/jpeg"`); `null` and `""` for none. `Audio` is one `{ Codec, Channels, Rate, Caps }` per sound stream, `Video` one `{ Codec, Width, Height, Rate, Caps }` per picture stream -- `Codec` a name (`"FLAC"`, `"MP3"`, `"H.264"`), `Caps` GStreamer's whole description -- and `Tags` every tag the file carries, by GStreamer's name (`"track-number"`, `"genre"`), the cover picture left out. `null` when `path` is not there or not a file this machine's GStreamer can read. Nothing is decoded: the streams are parsed up to their first frame, tens of milliseconds for a local file. Both hosts, a `main` included; where the media part is not installed it says so |
| `Pdf(path)` | what a PDF is, without keeping it: how many pages, the first one's size in **points**, and what it says it is called and by whom. `null` when `path` is not there or not a PDF; `{ Encrypted: true }` when it wants a password. Reading it -- its text, its pages drawn -- is `PdfDocument.Load`. A build without poppler says so |
| `Image(path)` | the picture's pixels, from its header. `null` when `path` is not a picture this machine's loaders read -- exactly the files a `Picture` would not show, an `.svg` included where no SVG loader is installed, and its declared size where one is -- or is not there. **A file's header and nothing else**: the size of a picture already in memory is the handle's to answer, off the decode it already did. **No widget and no display**, which is what makes it answerable in a `main` project and before anything has been drawn |

The size is in pixels; a vector picture answers the size it declares (an SVG's
`viewBox`). **It reads exactly the files a [`Picture`](controls.md#picture)
shows**, because both go through the machine's image loaders — so which formats
answer is the machine's, not the runtime's: an SVG is measured where an SVG
loader is installed (Fedora reads one through glycin) and is `null` where none is,
and `null` from here means a `Picture` would have shown nothing. `null` is also
the answer for a file that is not there, as `File.Info` gives; a path that is not
text is **refused**, so `Probe.Image(undefined)` never probes `./undefined`.

**It is not `File.ImageSize`**, on purpose: `File` is for working *on* a file —
loading, saving, hashing, watching — and `File.Info` already answers a `Type`, so
a second question about the same file under `File` would be a second answer for
one word. A probe is what `ffprobe`, `exiftool` and `identify` call reading a
header, and the namespace grows by the *kind* of thing (`Image`, `Pdf`, `Media`).
`Probe.Media(path)` is what an audio or video file is -- length, streams and
their codecs, title and artist -- with nothing decoded, in both hosts. A worker
has it: a report sizing a logo on a thread is what it was for.

## PdfDocument

A PDF: pages, their size and text, metadata, a page drawn on a `Painter`; and
written -- fields, encryption, a signature -- with its signatures verified.
Pages count from **1**; sizes are in **points**.

```js
const doc = PdfDocument.Load("manual.pdf");       // or Load(path, password)
doc.Pages; doc.PageSize(1); doc.Text(3); doc.Title;
Area_DrawPage(p, page, w, h) { doc.Draw(p, page, w, h); }   // a viewer, a print, a preview
```

| | |
|---|---|
| `PdfDocument.Load(path, [password])` | a PDF, opened -- `Load` as `Bitmap.Load`, since `Open` is what an opened one answers (whether it still is). Throws, saying which: there is no such file, it is encrypted and wants a password, the password is wrong, or it is not a PDF this machine reads (the last three where this build reads PDFs) |
| `Author` (ro) | who the file says wrote it; `""` when it says nothing |
| `Close()` | let it go; closing twice is not an error |
| `Created` (ro) | when the file says it was made, a `Date`; `null` when it says nothing |
| `Creator` (ro) | the program that made the document; `""` when it says nothing |
| `Draw(painter, page, [width], [height])` | draws that page on a `Draw`'s painter, at its origin and under its transform: at its own size in points, or scaled to fit `width` by `height`, keeping its proportions. No white of its own: the paper is the caller's. What a `DrawPage` hands on, which is how a viewer, a print and a preview are the same code |
| `Keywords` (ro) | the file's keywords, as it wrote them; `""` when it has none |
| `Modified` (ro) | when the file says it was last changed, a `Date`; `null` when it says nothing |
| `IsOpen` (ro) | whether it still is. Was `Open`, a state named like the `Open()` other resources open with; `IsOpen` is the one word for it, as on a `SerialPort` and a `WebSocket` |
| `PageSize(page)` | that page's size in **points**, 72 to the inch; pages need not all be one size |
| `Pages` (ro) | how many pages, numbered from 1 as `DrawPage` numbers them |
| `Path` (ro) | the file it was opened from |
| `Producer` (ro) | the program that wrote the PDF; `""` when it says nothing |
| `Subject` (ro) | the file's own subject line; `""` when it has none |
| `Text(page)` | the text on that page, in reading order, as the library reads it -- what a search or an index is built from. Generic: what a particular layout *means* is the program's |
| `Title` (ro) | what the file says it is called; `""` when it says nothing |

- **Reading is generic**: `Text(page)` is the page's text in reading order, for
  a search or an index. Never write a parser for a particular supplier's
  layout; that is the supplier's format, not PDF.
- **To show a PDF, use [`PdfView`](pdfview.md)** (`uses: ["pdfview"]`); to print
  or preview it, `Printer.Send`/`Printer.Preview` over its `Canvas`.
- What a file is without keeping it: `Probe.Pdf(path)`.
- **Writing**: `AddFields(fields)` puts AcroForm fields into the document's
  own file (a `Report` with `Input`/`Signature` does it for you), and
  `Encrypt(path, { Password, OwnerPassword, Permissions })` writes an AES-256
  copy. A signature field is left empty, for `Sign` or the signer's own
  application.
- **Signing with a key**: `Sign(path, { Key, Field, Reason })` -- a
  [`Key`](#key) from a card, a token or a `.p12` brings its certificate.
- **Signing with anything else**: `Sign(path, { Certificate, Signer, Field, Reason })` --
  `Certificate` is PEM text or DER `Bytes`, and `Signer(digest, "SHA256")`
  returns the signature as `Bytes` from wherever the key is (a token, a card, a
  service, `Exec.Wait(["openssl", "pkeyutl", "-sign", ...])`). Never ask for a
  `.p12` path as the API: the runtime holds no key. RSA only. A signed field is
  refused, never signed over; with no `Field` the next free name is used.
- **Verifying**: `doc.Signatures()` -> `[{ Field, Signer, Issuer, Time, Signature,
  Certificate }]`. Trust `Signature === "Valid"` for "not changed" and
  `Certificate === "Trusted"` for "signed by someone this machine trusts"; a
  self-signed certificate is `UntrustedIssuer`, an empty field `Missing`.
- Read with poppler, written with PoDoFo; `PdfDocument.CanRead`/`CanWrite` say
  which this build has, and a member of a missing half refuses naming its
  package. `Load` needs neither. `PdfForm` is gone: it was the writing half.

| Writing | |
|---|---|
| `AddFields(fields)` | form fields written into this document's file, **in place**, and how many. Each is `{ Page, Name, Type, Rect, Value, Checked, ReadOnly, Required, Multiline, MaxLength, Reason }`; `Type` is `"Text"`, `"Check"` or `"Signature"`, `Page` is 1-based, and `Rect` is `{ X, Y, Width, Height }` in **PDF points with the origin at the bottom-left**. A signature field is left empty, for `Sign` naming it or the signer's own application. Every field is checked first, and a failure leaves the file as it was. Needs PoDoFo (`CanWrite`) |
| `Encrypt(path, { Password, OwnerPassword, Permissions })` | this document written to `path` **encrypted**, AES-256: `Password` opens it, `OwnerPassword` lifts the restrictions, and `Permissions` lists what is allowed without it -- `Print`, `HighPrint`, `Copy`, `Edit`, `EditNotes`, `FillAndSign`, `Accessible`, `Assemble`; every one when absent. `path` may be this document's own, which is replaced whole and read from then on with the new password. Needs PoDoFo (`CanWrite`) |
| `Sign(path, { Certificate, Signer, Field, Rect, Reason, Location, Name })` | this document **signed** into `path`, as an incremental update, so an earlier signature stays valid: PAdES-B, SHA-256, an RSA key. `Key` is a `Key` -- a token's, a card's, a `.p12`'s -- and brings its certificate. Or **where the key is is the program's**: `Signer(digest, algorithm)` answers the signature over the digest as `Bytes` -- a remote service, anything -- and the runtime never holds it. `Certificate` is the signer's, DER `Bytes` or PEM text. `Field` names an empty signature field (a report's) or a new one, invisible on page 1 unless `Rect` is `{ Page, X, Y, Width, Height }` in PDF points, bottom-left; with none, the first free of `Signature`, `Signature2` ... A field signed already is refused, never signed over. A throw in `Signer` is what `Sign` throws, and the copy it was writing is removed. Needs PoDoFo (`CanWrite`) |
| `Signatures()` | the signatures in it, **verified**, and verified again at every call (a method, since it checks the bytes and the certificates): `{ Field, Signer, Issuer, Time, Signature, Certificate }` each -- the signer's and the issuer's common names, and when it was signed. `Signature` is whether the signed bytes are intact -- `Valid`, `Altered` (changed after signing), `Invalid`, `Unreadable`, `Missing` (an empty field, with `Time` null), `NotVerified`, `Error`; `Certificate` is whether this machine trusts the signer -- `Trusted`, `UntrustedIssuer` (self-signed, or a CA the system store lacks), `UnknownIssuer`, `Revoked`, `Expired`, `NotVerified` (an altered signature's is not looked at), `Error`. No OCSP: nothing goes over the network unasked. Needs poppler 23.07 (`CanRead`); an older one says so |



## Exec

```js
Exec.Run(["git", "status", "--short"],
         (line) => this.Log.Append(line + "\n"),
         (code) => this.done(code));
```

`argv` is an array, **never** a shell string: there is no shell to quote for, so
a file name with spaces cannot turn into a command. stdout and stderr are merged,
read asynchronously and split into lines. Both callbacks are optional.

**This plus a read-only [`TextEditor`](controls.md#texteditor) is a log pane**,
and it is what to reach for rather than a `Terminal`: `Append` writes at the end
and scrolls there whatever the cursor was doing, and it works with `ReadOnly` on.
A pty buys typing, colour and `less`; if the program does none of those, it is a
dependency paid for nothing. The IDE's own output pane is exactly this. The exit
callback runs only once **both pipes have seen EOF**, so everything the child
printed is already in the buffer when it does.

An options object may come between the argv and the callbacks:

| Option | |
|---|---|
| `Directory` | where to start the child |
| `Environment` | names to add or change; a `null` value **removes** one. A change, not a replacement. A value that cannot become text is refused by the call, not skipped |
| `Stderr` | `"separate"` keeps the streams apart — the line callback then gets `"out"`/`"err"` as its second argument. Merged is the default, and merging is what keeps the order |
| `Timeout` | milliseconds before the child is ended; absent waits forever |
| `KillAfter` | milliseconds between SIGTERM and SIGKILL, `5000` by default |
| `Input` | **`Wait` only**: the text or `Bytes` the child reads, before its stdin is closed. What makes `Exec.Wait(["sort"], { Input: text })` a filter |

The handle: `ProcessId`, `Running`, `ExitCode` (`null` while it runs; `-1` for a
child stopped by a signal), `TimedOut`, `Stop()` (SIGTERM), `Kill()` (SIGKILL),
`Write(text)` (a line to its stdin; a newline is added when there is not one,
and it answers whether there was still a child to write to), `CloseInput()` (the
end of its stdin, after what `Write` queued -- what tells `sort`, `wc` or `jq`
that the input is over). `Write` is queued and never blocks, so a child that
echoes what it reads cannot hang the program; and `Stop`/`Kill`/`Timeout` still
reach a grandchild that holds the output after the leader has exited. On Windows
there is no process group, so a leader that has exited while a grandchild holds
a pipe is drained for a moment and then reported; a `Wait` that times out there
answers `TimedOut` instead of waiting forever.

A child that speaks a protocol as well as printing gets a stream of its own:
`Control` in the options is a callback for the child's **third stream**, one
line at a time. On Unix it is descriptor 3; on Windows it is a named pipe whose
name the child reads from `BINTANA_CONTROL_PIPE`. stdout is what a child says to
a person, so a protocol must not share it -- a child that printed the marker
would break its own tooling. The run is over when stdout has drained and the
child has exited, not when the control stream closes, so a line written there
after that -- by a grandchild still holding it, say -- is dropped: the exit
callback has already run.
Both signal the child's whole process group, so a wrapper's children go too.

```js
const job = Exec.Run(["make", "-j4"], { Directory: build, Timeout: 180000 },
                     (line) => Console.WriteLine(line), (code) => Console.WriteLine(`done ${code}`));
job.Stop();
```

### Exec.Wait

```js
const r = Exec.Wait(["msgfmt", "--check", po]);
r.ExitCode          // the status
r.Output            // everything it wrote
r.Errors            // only with { Stderr: "separate" }
r.TimedOut          // with a Timeout
// Output is the bytes the child wrote, whole: a NUL in it is part of the
// answer, which is what `git status -z` and `find -print0` need.
```

The blocking spelling, for a tool that runs a command it knows ends, looks at
what happened, and goes on. Same options, **no callbacks**. It turns N children
in a row into an ordinary `for` loop.

**It freezes the window** — nothing paints and nothing responds until the child
exits, and that is also what makes it safe: no handler runs inside the wait.
Without a `Timeout` a command that never ends hangs the program. Use it for
`msgmerge`, `git status`, `tar`. For anything long, use the callback spelling;
for anything genuinely interactive, a [`Terminal`](controls.md#terminal) — which
this build may not have, so ask `Widget.Available("Terminal")` first.

### Exec.Open

```js
const bc = Exec.Open(["bc", "-q"], { Timeout: 2000 });
bc.Ask("2^64")      // "18446744073709551616": a line written, the line answered
bc.Ask("scale=5; 1/3")
bc.Close()          // its input closed, waited for; answers its exit code
```

A program **kept and asked a line at a time, in place**: for one asked many
questions in a row -- a computer-algebra server, a language server -- that
`Exec.Wait` would start once per question. `Ask` blocks the caller and nothing
else, so it works in the window and **in a `Task`**, where `Exec.Run`'s callbacks
are refused. Also `Write(text)` (a line, nothing read), `ReadLine()`,
`CloseInput()`, `Kill()`, `Running`, `ExitCode`, `ProcessId`, `TimedOut`.
Options: `Directory`, `Environment`, `Timeout` (each call's, 30 s unless set,
`0` waits forever; `Ask(text, { Timeout })` gives one call its own) and
`KillAfter`. **A call that does not end in time, is cancelled (a
`Cancellable` last) or is stopped with its task ends the program** and throws:
its late answer would be read as the next question's. Open another. stderr is
not read. A session dropped with its program running ends it; `Close` is the
way to finish one.

## Privilege

A privileged task is **a helper project** run by the OS's consent, not a
function that runs as root. Declare it in `project.btp`'s `"privileged"` array;
the helper is a `main` project, and `Privilege.Run` answers an `Exec`-shaped
job. On Linux the launcher is `pkexec` and polkit's agent; on Windows it is UAC
through the runtime's `--elevate` launcher. The application's window is never
elevated.

```js
Privilege.Run("tools/install", ["--all-users"], {},
    (line) => this.Log(line),
    (code) => { if (code === 0) Message.Info("Installed."); });
```

| | |
|---|---|
| `Elevated` | whether this process already has root/administrator rights: true in a helper, false in the application that asked for one |
| `CanElevate` | whether the OS can ask: `pkexec` on Linux, UAC on Windows, and false in a sandbox or a Task.  `Run` still works when `Elevated` is true, since there is nobody left to ask |
| `Invoker` | `{ Id, Name, Home }` of the user who asked for the helper.  Inside a helper this is the person at the desktop, not `root`: on Linux it comes from `PKEXEC_UID`/`SUDO_UID`, and on Windows it is the same user with an elevated token |
| `Run(helper, [args], [options], [onLine], [onExit])` | runs a helper project declared in `project.btp`'s `"privileged"` list, with the platform's consent dialog.  `helper` is a project directory with a `main`; `args` are its `Application.Arguments`; `options` are `Exec.Run`'s (`Directory`, `Environment`, `Timeout` …).  Answers the same job handle `Exec` does, so `Stop`/`Kill` and the callbacks are the ones the language already has.  On Windows the helper's output arrives when it exits, because the unelevated launcher forwards the file UAC let it write |
| `Wait(helper, [args], [options])` | the same, run to the end.  It blocks the main loop: use `Run` from a window, and `Wait` from a console project or a place that can wait |

`Privilege` is there in both hosts: a `main` run by `bintana` may ask for a
helper too, and on Linux the helper runs in `bintana`, with no GTK as root.
A helper that declares `startup` is refused before the dialog. `Wait` blocks the
main loop and belongs in a console project. On Linux a helper's `HOME` is
`/root`: use `Privilege.Invoker.Home`, and restore the owner of anything written
into the person's home.

## Task

A class that runs in a thread of its own. For a computation too long for the
loop and too fine-grained for a child: totals over a hundred thousand rows
while the window stays alive.

```js
class Sizer extends Task {
    Run(msg) {
        // ... walk msg.roots ...
        return { size, files };
    }
}

const t = new Sizer();
t.Done = (r) => show(r);
t.Error = (m, stack) => complain(m);
t.Start({ roots: subs });
```

| | |
|---|---|
| `Start(data, [options], [cancellable])` | serialises the message, loads the class's file in a fresh runtime on a fresh thread, builds the class, and calls `Run(msg)`. **Once** — a second `Start` is refused; work that repeats is a new `Task`. A `Cancellable` last stops it when raised, and stops every task given the same one; raised already, `Run` is not called and the task ends `Cancelled` |
| `Stop([{ KillAfter }])` | **asks** it to end, and enforces `KillAfter` ms later (5000 by default, 0 = at once). Two stages like `Exec`'s guard. Raises `this.Cancellable` at once, so a blocking call `Run` handed it returns; at `KillAfter` every blocking call ends, handed it or not, as at the `Timeout`. Said again, or after the `Cancellable`, it can bring the end closer and not put it off. Answers whether there was a live job to ask |
| `Report(value)` | the worker's voice, called from `Run`; arrives as `Progress`. `this.Report` on a proxy is refused |
| `Stopping` | inside `Run`: `true` once `Stop()` has asked, so the job can `Report` what it has and return. Delphi's `Terminated`, BackgroundWorker's `CancellationPending` |
| `Done` | assign `(result) => …`. Called once, with what `Run` returned |
| `Error` | assign `(message, stack) => …`. Called once, when `Run` threw, the job was stopped (`Cancelled`), or it timed out |
| `Progress` | assign `(partial) => …`. Zero or more calls, in order, all before `Done` |
| `Running` | `false` once it has ended — written before `Done`/`Error` run, like `Exec`'s |
| `Cancelled` | whether `Stop()` is what ended it |
| `TimedOut` | whether the guard is what ended it |
| `Task.Limit` (static) | the most tasks alive at once, `0` (the default) for no limit. A `Start` over it is refused rather than queued; the program waits for an answer or raises it. **A whole number**: a fraction, `NaN`, `Infinity` or a count past 2³¹ is refused and the ceiling stays. One thread and one runtime per task is what makes a ceiling worth having. Was `Task.Max([limit])`, a method that read with no argument and wrote with one |

`Task` itself is abstract: `new Task()` throws, and so does starting a class
the project has no file for. Options: `{ Timeout }` in milliseconds, absent
waits forever. A [`Cancellable`](https://github.com/getbintana/bintana-docs/blob/main/docs/reference/globals/Cancellable.md)
given **last**, `t.Start(msg, opts, stop)`, is shared -- raising it stops every
task started with it, while one task's `Stop()` or `Timeout` ends that task
alone; `Task.Limit` is the ceiling on live tasks (`Task.Limit = 4`).

**One answer, exactly once.** `Done` xor `Error`, however the job went — a
stopped task reports `Cancelled` rather than going quiet, the way a stopped
`Exec` still runs its exit callback. Which ending it was is read off
`Cancelled` and `TimedOut`, never by matching on the message. Tell a stale answer from a live one the
way `examples/usage` does: a generation counter, and the old run's answers are
dropped where they arrive.

**`Stop` reaches a blocking call it was handed to.** Each task owns a
cancellation signal, `this.Cancellable`, and `Stop`, `Timeout` and `KillAfter`
raise it at once. A blocking call given it as its **last argument** --
`Exec.Wait`, `Http.*Wait`, `File.Load`/`LoadBytes`/`Info`/`Copy`/`Trash`,
`Directory.List`/`Files`/`Folders`/`Copy`/`DeleteTree` -- throws `cancelled`
instead of holding the thread: `Http.GetWait(url, this.Cancellable)`. A call
given none is not cancelled by `Stop()` asking, so a `Run` that saw `Stopping`
can still read and run things while it winds down; when the `Timeout` runs out
or `KillAfter` comes, every blocking call ends, given the token or not. A token is never an option: `{ Cancellable }`
is refused. `File.Hash`, `Gzip`'s four verbs, `Zlib`'s two and
`ZipArchive.ExtractAll` take one too, and stop between two blocks or two
entries.

**A message is plain data**: objects, arrays, strings, numbers, booleans, null
— plus `Decimal`, which crosses as its own digits and arrives as a real one
(same class, same file, so `(10/3)*3` is `10` on both sides), `Bytes`, which
cross as base64 and arrive as a real `Bytes`, and `Date`, which crosses as its
instant and arrives a real one. Functions, class instances, cycles and
`undefined` are refused out loud rather than silently subsetted; a `Record`
crosses as what `Serialize` writes and comes back through `Load`.

**A worker is this language, not a subset of it.** Its context is built the
way the main one is — the same `init` functions, then the same `rad.js` — so
`Decimal`, `Bytes`, `Dictionary`, `Regex`, `Stopwatch`, `UndoStack`, `Record`, `Field` and
`Table` are all there, with `Console` (its writing half), `Logger`, `Day`/`Time`, `Hash`,
`File`/`Directory` for reading, `Database`/`Sqlite`, and an `Application` that
answers facts (`Name`, `Id`, `Version`, `Directory`, `ConfigDirectory`,
`DataDirectory`, `CacheDirectory`, `Executable`, `Arguments`) -- so a worker opens the
application's database where the main thread does.

**A library's native half is there when its plugin says it may be**
(`BTA_PLUGIN_WORKER_SAFE`): the task gets the plugin's globals, built in the
task's context, and the plugin's C is called from the task's thread while the
window calls it from its own. A plugin that made no such promise is absent in a
task, and `Runtime.Worker` (`true` there) is what the library's JavaScript asks
before it says why.

**What it lacks is what would leave a callback on the main loop** — not what
writes. Gone: every widget and `Dialog`/`Message`/`Clipboard`/`Screen` (GTK
off the main thread is a crash), `File.Watch`, `Timer`, and the callback
spelling of `Exec` and `Http` (the source would fire on the main thread
holding this context). **Process state is readable and not writable**:
`Environment` has no `Set` and its `CurrentDirectory` is the value at `Start`;
`Settings.Get`/`Has`/`Keys` are there and `Settings.Set`/`Delete`/`Clear`
refuse. The blocking
`Exec.Wait` and `Http.*Wait` are there, on the worker's own thread and session.
**`Locale` is there whole, in a catalogue of its own**: it is built from the
same `po/` directories and pinned to the language the application had when
`Start` was called, so `Text`/`Plural`/`Context`/`Read`/`Write` work,
`Locale.Current` inside the task reloads only that task's copy, and a language
change on the main thread does not move the words under a running task.

**And the debugger does not reach in here.** `bintana --debug` installs its hook
on the program's own runtime; a worker's is a second `JSRuntime` on a second
thread with nothing attached to it, and the channel is one pipe to one process.
A `Task` is therefore **unbreakpointable and unsteppable** — `Report` from
inside `Run` is as close as anything comes to watching one, and `Error` with
its stack is the whole of what its failure says. The same is true of a program
that never left the main thread and only went wrong inside the worker, which is
the usual shape of this: what to check is `Lock` and the `Stop()`/`KillAfter`
dance, not a breakpoint that cannot be set.

**A worker writes.** `File.Save` renames a temporary over its target, so two
threads saving one path cannot tear it; what concurrency costs here is the
lost update (read, change, write from two threads and the first change is
gone), and that is a *sequence* only the program can mark — `Lock.Hold(name,
fn)`, not a guard the runtime can put on a call.
[`examples/usage`](https://github.com/getbintana/bintana/tree/main/examples/usage) is the whole of it running: N tasks
sizing N subtrees, one window adding up.

## Lock

Taking turns, by name. One member.

```js
Lock.Hold("accounts", () => {
    const book = File.LoadJson(path);
    File.SaveJson(path, add(book, row));
});
```

| | |
|---|---|
| `Hold(name, fn)` | runs `fn` with the named lock held and releases it — whether `fn` returned, threw, or was interrupted. Answers nothing |

**Not for keeping a file whole** — `File.Save` renames a temporary over its
target, so two threads saving one path cannot tear it. It is for the **lost
update**: read, change, write from two threads and the first change is gone,
because the gap is *between* two calls. Measured with four `Task`s adding to
one counter: 68 of 240 without the hold, 240 of 240 with it.

**Named and not held**, because a `Task` runs in a runtime of its own and no
object crosses a message — Win32's `CreateMutex(..., "Global\Accounts")`
rather than .NET's `lock (obj)`. **Recursive**, so a nested hold of one name is
not a deadlock. **Answers nothing**, because a critical section is a statement
everywhere else; read a value out through a variable. **A callback and not
`Enter`/`Leave`**, which is correctness here: a forced `Stop()` ends a task at
an arbitrary point, so a `Leave` would never run.

On the main thread a `Hold` freezes the window while it waits, like
`Exec.Wait` — short, or not there. Two locks taken in two orders deadlock here
as everywhere.

## Dialog

- `Dialog.OpenFile(title, [options], callback)`
- `Dialog.OpenFiles(title, [options], callback)` — several at once; the callback is handed an array of paths
- `Dialog.SaveFile(title, [options], callback)`
- `Dialog.OpenFolder(title, [options], callback)`
- `Dialog.Color(title, [options], callback)`
- `Dialog.Font(title, [options], callback)`

**The callback is required** — passing none throws — and it is **not called when
the user cancels**, so no caller has to tell *cancelled* from *chose nothing*.

| Option | |
|---|---|
| `Folder` | where the chooser opens |
| `Name` | the name it starts on |
| `Filters` | `[label, patterns]` pairs; patterns space separated. The first is the one it opens on |

```js
Dialog.SaveFile(Locale.Text("Save as"),
    { Folder: Application.Directory, Name: "note.txt",
      Filters: [[Locale.Text("Text"), "*.txt"], [Locale.Text("All files"), "*"]] },
    (path) => File.Save(path, this.Editor.Text));
```

A filter's label is prose you own: wrap it in `Locale.Text`. `Dialog.Color`
answers an `rgb(...)`/`rgba(...)` string, which is exactly what `Background`
takes.

## Printer

- `Printer.Send(area, [setup], callback)` — the print dialog, then a printer. **Async**
- `Printer.ToFile(area, path, [setup])` — a PDF, with **no dialog**
- `Printer.Preview(area, [setup], [callback])` — the pages in a window of the
  runtime's, drawn by the control's own `DrawPage`, with *Print…*; → the
  window. **Offer this for a preview**: when GTK draws the print dialog through
  the desktop portal, as it does on GNOME, that dialog has no *Preview* at all
- `Printer.Names()` — the printers this machine has (`gtk_enumerate_printers` on
  Linux, `EnumPrintersW` on Windows), or `null` if it cannot say
- `Printer.Default()` — the one it would use, `""` for none, `null` if it cannot say
  (`GetDefaultPrinterW` on Windows)
- `Printer.Papers` — the paper sizes, in points

`area` is a control that draws — a `DrawingArea`, or the `Canvas` of a `Report`
or a `Markdown`. Its handler runs once per sheet against the print context: the
same cairo calls that paint the screen, so a page that fits the paper in
`SavePdf` fits it here. The frame is the printable area in **points**, 72 to the
inch.

**How many sheets there are is asked, not assumed.** `Pages` is the caller's
count against the paper *it* had; a control that declares
`Paginate(width, height)` is asked again once the dialog has settled, and
`Printer` prints what it answers. Without it a viewer laid out for A4 printed
four sheets on A5 and dropped the two that did not fit.

**Two verbs and not one with a destination**, the way `OpenFile` and `SaveFile`
are two. A file has no copies: `Copies` on `ToFile` is refused rather than
accepted and quietly ignored — which is what the one-verb version did, answering
"three copies sent" and writing the same bytes as one.

| Setup | |
|---|---|
| `Pages` | how many the document is, 1 to 10000. Default 1 |
| `Paper` | `A4`, `Letter` or `A5` |
| `Orientation` | `Portrait` or `Landscape` |
| `From`, `To` | the range within the document. `To` defaults to the last page |
| `Copies` | **`Send` only** |

`Send` **takes a callback and returns at once**, like every other dialog here
(`Dialog.OpenFile`, `SaveFile`, `Color`): the person answers in their own time.
`callback({ Copies, From, To })` is called when something was printed and **is not
called when it was cancelled** — so no caller has to tell *cancelled* from
*printed nothing*. One control prints once at a time; a second `Send` on the same
control while one is in flight is refused by name.

`ToFile` opens no dialog, so it is synchronous and answers how many pages it
wrote. A page whose handler throws stops the run, and on the file road leaves
**no file**.

```js
Sheet_DrawPage(p, page, w, h) {
    p.Text(Locale.Text("Page {0} of {1}", page, this.total), 40, 60);
}

BtnPrint_Click() {
    Printer.Send(this.Sheet, { Pages: this.total, Paper: "A4" }, (sent) => {
        Message.Info("{0} copies, pages {1} to {2}", sent.Copies, sent.From, sent.To);
    });
}
```

`Printer.Papers` is `{ A4: { Width, Height }, Letter: …, A5: … }` in whole
points, the standard sizes in every host -- a `main` with no display included --
and the **one** table, which is why
`lib/report` and `lib/markdown` no longer each carry a copy. They did, and
both called it `PAPERS` at the top level, so a project that named both
libraries did not start.

**`Names()` and `Default()` have three answers**, because there are three states:
the printers, `[]` for a machine that has none, and **`null` for a session that
cannot ask at all** — they are GTK's Unix print backend, which is an optional
module. `null` and not a throw, and not `[]`: a program that wants to know asks,
rather than finding out by catching something. Printing itself is unaffected —
the dialog is core GTK — and neither is cached, because the printers a machine
has change while a program runs.

```js
const printers = Printer.Names();
if (printers === null)      … // this build cannot say
else if (!printers.length)  … // it can, and there are none
```

## Drawing

A [`Painter`](controls.md#painter) over a PNG or a PDF **with no control and no
display** — what a `main` project draws a document with, since it cannot make a
widget at all. `DrawingArea`'s ways out, with the drawing passed where the
control was:

```js
Drawing.Save("load.png", 800, 400, (p, w, h) => chart.Paint(p, w, h));
const png = Drawing.ToPng(800, 400, (p, w, h) => { p.Text("Nightly", 10, 10); });
const kept = Drawing.ToBitmap(800, 400, (p, w, h) => { p.Text("Nightly", 10, 10); });
Drawing.SavePdf("report.pdf", 595, 842, pages, (p, page, w, h) => report.Paint(p, page, w, h));
```

| | |
|---|---|
| `Save(path, width, height, draw)` | `draw(painter, width, height)` against an image of that size, written as a PNG — `DrawingArea.Save` with the handler passed in place of the control, so it needs **no widget and no display**. Ink black, the font `Text` measures with. A `draw` that throws writes no file, and the throw is this call's |
| `ToPng(width, height, draw)` | the same picture as `Save`, answered as `Bytes` instead of written |
| `ToBitmap(width, height, draw)` | the same picture as `ToPng`, kept as a `Bitmap` instead of encoded as PNG: the frame can be drawn again with `Painter.Image` with no file and no encode/decode in between |
| `SavePdf(path, width, height, pages, draw)` | `draw(painter, page, width, height)` once per page into one **PDF** — `DrawingArea.SavePdf` with the drawing passed in place of the control, and `DrawPage`'s own arguments. The size is in **points**, 72 to the inch (A4 is 595×842); `pages` may be `undefined` for one. What a `main` project prints with: **no widget and no display**. A page that throws leaves **no file**. `options` is where a document's own facts go, all optional: `Metadata` is `{ Title, Author, Subject, Keywords, Creator, Created, Modified }`; `Outline` is `[{ Title, Page, X, Y, Open, Children }]`; `Destinations` is `[{ Name, Page, X, Y }]`; and `Links` is `[{ Page, X, Y, Width, Height, Uri, Dest, ToPage, ToX, ToY }]`, one link per rectangle. Coordinates are page points from the top-left, the same frame `draw` uses. A link with `Uri` opens outside, `Dest` goes to a named destination and `ToPage` to a page. |

`draw` is called the way a handler is: `(painter, width, height)` for a picture —
`Draw`'s arguments — and `(painter, page, width, height)` once per page of a PDF,
1-based — `DrawPage`'s. So a drawing written for a control is the drawing for
this, and `lib/report`'s `ReportDocument` and `lib/charts`' `ChartDocument` draw
through it.

**What the painter has with no control behind it**: **black** ink and a line one
wide — a control's ink is its theme's, and a document has none, so a chart drawn
here is readable on white paper whatever the desktop is — and the font
[`Text`](#text) measures with, at the resolution it measures at, so a page laid
out with `Text.Measure` is drawn at the size it was measured. A new painter per
call, valid only while `draw` runs: one kept past it refuses every call.

**A throw from `draw` is this call's throw**, unlike a control's handler (an
event, reported as one): the caller is on the stack. It **leaves no file** — a
PDF is written as it is drawn, and a half-written one is removed. The sizes,
the pages and the refusals are `DrawingArea`'s: a picture up to 16384 a side, a
page in **points** up to PDF's 200 inches, 1 to 10000 pages, and `pages` may be
`undefined` for one. Not in a `Task`: a worker installs no painter.

## Settings

What the application remembers between runs — anything JSON carries, in
`Application.ConfigDirectory/settings.json`, written on every change.

`Get(key, fallback)`, `Set(key, value)`, `Has(key)`, `Delete(key)`, `Keys()`,
`Clear()`, `Path`.

```js
Settings.Set("recent", [dir, ...Settings.Get("recent", [])].slice(0, 8));
if (Settings.Get("showGrid", true)) …
```

The fallback matters: `Get("on", true)` tells a missing setting from one that is
`false`. Named after the project, so two projects never read each other's.

## FormPart

The base of a form's non-visual objects: `Timer`, `Connection`, `Model`,
`HttpClient`, `Socket`, `ServerSocket`, `UdpSocket`, `WebSocket` and
`SmtpClient`. It has no rectangle and is declared in the form's `components`;
`PropertyNames`, `EventNames`, `On`, `Emit`, `Apply`, `Serialize` and `Delete`
are what a part answers. `Form.Components` is the live list, and
`Form.AddPart`/`RemovePart`/`StopParts` move it. A part's event arrives as
`<Name>_<Event>`, exactly like a control's. `FormPart.Types()` lists the
classes, `FormPart.TypeName(part)` names one, and `FormPart.New(type)` makes
one; `FormPart.Properties(type)` and `FormPart.Events(type)` describe one
without building it. `Connection` owns one
`Database.Sqlite` file -- a `Path` relative to the project, or absolute for
one outside it; `Model` names that connection, a record and a table,
and is its `Table`, creating the table from the shape on first use. Several
models share one connection. `HttpClient` owns an `Http.Client`; both open on
first use and close with the form. See
[forms.md](forms.md#parts--objects-with-no-rectangle).

## Timer

```js
Timer.After(250, () => this.LblStatus.Text = "");     // once
const clock = Timer.Every(1000, () => this.tick());   // repeat
clock.Stop();
```

Both hand the `Timer` back, so what was started can be stopped. **The delay
comes first and has to be a number, and the tick has to be a function**: both
used to be taken whatever they were, so `Timer.After(fn, 300)` ran nothing ever
and `Timer.Every("abc", fn)` ran on every turn of the loop. `Infinity` is about
forty-nine days, which is what never means to a timer. The full object:
`new Timer(delay, tick)`, `Delay`, `Tick`, `Enabled`, `Start([delay])`,
`Stop()`, `Once([delay])`.

This **is** scheduling here: `setTimeout` and `setInterval` are not part of the
language. `Timer.After(0, …)` is also how you let GTK have a frame before
measuring anything.

**A timer can be declared in a `.form`** under `components`, with `Delay` and
`Enabled`; `Clock_Tick` is then its form handler, and a closed form stops it.
A timer made with `new Timer` is the program's to stop. See
[forms.md](forms.md#parts--objects-with-no-rectangle).

## Stopwatch

How long something took, which is the one question a `Date` cannot answer — a
wall clock is a setting, and NTP stepping it mid-measurement makes the answer
wrong or negative.

`Elapsed` (milliseconds, with the fraction, running or not), `Running`,
`Start()`, `Stop()`, `Reset()`. All three return the watch, so
`new Stopwatch().Start()` is one line.

**A tick decides when to repaint; what is painted comes from `Elapsed`.** Adding
100 per 100 ms tick falls behind and never catches up.

## UndoStack

What Edit › Undo takes back. A step is two functions, `redo` and `undo`, not a
snapshot.

`new UndoStack([limit])` (default 100, `0` no limit). `Do(text, redo, undo)` runs
and records; `Add(text, redo, undo)` records a change that already happened;
`Group(text, fn)` makes every step inside one; `Undo()`/`Redo()` answer `false`
when there was nothing. `CanUndo`, `CanRedo`, `UndoText`, `RedoText`, `Limit`,
`Clear()`. `MarkClean()` after a save, and `Modified` says whether the document
differs from it. `OnChange` is called after every change.

**A new step after an `Undo` forgets the redo list.** A `redo` that throws in
`Do` records nothing; an `undo` that throws stays on the list; a step cannot
record another from inside itself.

## Test

A project's own tests, run by `bintana test <project> [filter]` (`--json` for
one line per test). `tests/<Name>Test.js`, one class per file named like it,
`extends Test`; each `test…` method is a test, on a new instance, with
`Setup()`/`Teardown()` around it. Assertions: `Eq(got, want, [what])`,
`Check(cond, [what])`, `Throws(fn, [what])` (answers the error), `Fail(msg)`.
`Until(cond, callback, [{ Ms, What }])` is the only way to wait. Ends `0` when all
passed, `1` otherwise. A normal run never loads `tests/`. A library has no
`startup` or `main`; `bintana test` runs its tests under the test host's id,
`io.github.getbintana.Test` -- in the console host when it has no display
half, in the graphical host when it declares one -- so `Application.Id` and
its directories are real without inventing an id for the library.

## Profile

What a Sysprof capture carries, and how an application marks its own work.
Installed in every run and **inert unless a profiler is listening**: with no
`--profile` and not under Sysprof, `Active` is `false` and the verbs do nothing.

`Active` (whether marks are going anywhere), `Begin(name)`, `End(name)`,
`Mark(name)`, `Counter(name, value)`. `Begin`/`End` is one span of the stretch
between them — what a sampled profile cannot say, since QuickJS interprets and
a native stack never names the `.js` function that was running. `End` closes
the innermost `Begin` and refuses a name that does not match, since the wrong
order would put one span's time on another's. `Mark` is one instant.
`Counter` is one number on a track of its own — rows loaded, a queue's depth —
defined the first time the name is seen and updated after. See
[Profiling](https://github.com/getbintana/bintana/blob/main/docs/installing.md#profiling).

## Dictionary

What a bag of data holds. `for...in` recites, `Dictionary` counts.

`Keys(bag)`, `Values(bag)`, `Entries(bag)` (`[{ Key, Value }, …]`), `Count(bag)`,
`Has(bag, key)`, and `Get(bag, key)` -- the value the bag itself holds, or
`undefined`, never what every object inherits (`bag["constructor"]` is a
function): read a key that came from outside with it. When the keys are
numbers, use a `Map`.

## Hash

A checksum, of a string or of a file.

```js
Hash.Sha256("abc")                       // ba7816bf…f20015ad
File.Hash(path)                          // the same digest, over the file
File.Hash(path, "md5")
```

| | |
|---|---|
| `Md5(v)`, `Sha1(v)`, `Sha256(v)`, `Sha512(v)` | the digest as lower-case hex. `v` is text (hashed as its UTF-8) or a [`Bytes`](#bytes) (hashed as the bytes it is) |
| `Hmac(key, message, [algorithm])` | the keyed digest (RFC 2104) as lower-case hex, `"Sha256"` unless told. `key` and `message` are text (its UTF-8) or a [`Bytes`](#bytes), and **nothing else**: a number or `undefined` is refused rather than signed as the word it spells. For a signature somebody sent you, **do not compare the answer with `===`** -- that is what `Verify` is for |
| `Verify(key, message, signature, [algorithm])` | whether `signature` is the keyed digest of `message`, compared in constant time. `signature` is hex (either case) or a [`Bytes`](#bytes) of the raw digest; text that is not hex of the right length is `false`, not an error, since it is what a forged one looks like. Never answers by throwing for a wrong signature |
| `File.Hash(path, [algorithm], [cancellable])` | the checksum as hex, `"Sha256"` unless told — see [`Hash`](../reference/globals/Hash.md). **Read in blocks**, so a video costs 64 KB of memory and not the video. A `Cancellable` last stops it between two blocks |

**What is hashed is the text's UTF-8 bytes**, which is what every other tool
means by the hash of a string: `Hash.Sha256("abc")` is what `sha256sum` says
about a file holding `abc`, and `Hash.Sha256("ñandú")` agrees with it too.
Something that is not text has to become text first — `JSON.stringify`, a
`Decimal`'s own digits — and which text is part of what was hashed, so it is the
caller's decision and not a default.

`File.Hash` reads the file in blocks and never holds it: the digest of a video
costs 64 KB of memory. It is also the one to use for anything that is not text,
since `File.Load` answers a string and a JPEG is not one.

**A keyed digest is how a message is signed, and the comparison is where it goes
wrong.** `Hash.Hmac("secret", body)` is the signature a webhook carries; checking
one with `===` answers faster the more leading characters are right, which is
enough to forge it. `Hash.Verify("secret", body, signature)` compares in constant
time, takes the signature as hex (either case) or as `Bytes`, and answers `false`
— not an error — for text that is not a signature at all. The key and the message
are text or `Bytes` and **nothing else**: a number or `undefined` is refused
rather than signed as the word it spells.

```js
if (!Hash.Verify(Settings.Get("webhook"), req.Body, req.Headers["x-signature"], "Sha256"))
    return req.Answer(401, "no");
```

[`examples/webhook`](https://github.com/getbintana/bintana/tree/main/examples/webhook) runs the whole scheme, with the six deliveries a
receiver has to tell apart.

**A hash is not a password.** These are checksums — same input, same digest, as
fast as the machine can go, which is what makes them right for comparing a
download against a published digest, keying a cache, or telling two files apart,
and wrong for storing what somebody typed. There is no salt, no work factor and
no `bcrypt` here.

## Cipher

The one operation `Hash` cannot do: encrypt, and undo it with the key.

```js
const key    = Random.Bytes(32);              // keep it in the Keyring
const sealed = Cipher.Encrypt(File.LoadBytes("clients.db"), key);
File.SaveBytes("clients.db.enc", sealed);

const opened = Cipher.Decrypt(sealed, key);   // Bytes, or a throw
```

| | |
|---|---|
| `Available` | whether this build has a cipher at all: false without GnuTLS, and then both verbs refuse naming the package |
| `Encrypt(data, key)` | AES-256-GCM. `data` is text (its UTF-8) or `Bytes`; `key` is text or `Bytes`, hashed with SHA-256 to the 32 bytes the cipher takes. The answer is a marker, a fresh 12-byte nonce and the ciphertext with its tag -- two seals of the same data differ, and a changed byte or a wrong key is refused by `Decrypt` |
| `Decrypt(sealed, key)` | the plaintext, or a **throw** when the key is wrong or the value was changed -- GCM authenticates, so there is no half-right answer |

**The key is whatever the application has**, and it is hashed, not padded: a
passphrase, an `Hash.Hmac` digest, `Random.Bytes(32)` — all become the same 32
bytes, and none of them has to be a particular length. **There is no key in the
sealed value and no way to recover one**: losing the key loses the data, which
is what encryption means. Keep it in [`Keyring`](../reference/globals/Keyring.md)
or in the user's head, never beside the file.

**It is authenticated encryption, not a password hash.** A wrong key, a changed
byte, a truncated value or one that was never sealed by this cipher is a throw;
nothing comes back that looks like plaintext. `Hash` is the one-way half and
`Hash.Hmac` the signature; this is the reversible half, and all three are
different questions.

**It works in a `Task`** — GnuTLS is memory, not a widget — and it is the
operation a backup, a report leaving the building or a database on a laptop
wants. `File.LoadBytes`/`SaveBytes` are the file pair around it.

## Key

A private key to sign with, on a smart card, a token or in a file. **Never ask
the user for a `.p12` path as the only way**: `Key.Tokens()` lists who can sign
on the cards plugged in, with no PIN.

```js
const signers = Key.Tokens().flatMap((t) => t.Signers);   // [{ Key, Label, Subject, Issuer, Expires }]
const key = Key.Load(signers[0].Key, pin);                // or Key.Load("yo.p12", password)
doc.Sign("firmado.pdf", { Key: key });                    // PdfDocument; the certificate comes with it
key.Close();                                              // wipes the PIN
```

| | |
|---|---|
| `Key.Load(source, [pin])` | a private key, from a `pkcs11:` URI -- a smart card, a USB token, a software token, as `Tokens()` or `p11tool --list-all` names it -- or from a file: PKCS#12 (`.p12`, `.pfx`), or a PEM or DER key, encrypted PKCS#8 included. `pin` is the token's PIN or the file's password. A URI that names only a token takes its one key, and refuses listing them when there are more. Throws, saying which: no such file, not a key, protected and no password, the wrong one, the PIN wanted or refused |
| `Key.Tokens()` | the tokens plugged in, as p11-kit's modules see them: `{ Uri, Label, Manufacturer, Model, Serial, Signers }`, and `Signers` who can sign on each -- `{ Key, Label, Subject, Issuer, Expires }`, `Key` the URI to `Load`. No PIN: certificates are public. The system's store of CA certificates is not a signer's and is left out |
| `Available` | whether this build reads keys and talks to tokens, which is GnuTLS; when false every verb refuses naming the package |
| `Algorithm` (ro) | `RSA`, `ECDSA`, `Ed25519` or `Ed448` |
| `Bits` (ro) | the key's size: 2048 for a common RSA key, 256 for a P-256 one |
| `Certificate` (ro) | the signer's certificate, DER, when the place it came from had one -- a PKCS#12 does, a token usually does (the certificate with the key's id), a PEM with a `CERTIFICATE` block beside the key does; `null` otherwise, and the caller gives it |
| `Close()` | let it go: the token's session, the key in memory and the PIN, wiped. Closing twice is not an error |
| `IsOpen` (ro) | whether it still is. Was `Open`, a state named like the `Open()` other resources open with; `IsOpen` is the one word for it, as on a `SerialPort` and a `WebSocket` |
| `Sign(digest, [algorithm])` | the signature over a **digest** already computed, `Bytes` of the algorithm's length -- `"SHA256"` (the default), `"SHA384"`, `"SHA512"`: PKCS#1 v1.5 for RSA, DER for ECDSA. On a token the token signs, and asks for the PIN again. Exactly what `PdfDocument.Sign`'s `Signer` is asked, so `{ Key: key }` signs a PDF |
| `Source` (ro) | where it was loaded from: the file's absolute path, or the key's full `pkcs11:` URI on its token |
| `Subject` (ro) | the common name on its certificate -- who signs; `""` with none |

- `Sign` signs a **digest** (`Bytes` of 32/48/64 for SHA-256/384/512), not a
  message: `key.Sign(Bytes.FromHex(Hash.Sha256(text)))`.
- A `pkcs11:` URI naming only the token takes its one key, and refuses listing
  the URIs when there are more -- show them to the user, do not pick.
- Not in a `Task`. A `Certificate` of `null` (a bare PEM key) is given beside
  it: `doc.Sign(out, { Key: key, Certificate: pem })`.

## Random

Numbers a program cannot predict, from the operating system. **`Math.random` is
not a source for a token, a session id or a nonce**; this is.

```js
Random.Bytes(32)            // Bytes: a key, a nonce, a token's worth
Random.Bytes(16).ToHex()    // a hex token
Random.Int(1, 6)            // 1 to 6, both ends included
Random.Uuid()               // "3f1c0a9e-5b7d-4c2e-9a1f-0d8e6b4a2c10"
```

| | |
|---|---|
| `Bytes(count)` | `count` bytes from the operating system's source, 0 to 1,048,576. **The one to make a token, a key or a nonce from** -- `Math.random` is not. Throws, and never falls back to something weaker, if the system has no randomness to give |
| `Int(min, max)` | a whole number from `min` to `max`, **both ends included**, every value exactly as likely. Throws for ends that are not whole numbers, for `min` above `max`, and for a range wider than 2^53 |
| `Uuid()` | a version 4 UUID in its lower-case 8-4-4-4-12 spelling, from the same source as `Bytes`. Random, so it does not sort by creation: as a database key it scatters an index |

**It throws rather than fall back.** If the system has no randomness to give, the
call fails — there is no weaker source behind it, because a silent one is the bug.
`Bytes` takes 0 to 1,048,576. `Int` is **unbiased** (every value exactly as likely,
not `r % span`), takes whole numbers within 2^53 and refuses `min` above `max`.
`Uuid()` is random, so it **does not sort by creation**: as a database key it
scatters an index. A worker has all three.

## Gzip

The one compression format, on the zlib that GIO already links.

```js
const z = Gzip.Compress("some text")                  // Bytes
Gzip.Decompress(z).ToText()                           // "some text"
Gzip.CompressFile(path, path + ".gz")                 // streamed; answers the bytes written
Gzip.DecompressFile(path + ".gz", path)
```

| | |
|---|---|
| `Compress(data, [{ Level }], [cancellable])` | `data` (text as its UTF-8, or a [`Bytes`](#bytes)) as one gzip member. `Level` is 1 (fast) to 9 (small), 6 unless told. A second option, or a value that is neither text nor `Bytes`, is refused. About 50 MB a second: a big one belongs in a [`Task`](#task), and a `Cancellable` last stops it between two 64 KB chunks |
| `Decompress(bytes, [{ MaxSize }], [cancellable])` | what `bytes` holds, **all of it**: members glued together are read to the end, a stream that stops inside one **throws** (naming how far it got) rather than answering what it had, and so does anything that is not gzip. The answer may not pass `MaxSize` bytes (256 MiB unless told), because a few kilobytes can inflate to gigabytes. Text comes out as `ToText()` of the answer. A `Cancellable` last stops it |
| `CompressFile(source, destination, [{ Level }], [cancellable])` | gzips a file into another **without loading it**, 64 KB at a time, and answers the bytes written. The destination appears only when it is whole: a failure leaves no half-written file, and an existing one is untouched. A `Cancellable` last stops it between two chunks, with the same promise: the destination is as it was |
| `DecompressFile(source, destination, [{ MaxSize }], [cancellable])` | the reverse, streamed, with the same ceiling and the same promise about the destination. Answers the bytes written. A `Cancellable` last stops it |

**`Decompress` answers all of it or throws.** Several members glued together
(`cat a.gz b.gz`, which is valid gzip) are read to the end; a stream that stops
inside a member throws and says how far it got, instead of returning the half it
had; anything that is not gzip, and bytes after the last member, throw too.

**The output has a ceiling**, `MaxSize` (256 MiB unless told), because a few
kilobytes can inflate to gigabytes and a body off the network is exactly where
that arrives. Raise it for data you trust. An option the verb does not know is
refused, so `{ Lvel: 9 }` does not quietly mean level 6.

**The file verbs never leave half a file.** The destination appears only when the
stream is whole; a failure removes the temporary and an existing destination is
untouched. The new file keeps the old one's permissions, as `gzip` does.

About 50 MB a second to compress and 500 to decompress: a big one belongs in a
[`Task`](#task), which has it. Compressed data is not text — `Decompress` takes
`Bytes`, and `ToText()` is the way back to a string. **zlib framing and raw
DEFLATE are [`Zlib`](#zlib)**, the same engine without the gzip wrapper.
[`examples/backup`](https://github.com/getbintana/bintana/tree/main/examples/backup) is the file verbs in use, with every copy read back.

## Zlib

zlib framing and raw DEFLATE, on the same engine: the two formats that are
neither gzip nor a zip archive.

```js
const packed = Zlib.Compress("some text")                 // zlib framing, Bytes
const raw    = Zlib.Compress("some text", { Raw: true })  // raw DEFLATE
Zlib.Decompress(packed).ToText()                          // "some text"
Zlib.Decompress(raw, { Raw: true }).ToText()
```

| | |
|---|---|
| `Compress(data, [{ Raw, Level }], [cancellable])` | `data` (text as its UTF-8, or a `Bytes`) as one stream: zlib framing (RFC 1950) unless `Raw` is true, which writes raw DEFLATE (RFC 1951). `Level` is 1 (fast) to 9 (small), 6 unless told. An option it does not know, or a value that is neither text nor `Bytes`, is refused. About 50 MB a second: a big one belongs in a `Task`, and a `Cancellable` last stops it between two 64 KB chunks |
| `Decompress(bytes, [{ Raw, MaxSize }], [cancellable])` | what `bytes` holds, **all of it**: `Raw` says the bytes are raw DEFLATE rather than zlib-framed, a stream that stops inside one **throws** (naming how far it got) rather than answering what it had, and so does anything that is not the format asked for. Bytes after the stream are refused. The answer may not pass `MaxSize` bytes (256 MiB unless told). **Raw DEFLATE carries no checksum**: a damaged byte can decode to a different document without an error, so zlib framing is the one that catches damage. A `Cancellable` last stops it |

**Say which framing the bytes are in.** Zlib framing is PNG's `IDAT`, a Git
loose object and most HTTP `deflate`; raw DEFLATE is the stream inside draw.io's
compressed pages, `permessage-deflate` and a zip entry. The wrong `Raw` throws
rather than guessing, and the two are not interchangeable.

**One stream, and raw checks nothing.** Bytes after the stream throw instead of
being read as a second one; a truncated stream throws. The zlib wrapper ends in
Adler-32, so damage is refused, but **raw DEFLATE has no checksum at all** — a
flipped bit can be a different document and a success. A caller that needs
integrity uses zlib framing or a checksum of its own.

Compressed data is not text: `Decompress` takes `Bytes`, and `ToText()` is the
way back to a string. There are no file verbs here; `Gzip` has them. A worker has
`Zlib` too.

## Keyring

The system's secret store: a token, a password or a key kept where the platform
keeps them, instead of in a file. **One API, one provider per build**;
`Keyring.Provider` says which one.

```js
Keyring.Provider
Keyring.Store(Application.Id, "https://zbx.lan/zabbix", token, (ok) => { … })
Keyring.Lookup(Application.Id, "https://zbx.lan/zabbix", (value) => { … })
Keyring.Delete(Application.Id, "https://zbx.lan/zabbix", (ok) => { … })
```

| | |
|---|---|
| `Provider` | which store this build uses: `"SecretService"` on a Linux build with libsecret, `"File"` on a Linux build without it, `"CredentialManager"` on Windows and `"Keychain"` on macOS. A secret is seen only by the provider that stored it, so a caller never mixes two stores in one program |
| `Store(service, key, value, callback)` | puts `value` in the provider's vault under `service` and `key`, and calls `callback(ok)` when it answers -- `false` when it could not store it. The names are percent-encoded for the provider's own key; each is refused past 255 bytes encoded, and `value` past 2560 bytes |
| `Lookup(service, key, callback)` | reads what `Store` saved, and calls `callback(value)` -- the text, or `null` when nothing is stored **or** the provider cannot be asked |
| `Delete(service, key, callback)` | forgets it, and calls `callback(ok)`: `false` when there was nothing under those names or the provider could not be asked. Deleting what is not there is not an error |

**The calls are asynchronous, and they have to be.** A vault may be locked: a
synchronous lookup would freeze every window and every timer until the user
answered a prompt. So each verb takes a callback and returns at once, and the
answer arrives on the loop. A callback takes **one value** — whether it worked,
or the secret — so an error is folded into that value.

**`service` names the program and `key` the thing within it**, so one
application holds one secret per server: a Zabbix token is
`Keyring.Store(Application.Id, url, token, callback)`. The label is data and not
prose: nothing here goes through a catalogue.

**One provider per build, and no runtime fallback**: a secret is seen only by
the provider that stored it. `File` is the Linux-without-libsecret floor
(`Application.ConfigDirectory/secrets/`, `0600` under `0700`, unencrypted);
Windows has the Credential Manager, macOS the Keychain. A `main` project can use
it and the console loop waits for the answer; a `Task` cannot, because the
callback belongs to the main loop.

## Zip

The container every office document, ebook and jar is: read it, and write one.

```js
const z = Zip.Open("accounts.xlsx");
for (const e of z.Entries) Console.WriteLine(e.Name, e.Size);
const sheet = Xml.ParseBytes(z.Read("xl/worksheets/sheet1.xml"));
z.ExtractAll("/tmp/accounts");
z.Close();

const out = Zip.Create("report.xlsx");
out.Add("[Content_Types].xml", types).Add("xl/workbook.xml", book).AddFile("media/logo.png", logo);
out.Finish();
```

| | |
|---|---|
| `Open(path)` | reads the archive's directory and answers a handle on it. Throws, naming the file and the reason, for anything that is not a zip, is cut short, is zip64 or split over disks, or lists one name twice. An archive up to 32 MiB is held in memory; a bigger one is mapped, so do not open one that is still being written |
| `Create(path)` | starts an archive that will be at `path` **when `Finish()` says so** and not before: it is written to a temporary beside it, so a failure, an abort or a dropped writer leaves nothing and an existing file untouched. Throws, naming the folder, when it cannot write there |
| `Entries` | what the archive holds |
| `Read(name, [{ MaxSize }])` | one entry's bytes |
| `Extract(name, path, [{ MaxSize }])` | one entry written to a path |
| `ExtractAll(folder, [{ MaxSize }], [cancellable])` | every entry under a folder |
| `Close()` | lets go of the archive |
| `Add(name, [data], [{ Store, Modified }])` | puts an entry in the archive being written |
| `AddFile(name, path, [{ Store, Modified }])` | the same for a file, streamed |
| `Finish()` | writes the directory and puts the archive at its path |
| `Abort()` | throws the archive away |

**Whatever is read is checked, and a failure throws rather than answers.** Every entry's
CRC-32 is verified; an entry that inflates to more than its directory says, whose local
header names something else than the directory does, or that is over `MaxSize`
(256 MiB unless told) is refused with a sentence naming it. A name listed twice refuses
the whole archive at `Open`, because which of two an application reads is not something
to leave to chance.

**Names are checked before they are paths.** `ExtractAll` refuses an archive holding an
entry that would leave its folder — `../x`, an absolute path, a drive letter, a backslash,
an empty part, a NUL — **before it writes a byte**, so a refusal leaves nothing and not
half an archive. Only files and folders are ever made, never a link.

**Refused by name, and nothing else is:** encryption, zip64 (past 4 GiB or 65,535 entries),
a multi-disk archive, and any method but stored and deflate. An encrypted *entry* does not
stop the others being read. Measured on 49 real documents (859 entries) every one was
stored or deflated and none used any of the rest — and 31 % of the entries carry a data
descriptor, which is why the sizes come from the directory at the end and not from the
header in front of the data. Names are UTF-8.

`Modified` is a `Date` in local time (a zip has no zone and counts in two seconds).
An archive up to 32 MiB is held in memory; a bigger one is mapped, so do not open a zip
that is still being written. A worker has `Zip`, and the handle stays in the thread that
opened it.

**Writing: nothing is at the path until `Finish()`.** The archive is written to a temporary
beside it and renamed into place last, so a failure, an `Abort()` or a writer that is dropped
leaves nothing and an existing file untouched. `Add` takes the names `ExtractAll` accepts and
refuses the ones it refuses — `../x`, an absolute path, a drive letter, a backslash, an empty
part, a NUL — and a name twice, so what is written here is a zip nobody can be hurt by
extracting. Entries are deflated **unless that did not make them smaller** or `Store: true` (an
`.odt`'s `mimetype`, first); `AddFile` streams and cannot see whether it helped, so it costs a
few bytes on an incompressible file. No zip64: past 65,534 entries or 4 GiB is refused.

[`examples/sheets`](https://github.com/getbintana/bintana/tree/main/examples/sheets) reads an `.xlsx` in a `Task` and shows it in a table that
holds no rows; [`examples/clients`](https://github.com/getbintana/bintana/tree/main/examples/clients) is the other direction, a button that writes
what its list shows as a workbook.

## Bytes

A file's contents, when they are not text. This is what a `File.Load` cannot
carry: a PNG, a PDF, a thumbnail in a record, anything read to be written back
out unchanged.

```js
const b = File.LoadBytes("logo.png");
b.Length                                  // 763
b.Slice(0, 8).ToHex()                     // "89504e470d0a1a0a" — the signature
File.SaveBytes("copy.png", b);
Hash.Sha256(b)                            // the file's digest
```

| | |
|---|---|
| `new Bytes([value])` | nothing (empty), text (its **UTF-8**), a list of numbers `0`–`255`, or another `Bytes` (a copy) |
| `Bytes.FromBase64(text)`, `Bytes.FromHex(text)` | refused, not guessed, when the text is not that |
| `Length` (ro) | how many bytes |
| `At(index)` | one byte as a number, `0`–`255`. **Throws** past the end rather than answering `undefined` |
| `Slice(from, [count])` | a new `Bytes` of `count` bytes from `from` -- **a count, not an end** (`Slice(12, 4)` is bytes 12 to 15, as .NET's `Span.Slice` reads it, and not a string's `slice(12, 4)`). Clamped: past the end answers what there is. A negative `from` counts from the end; no `count` is the rest |
| `Concat(other, …)` | a new one, end to end |
| `Equals(other)` | byte for byte. `===` compares two objects by identity, so **this is the only comparison there is** |
| `ToText()` | the text it is, or a **throw** when it is not valid UTF-8 — never the replacement character, which is a corruption that travels |
| `ToBase64()`, `ToHex()` | as text; hex is lower-case, the way a digest is written |
| `toString()` | `"Bytes(763)"` — a description, **not** the content |
| `toJSON()` | base64, so a record carrying a file survives `File.SaveJson` |

**It cannot be changed.** There is no `Set`, no resize, no writing into it: every
operation answers a new `Bytes`. That is what makes it safe to hand one to a
record, keep it, and hand it to somebody else — a string's bargain, and the
reason a thumbnail in a `Record` cannot change under the record's feet.

**Text and bytes convert explicitly, in both directions.** `new Bytes(text)`
encodes UTF-8, `ToText()` decodes it and refuses what is not valid UTF-8 rather
than answering the replacement character. And `${b}` is deliberately
`Bytes(763)`: a JPEG interpolated into a log line by accident is a megabyte of
noise that reads as if it had worked.

`ArrayBuffer` and the typed arrays stay off the language — see
[language.md](https://github.com/getbintana/bintana-llm/blob/main/docs/llm/language.md). This is one class with the operations an application
performs on a file, and no view/buffer distinction to learn.

## Bitmap

A picture as a value: load it, scale it, crop it, turn it, and hand it to
[`Picture.Source`](controls.md#picture) or [`Painter.Image`](controls.md#painter).
It is what those two show, without either control being what you transform.

```js
const logo    = Bitmap.Load("logo.png");
const thumb   = logo.Scale(64);               // 64x43: the height follows
const square  = logo.Crop(10, 10, 120, 120);  // clipped at the edge
const turned  = square.Rotate(90);            // exact: the sides swap
const slanted = square.Rotate(12.5);          // the canvas grows to fit

picture.Source = thumb;
painter.Image(Bitmap.FromBytes(download), x, y, 40);
```

| | |
|---|---|
| `Bitmap.Load(path)` | the picture a `Picture` would show: PNG, JPEG, WebP, TIFF, BMP, and an SVG only where this machine has a loader. A path that is not one is refused by name, where `Probe.Image` answers `null` |
| `Bitmap.FromBytes(bytes)` | the picture already in memory -- what `Http` answers with and `File.LoadBytes` reads -- decoded once |
| `Width` (ro), `Height` (ro) | pixels, read-only |
| `Scale(width, [height])` | a new picture. One side is enough: the other follows the picture's own proportions; both make that exact size, distorting if it has to |
| `Crop(x, y, width, height)` | the box kept. A box that runs past the edge is clipped to it, the way `Bytes.Slice` clamps; one with no overlap at all is refused |
| `Rotate(degrees)` | clockwise, like `Painter.Rotate`; 90/180/270 are exact, any other angle expands the canvas to the turned rectangle |
| `Flip(horizontal, [vertical])` | a mirror; both together is the same as `Rotate(180)` |
| `Save(path)` | writes PNG, like `DrawingArea.Save` |
| `ToPng()` | the same PNG in memory, for an upload or a `Record` field |

**Nothing mutates.** Every transform answers a new `Bitmap`; the original is
unchanged, which is what makes one safe to keep in a record and hand to two
controls. **There is no `new Bitmap`**: a picture comes from a path or from
bytes, and the constructor throws with the sentence naming both.

**It works in a `Task`** — the pixels are GdkPixbuf, which needs no display —
but **a `Bitmap` does not cross a task boundary**: values that cross are plain
data, `Decimal` and `Bytes`. A thumbnail comes back as `ToPng()` and the main
thread reads it with `Bitmap.FromBytes`.

`Picture.Source` is the third source after `File` and `LoadBytes`, and the last
one set wins. It is **not saved in a `.form`** — a Bitmap is runtime data.

## Decimal

Exact base-10 arithmetic, **with the ordinary operators**. This is what money is.

```js
const price = new Decimal("19.99");
const total = price * qty + tax;             // exact, to the cent
```

| | |
|---|---|
| `new Decimal(value, [decimals])` | from text, a number or another decimal; `decimals` fixes the scale |
| `Round(decimals, [how])` | `"Away"` (the default — the half goes away from zero, which is what an invoice does), `"Even"` (banker's), `"Zero"`, `"Up"`, `"Down"`. `decimals` is a whole number, and anything else throws |
| `Trim()` | drops trailing zeros: `2.50` → `2.5` |
| `Abs()`, `Scale`, `Sign` | |
| `IsExact` | whether the value is exactly what its digits say. `false` for a third, written at nine places, and for one that needs more than eighteen places or more digits than fit: its text, its JSON and what a database stores are rounded, and the value in memory is not |
| `Equals(other)` | whether the two are the same number. **`===` compares two objects by identity** — `new Decimal("1") === new Decimal("1.0")` is `false`, while `<=` and `>=` answer true because those are operators this type implements (`==` is `===` here) — so **this is the comparison**. It reads a number or machine text as the operators do, at any scale; a third is never equal to the nine-place text it rounds to. What is not a number (`null`, `""`, `"abc"`) is **refused**, as the operators refuse it, and not answered `false` |
| `ToNumber()` | the nearest double, asked for **by name**: for a chart, a width, a percentage — anywhere the value stops being money. Was `Number()`; a conversion is `To…`, as `Bytes.ToText()` and `ToHex()` are |
| `Decimal.Split(total, parts)` | pieces that add back up to the total, **exactly** |
| `toString()`, `toJSON()` | its own text. Which is why `${d}` and `JSON.stringify(d)` are both exact while `IsExact` is `true`, and why a decimal in a file reads back as itself |

`+ - * /`, `< > <= >=` and unary `-` all work, and mix with ordinary numbers and
strings: `price * 3`, `price - "0.99"`.

Construct from **text**, not from arithmetic on numbers: a plain `0.2` is read
as the shortest text that is the same double, so it is two tenths, but `0.1 + 0.2`
worked out as numbers is already 0.30000000000000004 and is refused. `JSON.stringify` writes a decimal's
text, because a JSON number would be a double again.

## BigFloat

Floating point at the bits asked for, **correctly rounded** the way asked for:
for the digits a double loses. Not money -- that is [`Decimal`](#decimal).

```js
new BigFloat(1).Sub(new BigFloat("1e-8").Cos()).ToText(6);   // "5.00000e-17"; a double says 0
BigFloat.Pi(256).ToText(30);                                  // 30 digits of pi
```

| | |
|---|---|
| `new BigFloat(value, [bits], [how])` | from a number (exactly), a text (at `bits`, rounded by `how`) or another `BigFloat`; 128 bits unless asked, up to 65536 |
| `Add(x, [bits], [how])`, `Sub`, `Mul`, `Div`, `Pow`, `Atan2` | each rounded once; `x` is a `BigFloat` or a number, and `bits` defaults to the larger of the two's |
| `Sqrt`, `Exp`, `Log`, `Sin`, `Cos`, `Tan`, `Asin`, `Acos`, `Atan` | `([bits], [how])`, correctly rounded |
| `Neg()`, `Abs()` | exact |
| `Round([how])` | a whole number: `"Away"` (the default, a half away from zero, as `Decimal.Round`), `"Even"`, `"Zero"` (truncate), `"Up"` (ceiling), `"Down"` (floor) |
| `Compare(x)`, `Equals(x)` | `-1`/`0`/`1`, and whether the same number. **`===` compares objects** |
| `Bits`, `Sign`, `IsFinite`, `IsNaN` | |
| `ToText([digits], [how])` | the value in decimal. With no `digits`, the fewest that read back as this value at its `Bits`; with them, that many significant digits, rounded by `how` (`"Even"` by default), and an exponent (`1.5e-30`) when zeros would otherwise fill them. `String(x)` and `JSON.stringify` write the first form |
| `ToNumber([how])` | the double it rounds to: `"Even"` by default, `"Down"` and `"Up"` for a double that is surely below or above it |
| `BigFloat.Pi([bits], [how])` | π at `bits` (128 unless asked), rounded by `how`: `"Down"` and `"Up"` are the two ends of an interval that holds it |

`how` is `"Even"` (the default), `"Away"`, `"Zero"`, `"Up"` or `"Down"`, the
names `Decimal` uses; **`Down` and `Up` are the two ends of an interval that
holds the exact answer**. A division by zero is an infinity and a square root
of a negative number `NaN`, as in a double. **No operators**: `x + 1` throws
rather than joining texts. A value does not cross a `Task`; its text does.

## Day

The calendar date, which is the value JavaScript does not have. **A date is the
text `"YYYY-MM-DD"`** — what a [`DatePicker`](controls.md#datepicker) answers
with, what a `Field.Date` holds, what goes into JSON as itself, and what `a < b`
already orders.

| | |
|---|---|
| `Today` | today's date as `"YYYY-MM-DD"`, at **local** midnight |
| `Add(date, days)` | the date `days` later. `days` may be negative, and it **refuses to leave the calendar** rather than answering something impossible. A whole number: `undefined`, an empty text or a fraction throws |
| `Between(from, to)` | whole days from one to the other, signed |
| `Weekday(date)` | `"Monday"` … `"Sunday"` — **a key to test against, never text to show** |

Never borrow a `Date` for this. `new Date("2026-03-08").getDate()` is 7 in
Buenos Aires and 8 in Berlin; `new Date().toISOString().slice(0,10)` is
yesterday, all morning, in Lima.

## Text

What a string measures, and the outline of one glyph, asked where there is no
[`Painter`](controls.md#painter) — which is everywhere a layout is *decided*
rather than drawn.

```js
Text.Width("Statement of account", "Bold 18")        // 178
Text.Measure(description, "", { Width: 300 })           // { Width, Height, Lines }
Text.Lines(description, "", { Width: 300 })          // the lines it breaks into
Text.Measure(markup, "", { Width: 300, Markup: true })   // a paragraph with bold in it
Text.EscapeMarkup("a < b & c")                             // "a &lt; b &amp; c"
Text.IndexAt(paragraph, 40, 12, "", { Width: 300 })   // 37 -- the character there
Text.Bounds(paragraph, 10, 37, "", { Width: 300 })    // [{ X, Y, Width, Height }, …]
Text.Font                                            // "Cantarell 11"
Text.Glyph("parenleft", "STIX Two Math 11")          // { Commands, Advance, XMin, YMin, XMax, YMax }
Text.Glyph("\uE0A4", "Bravura 20")                   // a SMuFL notehead by codepoint
```

| | |
|---|---|
| `Width(text, [font], [options])` | how wide it lays out, in pixels |
| `Glyph(name, [font])` | one glyph's outline, for a caller that sets its own type: a math font's radical variant, a music font's notehead. `name` is an OpenType glyph name (`parenleft`, `uni221A.s2`) or one character, how a font read by codepoint is asked. `Commands` is a flat array — 1 x y move, 2 x y line, 3 x1 y1 x2 y2 x y cubic, 4 close — in pixels with the baseline at the origin and `y` down, as `Painter` draws; the metrics are the **ink's**. `font` is read as `Measure` reads it |
| `Height(text, [font], [options])` | how tall — one line's height, or the whole block's when it wraps |
| `Measure(text, [font], [options])` | `{ Width, Height, Lines }` in **one** measurement, which is one layout instead of three |
| `Lines(text, [font], [options])` | the lines it breaks into, as an array — for a caller that will draw them one by one. **Refused with `Markup`** — see below |
| `EscapeMarkup(text)` | the text as markup that says exactly it: `&`, `<` and `>` escaped |
| `IndexAt(text, x, y, [font], [options])` | which character is at that point, as an index into the text **as it was laid out** — a markup run's tags already consumed. Above the text is `0` and below it is the end |
| `Bounds(text, from, to, [font], [options])` | the rectangles covering those characters: `{ X, Y, Width, Height }`, one per line the range crosses and more than one on a line that changes direction |
| `Caret(text, index, [font], [options])` | where a caret before the character at `index` is drawn: `{ X, Y, Height }`, in the same pixels as `Bounds` but not rounded. It answers where `Bounds` cannot — on an empty line and at the end of the text — and an index at a line's wrap is the start of the next line. `index` is into the text as laid out, as for `IndexAt` |
| `LineOf(text, index)` | the line an index falls on, 1-based and clamped — `index` is the number a **search** gave, so it is counted in UTF-16 units |
| `OffsetAt(text, line, [column])` | the **character** offset of that line and column, clamped the way an editor's `Select` clamps |
| `Font` (ro) | the desktop's UI font, which is what a control draws with unless CSS says otherwise. Where there is no desktop to ask — a `main` project — GTK's own default, `"Sans 10"`, which is what `Drawing` draws in |

`font` is a Pango description (`"Cantarell Bold 10"`), or a partial one said over
`Text.Font` -- `"Bold 11"` is its family in bold at 11, as a painter's is; `""` or
nothing means `Text.Font`. `options` is `{ Width, Markup, Align }`, the same three
[`Painter`](controls.md#painter) draws with: `Width` wraps to that many pixels,
which is what makes `Height` and `Lines` interesting; `Markup` says the string is
Pango markup; `Align` is what wrapped lines are aligned to inside `Width` and
means nothing to a measurement. A word wider than the box is **broken** rather
than left to overflow, so the measurement never promises a width the text will
not keep.

**`IndexAt` and `Bounds` are the two questions a selection asks**, and neither
can be answered by a caller: where the lines broke, which run is in which font
and which way the text runs are all the layout's, and none of it survives being
handed back as strings. They are a pair — a pointer becomes an offset, and an
offset becomes the rectangles to paint behind the words — and the offsets are
**JS string indices**, so `plain.slice(from, to)` is the text and a document with
an emoji in it still slices where it was clicked. Pass the same `font` and
`options` the text was measured and drawn with, or the answer is about a layout
nobody can see. `lib/markdown` selects with these two and nothing else.

**`LineOf` and `OffsetAt` are the same pair an [`Editor`](controls.md#editor--inherited-by-both-editors)
has**, for a string with no control around it — what the IDE's own scanners use
to turn a match into a line. They are deliberately **not one unit**: `LineOf`
receives what a search returned (a UTF-16 index, where an emoji is two), and
`OffsetAt` receives a column in characters (where it is one), which is what
`Column` and `Select` count. `OffsetAt(editor.Line, editor.Column)` is exactly
the cursor's `Offset`, and `LineOf(m.Index)` is exactly the line the match was
on. **The lines are the editor's and not this layout's**: `\n`, `\r\n` as one, a
lone `\r` and U+2029 break, U+2028 does not — so `Text.Lines` and `LineOf` can
disagree on that one character, and the one a `GotoLine` lands on is `LineOf`'s.

**`Markup` is for the paragraph whose font changes halfway** — a bold word, a
name in italic, a code span. `Text.Lines` refuses it, and that is not a gap: the
lines of a styled paragraph are runs and not strings, so drawing them one by one
would draw a paragraph that had lost its bold. Measure it here and draw it with
`Painter.Text(markup, x, y, { Width, Markup: true })`, which is one layout for
both. Markup that does not parse **throws where it was written**, rather than
laying out nothing and warning on the console; `Escape` is how the `<` a document
actually contains gets in. `lib/markdown` is the library this was added for.

**`Glyph` is the one answer a layout cannot give: the shape of a single glyph.**
`name` is an OpenType glyph name (`parenleft`, `uni221A.s2`) or one character —
a music font's noteheads live in the private use area and are asked that way.
`Commands` is a flat array in pixels, baseline at the origin and `y` down, the
direction `Painter` draws: `1 x y` move, `2 x y` line, `3 x1 y1 x2 y2 x y` cubic,
`4` close. `XMin`…`YMax` are the **ink's** box, which is what places a notehead
on a line; `Advance` spaces the next one. The font is read as `Measure` reads it,
so a glyph and its text are one size, and a glyph the font does not have throws
naming it. This is how a formula sets the tallest radical the font has and how a
score draws a clef, instead of scaling a picture of one.

**The numbers are the ones a `Painter` gives**: the same fonts and the same
desktop resolution, so `Text.Width(s, f)` equals `p.TextWidth(s)` with
`p.Font = f`. `tests/widgets` asserts that rather than trusting it. Two caveats
worth knowing: a **vector** surface (`SavePdf`) can differ by a pixel, because
hinting is off there; and a drawing whose font an `app.css` changed is measured
here in the desktop's, not in that one — pass the font you set.

**Measure with the same call you will draw with.** A band that grows to fit its
text and the lines that land in it come from `Text.Measure` and `Text.Lines` in
`lib/report`, and that is not tidiness: two different ways of breaking the same
string agree until the day they do not, and then the text is a line taller than
the box that was measured for it.

Before this existed the only measurement in the runtime was on a painter, and a
painter is valid only inside the `Draw` it came from — so nothing could size
itself to its own words before drawing them, and a band's height had to be
declared and hoped for.

**And what is measured here with no display is drawn with no display by
[`Drawing`](#drawing)**, whose painter takes the same font at the same
resolution — which is how `ReportDocument` writes a PDF from a `main` project.

## Spell

The words and sentences behind the wavy underlines, and the checker a surface
that draws its own text calls. liblanguage and the language packs or Hunspell
dictionaries on the machine; optional at build time, so `Spell.Available` is
the first question. `Scan` is quick enough while the person types; `Grammar`
reads whole sentences and costs more, for after a pause or from a `Task`.

```js
Spell.Available                    // true with a language loaded
Spell.Language                     // "es_AR", the desktop's own
Spell.Languages                    // [{ Code, Name, Group, Grammar }, …]
Spell.Scan("una frse con errres")  // [{ Word: "frse", Start: 4, End: 8 }, …]
Spell.Grammar("Las rectas es paralela.") // [{ Start, End, Message, Corrections, Rule, Category }, …]
```

| | |
|---|---|
| `Spell.Available` | `true` when this build has liblanguage and the language in use is on the machine. When it is false nothing is underlined and `Scan` and `Grammar` are empty; assigning `Language` says what is missing |
| `Spell.Language` | the language in use, such as `es_AR` or `en`: the desktop's own until one is assigned, and `""` goes back to it. **A region needs no dictionary of its own** when its language is here: `es_MX` is checked with `es`. Assigning one that is not on the machine throws |
| `Spell.Languages()` | the languages on this machine as `{ Code, Name, Group, Grammar }`, sorted by `Name`, which is what the language calls itself. `Code` is what every `language` here takes, `Group` the name without the region, and `Grammar` is `false` when there is only a dictionary: then `Scan` works and `Grammar` finds nothing. The one in use is always there |
| `Spell.Supports([language])` | whether that language can be used here, also when `Languages` lists it under another region; with none or `""`, the one in use |
| `Spell.Check(word, [language])` | whether the word is right. **No language means `true`**, so a missing one marks nothing rather than everything; ask `Available` first |
| `Spell.Corrections(word, [language])` | the suggestions for a word, best first, at most ten. Empty when there are none rather than `null` |
| `Spell.Scan(text, [options])` | the misspelt words of a text as `{ Word, Start, End }`, in order. **`Start` and `End` are JavaScript string indices** -- UTF-16 units, the ones `String.indexOf` and `slice` use -- and the range is `[Start, End)`. This is the call a surface that draws its own text uses, and it is quick enough to make while the person types. One letter alone and a word with a digit in it are never marked. `Skip` is what is not prose, as `Grammar` takes it, and a string instead of the options is the `Language`. **The first call loads the language**, up to a second or two; from a `Task` it does not stop the window, and the whole program shares what it loads |
| `Spell.WordAt(text, at, [options])` | the misspelt word the JavaScript index `at` falls in, with the same `{ Word, Start, End }` shape, or `null` when that place is not one. What a right-click asks before `Corrections`. The options are `Scan`'s |
| `Spell.Grammar(text, [options])` | what is wrong with the sentences of a text rather than its words: agreement, tense, punctuation. In order, with `Start` and `End` as `Scan` answers them, a `Message` for the person and up to ten `Corrections` for the range. Spelling is left to `Scan`. **`Skip` is what is not prose**, a list of `{ Start, End }` in order and apart: a formula or a piece of code keeps its place in the sentence, nothing inside it is reported and no correction rewrites it; with `Hidden: true` the sentence reads as if it were not there, as for a footnote mark. `IgnoreRules` is a list of `Rule` names to leave out, and a name without its `[2]` is every rule of the group. A string instead of the options is the `Language`. Empty when the language has no grammar here. **It costs far more than `Scan`**, about a quarter of a second for a page: call it after a pause, or from a `Task` |
| `Spell.Add(word, [language])` | adds the word to the person's **own dictionary**, where it stays across runs and counts in every language and every program that uses it. The explicit "add to dictionary" of a correction menu; use `Ignore` for this session only. Throws when it cannot be saved |
| `Spell.Ignore(word, [language])` | stops marking the word, in that language, until the program ends |

**A language is one code, and a region needs no file of its own.** `es_MX` is
checked with the Spanish pack, and `Languages` says which languages have
`Grammar`: `false` when only a Hunspell dictionary is installed, and then
`Scan` works and `Grammar` answers `[]`. **`Scan` is the call for a surface
that draws its own text** — Math Paper maps its ranges through
`Pdf.textSelection`; the editors draw both underlines and right-clicking opens
the corrections, `Add`, `Ignore` or `Ignore this rule`.

## Screen


How big the desktop is, and how many pieces it is in.

```js
Screen.Width                    // the monitor the window is on, in pixels
Screen.Height
Screen.Scale                    // 2 on a HiDPI panel
Screen.Monitors()               // [{ X, Y, Width, Height, Scale, Name }, …]
```

| | |
|---|---|
| `Width`, `Height` (ro) | the monitor the application's active window is on; the first one the display lists before any window is shown, and `0` with no display at all |
| `Scale` (ro) | that monitor's scale factor, `1` unless the panel is HiDPI |
| `Touch` (ro) | whether the display has a touch screen at all (the seat reports one), which is not whether the person is using it: a laptop with one is `true` under a mouse. It is for choosing bigger targets, never for hiding the mouse's way |
| `Monitors()` (ro) | every monitor: `X`/`Y` are where it sits in the desktop's coordinates, `Width`/`Height`/`Scale` are its own, and `Name` is the connector — `"HDMI-1"`, `"eDP-1"` — **a key to remember a choice by, not prose to show** |

**The numbers are the same pixels a form's `Width` is** — logical ones, with the
scale answered separately — so `Screen.Width / 2` is a window width and not a
surprise on a HiDPI panel.

**There is no primary monitor and no work area, and both are GTK4 rather than a
choice.** GTK4 dropped `primary` because Wayland does not answer it, and dropped
the work area for the same reason: how much of the screen a panel or a dock has
taken is not something a client can ask. So `Width` means *where the user is
looking* — the monitor the active window is on — and a window meant to fill the
screen should be `Maximized`, which is a request the compositor honours, rather
than a size worked out from these numbers.

**Knowing the geometry is not being able to place a window.** `Form.Center()` is
already a no-op on Wayland: the compositor decides where windows go. These
numbers are for deciding *sizes* and *layouts* — a form that opens narrower on a
laptop, a drawing sized to the panel it will be shown on — and for remembering
which monitor a user had something on, by `Name`, so the *next* thing you ask for
matches.

## Time

The clock half of [`Day`](#day), and the same bargain: **a time of day is the
text `"HH:MM"`** — or `"HH:MM:SS"` — and nothing else.

| | |
|---|---|
| `Now` | the time of day now, with seconds (`"21:03:58"`) |
| `Add(time, minutes)` | `minutes` may be negative, and it **wraps at midnight**, because a time of day has no day to fall off. `0.5` is thirty seconds; what is no number, `undefined` or an empty text, throws |
| `Between(from, to)` | whole minutes from one to the other, signed |
| `Seconds(time)` | seconds since midnight — the exact number, for anything finer than a minute |

```js
Time.Add("08:30", 40)              // "09:10"
Time.Add("23:50", 30)              // "00:20"
Time.Between("08:30", "19:00")     // 630
"09:30" < "17:00"                  // true, already
```

**It is not a `Date` with the date thrown away.** An instant carries a day and a
time zone; 08:30 has neither — a shop opens at half past eight in the shop's own
zone, on every day it is open. Borrowing an instant to stand for it is the bug
`Day` exists to prevent, one unit down.

**Seconds are optional and are kept when they are there.** `"08:30"` stays five
characters through `Add`; `"08:30:15"` keeps its seconds. `Now` always has them,
because the time *now* is a measurement and `.slice(0, 5)` is how a caller throws
away what it does not want — the other way round is not available.

The shape is strict: `"8:30"` is refused rather than guessed at, and so is
`"24:00"`, which is a duration of a day and not a time any clock shows. That
strictness is what makes `a < b` order two of them, which is the whole reason for
holding a time as text.

## Zone

What the clock reads in a place at an instant: the IANA time zones. An instant
is a `Date` (or milliseconds); what a place reads is a [`Day`](#day) and a
[`Time`](#time).

| | |
|---|---|
| `At(id, when)` → { Offset, Abbreviation, Dst } | what the clock in `id` is doing at the instant `when` (a `Date`, or milliseconds): `{ Offset, Abbreviation, Dst }` -- the offset in **minutes east of Greenwich** (Buenos Aires `-180`, Kathmandu `345`), the abbreviation the database gives (`"JST"`, or `"-03"` where there is none in use), and whether it is daylight saving time |
| `Day(id, when)` → string | the date it is in `id` at the instant `when`, as a [`Day`](#day) (`"YYYY-MM-DD"`) -- what `Locale.Date` writes in the reader's language |
| `Directory` → string | where the time zone database is read from: `TZDIR` when it is set, then the system's (`/usr/share/zoneinfo`), then the copy beside the runtime (`share/zoneinfo`, which is what Windows has), then `zoneinfo` in the desktop's data directories. `""` when there is none, and then every member that reads a zone refuses |
| `Info(id)` → { Id, Country, CountryName, Latitude, Longitude, Comment } | where a zone is: `{ Id, Country, CountryName, Latitude, Longitude, Comment }` -- the ISO 3166 code and its English name, the principal city's position in degrees (north and east positive) and the table's note on what the zone covers. A retired name (`America/Buenos_Aires`) answers for the zone it links to, under that zone's `Id`. `null` for a zone that is no place (`UTC`); a refusal for one the machine does not have |
| `Instant(id, day, [time])` → Date | the instant at which the clock in `id` reads `day` and `time` (`"YYYY-MM-DD"`, `"HH:MM"` or `"HH:MM:SS"`, midnight when left out), as a `Date`. Twice a year a reading is ambiguous and once it does not exist: **an hour that happens twice is the first of them, and one the clocks skipped is moved forward by the gap** (02:30 on the morning New York springs forward is 03:30 EDT) -- the rule Temporal calls `"compatible"` |
| `List()` → string[] | every zone that is a place a person picks -- the rows of `zone.tab` and `zone1970.tab`, about four hundred, sorted. `UTC` and the `Etc/` zones are not places and are not in it, though `At` and the rest take them |
| `Local` → string | the zone this machine is set to, as an IANA id (`"America/Argentina/Buenos_Aires"`): `TZ` when it names a zone, else `/etc/localtime`, else on Windows the registry's zone through CLDR's table -- and `"UTC"` when the machine cannot say |
| `Next(id, when)` → { When, Before, After } | the next time the clocks in `id` move after `when`: `{ When, Before, After }`, a `Date` and the two readings `At` gives either side of it -- so "clocks go back an hour, EDT to EST" is `Before` and `After`. Only a change of **offset** counts: a new abbreviation at the same offset moves no clock. `null` for a zone that does not change |
| `Time(id, when)` → string | the time of day it is in `id` at the instant `when`, as a [`Time`](#time) with seconds (`"21:03:58"`), the way `Time.Now` answers |
| `Version` → string | which release of the IANA database is being read (`"2026f"`), from its `tzdata.zi` or `+VERSION`; `""` when the copy does not say |

```js
const when = new Date("2026-11-22T15:00:00Z");
Zone.At("Asia/Tokyo", when)                      // { Offset: 540, Abbreviation: "JST", Dst: false }
Zone.Day("Asia/Tokyo", when)                     // "2026-11-23"
Locale.Date(Zone.Day("Asia/Tokyo", when), "Weekday")   // "lunes", in the reader's language
Zone.Instant("America/New_York", "2026-12-24", "18:00")  // a Date
```

**There is no `Intl`, and `toLocaleString` is refused** (its `timeZone` option
answered local time in silence): `Zone` is the way to ask. The database is the machine's own on Linux and macOS,
updated by the distribution, and a copy the runtime carries on Windows.

**A `Date` never carries a zone.** Keep the instant as a `Date`, and ask `Zone`
for what a place reads when you show it; store what a person typed as a `Day`
and a `Time` together with the zone's id, and `Zone.Instant` makes the instant
when one is needed.

## Uri

Percent-encoding, for one part of an address. `Http` encodes its own
`{ Query }`; this is for the address nothing builds for you.

```js
Desktop.OpenUri("mailto:ana@example.com?subject=" + Uri.Encode(subject));
```

| | |
|---|---|
| `Encode(text)` | the text percent-encoded as one part of an address: every character but letters, digits and `-_.!~*'()` becomes `%XX` of its UTF-8, so `&`, `=`, `/`, `?` and a space travel as data. A number is taken as its digits |
| `Decode(text)` | the text a percent-encoded part stands for: every `%XX` back to its character, UTF-8 read as such. A `%` that is not followed by two hex digits, or bytes that are not UTF-8, are refused rather than passed through. `+` stays `+`: a form's space-as-plus is not this encoding |

`encodeURIComponent` and `decodeURIComponent` are these, and are gone;
`encodeURI` too, since an address is built from parts, each encoded.

## Regex

A pattern, with nothing remembered between questions.

```js
const pair = new Regex("(?<key>\\w+)\\s*=\\s*(\\d+)");

pair.IsMatch(text)
const m = pair.Match(text);           // the first, or null
m.Value; m.Index; m.Length; m.Group("key"); m.Group(1); m.Group(0)
for (const m of pair.Matches(text)) …
pair.Replace(text, "${key}")          // .NET substitution: $1, ${name}, $&, $$
pair.Split(text)
Regex.Escape(name)                    // a name as a literal inside a pattern
```

Options: `IgnoreCase`, `Multiline`, `Singleline`, `Unicode`,
`IgnorePatternWhitespace`. `Replace` replaces **all** unless a `count` says how
many. There is no `lastIndex`, so a `Regex` can be a `const`. A replacement
function is handed **one argument, the `Match`** (a group is `m.Group(1)`) and
answers text or a number; `(m, g1) =>` is refused rather than writing
`undefined` into the result.
`IsMatchAt(text, index)` asks whether a match starts **exactly at** `index`
without copying the text -- not `^` on `text.slice(index)`, which is a copy and
a scan per question and made a checker quadratic; what must come before is a
lookbehind, `(?<=\bof )`.

**`Regex` is the only way to a pattern built from a string**: the name `RegExp`
is not in the language any more, and `Unicode` is where the `u` went — without
it `\p{L}` compiles and matches the literal text `p{L}`. A fixed pattern is still
well written as a literal (`/x/g` is syntax and needs no global); see
[language.md](https://github.com/getbintana/bintana-llm/blob/main/docs/llm/language.md#what-is-not-installed).

**A literal is a way to write the pattern, and only `Regex` runs it.**
`new Regex(/(?<n>\d+)\.(\d+)/i)` takes it with no backslash doubled -- `i`,
`m`, `s` and `u` become the options, and `g` means nothing, since every verb
here sees every match. The literal's own `.test` and `.exec`, and
`text.replace(/x/g, …)`, `split`, `match`, `matchAll` and `search` with one,
**refuse** naming the call to write, and `bintana check` says it before the
run. That ends JavaScript's second contract -- `lastIndex` on a `/g` literal, a
`replace` that did one match unless `/g`, a function handed loose groups:
`Replace` replaces every match unless given a count, and its function is handed
one `Match`. A pattern only known at run time is text:
`` new Regex(`^${Regex.Escape(prefix)}`) ``.

**And what a person types into a find bar is a different engine.** An editor's
`Search(text, { Regex: true })` is GtkSourceView's own, which is PCRE2 (GRegex):
**always multiline**, `\d`/`\w`/`\b` **Unicode-aware**, `$` also matching before
a final newline, and PCRE2 grammar (`\p{L}`, `\K`, atomic groups) available. So
the same pattern can mean two things in one application — `Regex("^a")` is one
line, the find bar's is every line — and a search box and a lint meant to agree
should write it the language's way: `{ Unicode: true }` for `\p{L}`,
`{ Multiline: true }` when every line is wanted. The editor's side is in
[`SourceEditor`](controls.md#sourceeditor).

`Regex.Escape` is the one that is easy to forget: any pattern built around a
name the program did not choose needs it.

## Logger

`Logger.Debug`, `Info`, `Warning`, `Error` — arguments joined with a space, like
`Console.WriteLine`. Plus `Level`, `Target` (`"Terminal"`, `"Journal"` on Linux, `"EventLog"`
on Windows, or a file path to append to) and `Handler`. This is what `console`
used to be; the terminal itself -- reading stdin, a line on stderr with no
prefix, a progress line -- is [`Console`](#console). On Windows, `bintana --register-event-source` from an elevated prompt
gives the Application log a message table, so Event Viewer describes the events
instead of showing only their data.

## Console

The terminal the program was started from: its three streams, and what they
are connected to: the program's output (`WriteLine`, `Write`), what it tells the
person at the terminal (`Error`, `Status`) and what it reads. **`Console` is the
program talking to the terminal, `Logger` its diagnosis.** There is no bare
`print`: it was this runtime's first line writer, and `WriteLine` is it now.

```js
const first = Console.ReadLine();             // a line typed or piped in; null at the end
const all   = Console.ReadAll();              // a filter's whole input
Console.Write("Saving… ");                    // stdout, no newline
Console.Error("no such file:", path);         // stderr, no level, no prefix
Console.Status(`${done} of ${total}`);        // one line on stderr, rewritten
if (Console.Colors) Console.WriteLine(Console.Style("ok", "bold green"));
```

| | |
|---|---|
| `Write(...values)` | the values, joined by a space, to stdout **with no newline**: a prompt before `ReadLine`, or a line built in pieces. `WriteLine` is the whole line |
| `Error(...values)` | one line to stderr, **with no level and no prefix**: the usage of a command, *no such file*. What a person reads when the program could not do what was asked -- `Logger.Error` is the diagnosis, with a level and a target that may be a journal |
| `ReadLine()` | the next line of stdin, without its line ending, or `null` when the input is over. **It waits**: right for a tool with a `main`, a frozen window anywhere else. Text that is not UTF-8 arrives with U+FFFD in it |
| `ReadAll()` | everything stdin will ever send, as text -- what a filter reads (`cat data.csv \| bintana tool`) | bintana tool`). On a terminal it waits for the end of the input: Ctrl+D, or Ctrl+Z and Enter on Windows |
| `ReadSecret([prompt])` | a line typed **without being shown**: `prompt` goes to stderr, the terminal's echo is off until Enter, and the answer is the line, or `null` when the input is over. From a pipe it is an ordinary line, so a script can still answer it |
| `Status([...values])` | one line on stderr that is **rewritten in place** -- progress, a count -- cut to the terminal's width; `Status()` takes it away. Drawn only while stderr is a terminal, so a pipe or a file gets nothing, and kept under whatever `WriteLine`, `Write` or `Logger` writes meanwhile |
| `Style(text, style)` | `text` with `style` -- words among `bold` `dim` `italic` `underline` and `black` `red` `green` `yellow` `blue` `magenta` `cyan` `white`, as `"bold red"` -- when `Colors` is true, and `text` as it was when not. A word it does not know is refused either way |
| `OutputIsTerminal` (ro) | whether stdout is a terminal: a person reading, rather than a pipe or a file. What decides whether output can be decorated |
| `InputIsTerminal` (ro) | whether stdin is a terminal -- somebody to ask -- rather than a pipe or a file to read |
| `ErrorIsTerminal` (ro) | whether stderr is a terminal, which is where `Status` draws |
| `Width` (ro) | the terminal's columns, asked each time (a window can be resized), or `0` when no stream is a terminal |
| `Colors` (ro) | whether `Style` draws: stdout and stderr are both terminals, `NO_COLOR` is not set and the terminal is not `dumb`. Both, so that a style never lands in a file whichever stream a styled line is written to |

**Reading waits**, as `Exec.Wait` does: right for a tool with a `main`, a frozen
window anywhere else. **The status line is on stderr** and is drawn only while
stderr is a terminal, so `tool > out.txt` still shows it and the file gets none
of it; `WriteLine`, `Write` and `Logger` take it off before a line and put it back
under it. **`Style` draws only when both stdout and stderr are terminals**, so
no escape sequence lands in a file, and never under `NO_COLOR` or a `dumb`
terminal. The widget [`Terminal`](controls.md#terminal) is the other side of
the word: a terminal inside a window.

## Clipboard

`Clipboard.Copy(text)` is immediate. `Clipboard.Paste(callback)` takes a callback —
the clipboard belongs to whoever owns the selection, so its contents arrive when
that application answers. `""` when there is nothing to paste, not an error.

`Clipboard.CopyImage(bytes)` and `Clipboard.PasteImage(callback)` are the same pair
for a picture. `bytes` is an image GDK decodes from the bytes themselves — what
`QrView.ToPng()` and `DrawingArea.ToPng()` answer with — and the callback gets
a PNG as `Bytes`, or `null` when the clipboard holds no image. It is `Bytes` and
not a control because it is a value: `Picture.LoadBytes` reads the same one.

## Record and Field

The shape data has, declared once — what a control's properties are to a
control. Use one instead of a bag of keys nobody checks.

```js
class Customer extends Record {
    static Naming = "same";                     // same | lower | snake
    static Fields = {
        Name:     Field.Text({ required: true, max: 80 }),
        Email:    Field.Text({ as: "email_address" }),
        Balance:  Field.Decimal({ decimals: 2, min: 0 }),
        Category: Field.Enum(["Retail", "Wholesale"]),
        Active:   Field.Bool(true),
        Since:    Field.Date(),
        Tags:     Field.List(Field.Text()),
    };

    /* A field written by hand is a field. Read-only, so it is not written back. */
    get Label() { return `${this.Name} (${this.Email})`; }
}
```

| Kind | Holds | Options beyond `as` and `def` |
|---|---|---|
| `Field.Text(o)` | a string | `required`, `max` (characters) |
| `Field.Int(o)` | a whole number | `required`, `min`, `max` |
| `Field.Number(o)` | a number | `required`, `min`, `max`, `decimals` |
| `Field.Bool(def, o)` | `true`/`false`, and SQL's `0`/`1` | |
| `Field.Date(o)` | `"YYYY-MM-DD"`, checked against the calendar | `required` |
| `Field.Time(o)` | `"HH:MM"` or `"HH:MM:SS"` | `required`, `min`, `max` (compared as text, which is what the fixed shape is for) |
| `Field.DateTime(o)` | `"YYYY-MM-DDTHH:MM"` or `"...:SS"` — a date and a time — with `Z` or `+HH:MM` when the moment has a zone, kept as written | `required`; `min`/`max` over local time only |
| `Field.Bytes(o)` | a [`Bytes`](../reference/globals/Bytes.md) — a file in a record | `required`, `max` (bytes) |
| `Field.Enum(values, def, o)` | one of `values`, starting at `def` | `required` |
| `Field.List(item, o)` | an array, each entry through `item` — a `Field` or a `Record` class | `required`, `max` |
| `Field.Record(of, o)` | another record: the class, or `() => the class` for a shape that contains itself | `required` |
| `Field.Decimal(o)` | a [`Decimal`](../reference/globals/Decimal.md) at a fixed scale | `required`, `min`, `max`, `decimals` (2 by default) |

**Every field takes its default as the `def` option**: `Field.Text({ def: "Sin nombre" })`.
`Field.Bool` also takes it first, since it is all a boolean says --
`Field.Bool(true)`, `Field.Bool(false, { as: "on" })` -- and
`Field.Bool({ def: true, as: "on" })` reads the same. A default given both ways,
or that is not `true` or `false`, is refused where the field is declared.

**The option keys are lower case, and that is on purpose.** Every other
options bag in the runtime is PascalCase (`{ Timeout }`, `{ Separator }`); a
field's are the `.record` file's own keys (`required`, `max`, `def`, `as`),
because a shape declared in code and one read from a file are the same shape
(`Field.Spec` reads the file's entry exactly as the constructor takes it). One
vocabulary for both, so a field can be moved between them without translating
it.

**A field can also be built from a document.** `Field.Kinds()` answers every kind a
field can be, by name, and `Field.Spec(spec)` builds one from the object a `.record`
file holds for it — refusing what a class body refuses.

**`Field.Number`'s `decimals` rounds the double**, as `Math.round(v * 10^n) /
10^n` does: `1.005` comes out `1` and `8.575` comes out `8.57`, because the
double each literal makes is already below the half. `Decimal("1.005").Round(2)`
is `1.01`. An amount that has to round the way it was written is a
`Field.Decimal`.

**A `Field.Decimal` rounds to its places, away from zero** — the value, not
only its display: a file saying `19.999` loads as `20.00`, and the next save
writes that. An assignment does it in silence, since the program chose the
field; `Load` (and `LoadXml`, and a `Table`'s rows) says so in `Problems`:
`Price: 19.999 has 3 decimal places, the field 2 -- rounded to 20.00`. Trailing
zeros change nothing and are not reported.

| On a record | |
|---|---|
| `new C({ Name: "Ana" })` | through the setters, so every value is checked |
| `Apply(values)` | assigns each property of a plain object to the field of the same name, through the fields' own checks |
| `Serialize([all])` | a plain object — **what differs from the start**, or everything with `true` |
| `toJSON()` | so `JSON.stringify` and `File.SaveJson` are the record |
| `Clone()` | a copy, which is what a dialog edits so that Cancel costs nothing |
| `Validate()` | what is wrong with what the record holds **now** — a different question, and the one a form asks before saving |
| `Problems` (ro) | **the report of one `Load`**: what the file said that could not be taken, `[]` when everything fit. It stays on the record and nothing clears it; what the record holds *now* is `Validate()` |
| `PropertyNames()`, `PropertyOptions(name)`, `Dump()` | as a widget answers them |
| `PropertyInfo(name)` | `{ Kind, Column, Key }`: what a field *is*, for whoever maps it onto something else |
| `Record.File(type)` | the `.record` file that declares this type's fields, or `""` when the shape is built in code. **The file**, because it is a document like a `.form`: what the tree shows and a dialog edits. Two files claiming the class refuse by name |
| `Record.Shape(type)` | the type's shape as the document a `.record` file holds, ready for `JSON.stringify` |
| `C.Load(json)` | a file, read **leniently** |
| `C.LoadXml(node)` | the same, from an XML document or element — see [a record over XML](#a-record-over-xml) |
| `ToXml([all])` | a new element: what differs from the start, or every field |
| `SaveXml(node)` | writes into that element, touching **only** what the shape models |

```js
const c = new Customer({ Name: "Ana" });
c.Balance = 10.567;                 // 10.57: rounded to what it holds
c.Category = "Other";               // throws, naming the two it accepts
File.SaveJson(path, c);

const read = Customer.Load(File.LoadJson(path));
if (read.Problems.length) Message.Warning("{0} problems in the file", read.Problems.length);
```

- **Assigning validates and throws; `Load` does not stop.** A row that no longer
  satisfies today's rules must still be readable or it can never be corrected —
  so a value `Load` cannot take leaves the field at its starting value and goes
  on `Problems`.
- **A key the record does not describe survives the round trip**, so an older
  program cannot delete a newer one's field by saving the file.
- **Money is `Field.Decimal({ decimals: 2 })`.** There is no `Money`. It
  serialises as text, because a JSON number would be a double again.
- `Naming` says how the *file* spells its keys, once; `as` is the exception for
  the field the rule does not fit.
- A wrong declaration is answered the first time the class is used.

### A record over XML

XML is a **document** and not a value, so this is a declaration rather than a
conversion: `static Xml` names the element, and the fields name their own with
the `as`/`Naming` pair a column already uses. Three options cover what a plain
object has nowhere to keep — `attribute` for a value kept as one, `in` for the
wrapper a list lives under, and `element` for the item name of a list of values.
`static Xml` also takes **`Order`**, the type's element sequence, for a shape
that models only part of an `xsd:sequence`.

```js
class Task extends Record {
    static Xml = { Root: "Task" };
    static Fields = {
        UID:       Field.Int({ key: true }),               // the identity, for SaveXml
        Name:      Field.Text(),
        Start:     Field.DateTime(),
        Milestone: Field.Bool(),                           // true/false, or 1/0 with Booleans: "digits"
        Links:     Field.List(Link),                       // <PredecessorLink> repeated
    };
}

class Project extends Record {
    static Xml = { Root: "Project",
                   Namespace: ["http://schemas.microsoft.com/project",
                               "http://schemas.microsoft.com/project/2007"] };
    static Fields = {
        Author: Field.Text({ attribute: true }),           // Author="…", not an element
        Tasks:  Field.List(Task, { in: "Tasks" }),         // <Tasks><Task>…</Task></Tasks>
        Tags:   Field.List(Field.Text(), { element: "Tag", in: "Tags" }),
    };
}

const p = Project.LoadXml(File.LoadXml("plan.xml"));      // lenient; Problems
p.Tasks[0].Name = "Analyse";
File.SaveXml("plan.xml", p.SaveXml(doc.Root));            // in place: only what it models
const fresh = p.ToXml(true);                              // a new element, every field
```

- **`ToXml` is `Serialize`, `LoadXml` is `Load`.** `ToXml()` omits what is at
  its starting value exactly as `Serialize` does — **a `key` excepted, which is
  identity and is written either way** — and `ToXml(true)` writes every field,
  which is what a schema whose elements are not `minOccurs="0"` needs.
- **`SaveXml` is the lossless road.** It writes into the element it is handed
  and touches only what the shape models: unknown elements, foreign namespaces
  and comments stay exactly where they were, and a list is reconciled — an item
  is matched by the record's `key` — key text for key text, a key at its start
  included, because `<UID>0</UID>` is a UID and there is no INSERT here to
  assign one — or by position, unmatched elements are removed, new ones are
  added, and the order of the array is the order of the elements afterwards.
- **A `key` is written whatever it holds, by both verbs** — `ToXml()` writes it
  and `SaveXml` writes it where any other field back at its starting value has
  its element removed — so the project summary task keeps its `UID 0`, and the
  unmodelled children of the element it matched stay with it. `Table`'s *an int
  key of 0 is a row never saved* (`Save` inserts) is the database's rule and
  does not reach XML.
- **`always: true` writes a value even at its starting value**, by both
  verbs, where any other field has its element removed. It is for a format
  whose absent element means something other than the field's `def`: MSPDI's
  resource `<Type>` absent is Work (1), so a Material one (0, an int's start)
  lost its element and came back Work. `def` is what an absent element reads
  as, `always` that it is written regardless: `Field.Int({ def: 1, always:
  true })`. Only on a value, not on a list or a record; anything but `true`
  refuses.
- **`static Xml.Booleans: "digits"` writes a boolean `1`/`0`** instead of
  `true`/`false` -- MS Project's spelling, and the only one Project 2108 reads
  right (`<IsNull>false</IsNull>` was a blank row there). Both are read either
  way, and a `0` already in the file is not rewritten. Per shape, like
  `Namespace`; anything but `"digits"` refuses.
- **A shape that models only part of an `xsd:sequence` declares `Order`**: the
  type's element names in the schema's order — the ones the shape never reads
  included, they are the anchors — and **every element the shape writes has to
  be in it**, or the first write refuses naming the one left out. A new element
  then lands before the first sibling the sequence puts after it, modelled or
  not, and `ToXml` writes in that order. Without it the order is the fields'
  declaration order, which can only place an element among the modelled
  siblings: one whose successors are all unmodelled is appended past elements
  the schema puts later, and the document stops validating with nothing said.
- **`namespace` is a string or a list**: the first is written, all are accepted
  on read, and a root in neither is a `Problems` line rather than a refusal.
  An official schema and the files it describes can disagree about the URI and
  both be right — MSPDI does.
- **What the shape does not model is reported, never silently written.**
  `LoadXml` puts an unknown element or attribute in `Problems` (with the path,
  for a child); `ToXml` does not write it; `SaveXml` does not see it.
- **`LoadXml` matches by local name** — `Find`/`FindAll` are how it reads — and
  a name that cannot be an element is refused where it is written, by the DOM.
- `Field.Bool` writes `true`/`false` and reads `true`/`false`/`1`/`0`; a number
  is read with a dot and never the desktop's comma.

### A record inside a record

Master–detail is **declared**, not assembled: a `Record` class is accepted
wherever a field is expected.

```js
class Quote extends Record {
    static Fields = {
        Customer: Field.Text({ required: true }),
        Lines:    Field.List(Line),               // write this, not Field.List(Field.Record(Line))
        Ship:     Field.Record(Address),          // starts at null
        Bill:     Field.Record(Address, { def: { City: "CABA" } }),
    };
}

const q = Quote.Load(File.LoadJson(path));        // lenient all the way down
q.Lines.push(new Line({ What: "Chapa", Price: "16500" }));
q.Ship = { Street: "Corrientes 1234" };           // one line, through the child's setters
q.Validate();     // ["Lines[2].Price: 0 at least, got -5", "Ship.City: 20 characters at most"]
File.SaveJson(path, q);                           // one object
```

- **A record field starts at `null` — absent, not empty**, which is what a file
  means by a key it does not have and what lets a shape contain itself. `def` is
  how a record that always has one says so: `{ def: {} }` empty, `{ def: { … } }`
  seeded. Never on a shape that contains itself.
- **A shape that contains itself needs a thunk**: inside a class body the class is
  not bound yet, so write `Children: Field.List(() => Node)`. `static get
  Fields()` is refused — it used to declare no fields at all, silently.
- **Naming a class in `static Fields` is a load-order dependency**, because the
  static field runs at declaration: `Lines: Field.List(Line)` needs `Line`'s file
  ahead of it in `project.btp`'s `sources`, the same way `extends` does, or it is
  `ReferenceError: Line is not defined` at the declaration. The thunk removes the
  dependency (`Field.List(() => Line)`) — but writing the order down is better
  than deferring it.
- `Serialize` writes one object, each child in **its own** `Naming` and keeping
  its own unknown keys. `Clone` is deep. `Validate` and `Problems` answer for the
  whole tree at once, with the path in front of each complaint, by **property**
  name.
- **A null entry in a list of records is refused** — a list has fewer entries, not
  absent ones — where a null in a `Field.List(Field.Text())` becomes `""`.
- `push` goes around the setter, as it always has: a plain object pushed into a
  list of records is answered by `Validate` (`Lines[1] is not a Line`), not when
  it goes in. Push a constructed record.
- A record that really holds itself cannot be serialised: JSON cannot say it, so
  it is refused with `<Class> contains itself`.

## Database and Table

A record over a table. `Database.Sqlite` is a **driver** in C; `Table` is the
portable half in `rad.js`.

```js
class Client extends Record {
    static Naming = "snake";                      // the SQL spelling, once
    static Fields = {
        Id:         Field.Int({ key: true }),     // the identity
        Name:       Field.Text({ required: true, max: 80 }),
        Balance:    Field.Decimal({ decimals: 2 }),
        PostalCode: Field.Text({ max: 8 }),       // column postal_code
    };
}

const db      = Database.Sqlite("data/sales.db");   // ":memory:" also works
const clients = db.Table("clients", Client);

const c = clients.Save(new Client({ Name: "Ana" }));  // INSERT; fills c.Id
c.Balance = "1500.50";
clients.Save(c);                                      // UPDATE, by the key
```

| On a table | |
|---|---|
| `Find(...key)` | one record or `null`; one value per key field, in declaration order |
| `All()` | every row, as records |
| `Where(sql, ...params)` | the filter is **SQL**; anything after it (`ORDER BY`, `LIMIT`) goes too |
| `Count([sql], ...params)` | a number, building no records |
| `Save(rec)` | `Insert` when the key is at its starting value, else `Update` |
| `Insert(rec)` | INSERT, and tells the record its new key |
| `Update(rec)` | UPDATE by key, **only the columns that changed** since it was read or written; **throws** when it matched no row |
| `Cursor([sql], ...params)` | a [`Cursor`](../reference/globals/Database.md): the rows a statement answers, counted, and read a window at a time |
| `Delete(rec)` | DELETE by key; throws when it matched no row |
| `Name`, `Shape`, `Connection` (ro) | |

| On a connection | |
|---|---|
| `Query(sql, [params])` | the rows a statement answers, as **plain objects** — for the report, the `GROUP BY`, the join that is not one shape |
| `Execute(sql, [params])` | **one** statement, answering `{ Changes, LastId }` |
| `Script(sql)` | several statements and **no parameters**: a schema, a migration |
| `Transaction(fn)` | everything in `fn` or nothing. **Nests**, through savepoints, so a function that wraps its own work in one is safe to call from inside another |
| `Columns(table)` | `[{ Name, Type, Required, Key }]` — what is really in the table, which is how a program checks that a record's shape still fits |
| `Tables()` | the tables and views, ordered. A method and not a property, since it asks the database every time |
| `Dialect` → object (ro) | `{ Placeholder, Quote, NewKey, KeyQuery, Page, Decimal, Types, AutoKey }` — **what differs per engine**, so the portable half above can build SQL without knowing which engine it is talking to |
| `Path`, `IsOpen` (ro), `Close()` | this driver's own |
| `Each(sql, [params], fn)` | the rows **one at a time**: `fn(row)` for each, as `Query` would have made it, never an array of all of them -- a report over a year, an export. `fn` returning `false` stops; the answer is how many rows were handed over. `Close()` is refused while it reads |
| `Cursor(sql, [params], [{ Window }])` | a [`Cursor`](../reference/globals/Database.md): the rows a statement answers, counted, and read a window at a time |

| On a cursor | |
|---|---|
| `Count` (ro) | how many rows, asked once until `Refresh()` |
| `Row(index)` | one row, from the window around it |
| `Rows(start, count)` | several, in one statement |
| `Each(fn)` | the rows **one at a time**: `fn(row)` for each, as `Query` would have made it, never an array of all of them -- a report over a year, an export. `fn` returning `false` stops; the answer is how many rows were handed over. `Close()` is refused while it reads |
| `Refresh()` | forgets the count and the window |
| `Window` (ro) | rows per window, 200 unless `{ Window }` said |

- **For many rows use a cursor, not `Query`**: `Query` builds every row in an
  array. A grid on demand is `Grid.Count = cur.Count` and
  `Grid_Data(row, col)` answering from `cur.Row(row)`; an export is
  `cur.Each(fn)`.
- **A cursor's statement must say `ORDER BY`** — `LIMIT`/`OFFSET` without one is
  undefined, and a cursor does not add one. Order by the key for big tables; an
  order by an expression re-sorts the table for every window.
- **Names in the language's order: `ORDER BY locale_key(name)`**, and
  `COLLATE LOCALE` to compare (`WHERE name < ? COLLATE LOCALE`). Plain
  `ORDER BY name` compares bytes and puts `Álvarez` after `Zapata`. Per
  statement only; neither can be indexed.

- **All five of sqlite's storage classes**: TEXT (`Field.Text`, `Enum`, `Date`,
  `Time`, `Decimal`), INTEGER (`Int`, `Bool`), REAL (`Number`), BLOB
  (`Field.Bytes`) and NULL. `Field.Record`/`Field.List` are still refused: a
  detail is its own table.
- **Values are bound, never interpolated.** There is no way to ask for anything
  else. Write `Where("name = ?", typed)`, never string concatenation.
- **A text is stored and read whole, a NUL character included.** SQL's own text
  functions stop at it: `length(note)` counts up to the first one, and
  `length(CAST(note AS BLOB))` counts the bytes. In a *statement* a NUL is refused.
- **A row is a file.** `Load` reads a row and `Serialize` writes one, so nothing
  converts values: a `Decimal` is stored as **text** (exact — a REAL would lose
  the cent), a boolean as sqlite's `0`/`1`, a date as `"YYYY-MM-DD"`.
- **A column the shape does not describe survives the round trip**, so saving a
  row does not empty a column this record says nothing about.
- **Reading is lenient**: a value today's rules refuse goes on `Problems` and
  costs that column only. Check `rec.Problems` right after a `Find` or a `Load`.
- **`Validate()` is the state; `Problems` is the report of one load.** Use
  `Validate()` for a Save button and for marking a field — `Problems` never
  clears, so validating with it refuses to save a record the user already fixed.
  Use `Problems` once, on opening, to say what the file lost. Want both? Say
  `rec.Problems.concat(rec.Validate())`.
- **`key: true` is on the shape, not the source.** An `int` key at 0 is a row
  never saved, which is how `Save` decides. A key the *program* chooses is never
  at 0 once filled, so `Save` would try to update a row that is not there — use
  `Insert` for that one.
- **The shape is checked against the table** on the first statement: a nested
  field, a missing column, a table that is not there, and a spelling that
  differs by more than case. `Code` against `code` is SQL's same identifier:
  the table reads the row as the shape spells it, so the common `Id`/`id`
  needs no `Naming`. `Naming` must match the columns otherwise: `snake` for
  `CustomerName` → `customer_name`; `as: "..."` for the one field the rule
  does not fit.
- **Write `balance TEXT` for a decimal column.** Never
  `NUMERIC`/`DECIMAL(12,2)`/`INTEGER`: those are *affinities* and sqlite turns
  `'19.90'` into the double `19.9`, losing the scale and the exactness. `Table`
  refuses a decimal field over any column whose affinity is not TEXT, on every
  statement until the table is put right.
- **sqlite cannot then order or total that column, and that is sqlite's
  limitation — do it in the program.** `ORDER BY balance` compares bytes
  (`'9.00'` after `'10.00'`) and `SUM(balance)` goes through a double. Load the
  rows and use `Decimal`'s own operators:
  `rows.sort((a, b) => a.Balance - b.Balance < 0 ? -1 : 1)` and
  `total = total + r.Balance`. This is the same thing text ordering needs
  anyway — see `Locale.Compare` below.
- **If an application's core is money, say so: sqlite may be the wrong engine.**
  A driver over one with a real `NUMERIC` maps the same field to a numeric column
  and every one of those statements works.
- **To order or filter a decimal in SQL, name the collation *in the statement*.**
  That works and keeps the file portable, because the schema stays plain `TEXT`:
  `ORDER BY money COLLATE DECIMAL`, `WHERE money > ? COLLATE DECIMAL`,
  `MIN(money COLLATE DECIMAL)`, and `decimal_sum(money)` for an exact total (a
  window function, so `OVER (ORDER BY id)` is a running total). Through a
  `Table`: `table.Where("money > ? COLLATE DECIMAL", "9.00")`.
- **What breaks compatibility is `COLLATE DECIMAL` in a `CREATE TABLE`**, not in
  a statement: every other client then fails with `no such collation sequence` on
  any `ORDER BY`, `MIN`, `MAX`, comparison or `CREATE INDEX` for that column.
  Never generate it; if a user asks for it, warn them in the same breath. The one
  thing per-statement collation cannot give is a useful index on that column.
- **A raw `Execute` binding a `Decimal` writes its exact text**, which is right
  for a TEXT column and becomes a double in a numeric one. A `Table` is the
  safe path.
- **Not built**: a detail saved with its master (a `Field.List` is refused). If one of those blocks the
  application you were asked for, that is an [ISSUE](https://github.com/getbintana/bintana/blob/main/docs/llm/issues.md).
- No lazy loading, no identity map, no session. A detail is loaded with its
  master or not at all.
- sqlite is optional at build time; without it `Database.Sqlite` says which
  package is missing.

## Database.Odbc

Every other server: SQL Server, MySQL/MariaDB, PostgreSQL, Firebird, an Access
file -- through the ODBC driver the machine has for it. What it answers **is a
`Connection`**, so `Table`, `Cursor` and a form's `Model` work on it as on
sqlite.

```js
const db = Database.Odbc("Driver={ODBC Driver 18 for SQL Server};" +
                         "Server=erp.internal;Database=Ventas;Encrypt=yes",
                         { User: "facturacion",
                           Password: Environment.Get("ERP_DB_PASSWORD") });
const invoices = db.Table("invoices", Invoice);   // the same Table
```

| | |
|---|---|
| `Query(sql, [params])` | the rows of the first result that has any, as **plain objects**; `[]` for a statement with none. Values are bound to `?`, never pasted: text, a number, a boolean, a `Decimal`, a `Bytes` or null |
| `Execute(sql, [params])` | **one** statement, answering `{ Changes }` -- the rows it touched, `-1` when the driver cannot say. An `UPDATE` that matched nothing is `0`, not an error |
| `Script(sql)` | several statements and **no parameters**, as the driver runs a batch: psqlODBC takes one, sqliteodbc refuses a second statement |
| `Each(sql, [params], fn)` | the rows **one at a time**: `fn(row)` for each, never an array of all of them. `fn` returning `false` stops; the answer is how many rows were handed over. `Close()` is refused while it reads |
| `Transaction(fn)` | everything in `fn` or nothing, and what `fn` returns. **Nests**, through savepoints in the engine's spelling. A throw rolls back and is rethrown |
| `Columns(table)` | what is really in the table, from the driver's catalogue: `Type` is the engine's own name for it, `Key` the position in the primary key (0 for none); `[]` when there is no such table |
| `Tables()` | the tables and views, ordered, each name once whatever schema it is in; the engine's own schemas are left out. A method, since it asks the driver's catalogue every time |
| `Dialect` → object (ro) | what differs per engine, from `Dbms`: `Placeholder`, `Quote`, `NewKey` (`"Returning"`, `"Output"`, `"Select"` with `KeyQuery`, or `"None"`), `Page`, `Decimal`, `Types` and `AutoKey` -- what `Table`, `Cursor` and `Model` read instead of assuming sqlite |
| `Dbms` → string (ro) | the engine, as the driver names it: `"PostgreSQL"`, `"SQLite"`, `"Microsoft SQL Server"`. Still answers after `Close` |
| `DbmsVersion` → string (ro) | the engine's version, as the driver writes it |
| `Driver` → string (ro) | the driver's own file name: `"psqlodbcw.so"`, `"msodbcsql18.dll"` |
| `IsOpen` → boolean (ro) | whether it still is. Was `Open`, a state named like the `Open()` other resources open with; `IsOpen` is the one word for it, as on a `SerialPort` and a `WebSocket` |
| `Close()` | let it go; twice is not an error |

- The connection string is **the driver's**, passed as written (`DSN=…` or
  `Driver={…};…`). Options are `User`, `Password`, `Timeout` and
  `StatementTimeout` (milliseconds) and nothing else. Never a dialog.
- A failure throws with `Code` (the SQLSTATE), `Native` and `Details`. **The
  message is in the desktop's language**: branch on `Code`.
- `Dialect` comes from `Dbms`. A new key: `RETURNING` on PostgreSQL, `OUTPUT
  INSERTED` on SQL Server, asked after the insert on MySQL and SQLite. `Cursor`
  is refused on SQL Server; `Model` creates a table only on PostgreSQL and
  SQLite -- elsewhere create it yourself and the `Model` uses it.
- psqlODBC drops a `timestamptz`'s offset; sqliteodbc answers every error as
  `HY000`. For a sqlite file use `Database.Sqlite`.
- The driver is the machine's (`odbcinst`, or the ODBC administrator on
  Windows); a Flatpak sees none. Optional at build time on Linux and macOS.
- A form's `Source` of `ventas.clientes` reads the table through a `.conn` too:
  `{ "kind": "odbc", "connection": "DSN=Ventas", "user": "billing",
  "password_env": "VENTAS_DB_PASSWORD" }` -- the password is read from that
  variable, never written in the file.

## Http

A native HTTP client over libsoup3. `Http.Client(opts)` holds its own session;
`Http.Get/Post/...` are shorthands on a shared default client.

```js
const c = Http.Client({ BaseUrl: "https://api.example.com/v1", Timeout: 60000 });
c.Get("/users", {}, (r) => Console.WriteLine(r.Body.ToText()), (e) => Console.WriteLine(e.Message));
const r = Http.GetWait("https://example.com/", { Timeout: 5000 });
```

| | |
|---|---|
| `Client([options])` | a client with its own session: `BaseUrl`, `Headers`, `Timeout` (ms, `0` waits forever for the callback verbs), `FollowRedirects` (default `true`), `Http1` (default `false`), `Language`, `UserAgent`, `Proxy`, `Auth`, `Cookies`, `IdleTimeout`, `MaxConns`, `MaxPerHost`, `MaxSize` (bytes an answer may hold in memory, 256 MiB unless asked). The options are an object — a bare URL is refused |
| `IdleTimeout` | ms a pooled connection idles before soup closes it (`0` is soup's own 60 s); soup counts seconds, so anything under one becomes one |
| `MaxConns`, `MaxPerHost` | constructor-only (`10`/`2` unless told): soup takes them once, so assigning later throws |
| `Request(method, url, [body], [options], onDone, [onError])` | any verb: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`; anything else is refused, in the blocking spelling too |
| `Auth` | `{ User, Password }`, Basic and preemptive; reads back `null` when none is set. An explicit `Authorization` header wins over it, and an explicit `Content-Type` header wins over the one the body's shape implies |
| `Get(url, [options], onDone, [onError])` | the ordinary read. **`{ SaveTo: path }` writes the answer to that file as it arrives**, one block in memory whatever its size: the record then has `Saved` (the path) and `Length` (the bytes written) and an empty `Body`, and nothing is left under any name if it does not finish. A 2xx goes to the file; anything else is answered into `Body` with no file made. `Progress(received, total, handle)` beside it is told how far it got, at most ten times a second and once at the end (`total` `-1` with no declared length), and **`Timeout` is then the silence allowed, not the length** -- a download that keeps arriving is never cut. `Request` takes the same, with any verb but `HEAD`. **`MaxSize`** (256 MiB unless asked, `0` no ceiling) is what `Body` may hold: past it the answer is `Kind: "TooLarge"` |
| `Post(url, body, [options], onDone, [onError])` | `body` is text, [`Bytes`](../reference/globals/Bytes.md), an object (canonical JSON, `application/json`) or a [`Multipart`](../reference/globals/Http.md#uploads) |
| `Put(url, body, [options], onDone, [onError])`, `Patch(…)` | with body, like `Post` |
| `Delete(url, [options], onDone, [onError])`, `Head(…)` | no body, like `Get` |
| `Stream(method, url, [body], [options], onLine, [onDone], [onError])` | the answer **as it arrives**: `onLine(line, handle)` once per text line, the newline stripped, blank lines included. Method-first like `Request`, so a `POST` whose answer comes in pieces needs no second name. **A line may be 1 MiB**: one that grows past it with no end ends the stream with `Kind: "TooLarge"`, and an answer that is not a 2xx is read into `Body` up to `MaxSize` |
| `RequestWait(method, url, [body], [options], [cancellable])` | the blocking spelling: answers with the record, **throws** on transport failure — and what it throws carries the same `Kind` and `Status` the callback would have been handed. A `Cancellable` last ends the flight when raised -- in a task, `this.Cancellable` is how `Stop` reaches it |
| `GetWait(url, [options], [cancellable])`, `PostWait(url, body, [options], [cancellable])` | same, per verb |
| `PutWait(url, body, [options], [cancellable])`, `PatchWait(…)` | same, with body |
| `DeleteWait(url, [options], [cancellable])`, `HeadWait(…)` | same, no body |
| `UserAgent` | sent as-is; `""` sends none — and some servers answer the nameless with an error |
| `Log` | `"none"` unless told: `"minimal"`, `"headers"` or `"body"` sends the traffic through `Logger` at `Debug` — so `Logger.Level = "Debug"` shows it and a `Handler` takes it; a `Wait`'s never reaches a `Handler`, since its context is private and its caller is blocked |
| `Cookies` | `false` unless told: `true` keeps a jar of the session's own, so a login answers the next request. A `Cookie` written in `Headers` is dropped, as `Authorization` is, by a redirect to another host or port, and by one from `https` to `http` |
| `SocketPath` | a Unix socket every connection goes to instead of the URL's host and port, or `""`: an `Http.Server` with a `SocketPath`, Docker's `/var/run/docker.sock`. The URL still names the request -- `"http://localhost/info"` -- and its host is sent in `Host:`; no proxy is asked. **Constructor-only**, as soup takes it; Unix only: the constructor refuses it on Windows |
| `Tls` | `{ Ca, Cert, ClientCert }`, or nothing. `Ca` is a **certificate to verify the server's against** — the company's own CA on an internal network, or the server's own file when it is self-signed, which is exactly the case the system store cannot reach and a per-program file can. `Cert` is **the server's certificate, pinned**: it must be byte for byte that one. `ClientCert` is the client's own certificate **and its private key** in one PEM, presented when the server asks for one (a file with no key is refused); it does not change what the server is trusted against. All three files are read where they are assigned, so a wrong path is a mistake on the next line rather than on the first internal request. **The system's store is still trusted**, and a server it already accepts never reaches the check at all — this is a second opinion, not a replacement |
| `new Multipart()` | a file upload as a value: `Field(name, value)` and `File(name, filename, body, [contentType])` (body is text or `Bytes`, `application/octet-stream` unless told), both answering the upload for chaining; `Length` counts the parts. Sent as the body of a `Post`/`Put`/`Patch`, which sets its own `Content-Type` with soup's boundary — an explicit one beside it is refused |
| `Part(index)` | one part read back: `{ Name, Filename, Type, Data }`, `Data` as `Bytes`. Past the end is refused |
| `Server([options])` | a listener of its own, for a static file server, a local API, a callback endpoint. Everything about it is on [`HttpServer`](../reference/globals/HttpServer.md) |

`onDone({ Status, Reason, Headers, Body, Url })` — `4xx/5xx` come here, it is an
answer. `Headers` keys are lower-cased. `Body` is always `Bytes` (`ToText()` is
strict UTF-8). `onError({ Message, Kind, Status })` — `Kind` is one of
`Timeout`, `Dns`, `Tls`, `Refused`, `Cancelled`, `Redirect`, `TooLarge`, `Error`.
Both callbacks are handed the request's own **handle as a second argument**,
so a form with more than one request in the air can tell whose answer arrived:
`Stop()` asks rather than undoes, and a cancelled request still answers a turn
later. The handle answers `Running`, `TimedOut`, `Url`, `Method` and `Stop()`
(cancelling calls `onError` with `Kind: "Cancelled"`). Over HTTP/2 -- most
`https://` servers -- libsoup notices a cancel only when the server next sends
something, so `Stop()` and `Timeout` end the request late, or never against a
server that does not answer; `{ Http1: true }` on the call or the client makes
them prompt ([cancelling over
HTTP/2](../reference/globals/Http.md#cancelling-over-http2)). Per-request `opts` carry
`Headers`, `Query: {k:v}` (appended escaped), `Body`, `ContentType`, `Timeout`,
`FollowRedirects`, `Auth`, `Http1`, `MaxSize`, `SaveTo`, `Progress` — and naming any of them is
what makes an object options rather than a JSON body. **`SaveTo: path` writes the
answer to that file as it arrives** (one block in memory whatever its size; the
record says `Saved` and `Length`, `Body` is empty, and a non-2xx is answered into
`Body` with no file made); `Progress(received, total, handle)` reports it at most
ten times a second and once at the end, and with `SaveTo` **`Timeout` is the
silence allowed, not the length** ([downloading to a
file](../reference/globals/Http.md#downloading-to-a-file)). **`MaxSize` is what
`Body` may hold**: 256 MiB unless asked (per request, or on the client), `0` for
none; past it -- a declared length before the body is read, anything else as it
arrives, decoded -- the answer is `Kind: "TooLarge"`. A `Stream` line may be 1
MiB, and one with no end past that is `TooLarge` too. A repeated response header keeps the last of
them, `Set-Cookie` included, which is what `Cookies: true` is for. A `Query`
value of `undefined` or `null` is not sent, and a header or query value that
cannot become text is refused by the call — not skipped with the conversion's
error left pending.

**`Tls` is for a server the system's store does not trust** — an internal one
signed by the company's own CA, or a self-signed device — and it is a client
option (`Http.Client({ Tls: { Ca: "certs/company-ca.pem" } })`) and a property,
never a per-request one. `Ca` is a certificate the server's chain must reach,
**with the host name checked against what was dialled**; `Cert` pins the server's
own certificate, byte for byte. Either may be given, or both, and either accepts.
Both files are read where they are assigned, so a wrong path throws on that line.
It only ever *widens* trust by a file the program named: a server the store
already accepts never reaches the check, and there is no accept-anything spelling.
**A client with a `Tls` resumes no TLS session** — a resumed handshake presents
no certificate, so nothing would be verified, and a server one client accepted
would then be reachable by every other client in the process. A refused handshake
is `onError` with `Kind: "Tls"`.

**`Stream` reads before EOF**, which is the difference: the other verbs answer
once, when the response is complete, and a feed that never completes is
therefore never read at all.

```js
this.feed = Http.Stream("GET", `${addr}/event`, { Timeout: 0 },
    (line) => { if (line.startsWith("data: ")) this.event(JSON.parse(line.slice(6))); },
    (res)  => this.ended(res),
    (err)  => this.failed(err));
this.feed.Stop();      // and the onError still arrives, a turn later
```

Five things it promises. The **end** is the usual `onDone`, with the usual
record — and an **empty `Body`**, since what already went out line by line is
not sent twice. Only a **2xx streams**: a `4xx`/`5xx` is an answer, so it
arrives whole in `onDone` with `onLine` never called, and a line arriving at
all therefore means the status was 2xx. `Timeout` is still the deadline for
the **whole flight** and not the gap between lines, so a feed meant to stay
open asks with `Timeout: 0` — but what arrived before a deadline or a `Stop()`
stays arrived, which is the part the buffered verbs cannot do. `Stop()` is
safe **from inside `onLine`**, which is where an application usually stops
following. And there is no `StreamWait`: a blocking spelling that calls back
per line while the loop is frozen is a contradiction. The framing is yours —
`data:` is one `startsWith` — and a body that is not valid UTF-8 ends the
flight through `onError` rather than arriving as mojibake, the same bargain
`Bytes.ToText()` makes. libsoup is optional at build time; without it `Http`
says which package is missing. `examples/http` (both ends in one console
program: a login kept in a cookie jar, every verb, a static file, against a
server of its own on loopback) and `examples/jokes` (a window on JokeAPI) are
the whole of it running.

## Http Server

Serving over the same transport, on the loop the application already runs.

```js
const srv = Http.Server({ Port: 0 });   // 0 is ephemeral: read it back
srv.Request = (req) => {
    if (req.Path === "/hi") req.Answer(200, "hola");
    else req.Answer(404, "nope");
};
srv.Start();
```

| | |
|---|---|
| `Server([options])` | `Port` (`8080` unless told, `0` ephemeral), `Host` (`"local"` loopback only, `"any"` is an explicit word), `SocketPath` (a Unix socket instead of `Host`/`Port`), `ServerName` (the `Server:` header, `""` for soup's own), `Tls`, `Allow`, `Auth`. The options are an object — a bare port is refused |
| `SocketPath` | a Unix socket path, or `""`. A server with one listens there instead of `Host`/`Port`, and `Url` reads `unix:<path>`; `Stop` removes the file. **A socket a crash left behind is cleared at `Start`**; one another server listens on, a file that is not a socket, and a path past the 107 bytes a socket can name are refused. An `Http.Client` with the same `SocketPath` talks to it. Unix only: `Start` refuses it on Windows. Set before `Start` |
| `Tls` | `{ Cert, Key, ClientCA, RequireClientCert }` files, or nothing: `https` when set, `null` when not. **Missing files fail at `Start`, naming them**. `ClientCA` validates client certificates and asks for one; `RequireClientCert` makes it mandatory, and needs a `ClientCA` |
| `Allow` | a list of **exact IPs or CIDR blocks**, or nothing (open). A refused remote gets `403` before the handler runs, and before `Auth` asks it for a password. Exact means exact: on a dual-stack `"any"` server, `::1` is not `127.0.0.1`; `127.0.0.0/8` matches any IPv4 loopback address |
| `Auth` | `{ Realm, Users }`: Basic over the whole server, `401` with the realm until the right password. Nothing set is open, and it reads back `null`. Like `Allow`, it takes effect at once |
| `MaxBody` | bytes of request body accepted. **1 MiB when nothing is said**, `0` for no limit; a declared `Content-Length` past it is answered `413` **with the body never read**, and a body that arrives without one (chunked) stops being kept once it passes the number and is refused the same way. The handler runs for neither. With `Auth`, a request without the password gets its `401` whatever its size, and its body is not kept. A `WebSocket` message is held to it too, as that socket's `MaxSize` |
| `req.Multipart()` | the upload parsed: a `Multipart` to read with `Part(index)` (or re-post). Refused on a plain body |
| `Request` | assign `(req) => …`. **Required before `Start` unless `WebSocket` is set**, and replaceable while running — even from inside the handler: the running one finishes its request and the next goes to the new one. **An `Upgrade: websocket` it leaves unanswered is offered to `WebSocket`**; any other request left unanswered is a `500` |
| `WebSocket` | assign `(socket) => …`: a `WebSocket` already open, for the upgrade path `/` (which matches every path). Set its `OnMessage`/`OnClosed` handlers here; **the handler itself is the open event**. `Request` is not required when this is set. **`Request` runs first**: answer (401, 404…) to refuse, or return without answering to hand the upgrade here |
| `WebSocketOrigin` | the only `Origin` a WebSocket handshake may come from; `""` (the default) accepts any. **Read at `Start`**; assigning it while running is refused |
| `WebSocketProtocols` | the subprotocols the server selects from; `[]` (the default) offers none. **Read at `Start`**; assigning it while running is refused |
| `WebSocketKeepalive` | seconds between keepalive pings, `0` (the default) off. Applies to connections made after the assignment |
| `Start()` | listens until `Stop`, whether or not the program keeps the object; throws naming the reason (a busy port says which one). A second `Start` is refused |
| `Stop()` | `true` while something was listening, `false` after — like signalling a reaped child. **From inside its own handler it waits for the handler**: `Answer` fills the message in and soup sends it when the handler returns, so `req.Answer(200, "bye"); srv.Stop();` answers first and disconnects after; so does an answer it gave late that is still being written. `Running` stays true until the deferred disconnect runs. **Another server's traffic never delays it**: a `Stop` from inside another server's handler disconnects at once |
| `Running`, `Port`, `Url` | `Port` is declared until `Start`, actual after; `Url` is `""` until then, and empty again after `Stop` |
| `Answer(status, [body], [options])` | `body` follows the client's rules — an object serialises as canonical JSON — and `opts` carries `Headers` and `ContentType`. **The second argument is always the body and the third always the options**. Answers `true`; **`false` for a held request that already ended** — the deadline answered first, or the server stopped — since answering after that is an ordinary outcome. **A client that closed its end is noticed only when the answer is written**, so `true` means handed to the connection, not read. A second `Answer` throws |
| `req.Method`, `req.Path`, `req.Query`, `req.Headers`, `req.Body`, `req.Remote` | `Headers` lower-cased and `Body` always `Bytes`, like the client's answers; `Query` repeats keep one; `Remote` is the IP |
| `Hold([timeout])` | **answer this request later**: asked inside the handler, it lets the handler return without the `500` an unanswered request gets, and hands back the request to `Answer` from a callback — a `Task`'s `Done`, an `Exec`'s exit, another `Http` reply. **Gives up after 30 s with `503`**; `timeout` is in milliseconds and `0` waits for ever. A held request the program lets go of unanswered is answered `500`, and one whose server stops ends there. Only inside the handler, once |
| second `Answer`, late `Answer` | a second is refused; a late one is refused unless the request was held, and on a held one that already ended (deadline, `Stop`) it answers `false`. A handler that returns without answering, and did not hold, gets a `500` |

A listening server counts like a watch: a console project that returned from
`main` with one running stays for its requests. Dropping it without `Stop`
disconnects. **A route that must ask something first holds the request**:
`const later = req.Hold()` in the handler, then `later.Answer(…)` from the
callback that has the data — never a `Wait`, which freezes the loop the server
answers on. A client that closed its end is not noticed until the answer is
written. `examples/http`'s `/files/` route is a static file
server in a dozen lines of handler; it carries no `".."` refusal because soup
normalizes dot-segments before the handler runs.

## AudioPlayer

Sound with no window: an alarm cue, a stream listened to, the audio half of
anything [`Video`](controls.md#video) shows. One playbin3 per player, with the
video branch switched off and never decoded — several may play at once.

```js
const cue = new AudioPlayer();
cue.Uri = "done.ogg";
cue.OnEnded = () => Console.WriteLine("ding");
cue.OnError = (msg) => Console.WriteLine(`no cue: ${msg}`);
cue.Play();
```

| | |
|---|---|
| `new AudioPlayer()` | a player of its own. Takes no arguments; everything below is assigned |
| `Uri` | what to play: a URI (`file://`, `http(s)://`, `rtsp://`) **or a plain local path**, which is turned into one. One property for both, so there is nothing to disagree. Setting it stops whatever was playing |
| `User` | RTSP digest identity, applied to the source the playbin builds. `""` for none |
| `Password` | the secret beside it. **Write-only**: it reads back `""` and is never serialised, so no `.form` carries it in clear text |
| `Latency` | ms the RTSP jitterbuffer may hold. Default `2000`, the source's own. Read when the source is built, so a change lands on the next `Play` from a stopped player |
| `Volume` | `0`…`1`. Default `1` |
| `Muted` | silence without touching `Volume`, so unmuting comes back to where it was |
| `Loop` | reseek instead of ending. A live stream cannot seek, so it ends anyway |
| `Buffering` (ro) | how full the buffer is, `0`…`100`. `100` is nothing to wait for — a local file never says otherwise — and less is a stream refilling, which **holds the sound while `Playing` stays true**. It is [`ProgressBar.Value`](../reference/widgets/ProgressBar.md)'s range, since that is where a form puts it |
| `Position` (ro) | seconds in, `0` when unknown — which includes playing live |
| `Duration` (ro) | seconds long, `-1` while unknown — which is always, on a live stream |
| `Playing` (ro) | whether it is going — what `Play` asked for, until `Pause`, `Stop`, the end or an error. **Not a sample of the pipeline**, which reads as stopped mid-loop and mid-rebuffer |
| `Seekable` (ro) | whether `Seek` has anything to work on. Answered once the stream is known, not when playing starts |
| `OnEnded` | assign `() => …`, called when it plays to the end; `null` takes it off. **Anything else is refused where it is assigned**, rather than silently never called |
| `OnError` | assign `(message, kind) => …`; the same rule. `kind` is `NotFound`, `NotAuthorized`, `Unreachable`, `Decode` or `Error`, as a `Video`'s is |
| `Play()` | plays, and replays from the top after it ended. **Refused with no `Uri`** |
| `Pause()` | holds the position |
| `Stop()` | parks it: back to no state, the position forgotten |
| `Seek(seconds)` | jumps there. **Refused on a stream that cannot seek**, naming it |

**A cue nobody keeps is still heard.** A playing player holds itself up, so
the shape a confirmation sound actually has works:

```js
function ding() {                        // nothing keeps the player
    const a = new AudioPlayer();
    a.Uri = "done.ogg";
    a.Play();
}
```

It is released at the end, at an error, or at `Pause`/`Stop` — so a paused
player is a deliberate hold that keeps nothing alive, and a console project
that returned from `main` with one playing stays for its end or its error
(with `Loop`, that is until something stops it). As with `Video`, `Play`
replays from the top after the end, setting `Uri` stops whatever was playing,
a stream that runs its buffer dry is held until it refills (`Buffering` says
how far along that is), and GStreamer is optional at build time — without it the constructor says which package is
missing.

**A console program has it too.** In a `main`, `AudioPlayer` and `Media` (its
elements and devices -- everything but the `Video` control) are the same, loaded
the first time the program touches either, so a tool can decode, convert and
play with no window; `examples/convert` is `ffmpeg -i in.flac out.mp3` written
that way. GStreamer lives in a part of the runtime of its own
(`bintana-media`, `bintana-gui-media`), and an installation may leave it out:
then the class still exists, `Media.Available` is `false`, and the constructor
says the media part is not installed and where it was looked for -- a packaged
application that plays nothing can ship without it.

## Others

A line to stdout is
[`Console.WriteLine(...)`](#console); the bare `print` this runtime started with
is gone, and calling it says so.

There is no `Promise`, no `window`, no `document`, no `fetch`, no `require`.
`Http` above is the one that speaks to a network; anything else still goes through
a child process (`Exec.Run(["curl", …])`), which is a choice you should say out loud
to whoever asked.
