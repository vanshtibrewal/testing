// Replays folder + player. Listed entries come from config.replays; each
// is a YouTube video that plays in an embedded iframe with modest YouTube
// chrome (autoplay, no related videos, no annotations).
//
//   [folder]  -- click/Enter -->  [player]
//        ^                            |
//        +----- ESC / X back ---------+

export function showReplays(root, config, { onExit } = {}) {
  const replays = config.replays || [];

  root.innerHTML = `
    <div class="ta-folder">
      <button class="ta-folder-exit" type="button">&larr; EXIT</button>
      <div class="ta-folder-header">
        <span class="ta-folder-title">REPLAYS</span>
        <span class="ta-folder-count">${replays.length} FILES</span>
      </div>

      ${replays.length === 0 ? `
        <div class="ta-folder-empty">
          [ NO REPLAYS CONFIGURED ]<br><br>
          Add entries to config.replays in src/config/group${config.id}.js
        </div>
      ` : `
        <div class="ta-folder-grid" id="ta-folder-grid" role="menu">
          ${replays.map((r, i) => `
            <button class="ta-tile${i === 0 ? " selected" : ""}"
                    role="menuitem"
                    type="button"
                    data-index="${i}"
                    tabindex="0">
              <span class="ta-tile-title">${r.label ? escapeHtml(r.label) : `REPLAY #${r.number ?? i + 1}`}</span>
              <span class="ta-tile-score">${formatScore(r.score)}</span>
              <span class="ta-tile-date">${escapeHtml(r.date || "")}</span>
              <span class="ta-tile-link${r.youtubeId ? "" : " missing"}">${formatYoutubeLink(r.youtubeId)}</span>
            </button>
          `).join("")}
        </div>
      `}

      <div class="ta-folder-hint">
        ${replays.length === 0
          ? "[ESC] BACK"
          : "ARROWS&nbsp;&nbsp;ENTER&nbsp;&nbsp;ESC"}
      </div>
    </div>
  `;

  let selected = 0;
  const grid = root.querySelector("#ta-folder-grid");
  const items = grid ? Array.from(grid.querySelectorAll(".ta-tile")) : [];

  // 2D nav: Left/Right walks the row, Up/Down jumps by column count. Column
  // count comes from the live computed style so it tracks `auto-fill`'s
  // current breakpoint.
  const colCount = () => {
    if (!grid) return 1;
    const cs = window.getComputedStyle(grid);
    const cols = cs.gridTemplateColumns.split(/\s+/).filter(Boolean);
    return Math.max(1, cols.length);
  };

  const setSelected = (idx) => {
    if (items.length === 0) return;
    selected = Math.max(0, Math.min(items.length - 1, idx));
    items.forEach((li, i) => li.classList.toggle("selected", i === selected));
    items[selected].focus({ preventScroll: true });
  };

  const openReplay = (replay) => {
    cleanup();
    showPlayer(root, replay, {
      onClose: () => showReplays(root, config, { onExit }),
    });
  };

  const keyHandler = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      cleanup();
      if (onExit) onExit();
      return;
    }
    if (items.length === 0) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setSelected(selected + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSelected(selected - 1);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelected(selected + colCount());
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelected(selected - colCount());
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openReplay(replays[selected]);
    }
  };
  document.addEventListener("keydown", keyHandler);

  items.forEach((li, i) => {
    li.addEventListener("mouseenter", () => setSelected(i));
    li.addEventListener("click", () => openReplay(replays[i]));
  });

  const exitBtn = root.querySelector(".ta-folder-exit");
  exitBtn.addEventListener("click", () => {
    cleanup();
    if (onExit) onExit();
  });

  function cleanup() {
    document.removeEventListener("keydown", keyHandler);
  }

  if (items.length > 0) items[0].focus({ preventScroll: true });
}

function showPlayer(root, replay, { onClose }) {
  // Modest-chrome YouTube embed: keep controls (puzzle needs scrub/rewind)
  // but suppress YouTube branding, related videos, and annotations.
  const src = buildEmbedUrl(replay.youtubeId);
  const title = replay.label || `REPLAY #${replay.number ?? "?"}`;

  root.innerHTML = `
    <div class="ta-player">
      <button class="ta-player-close" type="button" aria-label="Close">&times;</button>
      <div class="ta-player-frame">
        ${replay.youtubeId
          ? `<iframe class="ta-player-iframe"
                     src="${src}"
                     title="${escapeHtml(title)}"
                     frameborder="0"
                     allow="autoplay; encrypted-media; picture-in-picture"
                     allowfullscreen></iframe>`
          : `<div class="ta-player-missing">
               [ NO YOUTUBE ID CONFIGURED ]<br><br>
               ${escapeHtml(title)}
             </div>`}
      </div>
      <div class="ta-player-caption">
        ${escapeHtml(title)}
        ${replay.date ? `&nbsp;&nbsp;&middot;&nbsp;&nbsp;${escapeHtml(replay.date)}` : ""}
        ${typeof replay.score === "number" ? `&nbsp;&nbsp;&middot;&nbsp;&nbsp;${formatScore(replay.score)}` : ""}
        &nbsp;&nbsp;&middot;&nbsp;&nbsp;
        <span class="ta-player-caption-hint">[ESC] CLOSE</span>
      </div>
    </div>
  `;

  const closeBtn = root.querySelector(".ta-player-close");

  const close = () => {
    cleanup();
    onClose();
  };

  const keyHandler = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  document.addEventListener("keydown", keyHandler);
  closeBtn.addEventListener("click", close);

  function cleanup() {
    document.removeEventListener("keydown", keyHandler);
  }
}

function buildEmbedUrl(youtubeId) {
  if (!youtubeId) return "";
  const params = new URLSearchParams({
    autoplay: "1",
    modestbranding: "1",
    rel: "0",
    iv_load_policy: "3",
    playsinline: "1",
  });
  return `https://www.youtube.com/embed/${encodeURIComponent(youtubeId)}?${params.toString()}`;
}

function formatScore(score) {
  if (typeof score !== "number") return "";
  return score.toLocaleString("en-US");
}

function formatYoutubeLink(youtubeId) {
  if (!youtubeId) return "youtu.be/--";
  return `youtu.be/${escapeHtml(youtubeId)}`;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
