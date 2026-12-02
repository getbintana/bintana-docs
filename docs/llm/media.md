# media — a media file into another format

`Transcode` turns one media file into another -- a sound file, a video, or one
picture of a video: `ffmpeg -i in.flac out.mp3`, as a call. It ships in the `media` library, reached the way any
library is:

```json
{ "name": "convert", "id": "io.github.you.Convert", "main": "Main", "uses": ["media"] }
```

```js
Transcode.Start("in.flac", "out.mp3", {
    Bitrate:    192,                                   // kbit/s, lossy formats only
    OnProgress: (at, total) => bar.Value = 100 * at / total,
    OnDone:     (r) => Console.WriteLine(`${r.Output}: ${r.Bytes} bytes in ${r.Seconds} s`),
    OnError:    (message) => Message.Error("{0}", message),
});
Transcode.Start("clip.mp4", "clip.webm", { Width: 640, VideoBitrate: 1500 });
Transcode.Start("clip.mp4", "thumb.png", { At: 12.5, Width: 320 });   // a thumbnail
```

Anything GStreamer reads goes in, and **the output's extension says what comes
out**: sound (`.mp3`, `.ogg`, `.opus`, `.flac`, `.wav`, `.m4a`), a video
(`.webm` -- VP8 and Opus --, `.mkv`, `.mp4` -- H.264, which needs an encoder
this machine may not have: `Encoder("mp4")` says), or **one picture** (`.png`,
`.jpg`), the frame at `At` seconds, which is how a list of videos gets its
thumbnails. A video keeps what the input has: a song into `.webm` is a WebM with
sound and no picture. Title, artist and album travel into a sound or video
file. It is built on the runtime's `Media` elements and nothing else, so it
works the same **in a window and in a `main`**: `examples/convert` is the
command-line tool, in a page of argument parsing.

**What is wrong before converting is thrown by `Start`**, before any file is
touched: an extension it does not write, a bitrate for a lossless format, an
input that is not there, an output that is (without `Overwrite`), an encoder
this machine lacks, a runtime without its media part (`Application.Parts()`
says why) -- and, since `Start` reads the input with
[`Probe.Media`](../reference/globals/Probe.md#media) first, an input that is not
media, has no sound for a sound file or no picture for a picture, or is
shorter than `At`. What it read is `Input`: the length a progress bar needs
from the start, the title, the cover. **What only converting shows arrives at
`OnError`** — a file damaged halfway, a full disk — and by then the
half-written output is gone: a muxer writes its index last, and a file without
one looks finished to whoever finds it. `Stop` deletes it too.

**`At` is a picture's, not a cut.** A conversion cannot start part way into
its input: the seek would come after the muxer has written its header, and the
file would be broken -- so `At` on anything but a `.png` or `.jpg` is refused.

**It does not block.** `Start` answers at once and the conversion runs on the
loop: a window stays responsive, and a `main` that returned keeps running until
`OnDone` or `OnError`.

## Transcode

| Member | |
|---|---|
| `Formats()` | the extensions an output may have -- sound (`mp3`, `ogg`, `opus`, `flac`, `wav`, `m4a`), video (`webm`, `mkv`, `mp4`) and one picture (`png`, `jpg`) -- whether or not this machine has their encoders; ask `Encoder` for that |
| `Encoder(extension)` | the GStreamer encoder this machine would use for an extension -- the picture's for a video or a picture (`"vp8enc"` for `"webm"`), the sound's for a sound file (`"lamemp3enc"` for `"mp3"`) -- or `null` when it has none of the ones that format takes, or the extension is not one of `Formats()`. A leading dot is accepted |
| `Start(input, output, [options])` | starts turning `input` into `output`, whose extension says what it is, and answers the running `Transcode`. `options`: `Bitrate` (the sound's, kbit/s, a lossy format only), `VideoBitrate` (kbit/s), `Width` (pixels across, the picture's shape kept), `At` (for a `.png` or `.jpg`, the second the frame is taken at; refused for anything else), `Overwrite` (write over an output that is there), `OnProgress(seconds, total)` about once a second, `OnDone({ Output, Bytes, Seconds })` once the file is complete, `OnError(message)` when it failed -- the half-written output is deleted then. **What is wrong before converting is thrown here**, before any file is touched: an extension it does not write, a bitrate for a lossless one, an input that is not there, not media, with no sound for a sound file or no picture for a picture, shorter than `At`, an output that is there (without `Overwrite`), an encoder this machine lacks, a runtime without its media part. A running conversion keeps a `main` going until it ends |
| `Input` | what the input is, as `Probe.Media` answered it before converting: its length (`Input.Duration`, the total a progress bar needs from the start), its streams, its title and cover. Read-only |
| `Output` | the file being written. Read-only |
| `Running` | whether it is still converting: from `Start` until `OnDone`, `OnError` or `Stop`. Read-only |
| `Stop()` | gives up: the conversion stops, the half-written output is deleted, and neither `OnDone` nor `OnError` is called. Nothing when it is not running |

### The options

| | |
|---|---|
| `Bitrate` | the sound's kbit/s, for `.mp3`, `.ogg`, `.opus`, `.m4a` and a video's sound; each encoder's default without it. Refused for `.flac`, `.wav` and a picture |
| `VideoBitrate` | the picture's kbit/s, for a video; 2000 without it |
| `Width` | pixels across, for a video or a picture; the shape is kept and the pixels made square |
| `At` | for a `.png` or `.jpg`: the second the frame is taken at, exactly -- not the keyframe before it. `0` without it |
| `Overwrite` | write over an output that is already there. Without it, one is refused |
| `OnProgress(seconds, total)` | about once a second, in seconds of the input |
| `OnDone({ Output, Bytes, Seconds })` | once the file is complete; `Seconds` is how long the conversion took |
| `OnError(message)` | it failed; the output is already deleted. Without one, the sentence goes to `Logger.Error` |
