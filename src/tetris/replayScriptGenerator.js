// DEV ONLY — generates `window.__tetrisScript` arrays for the replay-decoding
// puzzle. Importing this module attaches a few helpers to `window`; calling
// them is a no-op for production play.
//
// Usage (from devtools console, in the Tetris game):
//
//   // Generate one chunk's script:
//   const s = __makeReplayScript("FRI");
//
//   // Plug it in and restart the game:
//   window.__tetrisScript = s;
//   // Click EXIT then Play Tetris again, or just refresh — the game picks
//   // up the script at next start (see installDevScript in devScript.js).
//
//   // Generate every replay at once (testing + 4 chunks):
//   const all = __makeAllReplayScripts();
//   //   all.testing  -> BACKUP   (18 pieces, 6 signal + 12 noise)
//   //   all.fri      -> FRI      ( 9 pieces, 3 signal + 6 noise)
//   //   all.ends     -> ENDS     (12 pieces, 4 signal + 8 noise)
//   //   all.dont     -> DONT     (12 pieces, 4 signal + 8 noise)
//   //   all.lie      -> LIE      ( 9 pieces, 3 signal + 6 noise)
//
//   // Pretty-print a script as a copy-pasteable JS literal:
//   console.log(__formatTetrisScript(s));
//
//   // Sanity check — decode a script back to the chunk it encodes:
//   __decodeReplayScript(s);   // -> "FRI"
//
// See memory/project_replay_encoding_mechanic.md for full design context.

// Piece → letter triple (alphabetical-piece order, M=3 colors per piece).
const PIECE_LETTERS = {
  I: ["A", "B", "C"],
  J: ["D", "E", "F"],
  L: ["G", "H", "I"],
  O: ["J", "K", "L"],
  S: ["M", "N", "O"],
  T: ["P", "Q", "R"],
  Z: ["S", "T", "U"],
};

// Inverted: letter → { piece, offset }.
const LETTER_TO_PIECE_OFFSET = {};
for (const [piece, letters] of Object.entries(PIECE_LETTERS)) {
  letters.forEach((letter, offset) => {
    LETTER_TO_PIECE_OFFSET[letter] = { piece, offset };
  });
}

// Cool stage (signal): lightness-graded so offset reads as a gradient.
//   offset 0 (lightest) = white
//   offset 1            = level-0 green
//   offset 2 (darkest)  = level-0 blue
const SIGNAL_COLORS = ["#FCFCFC", "#58d854", "#0058f8"];

// Warm stage (noise): hue-distinct, no offset role.
const NOISE_COLORS = ["#fbd313", "#fb9b13", "#d61b1b"];

const ALL_PIECES = ["I", "J", "L", "O", "S", "T", "Z"];

// Canonical chunks for the FRIENDSDONTLIE puzzle. Order here is the
// canonical concatenation order (date-sorted in the configs).
const CHUNKS = {
  testing: "BACKUP",
  fri:     "FRI",
  ends:    "ENDS",
  dont:    "DONT",
  lie:     "LIE",
};

function letterToSignal(letter) {
  const lookup = LETTER_TO_PIECE_OFFSET[letter.toUpperCase()];
  if (!lookup) {
    throw new Error(
      `Letter "${letter}" is not in the encoded alphabet. ` +
      `Only A–U are representable (M=3, alphabetical pieces).`
    );
  }
  return { piece: lookup.piece, color: SIGNAL_COLORS[lookup.offset] };
}

function randomNoisePiece() {
  return {
    piece: ALL_PIECES[Math.floor(Math.random() * ALL_PIECES.length)],
    color: NOISE_COLORS[Math.floor(Math.random() * NOISE_COLORS.length)],
  };
}

// Pick `n` distinct indices from [0, total) uniformly at random.
function sampleIndices(total, n) {
  const indices = Array.from({ length: total }, (_, i) => i);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(Math.random() * (total - i));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices.slice(0, n);
}

// Interleave signals and noises, preserving signal order. Signal positions
// are picked uniformly at random across the full sequence so the visual
// distribution looks unstructured.
function interleave(signals, noises) {
  const total = signals.length + noises.length;
  const positions = sampleIndices(total, signals.length).sort((a, b) => a - b);
  const result = new Array(total);
  positions.forEach((pos, i) => { result[pos] = signals[i]; });
  let noiseIdx = 0;
  for (let i = 0; i < total; i++) {
    if (result[i] === undefined) result[i] = noises[noiseIdx++];
  }
  return result;
}

export function makeReplayScript(chunk, { noiseRatio = 2 } = {}) {
  const letters = [...chunk];
  const signals = letters.map(letterToSignal);
  const noiseCount = Math.round(signals.length * noiseRatio);
  const noises = Array.from({ length: noiseCount }, randomNoisePiece);
  return interleave(signals, noises);
}

export function makeAllReplayScripts(opts = {}) {
  const out = {};
  for (const [name, chunk] of Object.entries(CHUNKS)) {
    out[name] = makeReplayScript(chunk, opts);
  }
  return out;
}

// Pretty-print a script as a copy-pasteable `window.__tetrisScript = [...]`.
export function formatScript(script) {
  const lines = script.map(
    ({ piece, color }) => `  { piece: "${piece}", color: "${color}" },`
  );
  return "window.__tetrisScript = [\n" + lines.join("\n") + "\n];";
}

// Decode a script back to the chunk letters it encodes. Reads only the
// signal-colored pieces (cool stage); warm noise pieces are skipped.
// Useful for verifying a generated script matches the intended chunk.
export function decodeScript(script) {
  return script
    .map(({ piece, color }) => {
      const offset = SIGNAL_COLORS.indexOf(color);
      if (offset === -1) return null;
      return PIECE_LETTERS[piece][offset];
    })
    .filter((l) => l !== null)
    .join("");
}

// Attach console helpers. Side-effect on import; harmless otherwise.
if (typeof window !== "undefined") {
  window.__makeReplayScript = makeReplayScript;
  window.__makeAllReplayScripts = makeAllReplayScripts;
  window.__formatTetrisScript = formatScript;
  window.__decodeReplayScript = decodeScript;
  window.__replayChunks = CHUNKS;
}
