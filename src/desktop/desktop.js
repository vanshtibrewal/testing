// Desktop screen — shown after login. Drops the CRT/terminal vibe in
// favor of a plain "classic computer desktop" look so the kiosk reads as
// "you're logged in, here are the apps." App icons stacked top-left
// (default desktop sort order): Tetris and the admin app (label per-group).
//
// Re-entered on exit from either app (recursive call). No persistent state.

import { startTetrisApp } from "../tetris/tetrisApp.js";
import { showAdminApp } from "../adminApp/adminApp.js";

// Icon image paths. Tetris uses the official Tetris Company logo.
// adminIcon is per-config (Vansh provides image files for SPECIMEN_ANALYSIS
// and MONITOR_ADMIN); if config.adminIcon is unset, we fall back to the
// first letter of adminAppLabel as a placeholder glyph.
const TETRIS_ICON = "src/desktop/icons/tetris.png";

export function showDesktop(root, config) {
  const adminLabel = config.adminAppLabel || "ADMIN";
  const adminIconHTML = config.adminIcon
    ? `<img src="${escapeHtml(config.adminIcon)}" alt="${escapeHtml(adminLabel)}">`
    : escapeHtml(adminLabel.charAt(0).toUpperCase());

  root.innerHTML = `
    <div class="desktop">
      <div class="desktop-titlebar">
        <span class="desktop-titlebar-text">${escapeHtml(config.label)}</span>
      </div>
      <div class="desktop-body">
        <button class="desktop-icon" id="desktop-tetris" type="button">
          <span class="desktop-icon-img"><img src="${TETRIS_ICON}" alt="Tetris"></span>
          <span class="desktop-icon-label">TETRIS</span>
        </button>
        <button class="desktop-icon" id="desktop-admin" type="button">
          <span class="desktop-icon-img">${adminIconHTML}</span>
          <span class="desktop-icon-label">${escapeHtml(adminLabel)}</span>
        </button>
      </div>
    </div>
  `;

  const tetrisBtn = root.querySelector("#desktop-tetris");
  const adminBtn = root.querySelector("#desktop-admin");

  // Intentionally no .focus() — we don't want the Tetris icon to look
  // pre-hovered/pre-selected on initial render. Keyboard users can Tab to
  // focus the icons if they want.

  tetrisBtn.addEventListener("click", () => {
    startTetrisApp(root, config, {
      onExit: () => showDesktop(root, config),
    });
  });

  adminBtn.addEventListener("click", () => {
    showAdminApp(root, config, {
      onExit: () => showDesktop(root, config),
    });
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
