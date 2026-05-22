// Group 1: Lab / DNA decoding room.
// See group1_design_doc.md for full puzzle context.

export const group1Config = {
  id: 1,
  label: "HAWKINS NATIONAL LABORATORY",
  subLabel: "SPECIMEN ANALYSIS TERMINAL  //  CLEARANCE: RESTRICTED",

  // 6-digit numeric login code, output of Decoder P applied to the 30-symbol
  // wall sequence. Full puzzle content (mapping, sequence, decoders) lives in
  // group1_bat_dna_puzzle.md. Value 110683 = November 6, 1983 (Will Byers
  // disappearance date). Case-insensitive comparison in lockScreen.js.
  password: "110683",
  // Triggers the numeric-input UI treatment on the lock screen
  // (lockScreen.js): prompt becomes "ENTER 6-DIGIT CODE:" and inputmode is
  // set to "numeric" so the kiosk keyboard reads as a digit field.
  passwordKind: "numeric",

  // Admin app passcode — gates the SPECIMEN_ANALYSIS stub (see adminApp.js).
  // This is the output of the replay-decoding puzzle (Stage 3 of
  // group1_design_doc.md). Case-insensitive comparison in adminApp.js.
  adminPassword: "friendsdontlie",

  // No attract panel for Group 1's lock screen — password input is centered
  // on the screen (see lock-layout--centered in lockScreen.css). The worked
  // decoder example from group1_design_doc.md Stage 2 lives elsewhere in the
  // physical room, not on the lock screen.

  // TODO(vansh): tune. Spec suggests "hard enough to feel earned but not
  // impossible in ditch-day timeframes". Same value across groups is fine.
  // This is the displayed "score to beat". Win triggers at willScore + 1
  // (see WIN_THRESHOLD in tetris.js); atmospheric upside-down effects start
  // earlier at EFFECTS_THRESHOLD.
  willScore: 5000,

  // Label shown on the admin-app desktop icon. Group 1 = SPECIMEN_ANALYSIS
  // per group1_design_doc.md. The app itself is a future slice; this is
  // just the icon's name.
  adminAppLabel: "SPECIMEN ANALYSIS",

  // Icon image rendered on the desktop for the admin app. If unset, the
  // desktop falls back to a letter-glyph in a beveled box (see desktop.js).
  adminIcon: "src/desktop/icons/specimen_analysis.png",

  // SPECIMEN_ANALYSIS expected query (see specimenAnalysis.js). DNA comes
  // from the room's Decoder D puzzle (10-nt output, see
  // group1_bat_dna_puzzle.md); species is revealed by beating Will's Tetris
  // score (group1_design_doc.md Stage 4 — was originally a numeric specimen
  // ID, now a species name). Both compared case-insensitively, DNA also
  // whitespace-stripped.
  //
  // TODO(vansh): replace species placeholder once finalized.
  correctDna: "ATGCATTAGC",
  correctSpecies: "DEMOBAT-X67",

  // Group 1 doesn't display a leaderboard on the lock screen, but the data
  // structure is kept here so future surfaces (in-game leaderboard, post-game
  // screen, etc.) can read from one place. Will is intentionally listed.
  leaderboard: [
    { initials: "WIL", score: 5000 },
    { initials: "ELE", score: 4200 },
    { initials: "MAX", score: 3800 },
    { initials: "DUS", score: 3100 },
    { initials: "LUC", score: 2700 },
  ],

  // Replays shown inside the Tetris app (REPLAYS menu). Each entry is a
  // YouTube video; the player embeds with autoplay + modest chrome.
  //
  // Structure: 4 numbered replays each encoding a chunk of the puzzle
  // password, plus 1 "TESTING" replay that's the worked-example tutorial
  // (Will's journal points at it as the decoded example). Replay numbers
  // are intentionally shuffled relative to date order — sorting by date
  // recovers the canonical chunk concatenation. Shared content with group2
  // (same YouTube IDs in both group configs).
  //
  // Order in array = order in the folder grid. TESTING is shown first as
  // the worked-example tutorial; the 4 numbered replays follow.
  //
  // Tile     | Chunk | Date          | Decoded
  // TESTING  | BACKUP| 01.01.70      | B A C K U P
  //    1     | LIE   | 09.11.87 (4th)| L I E
  //    2     | ENDS  | 03.04.83 (2nd)| E N D S
  //    3     | DONT  | 06.12.84 (3rd)| D O N T
  //    4     | FRI   | 07.08.81 (1st)| F R I
  // Date-sort order across the 4 chunks: FRI + ENDS + DONT + LIE = FRIENDSDONTLIE.
  replays: [
    { youtubeId: "TQlRf6U5ldQ", label: "TESTING", score: 1441, date: "01.01.70" },
    { youtubeId: "XcGWQ6bAfpk", number: 1, score:  253, date: "09.11.87" },
    { youtubeId: "TqFxdontYv8", number: 2, score:  354, date: "03.04.83" },
    { youtubeId: "bJZx59qurTk", number: 3, score:  657, date: "06.12.84" },
    { youtubeId: "jokTIQII8Lg", number: 4, score:  355, date: "07.08.81" },
  ],
};
