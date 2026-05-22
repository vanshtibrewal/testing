import { loadConfig } from "./config/index.js";
import { showLockScreen } from "./lockScreen/lockScreen.js";
import { showDesktop } from "./desktop/desktop.js";

async function boot() {
  const app = document.getElementById("app");

  let config;
  try {
    config = loadConfig();
  } catch (err) {
    renderFatal(app, err.message);
    return;
  }

  await showLockScreen(app, config);
  showDesktop(app, config);
  // No logout flow yet — once unlocked, participants stay in the
  // desktop <-> (Tetris | admin app) loop until the kiosk is reset.
}

function renderFatal(root, msg) {
  root.innerHTML = `
    <div class="term">
      <div class="term-header" style="color: var(--term-warn)">SYSTEM ERROR</div>
      <div class="term-subheader">${escapeHtml(msg)}</div>
    </div>
  `;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

boot();
