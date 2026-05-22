// Group 2: Comms / monitor access room.
// See group2_design_doc.md for full puzzle context.

export const group2Config = {
  id: 2,
  label: "HAWKINS NATIONAL LABORATORY",
  subLabel: "MONITORING SUBSYSTEM  //  CLEARANCE: RESTRICTED",

  // TODO(vansh): the real password is the Vigenere plaintext output — one
  // example from the design doc is "HAWKINS". Confirm final word before launch.
  // Case-insensitive comparison in lockScreen.js.
  password: "MIRKWOOD",

  // Admin app passcode — gates the MONITOR_ADMIN stub (see adminApp.js).
  // This is the output of the replay-decoding puzzle (Stage 2 of
  // group2_design_doc.md). Case-insensitive comparison in adminApp.js.
  adminPassword: "friendsdontlie",

  attract: {
    kind: "leaderboard",
    heading: "TETRIS — TOP SCORES",
  },

  // TODO(vansh): tune. Displayed "score to beat". Win triggers at willScore
  // + 1; atmospheric upside-down effects start earlier at EFFECTS_THRESHOLD.
  willScore: 5000,

  // Label shown on the admin-app desktop icon. Group 2 = MONITOR_ADMIN
  // per group2_design_doc.md. The app itself is a future slice; this is
  // just the icon's name.
  adminAppLabel: "MONITOR ADMIN",

  // Icon image rendered on the desktop for the admin app. If unset, the
  // desktop falls back to a letter-glyph in a beveled box (see desktop.js).
  adminIcon: "src/desktop/icons/monitor_admin.png",

  // MONITOR_ADMIN expected camera ID (see monitorAdmin.js). The address is
  // the wing locator + camera number concatenated (group2_design_doc.md
  // Stage 3 — wing from Stage 1 plaintext, camera number from beating
  // Will's Tetris score). Compared case-insensitively.
  //
  // TODO(vansh): replace placeholder with the real address once both halves
  // are finalized.-
  correctCameraId: "G-04-1847",

  // Destination opened by MONITOR_ADMIN after the correct camera ID is entered.
  // Replace with the real Zoom / browser-join URL before launch.
  secureFeedUrl: "https://caltech.zoom.us/j/2301231198",

  // Scores match the in-game ceiling: Will at 5000 (the score Tetris players
  // are trying to beat), 4 fillers below between 1500 and 4999.
  //
  // TODO(vansh): once the final Vigenere plaintext is chosen for the Stage 1
  // puzzle (see group2_design_doc.md), the initials here become CRITICAL —
  // the first letters read top-to-bottom must spell the Vigenere key. The
  // initials below are random placeholders only.
  leaderboard: [
    { initials: "WIL", score: 5000 },
    { initials: "MAX", score: 4720 },
    { initials: "ROB", score: 3890 },
    { initials: "DUS", score: 2540 },
    { initials: "MIK", score: 1820 },
  ],

  // Replays shown inside the Tetris app (REPLAYS menu). Each entry is a
  // YouTube video; the player embeds with autoplay + modest chrome.
  //
  // Structure: 4 numbered replays each encoding a chunk of the puzzle
  // password, plus 1 "TESTING" replay that's the worked-example tutorial
  // (Will's journal points at it as the decoded example). Replay numbers
  // are intentionally shuffled relative to date order — sorting by date
  // recovers the canonical chunk concatenation. Shared content with group1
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
