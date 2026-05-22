// Tetris "app" shell: title screen menu that dispatches between the actual
// game (./tetris.js) and the replays folder (./replays.js). Entered from the
// desktop stub via startTetrisApp; both child screens return to title on
// exit, and BACK from title returns to the desktop.
//
//   desktop  -->  [title]  -->  game
//                       \-->  replays folder  -->  player

import { startTetris } from "./tetris.js";
import { showReplays } from "./replays.js";

export function startTetrisApp(root, config, { onExit } = {}) {
  showTitle(root, config, { onExit });
}

function showTitle(root, config, { onExit }) {
  const items = [
    { id: "play",    label: "PLAY" },
    { id: "replays", label: "REPLAYS" },
    { id: "back",    label: "BACK TO DESKTOP" },
  ];

  root.innerHTML = `
    <div class="ta-title">
      <div class="ta-title-logo">T E T R I S</div>
      <div class="ta-title-sub">HAWKINS NATIONAL LABORATORY</div>

      <ul class="ta-menu" id="ta-menu" role="menu">
        ${items.map((it, i) => `
          <li class="ta-menu-item${i === 0 ? " selected" : ""}"
              role="menuitem"
              data-id="${it.id}"
              data-index="${i}"
              tabindex="0">
            <span class="ta-menu-cursor">&gt;</span>
            <span class="ta-menu-label">${it.label}</span>
          </li>
        `).join("")}
      </ul>

      <div class="ta-title-highscore">
        <div class="ta-title-highscore-label">HIGH SCORE</div>
        <div class="ta-title-highscore-row">
          <span>WILL</span><span>${config.willScore}</span>
        </div>
      </div>

      <div class="ta-title-hint">
        ARROWS&nbsp;&nbsp;ENTER&nbsp;&nbsp;ESC
      </div>
    </div>
  `;

  const menu = root.querySelector("#ta-menu");
  let selected = 0;
  const lis = Array.from(menu.querySelectorAll(".ta-menu-item"));

  const setSelected = (idx) => {
    selected = (idx + lis.length) % lis.length;
    lis.forEach((li, i) => li.classList.toggle("selected", i === selected));
    lis[selected].focus({ preventScroll: true });
  };

  const choose = (id) => {
    cleanup();
    if (id === "play") {
      // Game-over / win flows stay inside startTetris (engine-driven restart
      // overlay). On EXIT, return to the title screen rather than all the way
      // back to the desktop.
      startTetris(root, config, {
        onExit: () => showTitle(root, config, { onExit }),
      });
    } else if (id === "replays") {
      showReplays(root, config, {
        onExit: () => showTitle(root, config, { onExit }),
      });
    } else if (id === "back") {
      if (onExit) onExit();
    }
  };

  const keyHandler = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      setSelected(selected + 1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      setSelected(selected - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(lis[selected].dataset.id);
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (onExit) {
        cleanup();
        onExit();
      }
    }
  };
  document.addEventListener("keydown", keyHandler);

  lis.forEach((li, i) => {
    li.addEventListener("mouseenter", () => setSelected(i));
    li.addEventListener("click", () => choose(li.dataset.id));
  });

  function cleanup() {
    document.removeEventListener("keydown", keyHandler);
  }

  // Focus the first menu item so keyboard nav works without a click first.
  lis[0].focus({ preventScroll: true });
}
