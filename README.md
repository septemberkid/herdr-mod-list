# herdr-mod-list

A Herdr mod to maintain the mods in `~/.config/herdr-app/mods/`: list them, filter by `yours` or `shipped`, search by name, and uninstall the ones you added.

![mod-list](mods/mod-list/preview.png)

The preview is a rendering with invented mod names, not a screenshot.

## Install

### With an agent

Paste this into an agent session (Claude Code, Codex, or any agent that can run shell commands):

```
Read ~/.config/herdr-app/AGENTS.md, then add this mod: https://github.com/septemberkid/herdr-mod-list
```

The agent follows the add-a-mod steps in `AGENTS.md`. It reads `RECIPE.md` and the files, tells you that the mod runs `ls` and `rm`, copies `mods/mod-list` into `~/.config/herdr-app/mods/` without overwriting anything, and runs `herdr-app check`. It needs no `keys.json`, no layout block and no change outside that folder.

### By hand

```sh
git clone https://github.com/septemberkid/herdr-mod-list
mkdir -p ~/.config/herdr-app/mods
cp -R herdr-mod-list/mods/mod-list ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/mod-list
```

Then open the command palette and run **Manage mods**.

If `~/.config/herdr-app/mods/mod-list` already exists, copy to another folder name and change the `"name"` value in the `palette` entry of `mod.json` to match.

## What it does on your machine

- Runs `ls` on `~/.config/herdr-app/mods/` and reads `~/.config/herdr-app/installed.json`.
- Uninstall runs `rm -r` on one mod folder, after you confirm. There is no trash.
- No network access.

## Limits

- `shipped` means the name is a key in `installed.json`. A shipped mod missing from that file shows as `yours`.
- Uninstall does not touch `layouts/` or `keys.json`, so a layout that uses the mod keeps a blank block.
- Folder names with spaces or a leading dot are not listed.

See [mods/mod-list/RECIPE.md](mods/mod-list/RECIPE.md) for the brief to rebuild it.

## License

MIT, see [LICENSE](LICENSE).
