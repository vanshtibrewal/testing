// Admin-app shell. Per-group implementations live alongside:
//   - Group 1 → src/adminApp/specimenAnalysis.js  (DNA + Species decoder)
//   - Group 2 → src/adminApp/monitorAdmin.js      (camera feed lookup)
//
// This file handles the shared passcode gate (case-insensitive, against
// config.adminPassword) and dispatches to the right group's UI on correct
// entry. Mirrors the lock-screen UX pattern — brief inline "ACCESS DENIED"
// on wrong passcode, no counter, no lockout. Each entry re-prompts; no
// persistent unlock state.

import { showSpecimenAnalysis } from "./specimenAnalysis.js";
import { showMonitorAdmin } from "./monitorAdmin.js";

export function showAdminApp(root, config, { onExit } = {}) {
  renderPrompt(root, config, { onExit });
}

function renderPrompt(root, config, { onExit }) {
  const adminLabel = config.adminAppLabel || "ADMIN";

  root.innerHTML = `
    <div class="term term-flicker">
      <button class="admin-back" type="button">&larr; BACK TO DESKTOP</button>
      <div class="term-header">${escapeHtml(adminLabel)}</div>
      <div class="term-subheader">RESTRICTED ACCESS  //  ADMIN PASSCODE REQUIRED</div>
      <hr class="term-rule">
      <div class="admin-prompt">
        <div class="lock-prompt-label">ENTER ADMIN PASSCODE:</div>
        <div class="lock-input-row" id="admin-input-row">
          <span class="caret">&gt;</span>
          <input id="admin-password"
                 type="password"
                 autocomplete="off"
                 spellcheck="false"
                 autocapitalize="off"
                 inputmode="text"
                 aria-label="admin password">
        </div>
        <div class="lock-feedback" id="admin-feedback"></div>
        <div class="lock-hint">PRESS [ENTER] TO SUBMIT</div>
      </div>
    </div>
  `;

  const input = root.querySelector("#admin-password");
  const row = root.querySelector("#admin-input-row");
  const feedback = root.querySelector("#admin-feedback");
  const backBtn = root.querySelector(".admin-back");

  let feedbackTimer = null;

  queueMicrotask(() => input.focus());

  // Keep focus pinned on the input unless the user clicks the back button.
  root.addEventListener("click", (e) => {
    if (!e.target.closest("button")) input.focus();
  });

  const onKey = (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const guess = input.value;
    const expected = (config.adminPassword || "").toLowerCase();
    if (guess.toLowerCase() === expected) {
      // Dispatch to the per-group admin UI. Falls back to the TODO stub
      // if neither group matches (defensive — shouldn't happen).
      if (config.id === 1) {
        showSpecimenAnalysis(root, config, { onExit });
      } else if (config.id === 2) {
        showMonitorAdmin(root, config, { onExit });
      } else {
        renderStub(root, config, { onExit });
      }
      return;
    }
    input.value = "";
    row.classList.remove("shake");
    void row.offsetWidth;
    row.classList.add("shake");
    feedback.textContent = "ACCESS DENIED";
    feedback.classList.add("show");
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => feedback.classList.remove("show"), 1400);
  };
  input.addEventListener("keydown", onKey);

  backBtn.addEventListener("click", () => {
    if (onExit) onExit();
  });
}

function renderStub(root, config, { onExit }) {
  const adminLabel = config.adminAppLabel || "ADMIN";

  root.innerHTML = `
    <div class="term term-flicker">
      <button class="admin-back" type="button">&larr; BACK TO DESKTOP</button>
      <div class="term-header">${escapeHtml(adminLabel)}</div>
      <div class="term-subheader">UNLOCKED  //  ACCESS GRANTED</div>
      <hr class="term-rule">
      <div class="admin-stub">
        <div class="admin-stub-tag">[ TODO ]</div>
        <div class="admin-stub-body">
          <div>${escapeHtml(adminLabel)} IS A FUTURE SLICE.</div>
          <div class="admin-stub-hint">QUERY INTERFACE GOES HERE.</div>
        </div>
      </div>
    </div>
  `;

  const backBtn = root.querySelector(".admin-back");
  backBtn.addEventListener("click", () => {
    if (onExit) onExit();
  });
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
