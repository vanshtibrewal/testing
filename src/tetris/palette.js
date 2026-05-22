// NES-style level palette.
//
// The two arrays below are lifted verbatim from mwmayerle/JS-Tetris
// (https://github.com/mwmayerle/JS-Tetris), MIT-licensed. They cycle every
// 10 levels (the NES Tetris convention) and pair two distinct colors per
// level. Each piece falls into one of two groups and inherits one of the
// two colors — that's what gives NES Tetris its "two-piece-color + white
// highlight" look in any given level (real NES additionally uses white
// as a third color for some pieces in some levels; we keep it simpler).

export const SOLID_COLORS = [
  "#58d854", "#DF5FDF", "#9FDF00", "#7c7c7c", "#a80020",
  "#1A72FF", "#fdc158", "#3FDF7F", "#F60000", "#fb9b13",
];

export const OUTLINE_COLORS = [
  "#0058f8", "#BF00B3", "#00a800", "#f83800", "#4F2BE3",
  "#0025C5", "#f83800", "#E40058", "#0000FF", "#E40058",
];

// White, used as the third "piece color" in NES Tetris. Per level NES
// assigns each piece type to one of three slots (color A, color B, or
// white). We pick one fixed grouping; per-level reshuffling is finer-
// grained authenticity than we need.
const HIGHLIGHT_COLOR = "#FCFCFC";

const GROUP_A = ["zColor", "tColor", "jColor"];  // SOLID_COLORS[i]
const GROUP_B = ["sColor", "lColor", "oColor"];  // OUTLINE_COLORS[i]
const GROUP_C = ["iColor"];                       // always white (I-piece)

// Mutate the engine's piece color arrays in place. The engine stores
// `this.pieces[i].col = this.zColor` (by reference), so updating the
// contents of the underlying array propagates to every piece automatically.
// Both slots are set to the same color because our `_drawSquare` override
// uses a single color (the "border" slot is ignored under the NES style).
export function applyPaletteForLevel(tetris, level) {
  const i = ((level % 10) + 10) % 10;
  const a = SOLID_COLORS[i];
  const b = OUTLINE_COLORS[i];
  for (const name of GROUP_A) { tetris[name][0] = a; tetris[name][1] = a; }
  for (const name of GROUP_B) { tetris[name][0] = b; tetris[name][1] = b; }
  for (const name of GROUP_C) { tetris[name][0] = HIGHLIGHT_COLOR; tetris[name][1] = HIGHLIGHT_COLOR; }
}
