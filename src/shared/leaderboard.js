// Leaderboard data shape, shared between lock-screen attract panel and any
// future Tetris leaderboard display. Per-group entries live in src/config/.
//
// Shape:
//   { initials: "AAA", score: 12345 }
//
// For Group 2, the initials (read top to bottom) form the Vigenere key — see
// group2_design_doc.md Stage 1. The actual key/leaderboard content is still
// being designed; placeholders live in src/config/group2.js with TODOs.

export function formatLeaderboardLine(entry, index) {
  const rank = String(index + 1).padStart(2, " ");
  const initials = entry.initials.padEnd(3, " ");
  const score = String(entry.score).padStart(7, " ");
  return `${rank}. ${initials}   ${score}`;
}
