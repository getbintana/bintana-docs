# Widget pictures

The picture at the top of each `docs/reference/widgets/<Name>.md` is made here,
one control at a time, by the runtime itself: the widget is put on a panel and
`Capture()` returns its pixels. No screen capture, no window manager and no
crop coordinates.

```sh
# from the repository root, with a built runtime
BINTANA=../bintana/build/bintana tools/captures.sh

# or only some of them
BINTANA=../bintana/build/bintana tools/captures.sh Button TableView
```

The files are written to `docs/reference/widgets/assets/<Name>.png` and are
committed. The command needs `xvfb-run` and a display-less X server; it sets
`LANG=C.UTF-8` so the examples are in the same language as the reference.

## The picture

The canvas is the control's real size plus a 32-pixel margin, with a floor of
240x140 so a button is not a postage stamp. The control is **centred and never
stretched**: the picture keeps the scale the desktop gave it, and the margin is
the same in every page. The background is `#f7f7f4`, the site's paper colour.

`Widgets.js` holds one sample per concrete widget. The configurations are the
ones `examples/factory` presents -- the gallery is where a control's states are
chosen -- but the layout is this project's, so a change to the gallery's `Flow`
does not move the reference's pictures. The base classes (`Widget`, `Container`,
`Control`, `Editor`, `Form`) and `Component` have no picture: a picture of a
class that cannot be placed would be a picture of something else.

Adding a widget is one entry in `Widgets.js` and one line in its page:

```md
![The Name control](assets/Name.png)
```

The image goes after the page's introduction and before its first `##` section.
