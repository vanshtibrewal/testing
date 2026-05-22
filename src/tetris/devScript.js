// DEV ONLY — scripted piece + color order for authoring replays that hide
// information in the piece sequence and/or colors. NOT used in production.
// This file is a no-op unless `window.__tetrisScript` is set before a game
// starts.
//
// Usage (from devtools console, before clicking PLAY TETRIS):
//
//   window.__tetrisScript = [
//     { piece: "T", color: "#ff0000" },
//     { piece: "O", color: "#00ff00" },
//     { piece: "I" },                 // no color = use level palette
//     { piece: "L", color: "white" },
//     ...
//   ];
//   // then start a new game; script[0] is the first piece in play,
//   // script[1] is the first NEXT preview, and so on. When the script
//   // runs out, the engine falls back to its normal NES randomizer.
//
// Pieces: "Z" "S" "O" "L" "J" "T" "I" (case-insensitive).
// Colors: any CSS color string. Applied per individual piece spawn — two
// pieces of the same type can have different colors, and a piece keeps its
// spawn color after locking even when later pieces of the same type spawn
// in different colors.

const PIECE_ID = { Z: 0, S: 1, O: 2, L: 3, J: 4, T: 5, I: 6 };

export function installDevScript(tetris, ClassicTetris) {
  const script = readScript();
  if (!script) return; // production / no script — leave the engine alone

  // Per-cell color storage so the active piece, its eventual locked cells,
  // and future pieces of the same type can all have different colors. The
  // engine normally derives a locked cell's color from `this.pieces[id].col`,
  // which is shared across every piece of that type — we shadow it.
  const W = tetris.boardWidth;
  const H = tetris.boardHeight;
  let cellColors = makeCellColors();
  function makeCellColors() {
    return Array.from({ length: H }, () => new Array(W).fill(null));
  }

  // Color "slots" for the two pieces currently on stage. _drawPiece uses
  // currentSpawnColor, _drawNext uses nextSpawnColor. Both fall back to the
  // engine's per-type palette color if a script entry omits `color`.
  let currentSpawnColor = null;
  let nextSpawnColor = null;
  let cursor = 0; // index of next script entry to consume

  function colorOf(entry) {
    return entry && entry.color ? [entry.color, entry.color] : null;
  }
  function pieceIdOf(entry) {
    return PIECE_ID[entry.piece.toUpperCase()];
  }

  // ---- piece sequence ---------------------------------------------------

  // _nextPieceId is what the engine calls to determine what goes into
  // `this.next`. We return the scripted piece id and stash its color into
  // `nextSpawnColor` so the preview renders correctly. When the script
  // runs out, fall back to the engine's original NES randomizer.
  tetris._nextPieceId = function () {
    if (cursor < script.length) {
      const entry = script[cursor++];
      nextSpawnColor = colorOf(entry);
      return pieceIdOf(entry);
    }
    nextSpawnColor = null;
    let nextId = (Math.random() * 8) | 0;
    if (nextId === 7 || nextId === this.piece.id) {
      nextId = (Math.random() * 8) | 0;
      nextId = (nextId + this.piece.id) % 7;
    }
    return nextId;
  };

  // _resetParams runs at the start of every play(). The engine's version
  // sets `this.piece` to a random piece and `this.next` via _nextPieceId.
  // We want script[0] in play, script[1] in the preview — so we let the
  // engine run first then correct.
  const origResetParams = tetris._resetParams.bind(tetris);
  tetris._resetParams = function () {
    cursor = 0;
    currentSpawnColor = null;
    nextSpawnColor = null;
    cellColors = makeCellColors();
    origResetParams();
    // After origResetParams: this.piece is random, this.next was consumed
    // from script[0] via our _nextPieceId (cursor is now 1). Reset cursor
    // and re-seat both pieces.
    if (script.length > 0) {
      const e0 = script[0];
      this.piece = this.pieces[pieceIdOf(e0)];
      this.piecePosition = this.piece.iniPos.slice(0);
      currentSpawnColor = colorOf(e0);
      cursor = 1;
    }
    if (script.length > 1) {
      const e1 = script[1];
      this.next = this.pieces[pieceIdOf(e1)];
      nextSpawnColor = colorOf(e1);
      cursor = 2;
    }
  };

  // _processARE handles the entry-delay between pieces and the moment
  // `this.piece = this.next`. We need to roll the color slots in lockstep:
  // the new currentSpawnColor is whatever the previous nextSpawnColor was,
  // and the new nextSpawnColor was just set by our _nextPieceId during
  // origProcessARE (so we capture the old value beforehand).
  const origProcessARE = tetris._processARE.bind(tetris);
  tetris._processARE = function () {
    const wasState = this.gameState;
    const oldNext = nextSpawnColor;
    origProcessARE();
    if (this.gameState === ClassicTetris.STATE_DROP && wasState === ClassicTetris.STATE_ARE) {
      currentSpawnColor = oldNext;
    }
  };

  // ---- per-cell color capture + rendering -------------------------------

  // On piece lock, snapshot the active piece's color into cellColors so
  // the cells keep this color even after future scripted pieces of the
  // same type mutate the shared palette.
  tetris._setPiece = function () {
    const p = this.piece.rot[this.pieceRotation];
    const col = currentSpawnColor || [this.piece.col[0], this.piece.col[1]];
    for (let i = 0; i < p.length; ++i) {
      for (let j = 0; j < p[i].length; ++j) {
        if (p[i][j]) {
          const r = this.piecePosition[1] + i;
          const c = this.piecePosition[0] + j;
          this.board[r][c] = this.piece.id;
          if (r >= 0 && r < H && c >= 0 && c < W) {
            cellColors[r][c] = col;
          }
        }
      }
    }
  };

  // Line-clear sync: the engine splices cleared rows out of `this.board`
  // and unshifts empty rows at the top (see _processBurn around line 1241
  // of the vendor file). LINE_CLEAR_END fires right after that, with the
  // original (pre-splice) row indices — mirror the operation on cellColors.
  tetris.on(ClassicTetris.LINE_CLEAR_END, ({ linesBurnt }) => {
    for (let i = linesBurnt.length - 1; i >= 0; --i) {
      cellColors.splice(linesBurnt[i], 1);
    }
    while (cellColors.length < H) {
      cellColors.unshift(new Array(W).fill(null));
    }
  });

  // _drawBoard reads from cellColors when available, falling back to the
  // shared per-type color (matches engine default).
  tetris._drawBoard = function () {
    if (this.gameState === ClassicTetris.STATE_PAUSE) return;
    for (let i = 2; i < H; ++i) {
      for (let j = 0; j < W; ++j) {
        const cell = this.board[i][j];
        if (cell === -1) continue;
        let col;
        if (cell === 7) col = this.gameOverColor;
        else col = (cellColors[i] && cellColors[i][j]) || this.pieces[cell].col;
        this._drawSquare(this.boardX + j * this.squareSide,
                         this.boardY + i * this.squareSide,
                         col[0], col[1]);
      }
    }
  };

  // _drawPiece uses currentSpawnColor for the falling active piece.
  tetris._drawPiece = function () {
    if (this.gameState !== ClassicTetris.STATE_DROP) return;
    const p = this.piece.rot[this.pieceRotation];
    const col = currentSpawnColor || this.piece.col;
    for (let i = 0; i < p.length; ++i) {
      for (let j = 0; j < p[i].length; ++j) {
        if (p[i][j] && this.piecePosition[1] + i > 1) {
          this._drawSquare(this.boardX + (this.piecePosition[0] + j) * this.squareSide,
                           this.boardY + (this.piecePosition[1] + i) * this.squareSide,
                           col[0], col[1]);
        }
      }
    }
  };

  // _drawNext uses nextSpawnColor for the preview slot.
  tetris._drawNext = function () {
    if (this.gameState === ClassicTetris.STATE_PAUSE || this.gameState === ClassicTetris.STATE_GAME_OVER) return;
    const p = this.next.rot[0];
    const b = this.next.box;
    const col = nextSpawnColor || this.next.col;
    for (let i = b[0]; i < b[0] + b[2]; ++i) {
      for (let j = b[1]; j < b[1] + b[3]; ++j) {
        if (p[i][j] !== 0) {
          this._drawSquare(this.nextOffsetX + (j - b[1]) * this.squareSide,
                           this.nextOffsetY + (i - b[0]) * this.squareSide,
                           col[0], col[1]);
        }
      }
    }
  };

  // _drawGhost: shadow the active piece in its currentSpawnColor at low
  // alpha (matches the wrapper's no-script ghost, but uses the scripted
  // color instead of the shared palette).
  tetris._drawGhost = function () {
    if (this.gameState !== ClassicTetris.STATE_DROP) return;
    const pos = [this.piecePosition[0], this.piecePosition[1]];
    while (this._canMove(this.piece, this.pieceRotation, pos, 0, 1)) {
      ++pos[1];
    }
    const shape = this.piece.rot[this.pieceRotation];
    const col = currentSpawnColor || this.piece.col;
    const sq = this.squareSide;
    const ctx = this.context;
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = col[0];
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

  console.log(`[tetris dev] Script loaded: ${script.length} pieces. ` +
              `Engine will fall back to random after the script ends.`);
}

function readScript() {
  if (typeof window === "undefined") return null;
  const s = window.__tetrisScript;
  if (!Array.isArray(s) || s.length === 0) return null;
  for (let i = 0; i < s.length; i++) {
    const e = s[i];
    if (!e || typeof e.piece !== "string" || !(e.piece.toUpperCase() in PIECE_ID)) {
      console.warn(`[tetris dev] script entry ${i} invalid: ${JSON.stringify(e)} — ignoring whole script`);
      return null;
    }
  }
  return s;
}
