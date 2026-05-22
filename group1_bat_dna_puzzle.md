# Group 1 — Bat DNA Puzzle Content

The frozen content for Group 1's Stage 1 + Stage 2 (color → symbol →
dual-decode). Companion to [group1_design_doc.md](group1_design_doc.md),
which covers the puzzle structure; this doc captures the actual sequences,
mappings, and decoder tables that need to exist in the room and on the lock
screen.

## Outputs

| What | Value | Used for |
|---|---|---|
| 6-digit login code | **`110683`** | Lab computer login (`config.password` in [src/config/group1.js](src/config/group1.js)). Thematic: November 6, 1983 — Will Byers's disappearance. |
| 10-nucleotide DNA  | **`ATGCATTAGC`** | Part 1 of the SPECIMEN_ANALYSIS query (`config.correctDna`). Plausible-looking biological fragment, starts with `ATG` start-codon as a flavor in-joke. No hidden message. |

## Color → Symbol mapping (carried in from the Demobat room)

This is the substitution sheet the participants bring with them on entry.

| Color | Symbol |
|---|---|
| light purple / magenta | ✣ |
| orange | ꕤ |
| green | ◕ |
| yellow | ⊵ |
| red | ◰ |
| gray | 𓈈 |

## BAT DNA — SAMPLE 04 (wall sequence, 30 colors)

Reading order, grouped in 5s for visual chunking. Note: the 5-chunking on
the wall happens to align with Decoder P's quint boundaries. This is fine —
the dual-decode "click" is about realizing the same symbol stream reads
two ways, not about hiding the quint groupings.

### As colors (the wall print-out)

```
 1- 5:  purple   orange   green    yellow   red
 6-10:  gray     purple   yellow   orange   green
11-15:  orange   yellow   red      gray     purple
16-20:  orange   green    yellow   red      purple
21-25:  gray     green    yellow   orange   gray
26-30:  red      green    purple   orange   red
```

### As symbols (after applying the substitution sheet)

```
 1- 5:  ✣  ꕤ  ◕  ⊵  ◰
 6-10:  𓈈  ✣  ⊵  ꕤ  ◕
11-15:  ꕤ  ⊵  ◰  𓈈  ✣
16-20:  ꕤ  ◕  ⊵  ◰  ✣
21-25:  𓈈  ◕  ⊵  ꕤ  𓈈
26-30:  ◰  ◕  ✣  ꕤ  ◰
```

## Decoder D — 3-symbol codon → nucleotide (10 used + 3 decoys = 13 rows)

Used to extract the 10-nt DNA sequence. Apply to positions 1–3, 4–6, …,
28–30 of the symbol stream.

| Codon | → | Used? |
|---|---|---|
| ✣ ꕤ ◕ | A | used (positions 1–3) |
| ◰ 𓈈 ✣ | A | used (positions 13–15) |
| ◕ ⊵ ꕤ | A | used (positions 22–24) |
| ⊵ ◰ 𓈈 | T | used (positions 4–6) |
| ꕤ ◕ ⊵ | T | used (positions 16–18) |
| ◰ ✣ 𓈈 | T | used (positions 19–21) |
| ⊵ ⊵ ⊵ | T | **decoy** (never appears aligned in the sequence) |
| ✣ ⊵ ꕤ | G | used (positions 7–9) |
| 𓈈 ◰ ◕ | G | used (positions 25–27) |
| 𓈈 ꕤ ✣ | G | **decoy** |
| ◕ ꕤ ⊵ | C | used (positions 10–12) |
| ✣ ꕤ ◰ | C | used (positions 28–30) |
| ◰ ꕤ ◕ | C | **decoy** |

Applied to the 10 aligned codons of the wall sequence:
`A T G C A T T A G C` = **`ATGCATTAGC`**

## Decoder P — 5-symbol quint → digit (6 used + 3 decoys = 9 rows)

Used to extract the 6-digit login code. Apply to positions 1–5, 6–10, …,
26–30 of the symbol stream.

| Quint | → | Used? |
|---|---|---|
| ✣ ꕤ ◕ ⊵ ◰ | 1 | used (positions 1–5) |
| 𓈈 ✣ ⊵ ꕤ ◕ | 1 | used (positions 6–10) |
| ꕤ ⊵ ◰ 𓈈 ✣ | 0 | used (positions 11–15) |
| ꕤ ◕ ⊵ ◰ ✣ | 6 | used (positions 16–20) |
| 𓈈 ◕ ⊵ ꕤ 𓈈 | 8 | used (positions 21–25) |
| ◰ ◕ ✣ ꕤ ◰ | 3 | used (positions 26–30) |
| ⊵ ⊵ ⊵ ꕤ ◕ | 5 | **decoy** |
| ◕ ◕ ✣ 𓈈 ◰ | 9 | **decoy** |
| ꕤ ◰ 𓈈 ✣ ⊵ | 2 | **decoy** |

Applied to the 6 aligned quints of the wall sequence:
`1 1 0 6 8 3` = **`110683`**

## Properties / sanity checks

- All 10 aligned codons in the wall sequence are **distinct** (no two
  positions in the sequence share a codon pattern). So Decoder D has no
  internal consistency traps — each codon row is referenced by exactly one
  position in the sequence.
- All 6 aligned quints are similarly **distinct**. Digit `1` is produced
  twice (positions 1–5 and 6–10) but from two different quint patterns.
- The 3 decoy codons (`⊵⊵⊵`, `𓈈ꕤ✣`, `◰ꕤ◕`) do not appear as aligned
  codons in the sequence — they only exist in the decoder table.
- The 3 decoy quints (`⊵⊵⊵ꕤ◕`, `◕◕✣𓈈◰`, `ꕤ◰𓈈✣⊵`) similarly do not
  appear as aligned quints in the sequence.

## Production notes

- The symbol set uses characters from several Unicode blocks (Egyptian
  Hieroglyph `𓈈`, Vai syllable `ꕤ`, math relation `⊵`, geometric `◕` and
  `◰`, dingbat `✣`). All print fine on paper. **If any of these are going
  to render on the lab computer's lock-screen worked-example UI, the in-app
  font (currently Press Start 2P on the rest of the UI; Courier on the
  terminal lock screen) will need a fallback that covers them.** The
  terminal CSS uses `"Courier New", Menlo, Monaco, monospace` which on
  modern macOS will fall through to the system font for non-Latin glyphs,
  so this likely "just works" in practice — but worth eyeballing on the
  kiosk hardware before the day-of.
- The wall print-out can show the sequence as colored squares/dots without
  symbols — the substitution is the participants' job using the sheet they
  brought in. Don't pre-decode for them on the wall.
- The two decoder fragments should be on visually distinct physical media
  per the design doc (e.g., lab notebook vs. specimen jar labels). The
  assembly-ordering clue (date, specimen number, etc.) is still TBD — see
  open questions in [group1_design_doc.md](group1_design_doc.md).

## Where this content lives in code

- [src/config/group1.js](src/config/group1.js) — `password: "110683"`,
  `passwordKind: "numeric"` (drives the lock-screen UI hint), and
  `correctDna: "ATGCATTAGC"` (Part 1 of the SPECIMEN_ANALYSIS query).
- [src/lockScreen/lockScreen.js](src/lockScreen/lockScreen.js) — reads
  `passwordKind` to render `ENTER 6-DIGIT CODE:` and set
  `inputmode="numeric"` on the input.
- This doc — single source of truth for the puzzle content itself. The
  wall sequence, mappings, and decoder tables don't live in code (they're
  physical artifacts in the room).
