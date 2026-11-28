const GUMROAD_ACCESS_TOKEN = "9abOgbS5q5UG95RhwRpfrRFZLb4lU-VGOA7Zo9UoyhY";
const YOUTUBE_CHANNEL_ID = "UCZETRrcxUZkZZ1J4O1ZWbTw";
const INTERACTIVE_SELECTOR = "a, button, [role='button'], .button, .spotlight-dot, .mini-chrome-btn";

const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let toastTimer = null;

document.addEventListener("DOMContentLoaded", () => {
  initCursor();
  initPopups();
  initParallax();
  initSocialGrid();
  initShootingStar();
  initFAQ();
  initSpotlightDock();
  initVideoModal();
  initDiscordCopy();
});

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
}

function decodeHtmlEntities(str) {
  if (!str) return "";
  const doc = new DOMParser().parseFromString(str, "text/html");
  return doc.documentElement.textContent || str;
}

function initCursor() {
  const cursor = document.getElementById("cursor");
  if (!cursor || !isFinePointer) return;

  let mouseX = -100;
  let mouseY = -100;
  let cursorX = -100;
  let cursorY = -100;
  let active = false;
  let isOutside = true; // nothing to follow until the pointer first moves over the page
  const speed = 0.22;

  // Fade out while the pointer is outside the page (or over an iframe, which swallows mouse events)
  const hide = () => {
    isOutside = true;
    cursor.classList.add("is-outside");
  };
  hide();

  const animate = () => {
    const dx = mouseX - cursorX;
    const dy = mouseY - cursorY;

    if (Math.abs(dx) < 0.2 && Math.abs(dy) < 0.2) {
      cursorX = mouseX;
      cursorY = mouseY;
      cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
      active = false;
      return;
    }

    cursorX += dx * speed;
    cursorY += dy * speed;
    cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(animate);
  };

  document.addEventListener("mousemove", (e) => {
    if (window.innerWidth <= 768) return;
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (isOutside) {
      // Reappear where the pointer came back in, instead of sliding over from where it left
      isOutside = false;
      cursorX = mouseX;
      cursorY = mouseY;
      cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
      cursor.classList.remove("is-outside");
    }
    const isInteractive = Boolean(e.target?.closest?.(INTERACTIVE_SELECTOR));
    cursor.classList.toggle("active", isInteractive);
    if (!active) {
      active = true;
      requestAnimationFrame(animate);
    }
  }, { passive: true });

  document.addEventListener("mousedown", () => cursor.classList.add("click"), { passive: true });
  document.addEventListener("mouseup", () => cursor.classList.remove("click"), { passive: true });

  // relatedTarget is null when the pointer leaves the window entirely
  document.addEventListener("mouseout", (e) => {
    if (!e.relatedTarget) hide();
  }, { passive: true });
  document.addEventListener("pointerover", (e) => {
    if (e.target?.tagName === "IFRAME") hide();
  }, { passive: true });
}

function initPopups() {
  if (!isFinePointer) return;

  const buttons = document.querySelectorAll("[data-popup]");
  buttons.forEach((btn) => {
    const popup = document.createElement("div");
    popup.className = "popup";
    popup.textContent = btn.getAttribute("data-popup");
    document.body.appendChild(popup);
    btn._popupEl = popup;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let width = 0;
    let height = 0;
    let running = false;
    const speed = 0.26;
    const offsetX = 44;
    const offsetY = 42;

    const animate = () => {
      const dx = targetX - curX;
      const dy = targetY - curY;

      if (Math.abs(dx) < 0.2 && Math.abs(dy) < 0.2 && !popup.classList.contains("show")) {
        running = false;
        return;
      }

      curX += dx * speed;
      curY += dy * speed;
      popup.style.translate = `${curX}px ${curY}px`;

      if (popup.classList.contains("show") || Math.abs(dx) >= 0.2 || Math.abs(dy) >= 0.2) {
        requestAnimationFrame(animate);
      } else {
        running = false;
      }
    };

    const clampPos = (clientX, clientY) => {
      let x = clientX + offsetX;
      let y = clientY - height - 14;
      if (x + width > window.innerWidth - 10) x = clientX - width - offsetX;
      if (y < 10) y = clientY + offsetY;
      return { x, y };
    };

    // Scale in/out around the cursor (style.css springs `scale`), so the label pops out of it.
    // The label is moved with the `translate` property, which CSS applies after `scale`; moving it
    // with `transform` would get scaled too and make it fly in from the window's top-left corner.
    const originAtCursor = (clientX, clientY, pos) => {
      popup.style.transformOrigin = `${(clientX - pos.x).toFixed(1)}px ${(clientY - pos.y).toFixed(1)}px`;
    };

    btn.addEventListener("mouseenter", (e) => {
      if (window.innerWidth <= 768) return;
      popup.classList.add("show");
      width = popup.offsetWidth || 120;
      height = popup.offsetHeight || 28;
      const pos = clampPos(e.clientX, e.clientY);
      curX = targetX = pos.x;
      curY = targetY = pos.y;
      originAtCursor(e.clientX, e.clientY, pos);
      popup.style.translate = `${curX}px ${curY}px`;
      if (!running) {
        running = true;
        requestAnimationFrame(animate);
      }
    });

    btn.addEventListener("mousemove", (e) => {
      if (window.innerWidth <= 768) return;
      const pos = clampPos(e.clientX, e.clientY);
      targetX = pos.x;
      targetY = pos.y;
      originAtCursor(e.clientX, e.clientY, pos);
      if (!running) {
        running = true;
        requestAnimationFrame(animate);
      }
    }, { passive: true });

    btn.addEventListener("mouseleave", () => {
      popup.classList.remove("show");
    });
  });
}

function initParallax() {
  if (!isFinePointer || prefersReducedMotion) return;

  const panels = [".section-left", ".section-right"]
    .map((selector) => document.querySelector(selector))
    .filter(Boolean)
    .map((el) => ({ el, base: "", tilt: 0 }));
  // Each layer's max parallax shift in px comes from its data-depth in index.html
  const layers = Array.from(document.querySelectorAll(".parallax .layer")).map((el) => ({
    el,
    depth: Number(el.dataset.depth) || 0,
  }));
  const mobileMQ = window.matchMedia("(max-width: 768px)");

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let rafId = null;
  let lastTime = 0;
  let hasEntered = false;
  let engage = 0;

  // The panels' resting tilt lives in style.css (and changes per breakpoint); cache it so the
  // pointer tilt can be layered on top without duplicating those angles here
  const readBaseTransforms = () => {
    panels.forEach((panel) => {
      panel.el.style.transform = "";
      const styles = getComputedStyle(panel.el);
      panel.base = styles.transform === "none" ? "" : styles.transform;
      panel.tilt = parseFloat(styles.getPropertyValue("--tilt-range")) || 0;
    });
  };

  const applyTransforms = (x, y) => {
    panels.forEach(({ el, base, tilt }) => {
      // Applied in screen space on top of the resting tilt, so both panels lean toward the cursor together
      el.style.transform = `rotateX(${(-y * tilt).toFixed(3)}deg) rotateY(${(x * tilt).toFixed(3)}deg) ${base}`;
    });

    layers.forEach(({ el, depth }) => {
      el.style.transform = `translate3d(${(x * depth).toFixed(2)}px, ${(y * depth).toFixed(2)}px, 0)`;
    });
  };

  const resetTransforms = () => {
    cancelAnimationFrame(rafId);
    rafId = null;
    targetX = targetY = currentX = currentY = 0;
    hasEntered = false;
    engage = 0;
    panels.forEach(({ el }) => {
      el.style.transform = "";
    });
    layers.forEach(({ el }) => {
      el.style.transform = "";
    });
  };

  // Re-read the resting tilt on resize, since the breakpoints change it
  const refresh = () => {
    if (mobileMQ.matches) {
      resetTransforms();
      return;
    }
    readBaseTransforms();
    applyTransforms(currentX, currentY);
  };

  refresh();
  window.addEventListener("resize", refresh, { passive: true });

  const tick = (now) => {
    if (mobileMQ.matches) {
      resetTransforms();
      return;
    }

    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;

    // Ramp engagement smoothly from 0 -> 1 over ~350ms on first pointer detection so it never snaps
    if (hasEntered && engage < 1) {
      engage = Math.min(1, engage + dt * 2.8);
    }

    // Frame-rate-independent exponential smoothing (identical feel on 60Hz/120Hz/240Hz)
    const smoothing = 1 - Math.exp(-dt * 6.5);
    const goalX = targetX * engage;
    const goalY = targetY * engage;

    currentX += (goalX - currentX) * smoothing;
    currentY += (goalY - currentY) * smoothing;

    applyTransforms(currentX, currentY);

    const settled = Math.abs(goalX - currentX) < 0.0008 && Math.abs(goalY - currentY) < 0.0008 && (!hasEntered || engage >= 1);
    if (settled) {
      currentX = goalX;
      currentY = goalY;
      applyTransforms(currentX, currentY);
      rafId = null;
      lastTime = 0;
      return;
    }

    rafId = requestAnimationFrame(tick);
  };

  const ensureRunning = () => {
    if (!rafId) {
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  };

  document.addEventListener("pointermove", (e) => {
    if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    if (mobileMQ.matches || document.body.classList.contains("video-open")) return;

    targetX = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
    targetY = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
    hasEntered = true;
    ensureRunning();
  }, { passive: true });

  document.documentElement.addEventListener("mouseleave", () => {
    if (mobileMQ.matches) return;
    targetX = 0;
    targetY = 0;
    ensureRunning();
  }, { passive: true });
}

// Desktop social grid: the hovered tile grows, and the tiles beside it (other columns), above or
// below it (other row), or both (diagonals) slide away just enough to keep the gaps even. The
// hovered tile takes part of its own growth by drifting toward the grid's outer edge, so the
// tiles on its inner side don't have to move as far.
function initSocialGrid() {
  const grid = document.querySelector(".menu-links");
  if (!grid) return;

  const rows = Array.from(grid.children);
  const tiles = Array.from(grid.querySelectorAll("a")).map((el) => ({
    el,
    row: rows.indexOf(el.parentElement),
    col: Array.from(el.parentElement.children).indexOf(el),
  }));
  const desktopMQ = window.matchMedia("(min-width: 769px)");
  let hovered = null;
  let leaveTimer = null;

  const layout = () => {
    if (!hovered || !desktopMQ.matches) {
      tiles.forEach(({ el }) => {
        el.style.removeProperty("--scale");
        el.style.removeProperty("--push-x");
        el.style.removeProperty("--push-y");
      });
      return;
    }

    const styles = getComputedStyle(grid);
    const grow = parseFloat(styles.getPropertyValue("--tile-grow")) || 1;
    const selfShare = parseFloat(styles.getPropertyValue("--tile-self-shift")) || 0;
    // How far each edge of the hovered tile grows outward
    const growth = ((grow - 1) * hovered.el.offsetWidth) / 2;
    // The hovered tile drifts away from the grid's middle (a middle column stays centred)
    const lastCol = Math.max(...tiles.map((tile) => tile.col));
    const selfX = Math.sign(hovered.col - lastCol / 2) * selfShare * growth;
    const selfY = Math.sign(hovered.row - (rows.length - 1) / 2) * selfShare * growth;

    tiles.forEach((tile) => {
      const isHovered = tile === hovered;
      // Other tiles clear the hovered tile's grown edge on whichever side they're on
      const sideX = Math.sign(tile.col - hovered.col);
      const sideY = Math.sign(tile.row - hovered.row);
      const pushX = isHovered ? selfX : sideX && sideX * growth + selfX;
      const pushY = isHovered ? selfY : sideY && sideY * growth + selfY;
      tile.el.style.setProperty("--scale", isHovered ? grow : 1);
      tile.el.style.setProperty("--push-x", `${pushX.toFixed(2)}px`);
      tile.el.style.setProperty("--push-y", `${pushY.toFixed(2)}px`);
    });
  };

  const setHovered = (tile) => {
    clearTimeout(leaveTimer);
    if (tile === hovered) return;
    hovered = tile;
    layout();
  };

  tiles.forEach((tile) => {
    tile.el.addEventListener("pointerenter", () => setHovered(tile));
    // Brief grace period so gliding from one tile to the next doesn't collapse the grid in between
    tile.el.addEventListener("pointerleave", () => {
      clearTimeout(leaveTimer);
      leaveTimer = setTimeout(() => setHovered(null), 140);
    });
    tile.el.addEventListener("focus", () => {
      if (tile.el.matches(":focus-visible")) setHovered(tile);
    });
    tile.el.addEventListener("blur", () => {
      if (hovered === tile) setHovered(null);
    });
  });

  desktopMQ.addEventListener("change", layout);
}

// Every so often, a faint star falls from a random spot in the sky until it slips behind
// the ridge. Positions are fractions of the square bg canvas the sky layer is sized to.
function initShootingStar() {
  const star = document.querySelector(".shooting-star");
  if (!star || prefersReducedMotion || typeof star.animate !== "function") return;

  const sky = star.parentElement;
  const rand = (min, max) => min + Math.random() * (max - min);
  const DEG = Math.PI / 180;
  // A little below the ridge's lowest point (~0.53), so even the tail ends up hidden
  const END_Y = 0.6;
  let timer = null;

  const schedule = (delay = rand(5000, 16000)) => {
    clearTimeout(timer);
    timer = setTimeout(launch, delay);
  };

  const launch = () => {
    // Sky layer is display:none on mobile; skip this one and try again later
    if (!sky.offsetWidth || document.hidden) {
      schedule();
      return;
    }

    const size = sky.offsetWidth;
    const goingLeft = Math.random() < 0.5;
    const angle = rand(38, 58); // below horizontal
    const startY = rand(0.32, 0.38);
    // Start between the left panel and the socials, leaving room to land before the canvas edge
    const startX = goingLeft ? rand(0.3, 0.62) : rand(0.25, 0.55);
    const distance = ((END_Y - startY) * size) / Math.sin(angle * DEG);
    // The streak's head is its left end and it travels along -x, so point -x along the path
    const rotate = goingLeft ? -angle : 180 + angle;
    const peak = parseFloat(getComputedStyle(star).getPropertyValue("--peak-opacity")) || 0.5;

    star.style.left = `${(startX * 100).toFixed(2)}%`;
    star.style.top = `${(startY * 100).toFixed(2)}%`;
    star.animate(
      [
        { transform: `rotate(${rotate}deg) translateX(0)`, opacity: 0 },
        { opacity: peak, offset: 0.12 },
        { transform: `rotate(${rotate}deg) translateX(${-distance.toFixed(1)}px)`, opacity: peak },
      ],
      { duration: (distance / rand(170, 230)) * 1000, easing: "linear" }
    ).finished.then(() => schedule(), () => schedule());
  };

  schedule(rand(2000, 6000));
}

function initFAQ() {
  const faqOpenBtn = document.getElementById("faqOpenBtn");
  const faqCloseBtn = document.getElementById("faqCloseBtn");
  const menuLinks = document.querySelector(".menu-links");
  const faqSection = document.getElementById("faqSection");
  if (!faqSection) return;

  let animTimer = null;

  const setFAQOpen = (show) => {
    const isCurrentlyOpen = faqSection.classList.contains("show");
    if (isCurrentlyOpen === show) return;

    document.documentElement.classList.add("faq-animating");
    void faqSection.offsetWidth;

    faqSection.classList.toggle("show", show);
    faqSection.setAttribute("aria-hidden", String(!show));
    menuLinks?.classList.toggle("hide", show);
    document.body.classList.toggle("faq-open", show);

    clearTimeout(animTimer);
    animTimer = setTimeout(() => {
      document.documentElement.classList.remove("faq-animating");
    }, 550);
  };

  const mobileMQ = window.matchMedia("(max-width: 768px)");
  mobileMQ.addEventListener("change", () => {
    clearTimeout(animTimer);
    document.documentElement.classList.remove("faq-animating");
  });

  faqOpenBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    setFAQOpen(!faqSection.classList.contains("show"));
  });

  faqCloseBtn?.addEventListener("click", () => setFAQOpen(false));

  faqSection.addEventListener("click", (e) => {
    if (e.target === faqSection) setFAQOpen(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && faqSection.classList.contains("show")) {
      setFAQOpen(false);
    }
  });
}

/* ===== On-Demand Video Player Modal ===== */
let openVideoModal = () => {};

function initVideoModal() {
  const modal = document.getElementById("videoModal");
  const frameWrap = document.getElementById("videoModalFrame");
  const titleEl = document.getElementById("videoModalTitle");
  const closeBtn = document.getElementById("videoModalClose");
  if (!modal || !frameWrap) return;

  const closeModal = () => {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("video-open");
    frameWrap.innerHTML = "";
  };

  openVideoModal = (embedUrl, title) => {
    titleEl.textContent = title || "Latest Video";
    frameWrap.innerHTML = "";
    const iframe = document.createElement("iframe");
    iframe.src = embedUrl;
    iframe.title = title || "Latest YouTube video";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;
    frameWrap.appendChild(iframe);

    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("video-open");
  };

  closeBtn?.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("show")) {
      closeModal();
    }
  });
}

/* ===== Interactive Spotlight Miniplayer Dock ===== */
function initSpotlightDock() {
  const dock = document.getElementById("spotlightDock");
  const headingEl = document.getElementById("spotlightHeading");
  const bodyEl = document.getElementById("spotlightBody");
  if (!dock || !headingEl || !bodyEl) return;

  const TABS = ["album", "video", "drop"];
  const ROTATE_MS = 7000;
  dock.style.setProperty("--spotlight-interval", `${ROTATE_MS}ms`);

  const dotBtns = Array.from(dock.querySelectorAll("[data-tab]"));
  let currentTab = "album";
  let videoCache = null;
  let dropCache = null;
  let videoPromise = null;
  let dropPromise = null;
  let isPaused = false;
  let remainingMs = ROTATE_MS;
  let cycleStartedAt = 0;
  let rotateTimer = null;

  const stopTimer = () => {
    clearTimeout(rotateTimer);
    rotateTimer = null;
  };

  const pauseRotation = () => {
    if (isPaused || prefersReducedMotion) return;
    isPaused = true;
    dock.classList.add("is-paused");
    if (rotateTimer) {
      remainingMs = Math.max(400, remainingMs - (Date.now() - cycleStartedAt));
      stopTimer();
    }
  };

  const resumeRotation = () => {
    if (!isPaused || prefersReducedMotion) return;
    if (document.hidden || document.body.classList.contains("video-open")) return;
    isPaused = false;
    dock.classList.remove("is-paused");
    scheduleNext(remainingMs);
  };

  const restartDotProgress = () => {
    const activeDot = dotBtns.find((b) => b.dataset.tab === currentTab);
    if (!activeDot) return;
    activeDot.classList.remove("is-active");
    void activeDot.offsetWidth;
    activeDot.classList.add("is-active");
  };

  const scheduleNext = (delay = ROTATE_MS) => {
    stopTimer();
    if (prefersReducedMotion || document.hidden || document.body.classList.contains("video-open")) return;
    remainingMs = delay;
    cycleStartedAt = Date.now();
    rotateTimer = setTimeout(() => {
      const nextIdx = (TABS.indexOf(currentTab) + 1) % TABS.length;
      switchTab(TABS[nextIdx], { auto: true });
    }, delay);
  };

  dock.addEventListener("mouseenter", pauseRotation);
  dock.addEventListener("mouseleave", resumeRotation);
  dock.addEventListener("focusin", pauseRotation);
  dock.addEventListener("focusout", (e) => {
    if (!dock.contains(e.relatedTarget)) resumeRotation();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseRotation();
    else resumeRotation();
  });

  // Pause rotation while video modal is open
  const videoModal = document.getElementById("videoModal");
  if (videoModal && typeof MutationObserver !== "undefined") {
    new MutationObserver(() => {
      if (videoModal.classList.contains("show")) pauseRotation();
      else resumeRotation();
    }).observe(videoModal, { attributes: true, attributeFilter: ["class"] });
  }

  // Subtle horizontal swipe on mobile to switch spotlight items
  let touchStartX = 0;
  dock.addEventListener("touchstart", (e) => {
    touchStartX = e.touches[0]?.clientX || 0;
  }, { passive: true });
  dock.addEventListener("touchend", (e) => {
    const dx = (e.changedTouches[0]?.clientX || 0) - touchStartX;
    if (Math.abs(dx) < 42) return;
    const dir = dx < 0 ? 1 : -1;
    const nextIdx = (TABS.indexOf(currentTab) + dir + TABS.length) % TABS.length;
    switchTab(TABS[nextIdx], { auto: false, direction: dir });
  }, { passive: true });

  const mountSlide = (contentNode, { direction = 1, instant = false } = {}) => {
    const incoming = document.createElement("div");
    incoming.className = "spotlight-slide";
    incoming.appendChild(contentNode);

    const outgoing = Array.from(bodyEl.querySelectorAll(".spotlight-slide:not(.is-exiting)"));

    if (instant || prefersReducedMotion || outgoing.length === 0) {
      bodyEl.innerHTML = "";
      bodyEl.appendChild(incoming);
      return;
    }

    const enterClass = direction >= 0 ? "is-enter-next" : "is-enter-prev";
    const exitClass = direction >= 0 ? "is-exit-next" : "is-exit-prev";

    incoming.classList.add(enterClass);
    bodyEl.appendChild(incoming);
    void incoming.offsetWidth;

    outgoing.forEach((oldSlide) => {
      oldSlide.classList.add("is-exiting", exitClass);
      setTimeout(() => oldSlide.remove(), 460);
    });
    incoming.classList.remove(enterClass);
  };

  // One slide: cover art + title (+ optional sub line) as plain content, and the round action
  // button as the only interactive part (a link when given `href`, otherwise a button).
  const buildDeckRow = ({ art, title, sub = null, icon, label, href = null, onClick = null }) => {
    const row = document.createElement("div");
    row.className = "spotlight-deck-row";
    row.innerHTML = `
      <div class="mini-art">
        <span class="mini-art-halo" aria-hidden="true"></span>
        <span class="mini-art-tile"></span>
      </div>
      <div class="mini-deck-meta">
        <p class="mini-deck-title"></p>
      </div>`;

    const tile = row.querySelector(".mini-art-tile");
    if (art.src) {
      const img = document.createElement("img");
      img.src = art.src;
      img.alt = art.alt || "";
      img.width = 128;
      img.height = 128;
      img.decoding = "async";
      if (art.lazy) img.loading = "lazy";
      tile.appendChild(img);
    } else {
      tile.innerHTML = `<svg class="icon ${art.iconClass || ""}" aria-hidden="true"><use href="#icon-${art.icon}" /></svg>`;
    }

    row.querySelector(".mini-deck-title").textContent = title;
    if (sub) row.querySelector(".mini-deck-meta").appendChild(sub);

    const action = document.createElement(href ? "a" : "button");
    action.className = "mini-play-btn";
    action.setAttribute("aria-label", label);
    action.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#icon-${icon}" /></svg>`;
    if (href) {
      action.href = href;
      action.target = "_blank";
      action.rel = "noopener noreferrer";
    } else {
      action.type = "button";
      action.addEventListener("click", onClick);
    }
    row.appendChild(action);
    return row;
  };

  const renderAlbum = (opts) => {
    headingEl.textContent = "LISTEN TO MY ALBUM PWEASE";
    dock.style.setProperty("--card-art", "url('assets/album-cover.webp')");
    mountSlide(buildDeckRow({
      art: { src: "assets/album-cover.webp", alt: "take me where the wind blows" },
      title: "take me where the wind blows",
      icon: "arrow-right",
      label: "Listen to take me where the wind blows",
      href: "https://hypeddit.com/nlm090",
    }), opts);
  };

  const fetchVideo = () => {
    if (videoCache) return Promise.resolve(videoCache);
    const stored = sessionStorage.getItem("fax_latest_yt");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed?.videoId) {
          videoCache = { videoId: parsed.videoId, title: decodeHtmlEntities(parsed.title || "YouTube Video") };
          return Promise.resolve(videoCache);
        }
      } catch {
        // ignore malformed cache
      }
    }
    if (!videoPromise) {
      videoPromise = fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(`https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`)}`)
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then((data) => {
          if (data.status === "ok" && data.items?.[0]) {
            const latest = data.items[0];
            const videoId = latest.link?.includes("v=")
              ? latest.link.split("v=")[1].split("&")[0]
              : latest.guid?.includes("video:")
                ? latest.guid.split("video:")[1]
                : "";
            if (videoId) {
              const title = decodeHtmlEntities(latest.title || "YouTube Video");
              videoCache = { videoId, title };
              sessionStorage.setItem("fax_latest_yt", JSON.stringify(videoCache));
              return videoCache;
            }
          }
          throw new Error("No video");
        })
        .catch(() => null);
    }
    return videoPromise;
  };

  const renderVideoData = (data, opts) => {
    if (currentTab !== "video") return;
    const originParam = location.protocol === "file:" ? "" : `&origin=${encodeURIComponent(location.origin)}`;
    const thumbUrl = `https://i.ytimg.com/vi/${encodeURIComponent(data.videoId)}/hqdefault.jpg`;
    const embedUrl = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(data.videoId)}?autoplay=1&rel=0&modestbranding=1${originParam}`;

    headingEl.textContent = "YOUTUBE VIDEO";
    dock.style.setProperty("--card-art", `url("${thumbUrl}")`);

    mountSlide(buildDeckRow({
      art: { src: thumbUrl, lazy: true },
      title: data.title,
      icon: "arrow-right",
      label: `Play YouTube video: ${data.title}`,
      onClick: () => openVideoModal(embedUrl, data.title),
    }), opts);
  };

  const renderVideoFallback = (opts) => {
    if (currentTab !== "video") return;
    headingEl.textContent = "YOUTUBE VIDEO";
    dock.style.setProperty("--card-art", "linear-gradient(135deg, rgba(255, 30, 30, 0.7), rgba(140, 20, 20, 0.5))");
    mountSlide(buildDeckRow({
      art: { icon: "youtube", iconClass: "icon-youtube" },
      title: "Watch on YouTube",
      icon: "arrow-right",
      label: "Watch on YouTube",
      href: "https://www.youtube.com/@Fax0508",
    }), opts);
  };

  const fetchDrop = () => {
    if (dropCache) return Promise.resolve(dropCache);
    const stored = sessionStorage.getItem("fax_latest_drop");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed?.name) {
          dropCache = parsed;
          return Promise.resolve(dropCache);
        }
      } catch {
        // ignore malformed cache
      }
    }
    if (!dropPromise) {
      dropPromise = fetch("https://api.gumroad.com/v2/products", {
        headers: { Authorization: `Bearer ${GUMROAD_ACCESS_TOKEN}` }
      })
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then((data) => {
          if (data.success && data.products?.[0]) {
            const product = data.products.find((p) => p.published) || data.products[0];
            dropCache = {
              name: product.name || "Sample Pack",
              price: product.formatted_price || "",
              shortUrl: product.short_url || "https://fax1015.gumroad.com/",
              imgUrl: product.preview_url || product.covers?.[0] || ""
            };
            sessionStorage.setItem("fax_latest_drop", JSON.stringify(dropCache));
            return dropCache;
          }
          throw new Error("No products");
        })
        .catch(() => null);
    }
    return dropPromise;
  };

  const renderDropData = (product, opts) => {
    if (currentTab !== "drop") return;
    headingEl.textContent = "BUY MY STUFF";
    if (product.imgUrl) {
      dock.style.setProperty("--card-art", `url("${product.imgUrl}")`);
    }

    let sub = null;
    if (product.price) {
      sub = document.createElement("div");
      sub.className = "mini-deck-sub";
      const chip = document.createElement("span");
      chip.className = "mini-chip mini-chip--price";
      chip.textContent = product.price;
      sub.appendChild(chip);
    }

    const name = product.name || "Sample Pack";
    mountSlide(buildDeckRow({
      art: product.imgUrl ? { src: product.imgUrl, lazy: true } : { icon: "store" },
      title: name,
      sub,
      icon: "arrow-right",
      label: `Buy ${name}`,
      href: product.shortUrl || "https://fax1015.gumroad.com/",
    }), opts);
  };

  const renderDropFallback = (opts) => {
    if (currentTab !== "drop") return;
    headingEl.textContent = "BUY MY STUFF";
    mountSlide(buildDeckRow({
      art: { icon: "store" },
      title: "Buy my sample packs",
      icon: "arrow-right",
      label: "Buy my sample packs",
      href: "https://fax1015.gumroad.com/",
    }), opts);
  };

  const buildLoadingNode = (text) => {
    const el = document.createElement("div");
    el.className = "spotlight-status";
    el.textContent = text;
    return el;
  };

  const applyActiveDot = (next) => {
    dotBtns.forEach((b) => {
      const active = b.dataset.tab === next;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    restartDotProgress();
  };

  const switchTab = async (next, { auto = false, direction = null } = {}) => {
    if (!next || next === currentTab) return;

    const prevIdx = TABS.indexOf(currentTab);
    const nextIdx = TABS.indexOf(next);
    const dir = direction !== null ? direction : auto ? 1 : (nextIdx > prevIdx ? 1 : -1);

    // For auto-rotation, pre-fetch data before scrolling so the slide enters already populated
    if (auto && next === "video") {
      const data = await fetchVideo();
      if (isPaused) return;
      currentTab = "video";
      applyActiveDot("video");
      if (data) renderVideoData(data, { direction: dir });
      else renderVideoFallback({ direction: dir });
      scheduleNext(ROTATE_MS);
      return;
    }

    if (auto && next === "drop") {
      const data = await fetchDrop();
      if (isPaused) return;
      currentTab = "drop";
      applyActiveDot("drop");
      if (data) renderDropData(data, { direction: dir });
      else renderDropFallback({ direction: dir });
      scheduleNext(ROTATE_MS);
      return;
    }

    currentTab = next;
    applyActiveDot(next);

    if (next === "album") {
      renderAlbum({ direction: dir });
    } else if (next === "video") {
      headingEl.textContent = "YOUTUBE VIDEO";
      if (videoCache) {
        renderVideoData(videoCache, { direction: dir });
      } else {
        mountSlide(buildLoadingNode("Loading video..."), { direction: dir });
        const data = await fetchVideo();
        if (data) renderVideoData(data, { instant: true });
        else renderVideoFallback({ instant: true });
      }
    } else if (next === "drop") {
      headingEl.textContent = "BUY MY STUFF";
      if (dropCache) {
        renderDropData(dropCache, { direction: dir });
      } else {
        mountSlide(buildLoadingNode("Loading..."), { direction: dir });
        const data = await fetchDrop();
        if (data) renderDropData(data, { instant: true });
        else renderDropFallback({ instant: true });
      }
    }

    if (!isPaused) scheduleNext(ROTATE_MS);
    else remainingMs = ROTATE_MS;
  };

  dotBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      switchTab(btn.dataset.tab, { auto: false });
    });
  });

  // Start gentle auto-rotation (does not fetch Video/Drop until the first 7s tick)
  scheduleNext(ROTATE_MS);
}

function initDiscordCopy() {
  const el = document.getElementById("discordLink");
  if (!el) return;

  el.addEventListener("click", (e) => {
    e.preventDefault();
    const discordHandle = el.dataset.discord || "fackss";

    const showStatus = (copied) => {
      const message = copied ? "Copied!" : "Failed";
      showToast(copied ? `Copied! (${discordHandle})` : "Failed");

      const popup = el._popupEl;
      if (popup) {
        popup.textContent = message;
        setTimeout(() => {
          popup.textContent = discordHandle;
        }, 1500);
      }
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(discordHandle)
        .then(() => showStatus(true))
        .catch(() => fallbackCopy(discordHandle, showStatus));
    } else {
      fallbackCopy(discordHandle, showStatus);
    }
  });
}

function fallbackCopy(text, callback) {
  const ta = document.createElement("textarea");
  ta.value = text;
  Object.assign(ta.style, { position: "fixed", opacity: "0", pointerEvents: "none" });
  document.body.appendChild(ta);
  ta.select();
  try {
    callback(document.execCommand("copy"));
  } catch {
    callback(false);
  }
  document.body.removeChild(ta);
}
