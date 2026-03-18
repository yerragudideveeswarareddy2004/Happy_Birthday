const $ = (sel, root = document) => root.querySelector(sel);

const typeLines = [
  "Happy Birthday, Sujana Kasireddy.",
  "May your year be full of love and wins.",
  "You deserve the sweetest kind of happiness.",
];

function typewriter(el, lines, ms = 45, pauseMs = 900) {
  if (!el || !lines?.length) return;
  let lineIdx = 0;
  let charIdx = 0;
  let deleting = false;

  const tick = () => {
    const line = lines[lineIdx];
    const next = deleting ? line.slice(0, charIdx - 1) : line.slice(0, charIdx + 1);
    el.textContent = next;

    if (!deleting) {
      charIdx += 1;
      if (charIdx >= line.length) {
        deleting = true;
        setTimeout(tick, pauseMs);
        return;
      }
    } else {
      charIdx -= 1;
      if (charIdx <= 0) {
        deleting = false;
        lineIdx = (lineIdx + 1) % lines.length;
        setTimeout(tick, 250);
        return;
      }
    }
    setTimeout(tick, deleting ? Math.max(18, ms * 0.55) : ms);
  };

  tick();
}

function setupMusic() {
  const btn = $("#musicBtn");
  const label = $("#musicBtnLabel");
  const audio = $("#bgm");
  if (!btn || !label || !audio) return;

  const setState = (playing) => {
    label.textContent = playing ? "Pause music" : "Play music";
    btn.dataset.playing = playing ? "true" : "false";
  };

  setState(false);

  btn.addEventListener("click", async () => {
    try {
      if (audio.paused) {
        await audio.play();
        setState(true);
      } else {
        audio.pause();
        setState(false);
      }
    } catch {
      setState(false);
      alert(
        "Music file not found (or autoplay blocked). Make sure your song exists at assets/photos/play_music.mpeg (or assets/music/play_music.mp3) and try again."
      );
    }
  });
}

function confettiBurst() {
  const canvas = $("#confetti");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const resize = () => {
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const symbols = ["🎈", "💖", "❤️", "🌹", "🌸", "💐", "✨"];
  const paperColors = ["#ff48c8", "#7a5cff", "#2be0ff", "#ffd27a", "#ffffff"];

  const origin = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.22 };
  const total = 160;
  const emojiCount = Math.floor(total * 0.45);
  const paperCount = total - emojiCount;

  const emojiPieces = Array.from({ length: emojiCount }, () => {
    const sym = symbols[(Math.random() * symbols.length) | 0];
    const size = 18 + Math.random() * 22;
    return {
      k: "emoji",
      t: sym,
      x: origin.x,
      y: origin.y,
      vx: (Math.random() - 0.5) * 13.5,
      vy: Math.random() * -14 - 6,
      g: 0.32 + Math.random() * 0.18,
      s: size,
      r: (Math.random() - 0.5) * 1.2,
      vr: (Math.random() - 0.5) * 0.10,
      life: 0,
      max: 95 + ((Math.random() * 55) | 0),
    };
  });

  const paperPieces = Array.from({ length: paperCount }, () => {
    const w = 5 + Math.random() * 7;
    const h = 10 + Math.random() * 14;
    return {
      k: "paper",
      x: origin.x,
      y: origin.y,
      vx: (Math.random() - 0.5) * 15.5,
      vy: Math.random() * -15 - 6,
      g: 0.34 + Math.random() * 0.20,
      w,
      h,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.30,
      c: paperColors[(Math.random() * paperColors.length) | 0],
      life: 0,
      max: 85 + ((Math.random() * 55) | 0),
    };
  });

  const pieces = [...emojiPieces, ...paperPieces];

  let raf = 0;
  const step = () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const p of pieces) {
      p.life += 1;
      p.vy += p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      const a = 1 - p.life / p.max;
      if (a <= 0) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      if (p.k === "emoji") {
        ctx.font = `${p.s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",system-ui`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.t, 0, 0);
      } else {
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
      }
      ctx.restore();
    }
    if (pieces.some((p) => p.life < p.max)) {
      raf = requestAnimationFrame(step);
    } else {
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      window.removeEventListener("resize", resize);
    }
  };

  window.addEventListener("resize", resize);
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(step);
}

function wireConfettiButton() {
  const btn = $("#confettiBtn");
  if (!btn) return;
  btn.addEventListener("click", async () => {
    await playMusicIfPaused();
    confettiBurst();
  });
}

async function playMusicIfPaused() {
  const audio = $("#bgm");
  const label = $("#musicBtnLabel");
  const btn = $("#musicBtn");
  if (!audio) return;
  if (!audio.paused) return;
  try {
    await audio.play();
    if (label) label.textContent = "Pause music";
    if (btn) btn.dataset.playing = "true";
  } catch {
    // If the browser blocks playback, just continue with confetti.
  }
}

function heroPhotoFallback() {
  const img = $("#heroPhoto");
  if (!img) return;
  img.addEventListener("error", () => {
    img.src =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="900" height="1125">
          <defs>
            <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stop-color="#ff4fd8" stop-opacity=".35"/>
              <stop offset="1" stop-color="#25d7ff" stop-opacity=".30"/>
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="#0a0820"/>
          <rect x="0" y="0" width="100%" height="100%" fill="url(#g)"/>
          <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle"
                font-family="Inter, Arial" font-size="36" fill="rgba(255,255,255,.92)" font-weight="800">
            Add hero.jpg
          </text>
          <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle"
                font-family="Inter, Arial" font-size="18" fill="rgba(255,255,255,.78)">
            assets/photos/hero.jpg
          </text>
        </svg>
      `);
  });
}

function init() {
  setupMusic();
  wireConfettiButton();
  heroPhotoFallback();
  typewriter($("#typeLine"), typeLines);
  initAos();
  initParticles();
  initInstallButton();
  registerServiceWorker();
}

document.addEventListener("DOMContentLoaded", init);

function initAos() {
  if (!window.AOS?.init) return;
  window.AOS.init({
    duration: 750,
    easing: "ease-out-cubic",
    once: true,
    offset: 80,
  });
}

async function initParticles() {
  const el = $("#particles");
  if (!el) return;
  if (!window.tsParticles?.load) return;
  const prefersReduced =
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  if (prefersReduced) return;

  await window.tsParticles.load({
    id: "particles",
    options: {
      fullScreen: { enable: false },
      background: { color: { value: "transparent" } },
      fpsLimit: 60,
      detectRetina: true,
      particles: {
        number: { value: 26, density: { enable: true, area: 900 } },
        color: { value: ["#ff4fd8", "#8a5cff", "#25d7ff", "#ffcf6b"] },
        shape: { type: ["circle", "heart"] },
        opacity: { value: { min: 0.15, max: 0.55 } },
        size: { value: { min: 6, max: 14 } },
        move: {
          enable: true,
          speed: 0.9,
          direction: "none",
          outModes: { default: "out" },
        },
        links: {
          enable: true,
          distance: 150,
          opacity: 0.12,
          width: 1,
          color: "#ffffff",
        },
      },
      interactivity: {
        events: {
          onHover: { enable: true, mode: "repulse" },
          resize: true,
        },
        modes: { repulse: { distance: 110, duration: 0.35 } },
      },
    },
  });
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  if (location.protocol !== "https:" && location.hostname !== "localhost") return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

function initInstallButton() {
  const btn = $("#installBtn");
  if (!btn) return;

  let deferredPrompt = null;

  const show = () => btn.classList.remove("btn--hide");
  const hide = () => btn.classList.add("btn--hide");

  hide();

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    show();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    hide();
  });

  btn.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    try {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
    } finally {
      deferredPrompt = null;
      hide();
    }
  });
}
