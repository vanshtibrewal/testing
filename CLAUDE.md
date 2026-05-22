# CLAUDE.md — engineering handoff for the Ditch Day slice 1

Slice 1 = lock screen + NES-style Tetris. The full puzzle system spans two
rooms / two kiosk Macs; future slices add the real desktop, replays folder,
admin apps, full upside-down treatment, etc. Read these for puzzle context:

- [tetris_login_spec.md](tetris_login_spec.md) — implementation spec for this slice
- [group1_design_doc.md](group1_design_doc.md) — Lab / DNA decoding room design
- [group1_bat_dna_puzzle.md](group1_bat_dna_puzzle.md) — frozen Stage 1+2 puzzle content for Group 1 (color→symbol mapping, wall sequence, both decoders, login + DNA outputs)
- [group2_design_doc.md](group2_design_doc.md) — Comms / monitor access room design
- [README.md](README.md) — run + kiosk deployment notes for the day-of operator

The README is for the operator. **This file is for you (next-Claude).** It
captures the design decisions, engine surgery, and TODOs you won't get from
reading either the spec or the code alone.

## Run

```sh
./serve.sh   # python3 -m http.server 8080
# open http://localhost:8080/?group=1 or ?group=2
```

ES modules require HTTP — `file://` won't work.

## Working norms with Vansh

This project is a **design collaboration**, not just a build task. The
implementation spec is explicit about it ("Keep it simple, keep it
configurable, and surface decisions rather than locking them in
unilaterally"), and the working pattern has held throughout slice 1.

- **Surface design decisions, don't guess.** When something is open (visual
  aesthetic, gameplay tuning, threshold values, UX flow, copy), pause and
  ask via `AskUserQuestion` with concrete options + tradeoffs. Vansh
  routinely picks options you wouldn't have predicted (e.g., the
  no-attempts-counter call overriding the spec). Don't default-choose.
- **Implementation details don't need consultation.** Function vs class,
  file split, error-handling style — just decide and move on.
- **Iterate on relative-magnitude feedback.** "A bit faster" means ~10%
  not 50%; "really subtle" means barely noticeable not "noticeable but
  small". Err small; he'll ask for more if he wants it.
- **Resolved decisions can change.** Vansh sometimes reverses a call after
  seeing it in practice (e.g., scoring went NES-multiplier → flat;
  thresholds went 5000 → 4000-and-5001 → effects at 4000 / win at 5001).
  When that happens, save the new version as a feedback memory if it
  overrides written spec/docs — so future-you doesn't re-implement the
  old version from reading the spec alone.
- **Mark stubs and placeholders clearly.** Every TODO is `TODO(vansh):`
  with a sentence on what's missing and why. Never leave a quietly-bad
  placeholder that reads as "done." The win-overlay's
  `[TODO: VICTORY MESSAGE / PUZZLE OUTPUT]` is the right style — visible,
  unmistakable, actionable.
- **Don't over-engineer.** When a contained change works, prefer it over
  a fork. We monkey-patch the Tetris engine rather than forking; we use
  flat scoring rather than a custom score-tracking system; the upside-down
  effect is two CSS classes rather than a render pipeline. Same philosophy
  for future slices.
- **Be honest about tradeoffs.** When Vansh proposes a direction and there's
  a real downside, say so before implementing. Did this with the OSS-engine
  swap (pointed out mwmayerle was actually painful to wrap despite his
  initial "yes") and the score-skip bug (called out that a single Tetris
  could jump thresholds). He'll weigh it.
- **Memory is shared context.** Memory files under
  `~/.claude/projects/-Users-vansh-Desktop-archive-dd/memory/` capture
  cross-session norms and decisions. Read them at session start; write to
  them when you learn something about Vansh's preferences or get a
  decision that overrides written docs. Index lives in `MEMORY.md`.

## File layout, at a glance

```
index.html               entry — reads ?group=N, loads main.js
serve.sh                 python3 -m http.server 8080
src/
  main.js                lockScreen -> desktop -> Tetris | admin (no logout flow)
  config/
    index.js             loads group config by URL param
    group1.js            Lab room: password, willScore, replays
    group2.js            Comms room: also has attract leaderboard
  shared/
    theme.css            color tokens (--term-*, --nes-*, --piece-*)
    leaderboard.js       leaderboard-line formatting
    fonts/
      PressStart2P.woff2 self-hosted NES pixel font (latin subset)
  lockScreen/
    lockScreen.{js,css}  CRT terminal: password + optional attract panel
  desktop/
    desktop.{js,css}     classic Win9x-ish desktop with 2 app icons
  adminApp/
    adminApp.{js,css}    passcode gate + TODO stub for SPECIMEN_ANALYSIS/MONITOR_ADMIN
  tetris/
    tetris.{js,css}      thin wrapper around the vendored engine
    tetrisApp.{js,css}   title screen menu (PLAY / REPLAYS / BACK)
    replays.{js}         replays folder + YouTube player
    palette.js           level palette + 3-group piece-color mapping
    devScript.js         window.__tetrisScript scripted runs (dev only)
    replayScriptGenerator.js  dev helpers to generate __tetrisScript arrays
    vendor/
      classic-tetris.js  MIT, by Albert Lobo. One-line export appended.
      LICENSE            vendor MIT
```

## Engine: we vendor + monkey-patch, we do NOT fork

The Tetris engine is [classic-tetris-js](https://github.com/llop/classic-tetris-js)
(MIT, Albert Lobo). Vendored at `src/tetris/vendor/`. The only direct edit
to the vendor file is a one-line `export { ClassicTetris };` at the bottom
so it loads as an ES module. **Every other behavior change is a runtime
monkey-patch on the instance** in `src/tetris/tetris.js` and
`src/tetris/devScript.js`. Don't fork the vendor file — patches give us
clean upgrade paths and isolate our changes.

| Override | Where | Why |
|---|---|---|
| `_drawSquare` | tetris.js | NES-style block: solid fill + small white corner sparkle. Replaces engine's 3-layer chunky border |
| `_drawGhost` | tetris.js | Ghost = active piece color @ 22% alpha. NES has no ghost; we kept it for playability |
| `_getLevel` | tetris.js | `floor(score/1000)` instead of NES `floor(lines/10)` |
| `_getFramesPerGridcell` | tetris.js | Gentle curve `max(45, 70 - level*4)` |
| `_getLinesScore` | tetris.js | Flat 100/300/500/800, no level multiplier (see "scoring" below) |
| `_nextPieceId` | devScript.js (only when scripted) | Returns from `window.__tetrisScript`, falls back to NES randomizer when exhausted |
| `_resetParams`, `_processARE`, `_setPiece`, `_drawBoard`, `_drawPiece`, `_drawNext`, `_drawGhost` | devScript.js (only when scripted) | Per-cell color shadow so per-spawn colors don't bleed between pieces of the same type |

Things the engine still owns: input handling (arrows, Z/X, space, ESC/P),
the game loop, line-clear animation, piece rotation, gravity timing, pause,
game-over animation.

## Score, level, and win progression — the custom rules

| Score | What happens |
|---|---|
| 0 | Game start, level 0 |
| Every 1000 pts | Level ticks up, palette cycles (10-level wrap), gravity ~6% faster |
| **4000** (`EFFECTS_THRESHOLD`) | Canvas gets `.freaky` + `.upside-down`: slow hue-rotate + 180° flip. Atmosphere only — game continues |
| **5001** (`WIN_THRESHOLD`) | Game ends. `gameLoop = false` exits engine cleanly. Overlay shows CONGRATULATIONS + WILL'S SCORE BEATEN + `[TODO: VICTORY MESSAGE / PUZZLE OUTPUT]`. `willScoreBeaten` CustomEvent fires on `document` |
| Game-over (stack tops out) | Standard overlay: GAME OVER + RESTART button + Enter key |

Will's score displayed in the sidebar = `config.willScore` = 5000. The win
threshold is `willScore + 1` so the player has to *exceed* Will to win.

**Scoring is flat** — `_getLinesScore` returns 100/300/500/800 for
1/2/3/4-line clears, no level multiplier. Plus soft-drop (1/cell) and hard-
drop (2/cell) bonus. The engine's default NES scoring (1200 × level+1 for
a Tetris) was too generous — a single Tetris at level 3 jumped from
sub-4000 to over 5000 in one move, collapsing the chaos window. Flat 800
keeps the 4000→5001 gap meaningful (~3 Tetrises minimum to cross both).

**Gravity floor is 45 frames/cell** (~0.75s) reached at level 7+. Level 0
starts at 70 (~1.17s). Each level ~6% faster.

## Visual treatment

**Lock screen:** CRT terminal (green-on-black, scanlines, slow flicker).
Attract panel:
- Group 1: none — single-pane centered layout. The worked decoder example
  lives in physical room signage, not on the lock screen (see
  [group1_bat_dna_puzzle.md](group1_bat_dna_puzzle.md))
- Group 2: leaderboard read from config (initials → Vigenère key)

**Numeric-password treatment:** Group 1's password is a 6-digit numeric
code. Setting `passwordKind: "numeric"` on the group config renders a
classic `▓ NUM LOCK ON ▓` status indicator in the bottom-right corner of
the lock screen (`.term-status` in [lockScreen.css](src/lockScreen/lockScreen.css))
and sets `inputmode="numeric"` + `pattern="[0-9]*"` + `maxlength=N` on the
input. The prompt label itself stays as `ENTER ACCESS CODE:` for both
groups — the numeric cue is system-state flavor, not a user-facing
instruction, and crucially doesn't reveal the password length. Group 2
omits `passwordKind` so it gets no indicator and a plain text input.

Wrong password: brief `ACCESS DENIED` + shake. **No attempts counter, no
lockout.** This overrides the original spec — Vansh's explicit call.

**Tetris:**
- Pure black background, no grid lines
- Press Start 2P pixel font, self-hosted at `src/shared/fonts/PressStart2P.woff2` (latin subset only — all UI is ASCII); `@font-face` lives in `src/shared/theme.css`
- NES-style blocks: solid fill + small white square in upper-left
- 3-color palette per level: Z/T/J use SOLID, S/L/O use OUTLINE, I is always white
- Palette table lifted from [mwmayerle/JS-Tetris](https://github.com/mwmayerle/JS-Tetris) (MIT)
- Ghost = active piece color at 22% alpha

**Upside-down treatment is a stub.** `.freaky` is a 3.5s hue/saturate cycle,
`.upside-down` is a 180° rotate. They compose. Real visual treatment is a
future slice's job — hook the `willScoreBeaten` CustomEvent.

## Dev scripting (replay authoring)

Vansh records the puzzle replays by screen-capturing his own play. To plant
hidden info in those replays he needs scripted piece + color order. Hook:

```js
window.__tetrisScript = [
  { piece: "T", color: "#ff0000" },
  { piece: "O", color: "#00ff00" },
  { piece: "I" },                   // omit color → use level palette
  // ...
];
// then start a new game
```

`script[0]` is the first piece in play, `script[1]` is the first NEXT preview.
After the script runs out the engine reverts to NES random + level palette.
Per-piece colors are tracked in a parallel `cellColors` array so two
T-pieces in the script can be different colors without bleeding into each
other after locking.

All scripting code is in [src/tetris/devScript.js](src/tetris/devScript.js).
The module is a no-op unless `window.__tetrisScript` is set, so there's no
production risk.

## Open questions — current status

Carried forward from `tetris_login_spec.md`:

| Question | Status |
|---|---|
| Visual aesthetic (terminal / NES / modern) | **Resolved**: terminal lock + NES Tetris |
| Wrong-password feedback + 3rd-fail lockout | **Resolved**: brief "ACCESS DENIED", no counter, no lockout |
| Tetris controls (arrows / WASD / hold / hard-drop) | **Resolved**: arrows + Z/X rotate + space hard-drop + ESC/P pause |
| Hold piece | **Resolved**: none (engine doesn't support; NES doesn't have it) |
| Ghost piece | **Resolved**: on, active-piece color @ 22% alpha |
| Will's score value | 5000 placeholder; **tune in playtesting** |
| Win-condition visual treatment | **Stub** (hue-rotate + flip); real treatment is a future slice |
| Sound (yes/no, what) | **Not implemented**. Engine supports it but no audio wired |
| Game-over behavior (auto-restart / press-key / menu) | **Resolved**: Enter or RESTART button. No menu |
| Whether leaderboard updates dynamically | **Resolved**: no, static |
| Real per-group password content | **Group 1 resolved**: 6-digit `110683` (Nov 6 1983), see [group1_bat_dna_puzzle.md](group1_bat_dna_puzzle.md). **Group 2: TODO** (`HAWKINS` placeholder) |
| Group 1 attract-panel decoder-example content | **Resolved**: no attract panel — worked decoder example lives in physical room signage, not on the lock screen |
| Group 2 leaderboard initials = Vigenère key | **Placeholder spells HAWKINS**; design final names |
| Tetris replay encoding mechanic | **Future slice** — see design docs |
| Self-host Press Start 2P for offline kiosk | **Resolved** — `.woff2` vendored at `src/shared/fonts/`, `@font-face` in `theme.css`, no CDN dependency |

## TODO inventory — every `TODO(vansh):` in the code

- [src/config/group1.js](src/config/group1.js) — Will's score tuning
- [src/config/group2.js](src/config/group2.js) — real Vigenère password (placeholder `HAWKINS`)
- [src/config/group2.js](src/config/group2.js) — Will's score tuning
- [src/config/group2.js](src/config/group2.js) — final leaderboard names whose initials spell the Vigenère key
- [src/tetris/tetris.js](src/tetris/tetris.js) (win overlay) — real victory message / species name (Group 1) / camera-number suffix (Group 2) reveal
- [src/tetris/tetris.js](src/tetris/tetris.js) (restart) — expose level select if useful

## Hooks for future slices

- **`willScoreBeaten` CustomEvent on `document`** — fires once at WIN_THRESHOLD.
  Detail: `{ score, group }`. Wire the real upside-down sequence + the puzzle
  output reveal here.
- **Per-group config** — both groups share roughly the same shape
  (`{ id, label, subLabel, password, adminPassword, adminAppLabel, willScore,
  leaderboard, replays }`). Group 2 also has `attract: { kind: "leaderboard" }`
  to show the leaderboard on its lock screen; Group 1 omits `attract` and gets
  a centered single-pane lock screen instead. Picked at boot by `?group=N`.
- **Desktop** — `src/desktop/desktop.js` `showDesktop()`. Plain "classic
  computer desktop" (Win9x-ish): gray background, title bar, two centered
  app icons (Tetris + the per-group admin app). Recurses on exit from either
  app. No persistent unlock state for the admin app.
- **Dev scripting** — `window.__tetrisScript` before launching. Pure tooling.

## Gotchas / things to revisit

- **Press Start 2P is self-hosted** at `src/shared/fonts/PressStart2P.woff2`
  (latin subset, ~4.6KB) with the `@font-face` in [theme.css](src/shared/theme.css).
  No CDN dependency, so the kiosk works offline. If you ever need glyphs
  outside basic ASCII (accents, Cyrillic, etc.), pull the relevant subset from
  the [Google Fonts CSS](https://fonts.googleapis.com/css2?family=Press+Start+2P).
- **Engine ships features we don't use:** sound (none wired), pointer/touch
  controls (kiosk is keyboard-only), engine-side level select (we drive
  level from score). All dormant via config defaults.
- **The dev script monkey-patches a lot.** If you ever bump the vendor file
  to a new upstream version, validate that all overrides in
  [devScript.js](src/tetris/devScript.js) still match the engine internals
  (`_nextPieceId`, `_resetParams`, `_processARE`, `_setPiece`, `_drawBoard`,
  `_drawPiece`, `_drawNext`, `_drawGhost`, `LINE_CLEAR_END` event).
- **First-piece intercept is awkward.** The engine sets `this.piece` to a
  random piece inside `_resetParams` *before* `GAME_START` fires; the dev
  script lets it run then overwrites. Works, but if engine reset logic
  changes, revisit.
- **`tetris.gameLoop = false` is how we end the game on win.** That's a
  private engine field. We use it instead of `quit()` because `quit()`
  plays the death-fill animation (gray rows from the bottom up), which
  doesn't fit a victory beat.
- **Engine fires SCORE_CHANGE on every piece lock**, even with no line
  clear (for the soft-drop bonus). Handler short-circuits cleanly but it
  does walk every piece. Fine perf-wise.
- **The freaky animation animates `filter`; `.upside-down` sets
  `transform`.** Composing both classes works. If you change one, make
  sure they still compose — they're on the same element.
- **Memory cross-reference:** memory files (under
  `~/.claude/projects/-Users-vansh-Desktop-archive-dd/memory/`) capture
  cross-session context — user preferences, feedback overrides (esp. the
  no-attempts-counter call), and project state for the puzzle. Read them
  before making design choices.

## Where to look first if X is broken

| Symptom | Look at |
|---|---|
| Lock screen won't unlock | Group config's `password` |
| Tetris won't start | Browser console for module-load errors (CORS if served via `file://`) |
| Pieces all the same color | `src/tetris/palette.js`, `applyPaletteForLevel` |
| Block style looks wrong | `tetris._drawSquare` in [tetris.js](src/tetris/tetris.js) |
| Score jumps too far in one move | `tetris._getLinesScore` override (should return flat values) |
| Level doesn't change with score | `tetris._getLevel` + `onScoreChange` |
| Upside-down doesn't trigger at 4000 | `EFFECTS_THRESHOLD`, `effectsFired` flag, class names vs CSS |
| Win overlay doesn't appear at 5001 | `WIN_THRESHOLD`, `winFired` flag, `tetris.gameLoop = false` |
| Dev script not applying | Console for `[tetris dev] Script loaded: ...` — absent means it was invalid or unset |
| Colors leak between same-type scripted pieces | `cellColors` capture in `_setPiece`, read in `_drawBoard` |
| Line clears desync `cellColors` | `LINE_CLEAR_END` handler in [devScript.js](src/tetris/devScript.js) |
| Ghost has wrong color | `tetris._drawGhost` override (in tetris.js for default, devScript.js when scripted) |
| Restart leaves stale state | `restart()` in [tetris.js](src/tetris/tetris.js) — must reset every flag/class it added |

## What this slice deliberately does NOT include

(So you don't accidentally try to build any of it before it's been scoped.)

- Post-login desktop UI (icons for Tetris, replays folder, locked admin app)
- Replays folder browser (will be YouTube embeds — see memory)
- Tetris replay playback feature (handled via screen-recorded YouTube embeds)
- SPECIMEN_ANALYSIS (Group 1) / MONITOR_ADMIN (Group 2) query interfaces
- Hash-routed "junk response" system for wrong queries
- Full upside-down visual treatment (currently stubbed)
- Species name (Group 1) / camera-number suffix (Group 2) reveal at win condition
- Sound
- Logout / re-lock flow (once unlocked, you stay in desktop ↔ Tetris loop)
- Cross-room comms / lights handshake (out of scope — Vansh has a plan)
