# Game of Noobdass

A Mediterranean village shooting platformer set in **The Inferno District**, with four selectable noobdas and four different weapons. Help Ravi free the district and defeat Hacker Hatela.

The original 2D stage takes visual inspiration from [Counter-Strike 2's Inferno](https://totalcsgo.com/guides/all-cs2-maps): sunny stucco streets, terracotta roofs, green shutters, arches, laundry, chickens, barrels, and a fountain courtyard. Travel through Village Entrance, Banana Lane, Apartment Row, and Arch Approach to reach Hatela in Fountain Court. Crates, balconies, and sandbag ledges form the platforming routes.

Talk to Ravi and accept his request, then walk past him to start the level. The village stays safe while Ravi is on screen: enemies remain hidden and inactive until he leaves the camera view. Returning to Ravi restores that safe area. Your first guards appear in Banana Lane.

Siddo's weapon is **muth 47**, a stylized front-mounted costume cannon. He braces at the hips, leans back, and fires rapid waist-level blasts in the direction he faces.

Munna's weapon is **paad blast**: he turns his head and body around together, leans forward, and shoots a short-range spread of cartoon blast clouds from his backside.

Amit's weapon is **badbola-18**: he opens his mouth and fires piercing cyan plasma from his lips.

ShantX's weapon is **bhainsbudhi**: he lowers his head and launches a purple crescent from his forehead. It bursts on impact, damaging nearby enemies. Use the usual fire control (J / click / FIRE) for every character.

Open **index.html** in a modern browser. No installation or build step is needed. Optional local server: `python -m http.server 8000`, then visit `http://localhost:8000`.

| Action | Controls |
| --- | --- |
| Move | A / D or left / right arrows |
| Jump / double jump | Space, W, or up arrow |
| Fire in facing direction | J or hold the game canvas |
| Dash | Shift |
| Talk / accept mission | E, then click the dialog button |
| Pause / resume | Escape |
| Restart level | R |

Touch buttons are available on smaller screens. Sound is on by default; mute it using the top bar. Falling costs health and returns you to safe ground; reaching Hatela activates a checkpoint. Health pickups restore health. The boss becomes vulnerable between shield phases. Talk to Ravi and accept his mission before passing him to start the level.

Run checks: `node --check game.js` and `node tests/smoke.cjs`. For real browser tests and screenshots, run `node tests/browser.cjs` with Node 22+ and Chrome or Edge installed. Set `BROWSER_PATH` if the browser is installed elsewhere.

See **AGENTS.md** for persistent project context and future development guidance.
