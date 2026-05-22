# Ditch Day Stack — Group 2 (Monitor Access) Design Doc

## Premise

Caltech senior Ditch Day stack, Stranger Things themed. Underclassmen participants are split into two groups solving complementary puzzle rooms that must eventually communicate with each other to win. This doc covers **Group 2**, the "monitor access" group.

**Narrative setup:** Group 2 enters from Castle Byers already knowing the answer they need to convey: *"Will is in the bat cave."* They cannot leave their room or speak to Group 1. They must use the apparatus in their room — a computer terminal and a wall of unlabeled light switches — to communicate this message to Group 1, who can see the lights but doesn't know what they mean yet. Group 1 has the symbol/color decoding key on their side.

The computer is locked. The room has Will's journal and various physical clues. They must:
1. Log into the computer
2. Get admin access to the monitor software
3. Use the software to find the camera feed showing Group 1's room
4. Use that feed to map the switches → lights, then transmit the message

## Design constraints

- **8–9 participants.** Most should be engaged most of the time.
- **Only 1 person can use the computer actively at any moment** (e.g., typing, playing Tetris). Passive viewing by others is fine.
- **Handful of high-quality, effortful puzzles**, not many small ones. Tedium is okay in moderation — finishing should feel earned.
- **Target time: ~50–60 minutes** for the full Group 2 experience.
- **Physical parallelization is encouraged.** Notebooks, hidden objects, multi-person physical puzzles.
- **No 3D printing.** Books, cards, paper, and standard objects only.

---

## Stage 1: Unlock the computer

**Goal:** Enter the login password at the locked terminal.

**Lock screen:** Old-timey terminal interface displaying `LOGIN: ___` with "3 attempts remaining." Running in attract mode behind the prompt is a **Tetris leaderboard** showing player initials and scores. The leaderboard is readable but the computer is otherwise non-interactive.

### Puzzle A — Vigenère cipher, split into three threads

#### A1: Assemble the ciphertext (2–3 people, ~10 min)

The ciphertext is fragmented across physical objects in the room. Participants must sequence them correctly before any decryption can succeed; a wrong order yields garbled text and wastes decryption attempts.

Implementation options (can combine):
- **Playing cards.** Ciphertext fragments printed on the backs of a deck of cards. Ordering clue: card values form a sequence (e.g., A through K of a single suit), or the right cards form a poker hand whose order is canonical.
- **Books on a shelf.** Ciphertext fragments written along the fore-edges of books. Ordering clue: a property of the books themselves — publication year, alphabetical by author, height, color.
- **Combined.** Cards contribute half the ciphertext, books the other half, interleaved.

Recommendation: lean into both if possible, since they hold different people doing different tactile work.

#### A2: Extract the key (1 person, ~2 min)

The Vigenère key is the initials of the players on the leaderboard, read top to bottom. Someone has to notice the leaderboard, read the initials, announce the key.

The leaderboard names should be carefully chosen — see "Leaderboard content" under open questions.

#### A3: Manual decryption (4–5 people, ~15 min)

Once ciphertext and key are in hand, chunks are distributed and people grind through manual Vigenère decryption with reference sheets (a Vigenère table printed and left in the room).

**The plaintext should be a sentence, not just a word.** The login password is one component of it. The remainder is **lore that resurfaces in Stage 3** — specifically a Part 1 clue about which "wing" the target camera is in. Example plaintext:
> THE PASSWORD IS HAWKINS THEY ARE HOLDING HIM IN G WING

→ Login password: `HAWKINS`
→ Stage 3 callback: "G wing"

**Output:** Login password.

---

## Stage 2: Unlock the admin software

**Goal:** Enter the admin password to unlock the monitor/camera-access software.

After login, the desktop reveals:
- A **replays folder** containing 6–8 short Tetris replay files
- A locked **MONITOR_ADMIN** application prompting for a password
- The Tetris game itself, now playable (though no one needs to play yet)
- A read-me/notes file with flavor text and possibly subtle hints

### Puzzle B — Replay decoding (whole group, ~18 min)

This puzzle has two phases:

#### Phase 1: Crack one replay (3–4 people huddled at computer, ~8–10 min)

The encoding mechanic is non-obvious. Participants watch the first replay, hypothesize, and test theories. Will's journal contains a partial example — one replay paired with one decoded letter — but does not spell out the mechanic.

**The mechanic itself is an open design question (see "Open questions" below).** Candidate mechanics:
- Column positions where I-pieces land form a number/letter sequence
- Sequence of rotations applied to a specific piece type
- Count of line clears in the replay
- Final stacked silhouette draws a letter
- Some combination of the above (different replays use different sub-mechanics, with the journal indicating which)

Whatever the mechanic, it should:
- Reward testing multiple hypotheses simultaneously (so 3–4 people can each work an angle)
- Not be solvable by the first thing anyone tries
- Generalize cleanly so once cracked, all remaining replays decode the same way

#### Phase 2: Parallelize across replays (everyone, ~8–10 min)

Once the encoding is known, the group divides up. One person plays each replay back at the computer in turn (or all queued sequentially) while others transcribe and decode in parallel using paper. With 6–8 replays and 8–9 people, this phase moves quickly but produces a meaty chunk of group work.

**Output format:** The combined letters from the replays form either the admin password directly, or an instruction pointing to something else in the room (e.g., `USE BIRTHDAY` where Will's birthday is in the journal).

**Output:** Admin password.

---

## Stage 3: Find the right camera

**Goal:** Enter the correct camera address into the admin software to pull up the live feed of Group 1's room.

The admin software is a **Library-of-Babel-style camera query interface.** There is no grid of thumbnails — participants type an address (e.g., `G-04-1847`) and the system returns either the requested feed or an error/placeholder response. Only one specific address returns the live feed.

The address has two components:

### Part 1 — The locator (3–4 people, ~5–8 min)

This narrows down *which* wing/section. Sources:
- The **Stage 1 plaintext** (e.g., "G wing") — a lore callback that pays off the cipher work
- Possibly the **journal** with a corroborating reference
- Possibly a **campus map on the wall** with labeled rooms/wings to cross-reference

Difficulty kept light by design — Stage 1 and 2 already carry the puzzle weight.

### Part 2 — The specific camera number (1 player + 1–2 watching, parallel)

Beating Will's high score in Tetris triggers an **"upside-down" glitch sequence** (visual implementation TBD) that displays a 3–4 digit number. This is the camera number within the wing.

Without it: 10,000-attempt brute force, effectively impossible.

### Putting it together

`Part 1 + Part 2` → concatenated address → entered into admin software → live feed of Group 1's room appears.

### Wrong-address feedback (the Library of Babel atmosphere)

While participants test hypotheses, they will enter wrong addresses. The system returns one of a small pool of pre-built responses, selected by hashing the input so the same wrong address always returns the same thing:

- `FEED UNAVAILABLE` / static screen — most wrong addresses
- A dark, foggy still or short loop — "the Upside Down"
- An empty hallway or boiler-room loop — generic surveillance
- A timestamp-only black screen — "camera offline"
- An error: `ENCRYPTED — CLEARANCE REQUIRED`
- 1–2 specific feeds with red-herring content (flickering light, wall clock)

Only ~5–8 short clips/stills need to be made. The hashing trick fakes an enormous address space cheaply.

**Tone of these clips is still open** — atmospheric/spooky vs. comedic vs. mixed. (Comedy options include: a feed of Will eating snacks, an obviously-costumed person, etc.) Vansh has expressed enthusiasm for the comedic angle on at least some of these.

### Parallelism in Stage 3

- 3–4 people working on Part 1 (interpreting clues, discussing the wing)
- 1 player + 1–2 watching on Tetris (Part 2)
- 1 person at the keyboard testing candidate addresses — this is the "exploration" role and the audience for the junk feeds

Whichever side finishes first waits briefly for the other; they meet at the keyboard to enter the final address.

**Output:** Live camera feed of Group 1's room visible on the monitor.

---

## Stage 4: Switch mapping + transmit

**Goal:** Use the wall of switches to send `WILL IS IN THE BAT CAVE` (or equivalent) to Group 1 via their wall of colored lights.

No puzzle, just experimentation:

- **Mapping phase (~5–7 min):** With the camera feed showing Group 1's room, participants systematically flip switches and watch which lights change. They record the switch-to-light mapping in a notebook. 8–9 people can divide and conquer.
- **Encoding + transmission phase (~3–5 min):** Using whatever encoding the lights system supports (TBD — see cross-group section), they spell out the message.

This is the victory-lap collaboration moment — everyone is doing something visible, the camera feed is showing real-time results of their actions, and the cross-group payoff lands.

---

## Cross-group dependencies (Group 1)

Group 2's Stage 4 depends on properties of Group 1's room that haven't been designed yet. Specifically:

- **Group 1 has a color → symbol mapping** brought from the Demobat room.
- **Group 1's room has a wall of lights + letters.** Per Vansh's notes, the lights flicker randomly until Group 2 takes control.
- **Open: the encoding handshake.** How does Group 2 know what encoding Group 1 expects? Options previously discussed:
  1. Group 2 also has a symbol → letter half of the cipher (in the journal), so they spell symbols via colors. Requires Group 1 to also have a symbol → letter map.
  2. Direct color → letter encoding using Group 1's color→symbol map where symbols are letter-shaped.
  3. The flickering lights are the channel — when Group 2 takes admin control, the noise becomes signal.

This must be locked down when Group 1 is designed. The decision affects:
- Number and color of lights in Group 1's room
- Number of switches in Group 2's room
- Whether Group 2 needs additional decoding material in their journal

---

## Production checklist

### Physical objects needed in Group 2's room

- Computer running custom lock-screen + admin software + Tetris
- Wall of light switches (count TBD based on cross-group handshake)
- Wall of lights visible to Group 1 via camera (these go in Group 1's room)
- Camera positioned in Group 1's room with feed routed to Group 2's admin software
- Books on a shelf (with ciphertext on fore-edges)
- Deck of playing cards (with ciphertext on backs)
- Will's journal — handwritten or printed notebook containing:
  - Replay decoding hint (one worked example, mechanic not spelled out)
  - Stage 3 corroborating clue about wing
  - General flavor / lore
  - Possibly other hints (e.g., reminder about leaderboard initials, format guidance for password attempts)
- Piece-name reference (wall printout or whiteboard): the 7 standard tetromino shapes drawn neutrally with their letter names (I, J, L, O, S, T, Z). No colors, no encoding info — just shape → letter name. Required for the replay-decoding puzzle since the alphabetical-piece rule depends on participants knowing each piece's standard name. Belongs on the wall (not just in the journal) so participants can glance at it repeatedly while decoding.
- Vigenère table reference sheets (multiple copies)
- Possibly a campus/Hawkins map on the wall

### Software needed

- Lock screen with Tetris leaderboard in attract mode
- Login prompt (3 attempts, reset behavior on failure)
- Desktop with replays folder, MONITOR_ADMIN app, possibly notes file
- Tetris game with replay playback
  - Pre-baked replay files (6–8) encoding the admin password chunks
  - Hardcoded high score belonging to Will
  - Upside-down glitch triggered on beating Will's score, displaying camera number
- MONITOR_ADMIN: admin password gate, then camera query interface
  - Address parser
  - Routing: correct address → live feed; wrong addresses → pre-built clips via hash
- ~5–8 short pre-recorded clips for wrong-address responses
- Live camera stream from Group 1's room

---

## Open design questions

1. **Tetris replay encoding mechanic.** Highest priority. Determines whether Stage 2 holds the group's attention or collapses. Should reward parallel hypothesis-testing. See Stage 2 for candidates.

2. **Tone of wrong-address clips.** Atmospheric vs. comedic vs. mixed. Vansh leans toward including some comedic ones.

3. **Cross-group light encoding handshake.** See Group 1 dependencies. Affects switch count and journal contents.

4. **Upside-down glitch implementation.** Visual details of what happens when Will's score is beaten. Implementation detail, can be designed late.

5. **Specific cipher plaintext wording.** Must contain login password and a wing reference for Stage 3. Tone and exact phrasing TBD.

6. **Leaderboard content.** Names/initials matter (they form the Vigenère key). Should be thematic — e.g., Stranger Things characters whose initials spell the key. Scores may or may not encode additional information; if they don't, they should at least be plausibly varied.

7. **Number of switches and lights.** Depends on cross-group encoding decision.

8. **Reset/penalty behavior on failed password attempts.** Vansh originally floated "resetting after N attempts and must be more efficient by using knowledge from the notebook" — worth deciding whether this applies to login, admin password, or both, and what the reset actually costs (cooldown timer? journal-locked hint?).

9. **Whether to actually use the Stage 1 plaintext for Stage 3, or keep Part 1 sourced entirely from the journal.** Currently the design uses the plaintext; alternative is journal-only for cleaner separation.

---

## Time/load summary

| Stage | Puzzle | People | Time |
|---|---|---|---|
| 1 | Ciphertext assembly (cards + books) | 2–3 | ~10 min |
| 1 | Leaderboard key extraction | 1 | ~2 min |
| 1 | Manual Vigenère decryption | 4–5 | ~15 min |
| 2 | Replay decoding (crack one → parallelize) | 3–4 → all | ~18 min |
| 3 | Part 1: wing locator from clues | 3–4 | ~5–8 min |
| 3 | Part 2: beat Will's Tetris score | 1 + 2 | parallel |
| 3 | Address testing at keyboard | 1 | parallel |
| 4 | Switch ↔ light experimentation | all | ~5–7 min |
| 4 | Encode + transmit message | all | ~3–5 min |

**Total: ~50–60 min.** Stage 1 is the heaviest by design (front-loaded difficulty, accelerating payoff toward the cross-group reveal).

# just add a cheat-code to the tetris game if they're running behind