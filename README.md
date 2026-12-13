# herdr-mod-list

A Herdr mod to maintain the mods in `~/.config/herdr-app/mods/`: list them, filter by `yours` or `shipped`, search by name, and uninstall the ones you added.

## Install

Copy the `mod-list/` folder into `~/.config/herdr-app/mods/`, then run:

```sh
herdr-app check ~/.config/herdr-app/mods/mod-list
```

Open it from the command palette: "Manage mods".

## What it does on your machine

- Runs `ls` on `~/.config/herdr-app/mods/` and reads `~/.config/herdr-app/installed.json`.
- Uninstall runs `rm -r` on one mod folder, after you confirm. There is no trash.
- No network access.

## Limits

- `shipped` means the name is a key in `installed.json`. A shipped mod missing from that file shows as `yours`.
- Uninstall does not touch `layouts/` or `keys.json`, so a layout that uses the mod keeps a blank block.
- Folder names with spaces or a leading dot are not listed.

See [mod-list/RECIPE.md](mod-list/RECIPE.md) for the brief to rebuild it.
