// Thin wrapper around classic-tetris-js (vendored, MIT, by Albert Lobo —
// see src/tetris/vendor/classic-tetris.js + LICENSE).
//
// Responsibilities:
//   - Build the surrounding chrome (exit button, Will's-score panel, banner,
//     game-over restart button) — the engine renders the playfield + HUD
//     onto the canvas itself.
//   - Wire SCORE_CHANGE -> the "beat Will's score" reveal: flip the canvas,
//     show the placeholder banner, dispatch the willScoreBeaten CustomEvent
//     that future slices will hook for the real upside-down treatment.
//   - Drive game-over UX (engine doesn't auto-restart).
//   - Clean teardown: ClassicTetris.quit() removes the engine's own
//     document-level listeners, so we just need to detach our own.

import { ClassicTetris } from "./vendor/classic-tetris.js";
import { applyPaletteForLevel } from "./palette.js";
import { installDevScript } from "./devScript.js";
// Side-effect import: attaches replay-script-generator helpers to `window`
// for use from the devtools console. No effect on production play.
import "./replayScriptGenerator.js";

// Canvas size accommodates the engine's default HUD layout (board at x=30,
// HUD text + next-piece preview at x=330). 480x600 fits everything with
// minimal margin. Sizing this larger would just leave dead space.
const CANVAS_W = 480;
const CANVAS_H = 600;

// Custom progression: level ticks up every POINTS_PER_LEVEL of score (not
// every 10 lines like NES). At EFFECTS_THRESHOLD the canvas enters the
// upside-down (freaky color cycle + 180° flip) — pure atmosphere, the
// game keeps going. At WIN_THRESHOLD (= willScore + 1) the player has
// officially beaten Will's score; the game ends and the congrats overlay
// reveals the will-beaten message + the eventual puzzle output.
const POINTS_PER_LEVEL = 1000;
const EFFECTS_THRESHOLD = 4000;
const WIN_THRESHOLD = 5001;

// Gentle per-level frame-per-cell curve. Engine ships an aggressive NES-
// style ramp; we want something subtle for puzzle players.
//   Level 0: 70 frames/cell  (~1.17s at 60fps)
//   Level 1: 66              (~6% faster)
//   Level 2: 62
//   ...
//   Level 7+: floors at 45
function gentleFrames(level) {
  return Math.max(45, 70 - level * 4);
}

export function startTetris(root, config, { onExit } = {}) {
  root.innerHTML = `
    <div class="tetris">
      <button class="tetris-exit" type="button">&larr; EXIT</button>

      <div class="tetris-stage">
        <div class="tetris-frame">
          <canvas id="t-canvas" class="tetris-canvas" width="${CANVAS_W}" height="${CANVAS_H}"></canvas>
        </div>

        <div class="tetris-overlay" id="t-overlay">
          <div class="tetris-overlay-box">
            <div class="big" id="t-overlay-big">GAME OVER</div>
            <div class="small" id="t-overlay-small">PRESS [ENTER] OR CLICK TO RESTART</div>
            <button class="tetris-overlay-btn" id="t-restart" type="button">RESTART</button>
          </div>
        </div>
      </div>

      <div class="tetris-sidebar">
        <div class="tetris-panel tetris-will">
          <div class="label">WILL'S SCORE</div>
          <div class="value">${config.willScore}</div>
        </div>
        <div class="tetris-controls-hint">
          &larr; &rarr; MOVE<br>
          Z / X &nbsp;ROTATE<br>
          &darr; SOFT DROP<br>
          SPACE&nbsp; HARD DROP<br>
          ESC / P &nbsp;PAUSE
        </div>
      </div>
    </div>
  `;

  const canvas = root.querySelector("#t-canvas");
  const exitBtn = root.querySelector(".tetris-exit");
  const overlay = root.querySelector("#t-overlay");
  const overlayBig = root.querySelector("#t-overlay-big");
  const overlaySmall = root.querySelector("#t-overlay-small");
  const restartBtn = root.querySelector("#t-restart");

  const tetris = new ClassicTetris(canvas, {
    boardWidth: 10,
    boardHeight: 22,
    squareSide: 28,
    backgroundColor: "#000000",
    tetrisBackgroundColor: "#000000",
    borderColor: "#fcfcfc",
    // NES playfield is plain black, no grid lines. Setting the grid color
    // to background hides them without forking the engine's drawing code.
    gridColor: "#000000",
    canvasFont: '12px "Press Start 2P", "Courier New", monospace',
    canvasFontColor: "#fcfcfc",
    // Ghost color is also set to background so even if SHOW_GHOST is on
    // by accident, it stays invisible until tuned.
    ghostColor: ["#000000", "#000000"],
  });

  // ---- NES-style rendering patches (wrapper-side, no engine fork) ----

  // Ghost piece: NES Tetris has none, but Vansh wants it for the modern
  // playability boost. Rendered in the active piece's color at low opacity
  // instead of the engine's default black-fill / white-outline (which
  // looked like a different colored block landing).
  tetris._drawGhost = function () {
    if (this.gameState !== ClassicTetris.STATE_DROP) return;
    // walk piece down to landing position
    const pos = [this.piecePosition[0], this.piecePosition[1]];
    while (this._canMove(this.piece, this.pieceRotation, pos, 0, 1)) {
      ++pos[1];
    }
    const shape = this.piece.rot[this.pieceRotation];
    const color = this.piece.col[0];
    const sq = this.squareSide;
    const ctx = this.context;
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = color;
    for (let i = 0; i < shape.length; ++i) {
      for (let j = 0; j < shape[i].length; ++j) {
        if (shape[i][j] && pos[1] + i > 1) {
          const x = this.boardX + (pos[0] + j) * sq;
          const y = this.boardY + (pos[1] + i) * sq;
          ctx.fillRect(x + 1, y + 1, sq - 2, sq - 2);
        }
      }
    }
    ctx.restore();
  };

  // NES-style block: a single solid fill + one small white square in the
  // upper-left corner as the "shine". No outer outline, no inner shadow —
  // adjacent cells are separated by a 1-pixel inset that exposes the black
  // background between them, matching the gridless NES playfield look.
  tetris._drawSquare = function (x, y, color /* border ignored */) {
    const sq = this.squareSide;
    const ctx = this.context;
    ctx.fillStyle = color;
    ctx.fillRect(x + 1, y + 1, sq - 2, sq - 2);
    const h = Math.max(2, Math.floor(sq / 5));
    const off = Math.max(2, Math.floor(sq / 7));
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + off, y + off, h, h);
  };

  // Override the engine's level + gravity curve. _getLevel is what the
  // engine queries internally to decide if it should update this.level
  // after a line clear — pointing it at score-based math keeps the engine's
  // own LEVEL_CHANGE pipeline working unchanged. _getFramesPerGridcell is
  // the gravity table; ours is gentler than NES's.
  tetris._getLevel = function () {
    return Math.floor(this.score / POINTS_PER_LEVEL);
  };
  tetris._getFramesPerGridcell = function (level) {
    return gentleFrames(level);
  };
  // Flat scoring (modern-Tetris values, no level multiplier). NES's
  // default is 40/100/300/1200 × (level+1) which makes a single Tetris at
  // level 3+ skip the player from sub-4000 to past 5000 in one clear,
  // collapsing the EFFECTS_THRESHOLD → WIN_THRESHOLD chaos window. Capping
  // a Tetris at 800 keeps the window meaningful (~3 Tetrises to cross both).
  tetris._getLinesScore = function (lines /* lvl ignored */) {
    if (lines === 1) return 100;
    if (lines === 2) return 300;
    if (lines === 3) return 500;
    if (lines === 4) return 800;
    return 0;
  };

  // Apply level 0 palette before the engine renders for the first time.
  applyPaletteForLevel(tetris, 0);

  let effectsFired = false;
  let winFired = false;

  // Drive level transitions from score on every SCORE_CHANGE (not just on
  // line clears). The engine fires SCORE_CHANGE inside its line-clear path,
  // so by the time we read newScore here, this.score is already updated and
  // we can mutate this.level + reapply the palette before the next frame.
  const onScoreChange = ({ newScore }) => {
    const newLevel = Math.floor(newScore / POINTS_PER_LEVEL);
    if (newLevel !== tetris.level) {
      tetris.level = newLevel;
      applyPaletteForLevel(tetris, newLevel);
      // Refresh framesTilDrop so the new (slightly faster) gravity kicks
      // in on the next piece instead of waiting for the lock.
      tetris.framesTilDrop = tetris._getFramesPerGridcell(newLevel);
    }

    // EFFECTS_THRESHOLD: all atmospheric visuals fire together (freaky
    // color cycle + 180° flip). No banner — the player hasn't officially
    // beaten Will's score yet, this is just "something is wrong".
    if (!effectsFired && newScore >= EFFECTS_THRESHOLD) {
      effectsFired = true;
      canvas.classList.add("freaky", "upside-down");
    }

    // WIN_THRESHOLD: Will's score is officially beaten = win. Stop the
    // game (gameLoop = false exits the engine's render loop without playing
    // the death-fill animation) and show the congrats overlay. The
    // willScoreBeaten CustomEvent fires here too — future slices hook this
    // for the real specimen ID / camera-number reveal.
    if (!winFired && newScore >= WIN_THRESHOLD) {
      winFired = true;
      overlayBig.textContent = "CONGRATULATIONS";
      // TODO(vansh): real victory message copy. Group 1 currently reveals
      // the species placeholder from config.correctSpecies; Group 2 still
      // needs the camera-number suffix reveal wired up.
      overlaySmall.innerHTML = config.id === 1
        ? `WILL'S SCORE BEATEN<br>The demobat species is variant "${config.correctSpecies}"`
        : "WILL'S SCORE BEATEN<br>[TODO: VICTORY MESSAGE / PUZZLE OUTPUT]";
      overlay.classList.add("show");
      tetris.gameLoop = false;
      document.dispatchEvent(new CustomEvent("willScoreBeaten", {
        detail: { score: newScore, group: config.id },
      }));
    }
  };

  // Keep the LEVEL_CHANGE handler as a safety net — applyPaletteForLevel is
  // idempotent, so reapplying when the engine fires its own event is fine.
  const onLevelChange = ({ newLevel }) => applyPaletteForLevel(tetris, newLevel);

  const onGameOver = () => {
    // If the win overlay is already up (because we hit WIN_THRESHOLD), don't
    // overwrite it with GAME OVER text — the engine still fires GAME_OVER as
    // part of its loop teardown.
    if (winFired) return;
    overlayBig.textContent = "GAME OVER";
    overlaySmall.textContent = "PRESS [ENTER] OR CLICK TO RESTART";
    overlay.classList.add("show");
  };

  const onGameStart = () => {
    overlay.classList.remove("show");
  };

  tetris.on(ClassicTetris.SCORE_CHANGE, onScoreChange);
  tetris.on(ClassicTetris.GAME_OVER, onGameOver);
  tetris.on(ClassicTetris.GAME_START, onGameStart);
  tetris.on(ClassicTetris.LEVEL_CHANGE, onLevelChange);

  const restart = () => {
    // Reset all the score-threshold treatments on restart so a new game
    // starts clean.
    canvas.classList.remove("upside-down", "freaky");
    effectsFired = false;
    winFired = false;
    overlay.classList.remove("show");
    applyPaletteForLevel(tetris, 0);
    tetris.setStartLevel(0); // TODO(vansh): expose level select if you want
    tetris.togglePlayPause();
  };

  restartBtn.addEventListener("click", restart);

  // Enter restarts from the game-over overlay. The engine's own keyboard
  // handler captures all the gameplay keys (arrows, Z/X, space, ESC/P),
  // so we only need our own listener for Enter when game-over is showing.
  const keyHandler = (e) => {
    if (e.key === "Enter" && overlay.classList.contains("show")) {
      e.preventDefault();
      restart();
    }
  };
  document.addEventListener("keydown", keyHandler);

  const exit = () => {
    document.removeEventListener("keydown", keyHandler);
    tetris.off(ClassicTetris.SCORE_CHANGE, onScoreChange);
    tetris.off(ClassicTetris.GAME_OVER, onGameOver);
    tetris.off(ClassicTetris.GAME_START, onGameStart);
    tetris.off(ClassicTetris.LEVEL_CHANGE, onLevelChange);
    tetris.quit();
    if (onExit) onExit();
  };

  exitBtn.addEventListener("click", exit);

  // DEV ONLY: if window.__tetrisScript is set, install scripted piece +
  // color sequence for replay authoring. No-op in production.
  installDevScript(tetris, ClassicTetris);

  // Auto-start so the player doesn't see a dead canvas — they already
  // clicked "Play Tetris" on the desktop stub.
  tetris.setStartLevel(0);
  tetris.togglePlayPause();

  return { exit };
}
