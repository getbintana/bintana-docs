/*
 * tools/captures: writes the picture of each widget that
 * docs/reference/widgets/<Name>.md shows.
 *
 * One control at a time on a fixed canvas -- 480x320, the theme's paper colour,
 * the control centred and never stretched -- and `Capture()` of the canvas.
 * A fixed canvas is what keeps the reference's pictures at one scale: a button
 * and a calendar are different sizes, but their margin and their pixel density
 * are the same, which is what a tight crop to `Bounds()` was not.
 *
 * The samples are the configurations examples/factory presents, copied into
 * Widgets.js so the documentation does not depend on the gallery's layout or
 * on its Flow stretching a control to a column.
 *
 *   tools/captures.sh                # every widget
 *   tools/captures.sh Button TableView
 *
 * The files land in docs/reference/widgets/assets/<Name>.png. A control this
 * build cannot make (a `Terminal` without VTE, a `Video` without GStreamer)
 * is reported and skipped; the others still land, and the command exits 1.
 */
class CaptureForm extends Form {
    Form_Open() {
        this.out = Path.Join(Application.Directory, "../../docs/reference/widgets/assets");
        Directory.Make(this.out);

        const only = Application.Arguments.filter((a) => !a.startsWith("--"));
        this.specs = Widgets.filter((w) => !only.length || only.includes(w.name));
        this.at = 0;
        this.failures = 0;

        if (!this.specs.length) {
            Console.WriteLine("captures: no widget by that name");
            Application.Quit(2);
            return;
        }
        this.next();
    }

    next() {
        if (this.at >= this.specs.length) {
            Console.WriteLine(`captures: ${this.at} written, ${this.failures} failed`);
            Application.Quit(this.failures ? 1 : 0);
            return;
        }

        const spec = this.specs[this.at++];
        let stage = null;
        let widget = null;

        try {
            stage = new Panel();
            stage.Background = "#f7f7f4";
            stage.Resize(480, 320);
            Host.Add(stage);

            widget = spec.build();
            widget.HAlign = "Center";
            widget.VAlign = "Center";
            stage.Add(widget);
        } catch (e) {
            this.failures++;
            Console.WriteLine(`FAIL ${spec.name}: ${e.message}`);
            if (stage) stage.Delete();
            this.next();
            return;
        }

        /* One frame for the control to be allocated, then a canvas of its own
         * size plus 32 pixels on every side -- with a floor, because a button
         * on a 128x98 canvas is a postage stamp. The control is never resized:
         * it is measured, centred, and the paper is cut around it. */
        Timer.After(spec.delay || 300, () => {
            try {
                const box = widget.Bounds(stage);
                if (box.Width <= 0 || box.Height <= 0) {
                    throw new Error("the control has no size");
                }

                const width = Math.max(240, box.Width + 64);
                const height = Math.max(140, box.Height + 64);
                widget.HAlign = "Start";
                widget.VAlign = "Start";
                stage.Resize(width, height);
                widget.Move((width - box.Width) / 2, (height - box.Height) / 2);

                Timer.After(80, () => {
                    try {
                        const shot = stage.Capture();
                        File.SaveBytes(Path.Join(this.out, `${spec.name}.png`), shot);
                        Console.WriteLine(`${spec.name}: ${shot.Length} bytes, ${width}x${height}`);
                    } catch (e) {
                        this.failures++;
                        Console.WriteLine(`FAIL ${spec.name}: ${e.message}`);
                    }
                    stage.Delete();
                    Timer.After(20, () => this.next());
                });
            } catch (e) {
                this.failures++;
                Console.WriteLine(`FAIL ${spec.name}: ${e.message}`);
                stage.Delete();
                this.next();
            }
        });
    }
}
