# Ditch Day Kiosk — Login + Tetris (slice 1)

First implementation slice of the Stranger Things-themed Caltech Ditch Day puzzle
system. This slice contains the **lock screen** and the **Tetris game** behind
it. The full puzzle system spans two rooms (two kiosk Macs); future slices add
the post-login "desktop" UI, the replays folder, the admin apps, and the
upside-down glitch effect for the score-beat moment. See `tetris_login_spec.md`,
`group1_design_doc.md`, and `group2_design_doc.md` for design context.

## Running locally

The app uses ES modules, so it needs to be served over HTTP (not opened as
`file://`). From this directory:

```sh
./serve.sh           # serves on http://localhost:8080
# then open:
#   http://localhost:8080/?group=1   (Lab / DNA decoding room)
#   http://localhost:8080/?group=2   (Comms / monitor access room)
```

`serve.sh` is just `python3 -m http.server 8080`. Use any static server you like.

## Per-group configuration

The single SPA serves both rooms; behavior is selected by the `?group=N` query
parameter:

- `?group=1` — Lab / DNA decoding room (Group 1)
- `?group=2` — Comms / monitor access room (Group 2)

Per-group settings (password, leaderboard, attract-panel content, Will's
Tetris score) live in `src/config/group1.js` and `src/config/group2.js`. Look for
`TODO(vansh):` markers — those are placeholders the puzzle design hasn't
locked down yet.

## Kiosk deployment notes (day-of operator)

On each Mac:

1. Serve the app from `localhost` (or pre-bake it and serve via a tiny script).
   The simplest option:
   ```sh
   cd /path/to/dd && python3 -m http.server 8080
   ```
   Run that on login via a LaunchAgent so it's always up.

2. Launch Chrome in kiosk mode pointed at the right group:
   ```sh
   /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
     --kiosk --app=http://localhost:8080/?group=1
   ```
   (Use `?group=2` on the other Mac.)

3. Lock down the OS so participants can't break out:
   - System Settings &rarr; Keyboard &rarr; Keyboard Shortcuts: disable
     Cmd-Tab, Cmd-Q, Cmd-W, Mission Control gestures, Spotlight.
   - Use a fresh macOS guest account that has *nothing* else installed
     (defense in depth — if someone does escape the kiosk, the underlying OS is
     empty).
   - Optionally remap risky keys with Karabiner-Elements.
   - Tape over the function keys if paranoid.

4. The web app itself avoids using OS-conflicting shortcuts. In particular it
   does not use Cmd-anything for game controls.

## Controls

**Lock screen.** Type the password, press Enter. Wrong password just clears the
field and shows a brief "ACCESS DENIED" line — no attempts counter, no lockout
(per Vansh's call).

**Tetris** (rendered by [classic-tetris-js](https://github.com/llop/classic-tetris-js), MIT, vendored under `src/tetris/vendor/`):
- `&larr;` `&rarr;` — move
- `Z` / `X` — rotate counter-clockwise / clockwise
- `&darr;` — soft drop
- `Space` — hard drop
- `ESC` or `P` — pause
- `Enter` — restart after game over

## What this slice does NOT include

(For context — these are future slices.)

- Real post-login "desktop" UI (icons for Tetris, replays folder, locked admin app)
- Replays folder browser
- Tetris replay playback feature
- SPECIMEN_ANALYSIS (Group 1) / MONITOR_ADMIN (Group 2) apps
- Hash-routed "junk response" system for wrong queries
- Full upside-down glitch visual treatment when Will's score is beaten
  (currently stubbed: shows `[WILL'S SCORE BEATEN — TRIGGER WILL GO HERE]` and
  dispatches a `willScoreBeaten` CustomEvent for future code to hook)

## Open design questions still to resolve

Carried forward from the spec — see `tetris_login_spec.md` for full list:

- [ ] Wrong-password feedback details — **resolved**: no counter, no lockout, brief "ACCESS DENIED"
- [ ] Visual aesthetic — **resolved**: terminal lock screen + NES-style Tetris
- [ ] Tetris controls — **resolved**: arrows + Z/X rotate + Space hard drop + ESC/P pause (no hold piece — vendored engine doesn't support it, consistent with NES Tetris)
- [ ] Win-condition visual treatment when Will's score is beaten
- [ ] Sound (yes / no, what)
- [ ] Game-over behavior (currently: press Enter to restart — confirm)
- [ ] Will's specific score value (currently 5000 in both group configs)
- [ ] Final per-group password content (currently placeholders with TODOs)
- [ ] Group 2 leaderboard names (must spell the Vigen&egrave;re key — placeholder spells `HAWKINS`)
- [ ] Group 1 attract-panel decoder example content
- [ ] Whether the leaderboard ever updates dynamically (assumed: no)

## File layout

```
index.html                  entrypoint, reads ?group=N
serve.sh                    convenience wrapper around python3 -m http.server
src/
  main.js                   boots lock screen -> desktop stub -> Tetris
  config/
    index.js                loads the right config by URL param
    group1.js               Group 1 config (lab room)
    group2.js               Group 2 config (comms room)
  shared/
    theme.css               color tokens + reset
    leaderboard.js          leaderboard data helpers
  lockScreen/
    lockScreen.js           terminal lock screen + attract panel
    lockScreen.css          terminal styling, scanlines, shake
  tetris/
    tetris.js               thin wrapper around the vendored engine
    tetris.css              NES-style chrome + upside-down stub effect
    vendor/
      classic-tetris.js     MIT, by Albert Lobo (one-line ES module export appended)
      LICENSE               vendor's MIT license
```

## Credits

Tetris engine: [classic-tetris-js](https://github.com/llop/classic-tetris-js) by
Albert Lobo, MIT-licensed, vendored under `src/tetris/vendor/`. Hooked into the
puzzle via the engine's `SCORE_CHANGE` event for the upside-down trigger.
