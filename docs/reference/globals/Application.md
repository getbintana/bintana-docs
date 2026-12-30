# Application

The running program: what it is called, where its files are, and how it ends.
What the runtime answers about itself is [`Runtime`](Runtime.md), and what the
compiler answers about a text is [`Source`](Source.md).

## Every member

| | | |
|---|---|---|
| `ActiveForm()` | the form of the application's active window, or `null` when that window is not one of the program's forms (a `Message`, a dialog of another kind) | [the current form](#the-current-form) |
| `Arguments` | whatever followed the project directory on the command line, as an array | [the project](#the-project) |
| `CurrentForm()` | the form whose event handler is running, or `null` outside one (a timer callback, an action, a library function called later) | [the current form](#the-current-form) |
| `ConfigDirectory` | `~/.config/<id>`, **created at startup**: the application's configuration -- what a person chose, kept apart from what the application made. [`Settings`](Settings.md) writes there | [where its files are](#where-its-files-are) |
| `DataDirectory` | `~/.local/share/<id>`, **created at startup**: what the application makes and keeps -- a database, a saved document, a download -- as against what a person configured | [where its files are](#where-its-files-are) |
| `CacheDirectory` | `~/.cache/<id>`, **created at startup**: what the application can throw away and make again -- thumbnails, a downloaded copy, an index | [where its files are](#where-its-files-are) |
| `DecorationLayout` | how this desktop arranges a title bar — which buttons, and on which side | [asking about the machine](#asking-about-the-machine) |
| `Directory` | the project directory, absolute | [where its files are](#where-its-files-are) |
| `Executable` | the `bintana` binary that is running this, so a project can re-invoke it — which is how the IDE runs a project and how the test runner runs the suites | [where its files are](#where-its-files-are) |
| `HasCommand(name)` | whether that program is on the PATH | [asking about the machine](#asking-about-the-machine) |
| `HasIcon(name)` | whether that icon will actually **draw** something | [asking about the machine](#asking-about-the-machine) |
| `IconFolders` | folders of icons added to the theme after the project's own `icons/` and its libraries' | [asking about the machine](#asking-about-the-machine) |
| `Id` | from `project.btp`: the application's identity in reverse DNS — `io.github.you.App` | [the project](#the-project) |
| `Inhibit(reason, [what])` | keep the session from doing something while work runs — a backup, an export, a long download | [keeping the session awake](#keeping-the-session-awake) |
| `Icons([contains])` | every icon name available, sorted, narrowed by substring — what an icon picker is built from | [asking about the machine](#asking-about-the-machine) |
| `Name` | from `project.btp` | [the project](#the-project) |
| `OnError` | assign `(message, stack) => …` to take over uncaught errors — **two strings, not the `Error`** | [when something throws](#when-something-throws) |
| `OnSecondInstance` | assign `(args, directory) => …`: called in the **first** instance of a project that declares `"singleInstance": true` when it is started again | [a second run](#a-second-run) |
| `Quit(code)` | quit with that exit status | [ending](#ending) |
| `Theme` | `"dark"` or `"light"` to draw the whole application in that variant of the theme whatever the desktop prefers, `""` (the default) to follow it | [light or dark](#light-or-dark) |
| `Version` | what the **project** calls its release | [the project](#the-project) |

## The project

| | |
|---|---|
| `Name` | from `project.btp` |
| `Id` | from `project.btp`: the application's identity in reverse DNS — `io.github.you.App`. **Every project that runs declares one**, and a project without one, or with one that is not an application id, does not start. It is **one name in five places**: the window's own class (the runtime hands it to `GtkApplication` for Wayland and to the program name for X11's `WM_CLASS`), the `<id>` of the project's metainfo, the Flatpak app id, on Windows the process's AppUserModelID -- what the taskbar groups by and what a toast belongs to -- and the name of `ConfigDirectory`, `DataDirectory` and `CacheDirectory`. **Changing it leaves those folders behind** under the old name: nothing moves them |
| `Version` | what the **project** calls its release; `""` when it declares none. **`Runtime.Version` is the runtime's** and is not this — showing the wrong one is what an About box does until it knows the difference |
| `Arguments` | whatever followed the project directory on the command line, as an array |

## The current form

| | |
|---|---|
| `CurrentForm()` | the form whose event handler is running, or `null` outside one (a timer callback, an action, a library function called later). It is the form `this` would be in a handler, without needing `this`; a component's handler answers with the form that hosts it. A closed form is `null`. Under a project with a `main` it is always `null` |
| `ActiveForm()` | the form of the application's active window, or `null` when that window is not one of the program's forms (a `Message`, a dialog of another kind). It is what a timer callback has when it wants the window a person was last looking at: **the application's last focused window, which stays so while another application is in front** -- whether the person is looking at it now is that form's `Focused`. A project with a `main` has no window, so it is always `null` |

A handler's `this` is its form. `CurrentForm()` is the same answer for code that
has no `this` — a library call, a `Toast`, a helper function — and it is `null`
outside an event. **`Form_Open` counts**: the form exists before its window is
presented, which is exactly the moment when asking for the active window would
name the previous one. A component's handler answers with the form that hosts
it.

`ActiveForm()` is for a timer callback or a library that runs outside a
handler: it is the form of the application's active window. The active window
may be a `Message` or a dialog of another kind, in which case there is no form
to answer and it is `null`. It is the application's *last focused* window, and
**another program in front does not change it**: whether the person is looking
at that form now is its `Focused`, which is what to ask before sending a
[`Notification`](Notification.md).

[`Toast`](Toast.md) uses `CurrentForm()` first and `ActiveForm()` second, so a
message shown from a button and one shown from a timer land in the same window
without the caller naming it.

## Where its files are

| | |
|---|---|
| `Directory` | the project directory, absolute. What a relative path in a project resolves against — an image a report draws, a document a viewer opens, a data file that ships with the application |
| `ConfigDirectory` | `~/.config/<id>`, **created at startup**: the application's configuration -- what a person chose, kept apart from what the application made. [`Settings`](Settings.md) writes there. On Windows it is `%LOCALAPPDATA%\<id>`, the same folder as `DataDirectory`, which is what GLib answers for both. Nothing of yours should go in the project directory, which is a thing people hand to each other |
| `DataDirectory` | `~/.local/share/<id>`, **created at startup**: what the application makes and keeps -- a database, a saved document, a download -- as against what a person configured. On Windows `%LOCALAPPDATA%\<id>`, local and not roaming, since a database copied around with a profile is a database that breaks; in a Flatpak, the sandbox's own |
| `CacheDirectory` | `~/.cache/<id>`, **created at startup**: what the application can throw away and make again -- thumbnails, a downloaded copy, an index. A backup skips it and a person short of space deletes it, so nothing that cannot be rebuilt goes here. On Windows `%LOCALAPPDATA%\<id>\Cache`, inside the application's own folder |
| `Executable` | the `bintana` binary that is running this, so a project can re-invoke it — which is how the IDE runs a project and how the test runner runs the suites |

## Asking about the machine

| | |
|---|---|
| `HasIcon(name)` | whether that icon will actually **draw** something. Not whether the theme claims it: an icon that cannot be rasterised here is the same nothing as one that is missing |
| `Icons([contains])` | every icon name available, sorted, narrowed by substring — what an icon picker is built from |
| `IconFolders` | folders of icons added to the theme after the project's own `icons/` and its libraries'. **Assigning replaces the list** — the folders assigned before are taken out — and a relative folder is the project's. What a program that shows another project's forms needs to draw that project's icons. Default `[]` |
| `HasCommand(name)` | whether that program is on the PATH. **The question that does not need an exception**, since [`Exec`](Exec.md) throws when the program is not there |
| `DecorationLayout` | how this desktop arranges a title bar — which buttons, and on which side. What a drawn title bar reads to look like the real one |

## When something throws

| | |
|---|---|
| `OnError` | assign `(message, stack) => …` to take over uncaught errors — **two strings, not the `Error`**. Without it an uncaught error goes to the terminal and to a window of the runtime's own; with it, to the handler instead. An error raised inside the handler reaches only the terminal. `null` until assigned |

For an application that wants to log them, show them, or keep going. A test
suite assigns it to fail loudly; the IDE assigns it to put the error in its log
with a link to the line.

**Two strings, and not the `Error`.** The name does not cross, so a `TypeError`
and a `RangeError` arrive the same, and there is nothing to re-throw. It is
enough to log and enough to show, which is what it is for; a handler that needs
to know *which* failure it was has to catch it where it is raised, since
matching on the message is the shape this language refuses elsewhere.

## A second run

| | |
|---|---|
| `OnSecondInstance` | assign `(args, directory) => …`: called in the **first** instance of a project that declares `"singleInstance": true` when it is started again. `args` is what followed the project directory on the second command line, as `Arguments` is, and `directory` is where that run was started. The second process then exits `0`, and **the first's window is brought forward after the handler returns**, whether or not one was assigned. On Windows a local mutex and a named pipe carry the same message, so no session bus is needed. `null` until assigned |

The second process does nothing else: it hands those two over and exits `0`, with no
window of its own, and **the first instance's window is brought forward after your
handler returns** whether or not you assigned one. So opening the file the second run
named is the handler's whole job, and raising the window is not.

```js
Application.OnSecondInstance = (args, directory) => {
    for (const path of args)
        this.Open(path.startsWith("/") ? path : Path.Join(directory, path));
};
```

**A second run that comes early waits.** Several files opened together start several
copies at once: the ones that reach the first while it is still loading are kept and
told in order once the startup form's `Form_Open` is over, so that is where to assign
the handler. One that comes while the first is closing is the only instance left, and
opens as any first run does.

`Path.Join(directory, "/etc/x")` is `directory/etc/x`, **not** `/etc/x`, so an absolute
path has to be told apart first, as above; and `Path.Absolute` resolves against the
*first* instance's working directory, which is not where the second run was typed.

**The `"id"` in `project.btp` is the name the instances find each other by**, on
the session bus — and every project that runs declares one, so there is nothing
more to add. **Without a session bus** (a bare container, a CI run)
there is nothing to find, so every run is its own instance, as every project always
was. A handler that throws is reported like any other handler and the window still
comes forward.

## Keeping the session awake

```js
const hold = Application.Inhibit("Backing up 3 GB", ["Suspend", "Logout"]);
if (!hold.Active) Message.Warning("The machine may suspend during the backup.");
// ... when it is done, or failed:
hold.Release();
```

| | |
|---|---|
| `Inhibit(reason, [what])` | keep the session from doing something while work runs — a backup, an export, a long download. `what` is any of `"Suspend"`, `"Idle"` (the screen blanking), `"Logout"`, `"Switch"` (switching user), and `["Suspend"]` when left out; `reason` is what the desktop shows the user. Answers `{ Active, By, Release() }`: **`Active` says whether this machine agreed**, and `false` is an answer, never a throw — a console project, or a platform that cannot hold all of `what` (macOS holds only `"Logout"`, Windows has no `"Switch"`), asks nothing and answers `false`. `By` is `"Portal"` on Linux, `"PowerRequest"` on Windows, `"AppKit"` on macOS, `""` when not active. **On Linux the portal's refusal is not visible**: `Active` is *asked*, and a desktop whose portal has no Inhibit (XFCE's, by default) refuses it silently. `Release()` lets go, and twice is harmless; quitting releases everything |
| `.Active` | **whether this machine agreed**. `false` is an answer, never a throw: a console project asks nothing, and neither does a platform that cannot hold all of `what` |
| `.By` | who was asked: `"Portal"` on Linux, `"PowerRequest"` on Windows, `"AppKit"` on macOS; `""` when not active |
| `.Release()` | let go. Twice is harmless, and quitting releases everything |

**GTK does the asking**, and what it can hold depends on the platform:

| platform | asks | holds |
|---|---|---|
| Linux, Flatpak or not | the Inhibit portal | whatever the desktop's portal backend implements |
| Windows | `PowerSetRequest` | `Suspend`, `Idle`, `Logout` — not `Switch` |
| macOS | the application's own termination | `Logout` only |

**On Linux, `Active` means *asked*, not *agreed*.** GTK answers before the
portal does, and a desktop whose portal backend cannot inhibit refuses
silently: `xdg-desktop-portal-gtk` inhibits through GNOME's session manager,
and elsewhere only `Idle`, through `org.freedesktop.ScreenSaver` if anything
owns it — on a default XFCE nothing does. Asking logind and the desktop's
power manager directly is planned.

## Light or dark

| | |
|---|---|
| `Theme` | `"dark"` or `"light"` to draw the whole application in that variant of the theme whatever the desktop prefers, `""` (the default) to follow it. Assignable at any time: open windows follow, a `Form` raises `ThemeChange` and `Dark` answers the new ground. `""` puts back what the desktop said. **The program outranks `--theme`**, which sets the starting value; a word that is not one of the three is refused. A theme forced with the `GTK_THEME` variable (`Adwaita:dark`) is beyond it. On Windows `""` follows the system's *app mode* (Settings → Personalization → Colors), live, which GTK alone does not |

```js
// a setting the person chose, applied before the first window is drawn
Application.Theme = Settings.Get("theme", "");   // "", "light" or "dark"
```

A form hears the change as it hears the desktop's — `ThemeChange`, raised once
the window has drawn a frame in the new colours, so `Dark` read in the handler is
the new ground — and every control's `Dark` follows. It is the variant of the
*same* theme: what a program wants when a person picks *Dark* in its own
preferences, and not a way to load another theme.

## Ending

| | |
|---|---|
| `Quit(code)` | quit with that exit status. `0` is *it worked*, and a console tool that answers a question answers with this. A `code` that is not a number is **refused** — `Quit("fail")` used to exit `0`, which a runner reads as success; `Quit()` is `0`. **An uncaught error makes a `main` project exit `1` unless `Quit` said otherwise** — a traceback that leaves the status at `0` is a failure a runner reads as success too |

A window closing does not end a program by itself: what ends it is the last
window going and the main loop running out, or this.

## With no display

A `main` project and a `Task`'s thread have no desktop to ask, and the members
that ask it are there anyway, answering what no display means:
`Inhibit(…)` is `{ Active: false, By: "" }` with a `Release()` that does nothing,
`HasIcon(name)` is `false`, `Icons()` is `[]`, `DecorationLayout` is `""`,
`Theme` and `IconFolders` keep what is assigned and change nothing, and
`OnSecondInstance` holds a function that is never called. Their arguments are
checked the same as in a window -- a mistake shows up in a console tool too.

## What goes wrong

- **An About box shows the runtime's version.** `Runtime.Version` is not
  `Version`.
- **A relative path found nothing.** It resolved against the *working directory*,
  which is where the program was started from; `Path.Join(Application.Directory,
  …)` is what a project's own file wants.
- **Settings ended up in the project.** `ConfigDirectory`.
- **A cache of thumbnails or downloads is backed up with the data.** `CacheDirectory`: what can be made again goes there, and a person short of space deletes it whole.
- **A database, or a document the program keeps, ended up in the project or
  among the settings.** `DataDirectory`: what the application makes goes there,
  what a person chose in `ConfigDirectory`.
- **The settings of an earlier version are gone.** `ConfigDirectory` was
  `~/.config/bintana/<name>`; it is `~/.config/<id>` now, and nothing was moved.
- **The settings are gone after the id changed.** The folders are named by the id, and a new one starts with none of what the old one kept; Project settings says so under the field, and nothing moves them.
- **The program will not start: `declares no "id"`.** Every project with a
  `startup` or a `main` names itself in `project.btp`
  (`"id": "io.github.you.App"`); only a library needs none.
- **An icon is missing on one machine.** Ask `HasIcon`, and keep a fallback —
  the icon theme is the user's, not the application's.
- **`Exec` threw on a machine without the tool.** `HasCommand` first.
- **The laptop suspended in the middle of a backup.** Nothing said `Inhibit`;
  and where it was said, `Active` was `false`, or it was Linux with a portal
  that refuses quietly — see [keeping the session awake](#keeping-the-session-awake).

## See also

[`Environment`](Environment.md) · [`Settings`](Settings.md) ·
[`Exec`](Exec.md) · [`File`](File.md) ·
[`Runtime`](Runtime.md), for the runtime the program runs on ·
[`Source`](Source.md), for what the compiler says about a text
