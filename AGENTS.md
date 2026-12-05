# Game of Noobdass project context

## Product
Build a shooting platformer called **Game of Noobdass**. The four selectable characters must retain these user-requested names:
- Siddo lauda — automatic carbine (fast, precise shots).
- Munna gaandu — Ass (five close-range butt-blast clouds). He turns away from the firing direction, leans forward, looks back, and fires from his clothed backside. No handheld gun; this pose also appears in his selection portrait. Movement and firing directions retain the same controls as the other characters.
- Amit Bhadwa — plasma rifle (piercing energy bolts).
- ShantX Bhosdi — rocket launcher (explosive area damage).

Level 1 is the Neon District. An NPC named Ravi asks the player for help defeating **Hacker Hatela**, the final villain. The prototype includes the mission conversation, combat encounters, traversal, and a final boss battle.

## Implementation
- Standalone HTML/CSS/JavaScript canvas game; no build step or installed dependencies.
- `index.html`: character selection, game shell, accessible DOM dialogs and controls.
- `style.css`: responsive interface and character cards.
- `game.js`: character data, canvas artwork, simulation, input, enemies, boss, audio and UI.
- `tests/smoke.cjs`: Node smoke tests using lightweight browser stubs.
- `tests/browser.cjs`: real browser checks and screenshots with installed Chrome/Edge, using Node's built-in WebSocket and HTTP APIs.
- Run by opening `index.html`, or serve this directory with `python -m http.server 8000`.
- Verify with `node --check game.js` and `node tests/smoke.cjs`. For browser verification, run `node tests/browser.cjs` (Node 22+ and installed Chrome/Edge; optionally set BROWSER_PATH).
- The canvas uses a 1200×675 logical viewport on desktop and 720×675 on narrow phones, so characters remain visible on small screens.

## Development expectations
Preserve four distinct weapons, the opening help request, and Hacker Hatela as the final villain. Keep the game playable without network access (web fonts have local fallbacks). All art is rendered with canvas; no external game assets are required. Maintain keyboard and touch controls, pause, restart, character selection, and end states. Update this file when architecture or story changes. Do not replace this local project with a hosted website service unless requested.
