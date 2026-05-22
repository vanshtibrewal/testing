// SPECIMEN_ANALYSIS (Group 1): DNA + species decoder UI. Two free-text
// inputs (DNA sequence + species name). On DECODE: if BOTH match the
// expected values (config.correctDna + config.correctSpecies, case-
// insensitive), show the "match found" stub. Otherwise show an error
// message that specifies which input is wrong (DNA, species, or both).
//
// The species input is the result of beating Will's score in Tetris (the
// score-beat reveal names a species). DNA comes from the room's Decoder D
// puzzle. See group1_design_doc.md Stage 2 + Stage 4.

export function showSpecimenAnalysis(root, config, { onExit } = {}) {
  renderForm(root, config, { onExit });
}

function renderForm(root, config, { onExit }, prefill = {}) {
  const adminLabel = config.adminAppLabel || "SPECIMEN_ANALYSIS";

  root.innerHTML = `
    <div class="term term-flicker">
      <button class="admin-back" type="button">&larr; BACK TO DESKTOP</button>
      <div class="term-header">${escapeHtml(adminLabel)}</div>
      <div class="term-subheader">DNA ANALYSIS  //  HAWKINS NATIONAL LABORATORY</div>
      <hr class="term-rule">

      <div class="sa-form">
        <div class="sa-meta">SPECIMEN DATABASE  //  CROSS-REFERENCE DNA &times; SPECIES</div>

        <label class="sa-prompt" for="sa-dna">DNA SEQUENCE</label>
        <textarea id="sa-dna"
                  class="sa-textarea"
                  rows="3"
                  autocomplete="off"
                  spellcheck="false"
                  autocapitalize="characters"
                  placeholder="A T C G ..."
                  aria-label="dna sequence">${escapeHtml(prefill.dna || "")}</textarea>

        <label class="sa-prompt" for="sa-species">SPECIES</label>
        <input id="sa-species"
               class="sa-input"
               type="text"
               autocomplete="off"
               spellcheck="false"
               autocapitalize="characters"
               placeholder="enter species name"
               value="${escapeHtml(prefill.species || "")}"
               aria-label="species">

        <div class="sa-feedback" id="sa-feedback"></div>

        <button class="sa-decode" id="sa-decode" type="button">DECODE</button>
        <div class="sa-hint">DECODE QUERIES THE SPECIMEN DATABASE</div>
      </div>
    </div>
  `;

  const dnaEl = root.querySelector("#sa-dna");
  const speciesEl = root.querySelector("#sa-species");
  const feedback = root.querySelector("#sa-feedback");
  const decodeBtn = root.querySelector("#sa-decode");
  const backBtn = root.querySelector(".admin-back");

  // Normalize DNA: strip whitespace and uppercase. Lets users type "A T C G"
  // or "atcg" and have it compared correctly.
  const normalizeDna = (s) => s.replace(/\s+/g, "").toUpperCase();
  const normalizeSpecies = (s) => s.trim().toLowerCase();

  const submit = () => {
    const dnaGuess = normalizeDna(dnaEl.value);
    const speciesGuess = normalizeSpecies(speciesEl.value);
    const expectedDna = normalizeDna(config.correctDna || "");
    const expectedSpecies = normalizeSpecies(config.correctSpecies || "");

    const dnaOk = dnaGuess !== "" && dnaGuess === expectedDna;
    const speciesOk = speciesGuess !== "" && speciesGuess === expectedSpecies;

    if (dnaOk && speciesOk) {
      renderSequencing(root, config, { dna: dnaEl.value, species: speciesEl.value }, { onExit });
      return;
    }

    // Specific error per the spec — name which field is wrong.
    let msg;
    if (!dnaOk && !speciesOk) {
      msg = "INVALID DNA SEQUENCE  //  UNKNOWN SPECIES";
    } else if (!dnaOk) {
      msg = "INVALID DNA SEQUENCE";
    } else {
      msg = "UNKNOWN SPECIES";
    }
    feedback.textContent = msg;
    feedback.classList.add("show");
  };

  const clearFeedbackOnEdit = () => feedback.classList.remove("show");
  dnaEl.addEventListener("input", clearFeedbackOnEdit);
  speciesEl.addEventListener("input", clearFeedbackOnEdit);

  // Cmd/Ctrl+Enter from the DNA textarea also decodes (Enter alone inserts
  // a newline in a textarea, which is fine for multi-line DNA entry).
  dnaEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      submit();
    }
  });
  speciesEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  });

  decodeBtn.addEventListener("click", submit);
  backBtn.addEventListener("click", () => onExit && onExit());

  dnaEl.focus();
}

// Sequencing progress animation — shown after correct DNA + Species before
// the match reveal. Fills a progress bar over SEQ_DURATION_MS, ticks a
// percentage counter alongside, and pops a few status log lines in. When
// the bar finishes, transitions to renderMatch.
const SEQ_DURATION_MS = 3500;

function renderSequencing(root, config, query, { onExit }) {
  const adminLabel = config.adminAppLabel || "SPECIMEN_ANALYSIS";

  root.innerHTML = `
    <div class="term term-flicker">
      <button class="admin-back" type="button">&larr; BACK TO DESKTOP</button>
      <div class="term-header">${escapeHtml(adminLabel)}</div>
      <div class="term-subheader">QUERY PROCESSING  //  HAWKINS BIO-DB</div>
      <hr class="term-rule">

      <div class="sa-seq">
        <div class="sa-seq-title">SEQUENCING SPECIMEN DATABASE</div>
        <div class="sa-seq-bar">
          <div class="sa-seq-fill" id="sa-seq-fill"></div>
        </div>
        <div class="sa-seq-percent" id="sa-seq-percent">0%</div>
        <ul class="sa-seq-log" id="sa-seq-log"></ul>
      </div>
    </div>
  `;

  const fill = root.querySelector("#sa-seq-fill");
  const percent = root.querySelector("#sa-seq-percent");
  const log = root.querySelector("#sa-seq-log");
  const backBtn = root.querySelector(".admin-back");

  // Trigger the CSS width transition by setting the target after layout.
  // (CSS handles the visual ease; JS only handles the % counter + log.)
  requestAnimationFrame(() => { fill.style.width = "100%"; });

  // Percentage counter, driven by elapsed time.
  const start = performance.now();
  let rafId = null;
  const tick = () => {
    const elapsed = performance.now() - start;
    const p = Math.min(100, Math.floor((elapsed / SEQ_DURATION_MS) * 100));
    percent.textContent = `${p}%`;
    if (elapsed < SEQ_DURATION_MS) rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  // Status log lines — evenly spaced through the animation duration.
  const lines = [
    "> LOADING SPECIMEN DATABASE",
    "> CROSS-REFERENCING DNA SEQUENCE",
    "> MATCHING SPECIES PROFILE",
    "> QUERY COMPLETE",
  ];
  const lineTimers = lines.map((text, i) => setTimeout(() => {
    const li = document.createElement("li");
    li.textContent = text;
    log.appendChild(li);
  }, i * (SEQ_DURATION_MS / lines.length)));

  // After the bar finishes, transition to the match reveal.
  const revealTimer = setTimeout(() => {
    renderMatch(root, config, query, { onExit });
  }, SEQ_DURATION_MS + 400);

  // Back button mid-sequence cancels everything cleanly.
  backBtn.addEventListener("click", () => {
    cancelAnimationFrame(rafId);
    lineTimers.forEach(clearTimeout);
    clearTimeout(revealTimer);
    if (onExit) onExit();
  });
}

// Correct DNA + correct species: stub "match found" screen. Real puzzle
// output (GPS coordinates of the bats) is a future-slice reveal — see
// group1_design_doc.md Stage 4.
function renderMatch(root, config, query, { onExit }) {
  const adminLabel = config.adminAppLabel || "SPECIMEN_ANALYSIS";

  root.innerHTML = `
    <div class="term term-flicker">
      <button class="admin-back" type="button">&larr; BACK TO DESKTOP</button>
      <div class="term-header">${escapeHtml(adminLabel)}</div>
      <div class="term-subheader">QUERY MATCH  //  RECORD RETRIEVED</div>
      <hr class="term-rule">

      <div class="sa-match">
        <div class="sa-match-status">[ MATCH FOUND ]</div>
        <div class="sa-match-table">
          <div><span class="sa-match-key">DNA   </span><span class="sa-match-val">${escapeHtml(query.dna)}</span></div>
          <div><span class="sa-match-key">SPECIES</span><span class="sa-match-val">${escapeHtml(query.species)}</span></div>
        </div>

        <div class="sa-match-stub">
          You did it! You found my secret message.<br>
          I found the bat's nest: 34.1452266, -118.1487741
        </div>

        <button class="sa-match-back" id="sa-match-back" type="button">&larr; NEW QUERY</button>
      </div>
    </div>
  `;

  const newQueryBtn = root.querySelector("#sa-match-back");
  const backBtn = root.querySelector(".admin-back");
  newQueryBtn.addEventListener("click", () => renderForm(root, config, { onExit }));
  backBtn.addEventListener("click", () => onExit && onExit());
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
