# Game of Noobdass project context

## Product
Build a shooting platformer called **Game of Noobdass**. The four selectable characters must retain these user-requested names:
- Siddo lauda — muth 47 (rapid front-facing waist blasts). A stylized costume cannon sits at the front of his trousers; he braces his hands at his hips and leans back when firing. Projectiles originate at the waist, with the same left/right controls as the other characters. No handheld gun; the selection portrait shows his firing pose.
- Munna gaandu — paad blast (five close-range butt-blast clouds). He turns his head and body away from the firing direction together, leans forward, and fires from his clothed backside. His head stays aligned with his leaning body, without looking over his shoulder. No handheld gun; this pose also appears in his selection portrait. Movement and firing directions retain the same controls as the other characters.
- Amit Bhadwa — badbola-18 (piercing energy bolts). He opens his mouth, pushes his head forward, and fires cyan plasma from his lips at face height. His hands stay down, with no handheld rifle. His selection portrait shows the mouth-blast pose. Preserve the plasma projectile's ability to pierce multiple enemies.
- ShantX Bhosdi — bhainsbudhi (explosive area damage). He lowers his head and leans forward to launch a purple crescent shockwave from his forehead. It bursts into an expanding purple ring on impact and damages nearby enemies. No handheld gun; his selection portrait shows the headbutt pose. Keep the slower, heavier attack distinct from the other three characters.

Level 1 is the Inferno District. An NPC named Ravi asks the player for help defeating **Hacker Hatela**, the final villain. The prototype includes the mission conversation, combat encounters, traversal, and a final boss battle.
Ravi's opening conversation uses the user's Romanized Hindi dialogue beginning `Ae ${state.char.name} meri madad kar.` Always insert the selected character's actual name into the greeting. Preserve the user-written dialogue in `talk()`.
The level starts only after accepting Ravi's conversation **and walking past him**. Before acceptance, clamp forward movement before Ravi at every height to prevent jump/dash bypasses. `mission` records acceptance; `stageStarted` records crossing him. Enemies and Hatela remain hidden, frozen, and immune to player shots whenever Ravi (including his labels) is in the current camera frame; hostile projectiles are cleared/hidden too. Combat resumes after he leaves the frame. Keep the opening village free of enemies and start the first guard patrol in Banana Lane. Checkpoint retries preserve mission acceptance and level start; a full restart resets both. `GameOfNoobdass.combatActive` and `.raviVisible` expose these conditions for checks.

## Level art and route
The user requested a stage inspired by Counter-Strike 2's Inferno. Use original 2D canvas art: sunlit Mediterranean village architecture, terracotta roofs, weathered warm stucco, green shutters, arched doors, a bell tower, laundry, chickens, blue barrels, crates, sandbags, and a fountain courtyard. The route runs through Village Entrance, Banana Lane, Apartment Row, Arch Approach, then Fountain Court for Hatela's boss encounter. Elevated crates and balconies provide the upper route; sandbag ledges help cross the three broken-pavement gaps. Keep platforms aligned with the collision geometry. The selection interface retains its dark styling.

## Implementation
- Standalone HTML/CSS/JavaScript canvas game; no build step or installed dependencies.
- `index.html`: character selection, game shell, accessible DOM dialogs and controls.
- `style.css`: responsive interface and character cards.
- `game.js`: character data, canvas artwork, simulation, input, enemies, boss, audio and UI.
- `inferno-scene.js`: original Mediterranean scenery, village landmarks, platform materials, and route zones. Load before `game.js`.
- `tests/smoke.cjs`: Node smoke tests using lightweight browser stubs.
- `tests/browser.cjs`: real browser checks and screenshots with installed Chrome/Edge, using Node's built-in WebSocket and HTTP APIs.
- Run by opening `index.html`, or serve this directory with `python -m http.server 8000`.
- Verify with `node --check game.js` and `node tests/smoke.cjs`. For browser verification, run `node tests/browser.cjs` (Node 22+ and installed Chrome/Edge; optionally set BROWSER_PATH).
- The canvas uses a 1200×675 logical viewport on desktop and 720×675 on narrow phones, so characters remain visible on small screens.

## Development expectations
Sound is on by default. Keep the initial button text/accessibility label aligned with that state, unlock Web Audio when starting the game, and preserve the mute toggle.
Use **noobda** (plural **noobdas**) for player labels, dialogue, and documentation. The browser inspection API is `window.GameOfNoobdass`; keep its test references in sync.

Preserve four distinct weapons, the opening help request, and Hacker Hatela as the final villain. Keep the game playable without network access (web fonts have local fallbacks). All art is rendered with canvas; no external game assets are required. Maintain keyboard and touch controls, pause, restart, character selection, and end states. Update this file when architecture or story changes. Do not replace this local project with a hosted website service unless requested.
