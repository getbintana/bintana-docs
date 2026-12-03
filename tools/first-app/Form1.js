class Form1 extends Form {
    Form_Open() {
        TextBox1.SetFocus();
    }

    Button1_Click() {
        let name = TextBox1.Text.trim();
        if (!name) {
            Message.Warning("Type a name first.");
            return;
        }
        Message.Info("Hello {0}!", name);
    }

    TextBox1_Activate() {
        this.Button1_Click();
    }
}
