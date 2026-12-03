/*
 * The sample each reference page shows, one per concrete widget.
 *
 * The configurations are the ones examples/factory presents -- the gallery is
 * where a control's states are chosen, and this file keeps the picture of the
 * page in step with it without making the docs depend on the gallery's layout.
 * A base class (`Widget`, `Container`, `Control`, `Editor`, `Form`) and
 * `Component` are not here: a picture of a class that cannot be placed would
 * be a picture of something else.
 */

/* A page for a Notebook or a Switcher. */
function capPage(n) {
    const p = new Panel();
    p.Arrangement = "Horizontal";
    const l = new Label();
    l.Text = `Page ${n}`;
    l.Alignment = "Center";
    l.HAlign = "Fill";
    l.VAlign = "Center";
    l.HExpand = true;
    l.VExpand = true;
    p.Add(l);
    return p;
}

/* A row of cells for the layouts that want several. */
function capCells(n) {
    const box = new Panel();
    box.Arrangement = "Horizontal";
    box.Spacing = 8;
    for (let i = 1; i <= n; i++) {
        const l = new Label();
        l.Text = `${i}`;
        l.Alignment = "Center";
        l.Style = "frame";
        l.Width = 40;
        l.Height = 30;
        box.Add(l);
    }
    return box;
}

/* A RowList row: a caption on the left, a control on the right. */
function capSetting(text, control) {
    const row = new Panel();
    row.Arrangement = "Horizontal";
    row.Spacing = 12;
    row.Margin = 6;

    const l = new Label();
    l.Text = text;
    l.HAlign = "Fill";
    l.HExpand = true;
    l.VAlign = "Center";
    row.Add(l);

    control.VAlign = "Center";
    row.Add(control);
    return row;
}

const Widgets = [

    { name: "AspectFrame", build() {
        const a = new AspectFrame();
        a.Ratio = "16:9";
        a.Width = 320;
        a.Height = 180;
        const p = new Panel();
        p.Arrangement = "Horizontal";
        p.Style = "frame";
        const l = new Label();
        l.Text = "16:9";
        l.Alignment = "Center";
        l.HAlign = "Fill";
        l.VAlign = "Center";
        l.HExpand = true;
        l.VExpand = true;
        p.Add(l);
        a.Add(p);
        return a;
    }},

    { name: "Button", build() {
        const b = new Button();
        b.Text = "Save";
        b.Style = "suggested-action";
        b.Width = 120;
        b.Height = 36;
        return b;
    }},

    { name: "Calendar", build() {
        const c = new Calendar();
        c.Mark(Day.Today);
        return c;
    }},

    { name: "CheckButton", build() {
        const c = new CheckButton();
        c.Text = "Checked";
        c.Active = true;
        return c;
    }},

    { name: "ColorButton", build() {
        const c = new ColorButton();
        c.Value = "#3584e4";
        return c;
    }},

    { name: "ComboBox", build() {
        const c = new ComboBox();
        c.Items = ["Low", "Medium", "High"];
        c.Index = 1;
        return c;
    }},

    { name: "DatePicker", build() {
        const d = new DatePicker();
        d.Value = Day.Today;
        return d;
    }},

    { name: "DecimalBox", build() {
        const d = new DecimalBox();
        d.Value = 74.25;
        return d;
    }},

    { name: "DrawingArea", build() {
        const a = new DrawingArea();
        a.Width = 320;
        a.Height = 170;
        a.On("Draw", (p, width, height) => {
            p.Color = "#1c71d8";
            p.Rectangle(12, 12, width - 24, height - 24);
            p.Fill();

            p.Color = "#f6f5f4";
            for (let i = 0; i < 5; i++) {
                const tall = 20 + i * 16;
                p.Rectangle(30 + i * 52, height - 24 - tall, 34, tall);
                p.Fill();
            }
            p.Text("a DrawingArea", 30, 22);
        });
        return a;
    }},

    { name: "Expander", build() {
        const e = new Expander();
        e.Text = "Fold me";
        e.Expanded = true;
        const l = new Label();
        l.Text = "What is under the fold";
        l.Margin = 8;
        e.Add(l);
        return e;
    }},

    { name: "Flow", build() {
        const f = new Flow();
        f.Width = 320;
        f.Height = 120;
        f.MinPerLine = 2;
        f.MaxPerLine = 4;
        f.RowSpacing = 6;
        f.ColumnSpacing = 6;
        for (let i = 1; i <= 8; i++) {
            const l = new Label();
            l.Text = `${i}`;
            l.Alignment = "Center";
            l.Style = "frame";
            l.Width = 40;
            l.Height = 30;
            f.Add(l);
        }
        return f;
    }},

    { name: "FontButton", build() {
        return new FontButton();
    }},

    { name: "Frame", build() {
        const f = new Frame();
        f.Text = "A frame";
        const l = new Label();
        l.Text = "A panel with a title";
        l.Margin = 8;
        f.Add(l);
        return f;
    }},

    { name: "Grid", build() {
        const g = new Grid();
        g.Columns = 3;
        g.ColumnSpacing = 8;
        g.RowSpacing = 4;
        for (let i = 1; i <= 9; i++) {
            const l = new Label();
            l.Text = `${i}`;
            l.Alignment = "Center";
            l.Style = "frame";
            l.Width = 40;
            l.Height = 30;
            g.Add(l);
        }
        return g;
    }},

    { name: "Image", build() {
        const i = new Image();
        i.Icon = "face-smile-symbolic";
        return i;
    }},

    { name: "Label", build() {
        const l = new Label();
        l.Text = "Words a click cannot change";
        return l;
    }},

    { name: "LevelBar", build() {
        const b = new LevelBar();
        b.Value = 0.62;
        b.Width = 240;
        return b;
    }},

    { name: "LinkButton", build() {
        const l = new LinkButton();
        l.Text = "bintana on GitHub";
        l.Uri = "https://github.com/getbintana/bintana";
        return l;
    }},

    { name: "ListBox", build() {
        const l = new ListBox();
        l.Width = 200;
        l.Items = ["First", "Second", "Third"];
        l.Index = 1;
        return l;
    }},

    { name: "Notebook", build() {
        const n = new Notebook();
        n.Width = 380;
        n.Height = 170;
        for (let i = 1; i <= 2; i++) {
            const tab = new Label();
            tab.Text = `Page ${i}`;
            n.Append(capPage(i), tab);
        }
        return n;
    }},

    { name: "Overlay", build() {
        const o = new Overlay();
        o.Width = 320;
        o.Height = 150;
        const base = new Panel();
        base.Arrangement = "Horizontal";
        base.Style = "frame";
        const under = new Label();
        under.Text = "the page behind";
        under.Alignment = "Center";
        under.HAlign = "Fill";
        under.VAlign = "Center";
        under.HExpand = true;
        under.VExpand = true;
        base.Add(under);

        const chip = new Label();
        chip.Text = "a floating layer";
        chip.Style = "osd";
        chip.HAlign = "Center";
        chip.VAlign = "Center";
        o.Add(base);
        o.Add(chip);
        return o;
    }},

    { name: "Panel", build() {
        return capCells(3);
    }},

    { name: "Picture", build() {
        const p = new Picture();
        p.File = Path.Join(Application.Directory, "sample.png");
        p.Width = 300;
        p.Height = 170;
        return p;
    }},

    { name: "ProgressBar", build() {
        const p = new ProgressBar();
        p.ShowText = true;
        p.Value = 42;
        p.Text = "42%";
        p.Width = 240;
        return p;
    }},

    { name: "RowList", build() {
        const list = new RowList();
        list.Width = 300;
        list.Height = 180;

        const sw = new Switch();
        list.Add(capSetting("Notifications", sw));

        const sl = new Slider();
        sl.Min = 0;
        sl.Max = 100;
        sl.Value = 40;
        sl.Width = 120;
        list.Add(capSetting("Volume", sl));

        const ck = new CheckButton();
        list.Add(capSetting("Spell check", ck));

        const sp = new SpinBox();
        sp.Min = 1;
        sp.Max = 60;
        sp.Value = 15;
        list.Add(capSetting("Minutes", sp));
        return list;
    }},

    { name: "Scroller", build() {
        const s = new Scroller();
        s.Arrangement = "Vertical";
        s.Width = 280;
        s.Height = 140;
        const lines = new Panel();
        lines.Arrangement = "Vertical";
        lines.HExpand = true;
        for (let i = 1; i <= 15; i++) {
            const l = new Label();
            l.Text = `line ${i}`;
            lines.Add(l);
        }
        s.Add(lines);
        return s;
    }},

    { name: "Separator", build() {
        const s = new Separator();
        s.Width = 240;
        s.Height = 2;
        return s;
    }},

    { name: "Slider", build() {
        const s = new Slider();
        s.Min = 0;
        s.Max = 100;
        s.Value = 30;
        s.ShowValue = true;
        s.Width = 240;
        return s;
    }},

    { name: "SourceEditor", build() {
        const e = new SourceEditor();
        e.Width = 340;
        e.Height = 140;
        e.Language = "js";
        e.Text = "const answer = 42;\n\nfunction twice(n) {\n    return n * 2;\n}\n";
        return e;
    }},

    { name: "SpinBox", build() {
        const s = new SpinBox();
        s.Min = -10;
        s.Max = 10;
        s.Value = 3;
        return s;
    }},

    { name: "Spinner", build() {
        const s = new Spinner();
        s.Active = true;
        return s;
    }},

    { name: "Split", build() {
        const s = new Split();
        s.Width = 380;
        s.Height = 150;
        s.Position = 190;
        const a = new Panel();
        const al = new Label();
        al.Text = "Start";
        al.Alignment = "Center";
        al.HAlign = "Fill";
        al.VAlign = "Center";
        al.HExpand = true;
        al.VExpand = true;
        a.Add(al);
        const b = new Panel();
        const bl = new Label();
        bl.Text = "End";
        bl.Alignment = "Center";
        bl.HAlign = "Fill";
        bl.VAlign = "Center";
        bl.HExpand = true;
        bl.VExpand = true;
        b.Add(bl);
        s.Add(a);
        s.Add(b);
        return s;
    }},

    { name: "Switcher", build() {
        const s = new Switcher();
        s.Width = 380;
        s.Height = 170;
        for (let i = 1; i <= 3; i++)
            s.Append(capPage(i), `Page ${i}`);
        return s;
    }},

    { name: "Switch", build() {
        const s = new Switch();
        s.Active = true;
        return s;
    }},

    { name: "TableView", build() {
        const t = new TableView();
        t.Width = 400;
        t.Height = 160;
        t.Columns = [
            { Text: "Task", Width: 240 },
            { Text: "Done", Width: 80, Alignment: "Center" },
        ];
        t.Add(["Buy milk", "no"]);
        t.Add(["Walk the dog", "yes"]);
        t.Add(["Write an example", "yes"]);
        return t;
    }},

    { name: "Terminal", build() {
        const t = new Terminal();
        t.Width = 340;
        t.Height = 140;
        t.Feed("Nothing is running: press Run and a shell starts here.\n");
        return t;
    }},

    { name: "TextBox", build() {
        const t = new TextBox();
        t.Placeholder = "Type here";
        t.Width = 240;
        return t;
    }},

    { name: "TextEditor", build() {
        const e = new TextEditor();
        e.Width = 340;
        e.Height = 120;
        e.Text = "Prose, wrapped, not monospaced: a note, a log, observations.";
        return e;
    }},

    { name: "ToggleButton", build() {
        const b = new ToggleButton();
        b.Text = "Bold";
        b.Active = true;
        return b;
    }},

    { name: "TreeView", build() {
        const t = new TreeView();
        t.Width = 260;
        t.Height = 180;
        t.Add("root", "A project", "", "folder-symbolic");
        t.Add("form", "FactoryForm.form", "root", "text-x-generic-symbolic");
        t.Add("js", "FactoryForm.js", "root", "text-x-generic-symbolic");
        t.Add("sub", "A folder", "root", "folder-symbolic");
        t.Add("leaf", "inside.js", "sub", "text-x-generic-symbolic");
        return t;
    }},

    { name: "Video", build() {
        const v = new Video();
        v.Width = 320;
        v.Height = 170;
        v.Background = "#000000";
        return v;
    }},

];
