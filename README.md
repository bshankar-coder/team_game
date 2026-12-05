# Game of Noobdass

A neon city shooting platformer with four selectable outlaws and four different weapons. Help Ravi free the district and defeat Hacker Hatela.

Siddo's weapon is **Penis**, a stylized front-mounted costume cannon. He braces at the hips, leans back, and fires rapid waist-level blasts in the direction he faces.

Munna's weapon is **Ass**: he turns his head and body around together, leans forward, and shoots a short-range spread of cartoon blast clouds from his backside.

Amit's weapon is **Mouth Blast**: he opens his mouth and fires piercing cyan plasma from his lips.

ShantX's weapon is **Skull Shockwave**: he lowers his head and launches a purple crescent from his forehead. It bursts on impact, damaging nearby enemies. Use the usual fire control (J / click / FIRE) for every character.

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

Touch buttons are available on smaller screens. Sound is optional; enable it in the top bar. Falling costs health and returns you to safe ground; reaching Hatela activates a checkpoint. Health pickups restore health. The boss becomes vulnerable between shield phases. The mission can be accepted from Ravi at any time before the final encounter.

Run checks: `node --check game.js` and `node tests/smoke.cjs`. For real browser tests and screenshots, run `node tests/browser.cjs` with Node 22+ and Chrome or Edge installed. Set `BROWSER_PATH` if the browser is installed elsewhere.

See **AGENTS.md** for persistent project context and future development guidance.
