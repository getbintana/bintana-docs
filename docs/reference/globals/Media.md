# Media

**GStreamer, element by element.** `Media.Element("filesrc")` builds one of
GStreamer's elements by the name `gst-inspect-1.0` prints; you add them to a
pipeline, link them, and set the pipeline playing. It is the road for what the
ready-made players do not cover: a recorder, a converter, a camera preview
that also records, a level meter, a thumbnail.

```js
const pipe = Media.Element("pipeline");
const mic  = pipe.Add(Media.Element("autoaudiosrc"));
const conv = pipe.Add(Media.Element("audioconvert"));
const enc  = pipe.Add(Media.Element("wavenc"));
const file = pipe.Add(Media.Element("filesink", { location: "take.wav" }));

mic.Link(conv).Link(enc).Link(file);
pipe.Bus.On("error", (message) => Console.WriteLine(message));
pipe.Bus.On("eos", () => pipe.State = "Null");
pipe.State = "Playing";
// ...later, to stop it with the file closed properly:
pipe.Eos();
```

It works **in a window and in a `main` alike**. It is the runtime's media part:
where that part is not installed, or the runtime was built without GStreamer,
`Media.Available` is `false` and every verb says so --
[`Runtime.Parts()`](Application.md#its-parts) says which.

## Every member

**Media**

| | | |
|---|---|---|
| `Available` | whether this build has GStreamer, and so whether `Element` can build anything | [what there is](#what-there-is) |
| `Devices([class])` | the cameras, microphones and speakers the desktop knows of now, each once: no argument answers those three kinds, and a class keeps to one -- `"Video/Source"`, `"Audio/Source"`, `"Audio/Sink"`, or another of GStreamer's | [devices](#devices) |
| `Element(type, [props])` | builds an element by its factory name (`rtspsrc`, `tee`, `wavenc`) and applies `props` through `Set`, property by property -- except one `gst-inspect-1.0` says can be set only at construction, which goes into the construction itself, the one place it is taken | [building a graph](#building-a-graph) |

**Element**

| | | |
|---|---|---|
| `Element.Add(child)` | puts a child into this bin or pipeline and answers the child, so a call chains into its own configuration | [building a graph](#building-a-graph) |
| `Element.Bus` → Bus or null | the bus of the pipeline this element is in -- a child answers its pipeline's, not the internal one `gst_element_get_bus` would -- and `null` for an element in no pipeline | [the bus](#the-bus) |
| `Element.Duration` → number | how long the stream is, in seconds, asked of the graph now | [running it](#running-it) |
| `Element.Eos()` | asks the graph to finish: the end-of-stream event reaches every sink, writers flush and close their file, and the bus answers `eos` when it is done | [running it](#running-it) |
| `Element.Get(name)` | the property in the spellings `Set` takes -- built from the class and not from GStreamer's serialised form, so caps answer as `video/x-raw, format=(string)RGB` and flags as `tcp+udp` | [properties](#properties) |
| `Element.Link(other, [from], [to])` | links this element to `other` and answers `other`, so a chain walks a graph | [building a graph](#building-a-graph) |
| `Element.On(signal, handler)` | subscribes to a GObject signal, named as `gst-inspect-1.0` prints it (`pad-added`, `source-setup`); the handler is called with the signal's arguments after the emitter, and `null` takes it off | [signals](#signals) |
| `Element.Pad(name)` | the named pad if it exists *now* -- `src`, `sink`, or a dynamic name like `stream_0` once it has appeared -- and `null` when it does not | [building a graph](#building-a-graph) |
| `Element.Position` → number | where the stream is, in seconds, asked of the graph now -- a progress bar's value beside `Duration` | [running it](#running-it) |
| `Element.Seek(seconds)` | moves the graph to that time, **exactly**: what was on its way is flushed, and the next buffer every sink gets is the one at `seconds`, not the keyframe before it -- which costs decoding from that keyframe, and is what a thumbnail at 10 s needs | [running it](#running-it) |
| `Element.Set(name, value)` | an element's property, by the name `gst-inspect-1.0` prints | [properties](#properties) |
| `Element.State` → string | which state was asked for | [running it](#running-it) |

**Pad**, **Bus**, **Device**

| | | |
|---|---|---|
| `Pad.Caps` → string | the caps this pad can take, as text (`video/x-raw, format=(string)RGB`), or `""` when there are none | [building a graph](#building-a-graph) |
| `Pad.Link(other)` | links this pad to an `Element` (a compatible pad is found for it, or requested from a template) or to another `Pad`, and answers the far pad | [building a graph](#building-a-graph) |
| `Pad.Name` → string | the pad's name | [building a graph](#building-a-graph) |
| `Bus.On(type, handler)` | one of ten messages, named as GStreamer spells them | [the bus](#the-bus) |
| `Device.Class` → string | GStreamer's class | [devices](#devices) |
| `Device.Element()` | a new source (or sink) element already pointed at this device -- `pipewiresrc`, `v4l2src`, `mfvideosrc`, `wasapi2src`, whichever the platform's provider makes -- to `Add` to a pipeline like any other | [devices](#devices) |
| `Device.Modes` → array | what it can produce, one object per format GStreamer reports | [devices](#devices) |
| `Device.Name` → string | what the desktop calls it | [devices](#devices) |
| `Device.Properties` → object | what its provider says about it (`device.path`, `device.api`, `is-default` ...), numbers, strings and booleans | [devices](#devices) |

## Which one is this

- **To play a file or a stream, a [`Video`](../widgets/Video.md) or an
  [`AudioPlayer`](AudioPlayer.md)**: one property, `Play()`, events. Reach for
  `Media` when the graph is yours to shape.
- **To convert a file, or take a thumbnail, `Transcode`** from the
  [`media` library](../../llm/media.md): the graph below, already built.
- **To ask what a file is, [`Probe.Media`](Probe.md#media)**: its length,
  streams, tags and cover, with nothing played.

## On a form

[`examples/recorder`](https://github.com/getbintana/bintana/tree/main/examples/recorder)
is the microphone to a WAV and back, with a level meter: elements built by
name, a chain of `Link`s, the bus, and `Eos` before the file is let go.
[`examples/camera`](https://github.com/getbintana/bintana/tree/main/examples/camera)
is a camera chosen from `Media.Devices`, shown in a `Video` with `Attach` while
the same pipeline records it.
[`examples/convert`](https://github.com/getbintana/bintana/tree/main/examples/convert)
is a `main`: `Transcode` from the command line.

## What there is

| | |
|---|---|
| `Available` | whether this build has GStreamer, and so whether `Element` can build anything. It says nothing about whether a *specific* element exists on the machine: that question is refused per name |

An element this machine has no plugin for is refused by `Element` itself,
naming it -- `Transcode` tries a list of encoders and takes the first that
builds, which is the pattern for a program that must run on more than one
machine.

## Building a graph

| | |
|---|---|
| `Element(type, [props])` | builds an element by its factory name (`rtspsrc`, `tee`, `wavenc`) and applies `props` through `Set`, property by property -- except one `gst-inspect-1.0` says can be set only at construction, which goes into the construction itself, the one place it is taken. A name this installation has no type for refuses instead of building nothing |
| `Element.Add(child)` | puts a child into this bin or pipeline and answers the child, so a call chains into its own configuration. A child added to a running pipeline follows it into its state -- the one thing `gst_bin_add` leaves to the caller -- and adding **unlinks the child's pads**, which is why `Add` comes before `Link` |
| `Element.Link(other, [from], [to])` | links this element to `other` and answers `other`, so a chain walks a graph: `src.Link(conv).Link(sink)`. With pad names, that pad on each side; without, whatever pads meet. Both must already be in one pipeline, and an element whose pads appear during playback (`rtspsrc`, `decodebin`) is linked from `On("pad-added")` instead. A `tee` needs a `queue` per branch or nothing ever finishes -- that is GStreamer's rule, said here because every graph meets it once |
| `Element.Pad(name)` | the named pad if it exists *now* -- `src`, `sink`, or a dynamic name like `stream_0` once it has appeared -- and `null` when it does not. What will appear is announced by `On("pad-added")` |
| `Pad.Name` → string | the pad's name: `src`, `sink`, or `stream_0` once it has appeared |
| `Pad.Caps` → string | the caps this pad can take, as text (`video/x-raw, format=(string)RGB`), or `""` when there are none. What is *flowing* is a different question, and is not carried yet |
| `Pad.Link(other)` | links this pad to an `Element` (a compatible pad is found for it, or requested from a template) or to another `Pad`, and answers the far pad. A failure says why: not in the same pipeline, both facing the same way, or formats that do not meet |

**`decodebin` has no source pad until it has read the file.** Its pads arrive
through the `pad-added` signal, one per stream, and each must be linked -- or
given a `fakesink` -- before data flows, or the whole graph stops:

```js
dec.On("pad-added", (pad) => {
    if (pad.Caps.startsWith("audio/")) pad.Link(conv.Pad("sink"));
    else pad.Link(pipe.Add(Media.Element("fakesink", { sync: false })).Pad("sink"));
});
dec.On("no-more-pads", () => Console.WriteLine("every stream is known"));
```

**A `queue` before each branch** when one source feeds two sinks (a `tee`,
or a demuxer's sound and picture): without it the first sink to hold a buffer
blocks the thread the second one waits on.

## Properties

| | |
|---|---|
| `Element.Set(name, value)` | an element's property, by the name `gst-inspect-1.0` prints. Booleans, numbers, strings, an enum's nick, flag names joined by `+`, `n/d` fractions and caps text are carried; anything else refuses with a sentence naming the property and what it takes, where gst-launch's own setter answers nothing at all |
| `Element.Get(name)` | the property in the spellings `Set` takes -- built from the class and not from GStreamer's serialised form, so caps answer as `video/x-raw, format=(string)RGB` and flags as `tcp+udp`. A property that holds an object refuses: this surface carries no such value |

A property is named as `gst-inspect-1.0` prints it. `Element(type, props)` is
the same as `Set` for each, except for the properties GStreamer takes only at
construction, which go there.

## Running it

| | |
|---|---|
| `Element.State` → string | which state was asked for: `"Null"`, `"Ready"`, `"Paused"` or `"Playing"` (any spelling on the way in). **The last asked, not what a query would answer** (the `Video.Playing` rule); what the pipeline actually did is read off the bus -- `state-changed`, `async-done` |
| `Element.Eos()` | asks the graph to finish: the end-of-stream event reaches every sink, writers flush and close their file, and the bus answers `eos` when it is done. A recorder stops with this and not with `"Null"` -- without it a muxer's header keeps its placeholder sizes (measured on wavenc) |
| `Element.Seek(seconds)` | moves the graph to that time, **exactly**: what was on its way is flushed, and the next buffer every sink gets is the one at `seconds`, not the keyframe before it -- which costs decoding from that keyframe, and is what a thumbnail at 10 s needs. Asked of the pipeline once it is `"Paused"` or `"Playing"` (the bus's `async-done` says a paused one is ready); a paused pipeline prerolls again at the new time and answers another `async-done`. Refused for a time that is negative, for a graph this element was not asked to make Paused or Playing, and for one that cannot seek -- a live source, or a muxer between the source and the sinks, which has written its header by then: a seek is for a graph that ends in what it shows, a thumbnail or a player of its own |
| `Element.Duration` → number | how long the stream is, in seconds, asked of the graph now: `-1` while it cannot say -- before the preroll, a live source, an MP3 whose length is only known once it is read. Read-only |
| `Element.Position` → number | where the stream is, in seconds, asked of the graph now -- a progress bar's value beside `Duration`. `-1` while it cannot say. Read-only |

**A `main` stays alive while a pipeline owes it an answer**: one asked
`Playing` until its end of stream or an error, and one asked `Paused` until it
has prerolled (its `async-done`). A pipeline paused *after* that is a
deliberate hold and keeps nothing alive.

**A thumbnail is a seek in a paused graph**: Paused, the bus's `async-done`,
`Seek`, the next `async-done`, Playing -- with `pngenc snapshot=true` the
stream ends after one frame:

```js
pipe.Bus.On("async-done", () => {
    if (!sought) { sought = true; pipe.Seek(12.5); return; }
    if (pipe.State !== "Playing") pipe.State = "Playing";
});
pipe.State = "Paused";
```

**A seek does not go through a muxer.** Once the graph has prerolled, a muxer
has written its header, and a flushing seek throws it away: a seek is for a
graph that ends in what it shows -- a picture, a player of your own -- not one
that writes a WebM or an MP4.

## The bus

| | |
|---|---|
| `Element.Bus` → Bus or null | the bus of the pipeline this element is in -- a child answers its pipeline's, not the internal one `gst_element_get_bus` would -- and `null` for an element in no pipeline |
| `Bus.On(type, handler)` | one of ten messages, named as GStreamer spells them: `error`, `warning` and `info` call `handler(message, kind)` with `kind` one of `NotFound`, `NotAuthorized`, `Unreachable`, `Decode`, `Error` -- the players' own words -- `eos`, `clock-lost` and `async-done` call `handler()`, `buffering` calls `handler(percent)`, `state-changed` calls `handler(name, state)`, and `element` calls `handler(name, fields)` for a plugin's own message: the `level` element posts `rms`, `peak` and `decay` in dB, an array per channel. `fields` is an object of numbers, strings, booleans and arrays of numbers; a field carrying anything else is left out. `tag` calls `handler(name, tags, scope)` when an element finds a file's or a stream's tags: `tags` by GStreamer's names (`title`, `artist`, `track-number`), as `Probe.Media`'s `Tags` are -- a picture and GStreamer's translated descriptions left out -- and `scope` `"Global"` or `"Stream"`, as the list says of itself. **They arrive more than once and mostly from a sink**: each element that passes the tags on may post them, a sink posts them scoped to its stream (a file's own title included), and a list grows as more is found -- keep the last value of each name. `null` takes it off. Handlers run on the main loop, and live as long as the pipeline does: while it plays, or while the program holds it |

The `level` element posts an `element` message per interval -- `rms`, `peak`
and `decay` in dB, one number per channel -- which is a VU meter;
`progressreport` posts `progress` with `current` and `total` in seconds, which
is a progress bar.

## Signals

| | |
|---|---|
| `Element.On(signal, handler)` | subscribes to a GObject signal, named as `gst-inspect-1.0` prints it (`pad-added`, `source-setup`); the handler is called with the signal's arguments after the emitter, and `null` takes it off. A signal that answers a value is refused, and the handler never runs inside the GStreamer callback: it is delivered on the main loop, with a reference on every element or pad it names. The subscription keeps the element for as long as its pipeline is kept -- playing, or held by the program -- and goes with it |

A signal with no arguments but its emitter, like `no-more-pads`, calls
`handler()`.

## Devices

| | |
|---|---|
| `Devices([class])` | the cameras, microphones and speakers the desktop knows of now, each once: no argument answers those three kinds, and a class keeps to one -- `"Video/Source"`, `"Audio/Source"`, `"Audio/Sink"`, or another of GStreamer's. Each answers `Name`, `Modes` and `Element()`, a source already pointed at it, so a camera is chosen by name on every platform GStreamer has a provider for (PipeWire or V4L2, Media Foundation, AVFoundation). It asks the system every time, tens of milliseconds, a couple of hundred for all three: ask on a button, not on a timer |
| `Device.Name` → string | what the desktop calls it: `"Integrated Camera"`, a headset's name |
| `Device.Class` → string | GStreamer's class: `"Video/Source"` for a camera, `"Audio/Source"` for a microphone, `"Audio/Sink"` for a speaker |
| `Device.Modes` → array | what it can produce, one object per format GStreamer reports: `Type` (`"video/x-raw"`, `"image/jpeg"`, `"audio/x-raw"`), the fields under their GStreamer names (`width`, `height`, `format`, `rate`, `channels`; a rate as a number, `30` or `7.5`; a list as an array, a range left out), and `Caps`, the same mode as text for a `capsfilter`. A camera usually lists one per size; a device that reports nothing answers `[]` |
| `Device.Properties` → object | what its provider says about it (`device.path`, `device.api`, `is-default` ...), numbers, strings and booleans. Provider- and platform-specific: for showing or logging, not for choosing |
| `Device.Element()` | a new source (or sink) element already pointed at this device -- `pipewiresrc`, `v4l2src`, `mfvideosrc`, `wasapi2src`, whichever the platform's provider makes -- to `Add` to a pipeline like any other. Each call makes another one |

## What goes wrong

- **The file is empty or broken after the program ended.** A writer stopped
  with `State = "Null"` never wrote its header's sizes: stop with `Eos()` and
  set `Null` in the `eos` handler.
- **Nothing happens and nothing is said.** A pad from `decodebin` nobody
  linked: link every stream, or give it a `fakesink`.
- **It hangs at the start.** Two sinks fed by one thread with no `queue`
  between: put one before each branch.
- **A seek is refused.** The pipeline was not asked `Paused` or `Playing`, the
  source is live, or a muxer is in the way.

## See also

[`Video`](../widgets/Video.md) · [`AudioPlayer`](AudioPlayer.md) ·
[`Probe`](Probe.md) · [`media` library](../../llm/media.md) ·
[`Runtime.Parts()`](Application.md#its-parts)
