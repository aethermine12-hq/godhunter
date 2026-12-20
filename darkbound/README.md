# DARKBOUND — City of Gates · BUILD v7

Semi-realistic modern-city x fantasy action RPG (Godot 4.3). Original concept:
Rift Gates open across Veyra City, Kael Veyron the Abyss Summoner corrupts
monsters into dark summons, climbs hunter rank F->S through 7 districts.

BUILD v7: city rebuilt from isometric 2.5D tileset + prop sprites (no painted
plates), landscape fullscreen, clear labelled portals (GUILD BASE / RIFT GATE /
EXIT GATE), spectacular magic — hero SKILL Void Starfall [K] + ULT Eclipse
Requiem [L], named auto-skills for all 17 summons, enemy telegraph magic.

## Play (web)
GitHub Pages serves `index.html` from this repo (Settings > Pages > Deploy
from branch `main`, root). Mirror playable now:
https://aethermine12-hq.github.io/godhunter/darkbound/?v=7

The Godot wasm/pck are stored as gzip+base64 text parts in `data/`
(the upload connector is UTF-8 only); `index.html` decodes them in-browser.
First load downloads ~36 MB. Controls: WASD/arrows move, J attack, K skill,
L ult, X summon (30s), C corrupt weakened monster, E portal/facility,
B guild base, G gear, Q quests, Tab districts, R roster, Shift dash;
touch joystick + buttons.

## Godot project
`godot/darkbound-godot.zip.b64.part*.txt` — concatenate the parts, base64
decode to `darkbound-godot.zip` (~19 MiB, sha256 in godot/README.md), unzip,
open in Godot 4.3, F5. Web export preset included (threads off).
