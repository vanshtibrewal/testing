// MONITOR_ADMIN (Group 2): camera feed lookup UI. Plain text input for the
// camera ID. Only one specific ID (config.correctCameraId) returns the real
// feed; anything else embeds a YouTube static-noise video inline with an
// "Are you sure this is a valid camera ID?" header and a TRY AGAIN button.
//
// No actual navigation — the user stays in the kiosk the whole time. The
// YouTube embed is inside the admin app.

// "Wrong feed" YouTube video — plays inline when the user enters an invalid
// camera ID. Autoplay + mute so it starts without a user click (browsers
// block unmuted autoplay).
const STATIC_NOISE_YOUTUBE_ID = "x2bdVgnjg6c";
const STATIC_NOISE_EMBED_URL =
  `https://www.youtube.com/embed/${STATIC_NOISE_YOUTUBE_ID}?autoplay=1&mute=1&rel=0&modestbranding=1`;

export function showMonitorAdmin(root, config, { onExit } = {}) {
  renderSearch(root, config, { onExit });
}

function renderSearch(root, config, { onExit }) {
  const adminLabel = config.adminAppLabel || "MONITOR_ADMIN";

  root.innerHTML = `
    <div class="term term-flicker">
      <button class="admin-back" type="button">&larr; BACK TO DESKTOP</button>
      <div class="term-header">${escapeHtml(adminLabel)}</div>
      <div class="term-subheader">CAMERA FEED LOOKUP  //  HAWKINS SURVEILLANCE NETWORK</div>
      <hr class="term-rule">

      <div class="ma-search">
        <label class="ma-prompt" for="ma-input">ENTER CAMERA ID</label>
        <div class="ma-input-wrap">
          <span class="caret">&gt;</span>
          <input id="ma-input"
                 class="ma-input"
                 type="text"
                 autocomplete="off"
                 spellcheck="false"
                 autocapitalize="off"
                 aria-label="camera id">
        </div>

        <button class="ma-submit" id="ma-submit" type="button">VIEW FEED</button>
        <div class="ma-hint">PRESS [ENTER] TO QUERY</div>
      </div>
    </div>
  `;

  const input = root.querySelector("#ma-input");
  const submitBtn = root.querySelector("#ma-submit");
  const backBtn = root.querySelector(".admin-back");

  queueMicrotask(() => input.focus());

  const submit = () => {
    const v = input.value.trim();
    if (!v) return;
    const expected = (config.correctCameraId || "").toLowerCase();
    if (v.toLowerCase() === expected) {
      renderFeed(root, config, v, { onExit });
    } else {
      renderStatic(root, config, v, { onExit });
    }
  };

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  });
  submitBtn.addEventListener("click", submit);
  backBtn.addEventListener("click", () => onExit && onExit());
}

// Wrong camera ID: embed YouTube static-noise search results inline so the
// "feed" the user requested looks like dead-channel static. They can hit
// TRY AGAIN to go back and re-enter.
function renderStatic(root, config, attemptedId, { onExit }) {
  const adminLabel = config.adminAppLabel || "MONITOR_ADMIN";

  root.innerHTML = `
    <div class="term term-flicker ma-static-screen">
      <button class="admin-back" type="button">&larr; BACK TO DESKTOP</button>
      <div class="term-header">${escapeHtml(adminLabel)}</div>
      <div class="term-subheader">FEED LOOKUP  //  CHANNEL ${escapeHtml(attemptedId)}</div>
      <hr class="term-rule">

      <div class="ma-static">
        <div class="ma-static-banner">ARE YOU SURE THIS IS A VALID CAMERA ID?</div>

        <div class="ma-static-frame">
          <iframe class="ma-static-iframe"
                  src="${STATIC_NOISE_EMBED_URL}"
                  title="static noise"
                  frameborder="0"
                  allow="autoplay; encrypted-media"
                  allowfullscreen></iframe>
        </div>

        <button class="ma-static-back" id="ma-static-back" type="button">&larr; TRY ANOTHER CAMERA ID</button>
      </div>
    </div>
  `;

  const tryAgainBtn = root.querySelector("#ma-static-back");
  const backBtn = root.querySelector(".admin-back");

  tryAgainBtn.focus();
  tryAgainBtn.addEventListener("click", () => renderSearch(root, config, { onExit }));
  backBtn.addEventListener("click", () => onExit && onExit());
}

// Correct camera ID: offer the secure camera feed handoff.
function renderFeed(root, config, cameraId, { onExit }) {
  const adminLabel = config.adminAppLabel || "MONITOR_ADMIN";
  const secureFeedUrl = config.secureFeedUrl || "#";

  root.innerHTML = `
    <div class="term term-flicker">
      <button class="admin-back" type="button">&larr; BACK TO DESKTOP</button>
      <div class="term-header">${escapeHtml(adminLabel)}</div>
      <div class="term-subheader">FEED ACQUIRED  //  CHANNEL ${escapeHtml(cameraId)}</div>
      <hr class="term-rule">

      <div class="ma-feed">
        <div class="ma-feed-status">[ LIVE FEED ]</div>
        <button class="ma-feed-join" id="ma-feed-join" type="button">JOIN SECURE FEED</button>
        <button class="ma-feed-back" id="ma-feed-back" type="button">&larr; LOOKUP ANOTHER CAMERA</button>
      </div>
    </div>
  `;

  const joinBtn = root.querySelector("#ma-feed-join");
  const backToSearchBtn = root.querySelector("#ma-feed-back");
  const backBtn = root.querySelector(".admin-back");

  joinBtn.focus();
  joinBtn.addEventListener("click", () => {
    if (secureFeedUrl === "#") return;
    window.open(secureFeedUrl, "_blank", "noopener,noreferrer");
  });
  backToSearchBtn.addEventListener("click", () => renderSearch(root, config, { onExit }));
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
