# Mod List

A dialog that lists the mods installed in Herdr and lets you remove the ones you added.

![Mod List](preview.png)

## What you see

A popover-colored dialog, 16px padding, 8px radius, 13px text. Top to bottom:

1. Title row: "Mods (shown/total)" at 15px semibold, and a Refresh button on the right.
2. Filter row: three chips (All, Yours, Shipped) and a search input that fills the rest. The active chip uses the `solid` theme colors; the others use `raised`.
3. An error line in the `blocked` color, only when something failed.
4. The list, scrollable: one row per mod with its name, a dim `yours` or `shipped` tag, and an Uninstall button. Yours come first, then shipped, each sorted by name.

## How it behaves

- Search matches the mod name, case-insensitive, together with the filter.
- Uninstall on a row turns into Delete and Cancel. Delete removes the folder and reloads the list.
- Shipped rows have no button.
- If a delete fails, the error stays visible until the next Uninstall or Refresh click.
- Esc closes the dialog. The root takes focus when it opens.

## Built from

- `mod.json`: `place: "none"` and one `palette` entry, "Manage mods", running `mod.open {name: "mod-list"}`.
- `main.js`: a `View` using `exec`, `readTextFile`, `appHome`, `theme`, `props`, `closeOverlay`, `checking` from `herdr`, and `InputState`, `Input` from `gpui-base`.
- List: `exec("ls", ["-1", appHome()/mods])`, keeping names that match `^[A-Za-z0-9][A-Za-z0-9._-]*$`.
- Shipped: names that are keys in `installed.json`.
- Uninstall: `exec("rm", ["-r", appHome()/mods/<name>])`, re-checking the name first.

## Watch out

- No `readDir` exists in the `herdr` module, so it shells out to `ls` and `rm`.
- Do not clear the error inside `refresh()`, or a failed delete shows nothing.
- Guard the first load with `checking()` so `herdr-app check` does not run `ls`.
- Deleting a mod does not edit layouts or keys.

## Done when

- `herdr-app check` passes.
- "Manage mods" in the palette opens the dialog and lists every folder in `mods/`.
- Filter and search narrow the list and the count in the title.
- Uninstalling a `yours` mod removes its folder and it leaves the list.
- Shipped mods show no Uninstall button.
- Esc closes the dialog.
