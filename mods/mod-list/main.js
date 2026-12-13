// Lists mods in mods/ and uninstalls the ones you added yourself.
// Shipped mods are the ones named in installed.json; Herdr rewrites them on start, so they're read-only here.

import { View, div } from "gpui-kit";
import { v_flex, h_flex, InputState, Input } from "gpui-base";
import { exec, readTextFile, appHome, theme, props, closeOverlay, checking } from "herdr";

const SAFE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

export default class ModList extends View {
  init(_props, cx) {
    this.mods = [];
    this.error = null;
    this.confirming = null;
    this.handle = cx.focus_handle();
    this.handle.focus();
    this.filter = "all";
    this.search = "";
    this.input = InputState.new({ placeholder: "Search mods" });
    this.input.on("change", (_e, cx) => { this.search = this.input.value().trim().toLowerCase(); cx.notify(); });
    if (checking()) return;
    this.refresh(cx);
  }

  refresh(cx) {
    cx.spawn(async (cx) => {
      try {
        const dir = `${appHome()}/mods`;
        const ls = await exec("ls", ["-1", dir]);
        if (ls.code !== 0) throw new Error(ls.stderr.trim() || "ls failed");
        const raw = await readTextFile(`${appHome()}/installed.json`);
        const shipped = new Set(raw ? Object.keys(JSON.parse(raw)) : []);
        this.mods = ls.stdout.split("\n").filter((n) => SAFE_NAME.test(n)).map((name) => ({ name, shipped: shipped.has(name) }));
      } catch (e) {
        this.error = String(e.message ?? e);
      }
      cx.notify();
    });
  }

  uninstall(name, cx) {
    // Name comes from ls, but re-check: this feeds rm.
    if (!SAFE_NAME.test(name)) return;
    this.confirming = null;
    this.error = null;
    cx.spawn(async (cx) => {
      const r = await exec("rm", ["-r", `${appHome()}/mods/${name}`]);
      this.error = r.code === 0 ? null : r.stderr.trim() || "rm failed";
      this.refresh(cx);
    });
  }

  render(cx) {
    const t = theme();
    const btn = (id, label, bg, fg, onClick) =>
      h_flex().id(id).h(26).px(10).items_center().rounded(6).bg(bg).text_color(fg).text_size(12).cursor_pointer().hover((s) => s.opacity(0.88)).on_click(onClick).child(label);

    const row = (m) =>
      h_flex().id(`mod-${m.name}`).items_center().gap(8).px(10).py(6).rounded(6).hover((s) => s.bg(t.hover))
        .child(div().flex_1().truncate().text_color(t.foreground).child(m.name))
        .child(div().text_size(11).text_color(t.dim).child(m.shipped ? "shipped" : "yours"))
        .child(
          m.shipped
            ? div().w(80)
            : this.confirming === m.name
              ? h_flex().gap(6)
                  .child(btn(`yes-${m.name}`, "Delete", t.blocked, t.solid_foreground, (_e, cx) => this.uninstall(m.name, cx)))
                  .child(btn(`no-${m.name}`, "Cancel", t.raised, t.foreground, (_e, cx) => { this.confirming = null; cx.notify(); }))
              : btn(`rm-${m.name}`, "Uninstall", t.raised, t.foreground, (_e, cx) => { this.confirming = m.name; cx.notify(); }),
        );

    const visible = this.mods.filter((m) =>
      (this.filter === "all" || (this.filter === "shipped") === m.shipped) && m.name.toLowerCase().includes(this.search));
    const chip = (key, label) =>
      btn(`f-${key}`, label, this.filter === key ? t.solid : t.raised, this.filter === key ? t.solid_foreground : t.foreground,
        (_e, cx) => { this.filter = key; cx.notify(); });

    const sorted = visible.sort((a, b) => Number(a.shipped) - Number(b.shipped) || a.name.localeCompare(b.name));

    return v_flex().id("mod-list").track_focus(this.handle).size_full().min_h(0).p(16).gap(10).rounded(8).bg(t.popover).text_size(13)
      .on_key_down((e, cx) => {
        if (e.key !== "escape") return;
        const p = props();
        if (p?.overlay) closeOverlay(p.overlay);
        cx.stop_propagation();
      })
      .child(h_flex().items_center().child(div().flex_1().text_size(15).font_semibold().text_color(t.foreground).child(`Mods (${visible.length}/${this.mods.length})`))
        .child(btn("refresh", "Refresh", t.raised, t.foreground, (_e, cx) => { this.error = null; this.refresh(cx); })))
      .child(h_flex().items_center().gap(6)
        .child(chip("all", "All")).child(chip("yours", "Yours")).child(chip("shipped", "Shipped"))
        .child(div().flex_1().h(26).px(8).rounded(6).bg(t.raised).child(Input.new(this.input).h_full().text_size(12))))
      .when(this.error, (el) => el.child(div().text_color(t.blocked).child(this.error)))
      .child(v_flex().flex_1().min_h(0).overflow_y_scrollbar().gap(2).children(sorted.map(row)));
  }
}
