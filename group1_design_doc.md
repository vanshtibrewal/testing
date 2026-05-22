# Ditch Day Stack — Group 1 (Lab / DNA Decoding) Design Doc

## Premise

Caltech senior Ditch Day stack, Stranger Things themed. Underclassmen participants are split into two groups solving complementary puzzle rooms that must eventually communicate with each other to win. This doc covers **Group 1**, the "lab / DNA decoding" group. Companion doc covers Group 2 (monitor access).

**Narrative setup:** Group 1 enters from the Demobat room carrying a color → symbol mapping. They arrive in a **Hawkins Lab**-themed room: lab notebooks, specimen jars, scientific equipment, a lab computer. On the wall is a long color sequence labeled "BAT DNA — SAMPLE 04." Their goal is to decode the DNA, unlock the lab's specimen-analysis software, and query it to get the GPS coordinates of the bats. A wall of lights also receives a transmission from Group 2 (handled outside this doc — Vansh has a plan).

The two groups complete in parallel and combine their outputs to win. This doc structurally mirrors the Group 2 doc to make cross-room consistency easy to maintain.

## Design constraints

- **8–9 participants.** Most should be engaged most of the time.
- **Only 1 person can use the computer actively at any moment.** Passive viewing is fine.
- **Handful of high-quality, effortful puzzles**, not many small ones. Tedium is okay in moderation.
- **Target time: ~55–60 minutes**, parallel to Group 2.
- **Physical parallelization encouraged.**
- **No 3D printing.** Paper, books, standard objects only.
- **Tetris replay puzzle is shared between rooms.** Same mechanic, different decoded password.

---

## Stage 1: Color → symbol lookup

**Goal:** Apply the color→symbol mapping brought in from the Demobat room to the "BAT DNA — SAMPLE 04" wall sequence.

A short warm-up that orients the group on entry. Group 2 has no analog for this stage — it gives Group 1 something to immediately bite into. 3–4 people work through the color sequence with the mapping; others can start exploring the room and finding physical clues for Stage 2.

The wall sequence should be **60 colors long**, so that the resulting 60-symbol sequence is divisible by both 3 and 5 (needed for the dual decoders in Stage 2).

**Output:** A 60-symbol sequence.

**Time: ~10 min.**

---

## Stage 2: Dual decode — password AND DNA

**Goal:** The 60-symbol sequence is dual-use. Two distinct decoders exist in the room, both applied to the same symbol sequence with different groupings:

- **Decoder P (password):** Groups of 5 symbols → one digit (0–9). 60 symbols → 12-digit login password.
- **Decoder D (DNA):** Groups of 3 symbols → one nucleotide (A/T/C/G). 60 symbols → 20-nucleotide DNA sequence.

The same physical symbol sequence is read twice with different chunkings, producing two completely different outputs. The realization that there are two valid decodings of the same data is itself the "click" moment of the puzzle.

### Phase 1 — Discover two decoders (whole group, ~5 min)

Both decoders are present in the room as physical fragments. Their presentation is **somewhat obvious** — visually distinguishable so the group notices both exist without it being spelled out. The lab notebook / journal can hint with something like "Sample 04 carries the access code and the genome."

Different physical media for each decoder helps the visual separation:
- One decoder on lab notebook pages, the other on specimen jar labels
- Or one on photographs (back side), the other on file folders
- Final media choice TBD — see open questions

### Phase 2 — Split and decode in parallel

The group naturally splits in half.

#### Password thread (4 people, ~12 min)

- Assemble Decoder P (the 5-symbol → digit lookup table). Assembly order is the puzzle here — fragments hidden across physical lab objects and must be sequenced correctly (by date, specimen number, or some other clue).
- Substitute groups of 5 symbols → 12-digit number.
- That number is the **lab computer login password.** Type it in to unlock the computer for Stage 3.

#### DNA thread (4 people, ~15 min)

- Assemble Decoder D (the 3-symbol → A/T/C/G lookup table). Same kind of assembly puzzle, different media.
- Substitute groups of 3 symbols → 20-nucleotide sequence.
- Set this DNA sequence aside; it's the Part 1 input for Stage 4's database query.

### Validation

The lab computer's lock screen displays a **worked mini-example**: a short symbol sequence with both decoders applied, showing the resulting digit/nucleotide. Either thread can validate their assembled decoder against this example before committing to the full substitution.

**Outputs:**
- Lab computer logged in (via Decoder P → 12-digit password)
- 20-nucleotide DNA sequence in hand (via Decoder D, set aside for Stage 4)

**Time: ~15–18 min total (threads run in parallel).**

---

## Stage 3: Unlock the analysis software

**Goal:** Enter the admin password to unlock the specimen-analysis software inside the lab computer.

Once logged in (Stage 2 password), the desktop reveals:
- A **replays folder** containing 6–8 short Tetris replay files
- A locked **SPECIMEN_ANALYSIS** application prompting for an admin password
- The Tetris game itself, now playable
- A read-me / notes file with flavor text and possibly subtle hints

### Puzzle — Tetris replay decoding (whole group, ~18 min)

Direct mirror of Group 2 Stage 2. Same shared mechanic.

#### Phase 1: Crack one replay (3–4 people huddled at computer, ~8–10 min)

The encoding mechanic is non-obvious. Will's-equivalent journal (lab researcher's logbook? Nancy's? Jonathan's?) contains a partial worked example — one replay paired with one decoded letter — but does not spell out the mechanic.

The encoding mechanic itself is the **shared open question** between the two rooms. See open questions.

#### Phase 2: Parallelize across replays (everyone, ~8–10 min)

Once the encoding is known, divide up. One person plays each replay at the computer in turn while others transcribe and decode in parallel using paper.

**Output:** Admin password for SPECIMEN_ANALYSIS.

---

## Stage 4: Query the specimen database

**Goal:** Enter the correct query into SPECIMEN_ANALYSIS to retrieve the GPS coordinates of the bats.

The admin software is a **Library-of-Babel-style query interface** for the specimen database. Direct mirror of Group 2's Stage 3 mechanic.

Two-part query:

### Part 1 — DNA sequence (already in hand from Stage 2)

The 20-nucleotide sequence the DNA thread produced.

### Part 2 — Species name (from beating Will's Tetris score)

Beating Will's high score triggers the **upside-down glitch sequence**, which reveals a **species name** (free-form string, not a numeric ID — this was changed from "3–4 digit specimen ID" on 2026-05-20). Without it, the query is incomplete.

### Submitting the query

`DNA sequence + Species` → entered into SPECIMEN_ANALYSIS → returns **GPS coordinates of the bats.** Implementation: [src/adminApp/specimenAnalysis.js](src/adminApp/specimenAnalysis.js), with expected values in [src/config/group1.js](src/config/group1.js) (`correctDna`, `correctSpecies`).

### Wrong-query feedback

While the group iterates on the query (testing partial DNA, waiting on Tetris, etc.), wrong inputs return one of a small pool of pre-built responses, hashed so the same wrong query returns the same thing:

- `SPECIMEN UNKNOWN` / "no match in database"
- Redacted lab incident reports (mostly blacked out)
- Fake specimen records with mutated-creature descriptions
- `CLASSIFIED — CLEARANCE REQUIRED`
- "QUERY MALFORMED — CHECK SEQUENCE LENGTH"
- 1–2 atmospheric / comedic red herrings

Only ~5–8 short responses need to be made. The hashing trick fakes a vast database cheaply. Tone (atmospheric vs comedic vs mixed) is still open — shares the same call as Group 2's wrong-feed clips.

### Parallelism in Stage 4

- DNA sequence is already in hand → 1 person at the keyboard testing partial queries
- 1 player + 1–2 watching on Tetris (Part 2)
- The rest can browse junk responses, double-check the DNA sequence, or look ahead at any remaining room elements

**Output:** GPS coordinates of the bats.

**Time: ~10 min.**

---

## Stage 5: Receive transmission from Group 2

**Out of scope for this doc.** Vansh has a plan for the lights handshake. The GPS coordinates from Stage 4 combine with whatever Group 2 transmits to produce the final win condition.

---

## Production checklist

### Physical objects needed in Group 1's room

- Lab computer running custom lock-screen + analysis software + Tetris
  - Lock screen shows worked mini-example for both decoders
  - Locked behind 12-digit login password (from Decoder P)
- Wall of receiving lights (handled in Group 2 / lights design)
- Long color sequence on a wall labeled "BAT DNA — SAMPLE 04" (60 colors)
- Color → symbol mapping (carried in from Demobat room — not produced here)
- Decoder P fragments distributed across one physical medium (e.g., lab notebook pages)
- Decoder D fragments distributed across a different physical medium (e.g., specimen jar labels)
- Lab journal / researcher's logbook containing:
  - Hint about there being "an access code and a genome"
  - Replay decoding hint (one worked example, mechanic not spelled out)
  - General lore / flavor
- Piece-name reference (wall printout or whiteboard): the 7 standard tetromino shapes drawn neutrally with their letter names (I, J, L, O, S, T, Z). No colors, no encoding info — just shape → letter name. Required for the replay-decoding puzzle since the alphabetical-piece rule depends on participants knowing each piece's standard name. Belongs on the wall (not just in the journal) so participants can glance at it repeatedly while decoding.
- Lab decor: specimen jars, glassware, test tubes, posters, clipboards
- Possibly a Hawkins Lab map or organizational chart on the wall (atmospheric)

### Software needed

- Lock screen with worked decoder example
- Login prompt (12-digit numeric password)
- Desktop with replays folder, SPECIMEN_ANALYSIS app, possibly notes file
- Tetris game with replay playback
  - Pre-baked replay files (6–8) encoding the admin password
  - Hardcoded high score belonging to Will
  - Upside-down glitch on beating Will's score, revealing a species name
- SPECIMEN_ANALYSIS: admin password gate → database query interface
  - Query parser accepting DNA sequence + species name
  - Routing: correct query → GPS coordinates; wrong queries → pre-built responses via hash
- ~5–8 pre-built wrong-query responses (text/document style)

---

## Open design questions

1. **Tetris replay encoding mechanic.** Shared with Group 2. Highest priority. Must reward parallel hypothesis-testing.

2. **Physical media for the two decoders.** Lab notebook pages vs. specimen jar labels vs. photographs vs. file folders vs. some combination. Should be visually distinguishable so participants notice there are two distinct decoders.

3. **Assembly ordering clues for the decoder fragments.** Each decoder's fragments need an ordering scheme (date, specimen number, alphabetical, etc.).

4. **Specific DNA sequence content.** What 20-nucleotide sequence is the correct one? Could be arbitrary; could embed a thematic in-joke for participants who notice (e.g., translates to a Stranger Things reference under a stretch interpretation).

5. **Specific login password.** The 12 digits — arbitrary, or thematic (Hawkins Lab phone number, episode air date, etc.)?

6. **Lab journal contents and tone.** Whose journal is it? Bob Newby? An unnamed Hawkins researcher? Affects flavor and the voice of the hints.

7. **Tone of wrong-query responses.** Atmospheric (redacted reports, classified warnings) vs. comedic (fake specimens with absurd descriptions) vs. mixed. Same call as Group 2.

8. **Upside-down glitch implementation.** Visual specifics of the score-beat effect. Implementation detail.

9. **Reset/penalty behavior on failed password attempts.** Should the 12-digit login have an attempt counter / reset / cooldown? Mirrors Group 2's "3 attempts remaining" question.

10. **Cross-group transmission handshake.** Out of scope — Vansh has a plan.

---

## Time / load summary

| Stage | Puzzle | People | Time |
|---|---|---|---|
| 1 | Color → symbol lookup | 3–4 | ~10 min |
| 2 | Phase 1: Discover two decoders | all | ~5 min |
| 2 | Password thread: assemble Decoder P + substitute | 4 | ~12 min |
| 2 | DNA thread: assemble Decoder D + substitute | 4 | ~15 min |
| 3 | Tetris replay decoding (crack one → parallelize) | 3–4 → all | ~18 min |
| 4 | Beat Will's Tetris score (Part 2) | 1 + 2 | parallel |
| 4 | Submit query, handle junk responses | 1 + others | parallel |

**Total: ~55–60 min.** Roughly parallel to Group 2's ~50–60 min.

### Structural parity with Group 2

| Group 2 stage | Group 1 stage | Shared mechanic |
|---|---|---|
| Stage 1: Vigenère cipher → login | Stage 2: Dual decoders → login | Manual decode of a sequence; both rooms log in |
| Stage 2: Tetris replays → admin pwd | Stage 3: Tetris replays → admin pwd | **Identical replay mechanic, different content** |
| Stage 3: Address query → camera feed | Stage 4: DNA query → GPS coords | Two-part query, hash-routed junk responses, Tetris-glitch supplies one component |
| Stage 4: Switch experimentation → transmit | Stage 5: Receive transmission | Lights handshake (out of scope) |

Group 1 also has a unique Stage 1 (color→symbol warm-up) with no Group 2 analog.

# just add a cheat-code to the tetris game if they're running behind