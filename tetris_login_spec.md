# Implementation Spec: Login Screen + Tetris

## Context

This is the first implementation slice of a larger interactive puzzle system for a Caltech Ditch Day stack (Stranger Things themed). The full system has two rooms, each running on a Mac kiosk, with participants solving a sequence of puzzles culminating in a cross-room communication moment.

This spec covers only:
- The **lock screen / login flow** for the kiosk
- The **Tetris game** that lives behind the login

Out of scope for this slice (will come later, do not build):
- The post-login "desktop" UI
- The replays folder browser
- The Tetris replay playback feature
- The SPECIMEN_ANALYSIS (Group 1) and MONITOR_ADMIN (Group 2) apps
- The actual puzzle content (passwords, leaderboard initials, decoder examples, etc.)

You're building the **shell** that future slices will hang off of.

---

## Architecture decision: web app in kiosk mode

The full system runs as a single-page web app launched in Chrome kiosk mode on each Mac. Two Macs, one for each group. The same codebase serves both rooms; behavior is configured per-Mac.

**Why web, not native macOS:** The puzzle design requires full aesthetic control over the login experience — a custom-styled lock screen with an attempts counter, an "attract mode" panel showing room-specific content (a Tetris leaderboard for Group 2, a worked decoder example for Group 1), and the ability to trigger glitch effects. macOS's actual login screen is too locked down for this. A web app in fullscreen kiosk mode gives us full control while looking like a "computer interface" to the participants.

### Per-group configuration

The app should accept a URL parameter (or config file, your choice) selecting the group:

- `?group=1` — Lab / DNA decoding room
- `?group=2` — Comms / monitor access room

Group selection affects:
- The attract-mode panel content on the lock screen
- The correct login password
- (Later slices: which post-login apps are available, etc.)

Make this configurable cleanly — both rooms use the same engine.

### Kiosk deployment notes (for whoever runs this on the day, not for you to set up)

Document these in a README so the day-of operator knows the constraints:

- Launch with `google-chrome --kiosk --app=<URL>` (fullscreen, no browser chrome)
- Disable Cmd-Tab, Cmd-Q, Mission Control gestures in macOS keyboard preferences
- Use a fresh macOS guest account with no other apps installed (defense in depth — if a participant breaks out of the kiosk, there's nothing interesting on the underlying OS)
- Optionally use Karabiner-Elements to remap risky keys
- Tape over the function keys if paranoid

Make sure the web app itself doesn't have keyboard shortcuts that conflict with what participants will type (e.g., don't use Cmd-Q for anything internal).

---

## The lock screen

This is what participants see when they enter the room.

### Required behavior

- **Password input field.** Single-line text input. Submits on Enter.
- **Attempts counter.** Display "N attempts remaining." Start at 3. (Make this configurable — the count may change in design iteration.)
- **Wrong password:** decrement counter, show brief feedback (e.g., flash, error message — exact UX is open). When the counter hits 0, the screen should "lock out" for some period (e.g., 30 seconds) or display a reset/wait message. **Don't make this lockout punishing or game-ending** — it's atmosphere, not actual penalty. The participants should be able to try again after a brief wait. Talk to Vansh about exact failure UX.
- **Correct password:** transitions to a placeholder "logged in" screen. For now, just show a "DESKTOP LOADING..." text and stop there. Future slices will build the actual desktop.
- **Attract-mode panel.** A visible area on the lock screen, alongside or behind the password prompt, that displays per-group content:
  - **Group 2:** A Tetris-style leaderboard with names (or initials) and scores. Static for now — hardcoded list. The visual presentation matters; this is what participants will read to extract a Vigenère key.
  - **Group 1:** A "worked decoder example" — placeholder content for now, since the exact format is still in design. Just leave a clearly-marked panel that can be filled in later, with TODO copy in it.

### Things to discuss with Vansh before implementing

You should pause and ask Vansh about these before locking in your approach. Don't just guess:

1. **Aesthetic / visual style.** Options Vansh wants to brainstorm with you:
   - Old-timey green-on-black terminal vibe (CRT scanlines, monospace font, possibly a flicker effect)
   - Classic 80s NES Tetris look
   - Modern / clean
   The brain-dump notes for the puzzle mention "old time-y interface" so the terminal direction is the leading candidate, but confirm.

2. **Wrong-password feedback details.** Brief flash? Error text? Sound? What happens on the 3rd failure specifically?

3. **Whether the leaderboard should ever update dynamically.** For now it's static, but: if a participant beats one of the listed scores in Tetris, should their initials appear on the leaderboard? Probably no (leaderboard is a puzzle input, not a feature), but confirm.

---

## The Tetris game

A playable Tetris game accessible after login. For this slice, you can stub the "how the player gets to Tetris" part — just have a button on the placeholder post-login screen that opens the game directly. Future slices will replace this with the proper desktop.

### Required behavior

- **Standard Tetris gameplay.** Seven standard tetromino pieces (I, O, T, S, Z, L, J), standard rotations, line-clearing, increasing speed with level, game over when the stack reaches the top.
- **Score tracking.** Standard Tetris scoring (single/double/triple/tetris line clear values) or a simplified variant — your call, just be consistent.
- **A "Will's high score"** displayed somewhere during play (e.g., top of screen). When the player's current score exceeds Will's score, **trigger something**. See "Win condition" below.
- **Leaderboard data structure.** The Tetris game and the lock screen share leaderboard data. The set of names+scores is hardcoded for now but should live in one place (a config file or constant module), so updating it updates both surfaces.

### Win condition — the "beat Will's score" trigger

When Will's score is exceeded during play, the game must signal this event. **What exactly happens visually is an open design question to brainstorm with Vansh.** Options on the table:

- Display a number/code on screen (this is the eventual puzzle output — a "specimen ID" for Group 1 or a "camera address suffix" for Group 2)
- Trigger a visual "upside-down glitch" effect, then display the number
- Pause and show a special "win screen"

For this implementation slice, **build a minimal stub:** when the score crosses Will's, display the placeholder text `[WILL'S SCORE BEATEN — TRIGGER WILL GO HERE]` somewhere obvious on screen, and emit a JavaScript event (`document.dispatchEvent(new CustomEvent('willScoreBeaten'))`) that future slices can hook into. Keep the gameplay running.

Brainstorm with Vansh on the actual visual treatment before implementing it fully.

### Other Tetris details — discuss with Vansh

Don't guess on these; ask:

1. **Controls.** Arrow keys vs WASD vs both? Hard drop key? Hold-piece functionality?
2. **Sound.** Yes or no? Classic Tetris theme or silent? Sound effects on line clear?
3. **Pause.** Should there be a pause key? If so, which one? (Avoid conflicts with kiosk-mode keys.)
4. **Game over behavior.** Auto-restart, "press any key to restart," return to a menu?
5. **The actual value of Will's score.** Placeholder for now (e.g., 5000), but Vansh will want this tuned so it's hard enough to feel earned but not so hard that no one can do it in ditch-day timeframes.

---

## What to build in this slice

A minimum viable implementation that:

1. Loads in a browser at a URL like `index.html?group=2`
2. Shows the lock screen with password prompt, attempts counter, and group-appropriate attract-mode panel
3. On correct password (you can hardcode `PASSWORD_PLACEHOLDER` for now, or check a config), transitions to a placeholder "logged in" screen with a "Play Tetris" button
4. Clicking the button opens the Tetris game
5. Tetris is playable with the standard rules
6. Will's score (hardcoded, e.g., 5000) triggers the stub event when beaten
7. Leaderboard data is centralized so the lock screen and any future Tetris leaderboard-display surface read from the same source

### Tech stack suggestions

- Vanilla HTML/CSS/JS, or React if you want component structure (the project will grow into multiple "apps")
- Canvas for the Tetris rendering
- No backend needed for this slice; everything client-side
- Keep dependencies minimal — this needs to run reliably on a kiosk Mac without surprise breakage

### Code structure suggestion

Something like:
```
/index.html         # entrypoint, reads ?group=N
/src/
  /config/
    group1.js       # leaderboard, password, attract content, Will's score for Group 1
    group2.js       # same for Group 2
  /lockScreen/      # lock screen UI + logic
  /tetris/          # game engine + UI
  /shared/          # leaderboard data structure, theme constants
```

Two configs, one engine. Easy to add Group 1 / Group 2 differences as the design evolves.

---

## Open questions checklist (carry these forward)

Before you finish this slice, surface these to Vansh and resolve what you can:

- [ ] Visual aesthetic (terminal / NES / modern)
- [ ] Wrong-password feedback details + lockout behavior on 3rd failure
- [ ] Win-condition visual treatment when Will's score is beaten
- [ ] Tetris controls (arrows / WASD / both / hard drop / hold)
- [ ] Sound (yes/no, what)
- [ ] Pause behavior
- [ ] Game-over behavior (auto-restart / press-key / menu)
- [ ] Will's specific score value
- [ ] Whether leaderboard ever updates dynamically

Also document anything you build with a TODO if you had to stub or guess, so Vansh and future Claude instances can see what's placeholder.

---

## What comes next (for context, not for you to build)

After this slice ships, future slices will add:
- A real "desktop" UI replacing the post-login placeholder (icons for Tetris, replays folder, the locked admin app)
- A replays folder browser
- The Tetris replay playback feature (format TBD — possibly embedded YouTube per Vansh's current plan)
- The SPECIMEN_ANALYSIS (Group 1) and MONITOR_ADMIN (Group 2) query interfaces
- The hash-routed "junk response" system for wrong queries
- The full "upside-down glitch" visual treatment for the score-beat event

Your slice is the foundation. Keep it simple, keep it configurable, and surface decisions rather than locking them in unilaterally.
