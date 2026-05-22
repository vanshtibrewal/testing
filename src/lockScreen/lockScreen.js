import { formatLeaderboardLine } from "../shared/leaderboard.js";

// Renders the lock screen for `config` into `root`. Resolves the returned
// promise once the user has successfully logged in.
//
// Per Vansh's call (overrides spec): no attempts counter, no lockout. Just a
// brief inline error on a wrong password and allow immediate retry.
export function showLockScreen(root, config) {
  return new Promise((resolve) => {
    root.innerHTML = "";
    root.appendChild(buildLockScreen(config, resolve));
  });
}

function buildLockScreen(config, onSuccess) {
  const term = document.createElement("div");
  term.className = "term term-flicker";

  // Two-pane layout when there's attract content to show (Group 2: Tetris
  // leaderboard). Single centered pane when there isn't (Group 1: no
  // attract panel, password input centered on the screen).
  const attractHTML = config.attract ? renderAttract(config) : "";
  const layoutClass = attractHTML
    ? "lock-layout"
    : "lock-layout lock-layout--centered";

  // Numeric-input treatment: the entire visible cue that the password is
  // numeric is a classic "NUM LOCK ON" status indicator in the corner —
  // reads as system-state flavor (the way an old keyboard's LED would
  // announce its mode), not a user-facing instruction, and doesn't reveal
  // the password length. Also set inputmode="numeric" so kiosk
  // soft-keyboards land on a digit pad; pattern + maxlength are
  // dev-tools-only constraints that gently no-op accidental over-typing.
  const isNumeric = config.passwordKind === "numeric";
  const inputMode = isNumeric ? "numeric" : "text";
  const inputExtraAttrs = isNumeric
    ? `pattern="[0-9]*" maxlength="${config.password.length}"`
    : "";
  const numLockIndicator = isNumeric
    ? `<div class="term-status" aria-hidden="true">▓ NUM LOCK ON ▓</div>`
    : "";

  term.innerHTML = `
    <div class="term-header">${escapeHtml(config.label)}</div>
    <div class="term-subheader">${escapeHtml(config.subLabel)}</div>
    <hr class="term-rule">
    <div class="${layoutClass}">
      <div class="lock-pane">
        <div class="lock-prompt-label">AUTHORIZED PERSONNEL ONLY</div>
        <div class="lock-prompt-label">ENTER ACCESS CODE:</div>
        <div class="lock-input-row" id="lock-input-row">
          <span class="caret">&gt;</span>
          <input id="lock-password"
                 type="password"
                 autocomplete="off"
                 spellcheck="false"
                 autocapitalize="off"
                 inputmode="${inputMode}"
                 ${inputExtraAttrs}
                 aria-label="password">
        </div>
        <div class="lock-feedback" id="lock-feedback"></div>
        <div class="lock-hint">PRESS [ENTER] TO SUBMIT</div>
      </div>
      ${attractHTML ? `<div class="lock-pane">${attractHTML}</div>` : ""}
    </div>
    ${numLockIndicator}
  `;

  // Wire up after insertion so the input is in the DOM.
  queueMicrotask(() => {
    const input = term.querySelector("#lock-password");
    const row = term.querySelector("#lock-input-row");
    const feedback = term.querySelector("#lock-feedback");
    input.focus();

    // Keep focus pinned — clicking around shouldn't lose the cursor on a kiosk.
    term.addEventListener("click", () => input.focus());

    let feedbackTimer = null;

    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      const guess = input.value;
      if (guess.toLowerCase() === config.password.toLowerCase()) {
        onSuccess();
        return;
      }
      // Wrong: minimal feedback, no counter, no lockout.
      input.value = "";
      row.classList.remove("shake");
      void row.offsetWidth; // restart animation
      row.classList.add("shake");
      feedback.textContent = "ACCESS DENIED";
      feedback.classList.add("show");
      clearTimeout(feedbackTimer);
      feedbackTimer = setTimeout(() => feedback.classList.remove("show"), 1400);
    });
  });

  return term;
}

function renderAttract(config) {
  const a = config.attract;
  if (a.kind === "leaderboard") {
    const lines = config.leaderboard
      .map((entry, i) => formatLeaderboardLine(entry, i))
      .map(escapeHtml)
      .join("\n");
    return `
      <div class="attract">
        <div class="attract-heading">${escapeHtml(a.heading || "TOP SCORES")}</div>
        <pre class="attract-list">${lines}</pre>
      </div>
    `;
  }
  return "";
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
