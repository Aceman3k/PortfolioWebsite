/* Slide carousel, shared file. Usage: SCCarousel({ target: "carousel-1", slides: [...], ...settings }) */
(() => {
if (window.SCCarousel) return; // already loaded on this page

const DEFAULTS = {
  slides: [],
  autoCycle: true,
  secondsPerSlide: 10,
  pauseOnHover: true,
  showVideoOnLoad: true,
  autoplayVideo: false,
  muteVideo: false,
  // "hug" = arrows next to thumbnails, group centered
  // "hugLeft" = same as hug, group aligned left
  // "fill" = thumbnails stretch across the row
  // "center" = thumbnails centered, arrows at the edges
  fewSlidesLayout: "fill",
  maxWidth: "800px",
  aspectRatio: "16 / 9",
  imageFit: "contain",
  thumbWidth: "120px",
  backdropPadding: "14px",
  background: "#27284D",
  accent: "#b4b9fc",
  text: "#ffffff",

  // Buttons inside the carousel, below the thumbnails
  // "steamEpic" = two buttons side by side (default)
  // "single"    = one big button
  // "none"      = no buttons
  buttons: "steamEpic",
  steamUrl: "",
  steamText: "Download on Steam",
  epicUrl: "",
  epicText: "Download on Epic",
  downloadUrl: "",
  downloadText: "Download",
  buttonHeight: "48px",
  buttonGap: "8px",
  buttonTopGap: "8px",        // space between thumbnails and buttons
  buttonFont: '"Fredoka One", "Fredoka", sans-serif',
  buttonFontScale: 0,         // text size as % of the button's width; 0 = auto (6 for two buttons, 3 for one)
  buttonFontMin: "10px",      // text never gets smaller than this
  buttonFontMax: "16px",      // ...or bigger than this
  buttonFontSize: ".75rem",   // fallback for very old browsers
  buttonBackground: "#ffffff0d",
  buttonColor: "",            // "" = use accent
  // Hover growth (Carrd "grow": 0.125s, intensity normal)
  hoverGrow: true,
  hoverDuration: "0.125s",
  hoverScale: 1.05,
  hoverEasing: "ease",

  // Fade in when the carousel scrolls into view (matches Carrd's "fade up")
  fadeIn: true,
  fadeDuration: "1s",        // how long the fade takes
  fadeDelay: "0s",           // wait before the fade starts
  fadeRise: "1.6875rem",     // how far it rises while fading ("0px" = pure fade)
  fadeEasing: "ease",
  fadeThreshold: 0.15        // how much must be visible (0 to 1) before it fades in
};

// Font Awesome (arrows/play icon), added once per page
if (!document.getElementById("sc-fa")) {
  const l = document.createElement("link");
  l.id = "sc-fa";
  l.rel = "stylesheet";
  l.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css";
  document.head.appendChild(l);
}

// Fredoka One for the buttons, added once per page (Carrd loads it for its own text, but not reliably for embeds)
if (!document.getElementById("sc-font")) {
  const f = document.createElement("link");
  f.id = "sc-font";
  f.rel = "stylesheet";
  f.href = "https://fonts.googleapis.com/css2?family=Fredoka+One&display=swap";
  document.head.appendChild(f);
}

window.SCCarousel = function (cfg) {
const S = Object.assign({}, DEFAULTS, cfg);
const root = document.getElementById(S.target);
if (!root) { console.warn("SCCarousel: no element with id", S.target); return; }

const q = "#" + CSS.escape(S.target);
root.classList.add("l-" + S.fewSlidesLayout);
const fontScale = S.buttonFontScale || (S.buttons === "single" ? 3 : 6);
const thumbPx = parseFloat(S.thumbWidth) || 120;
root.style.setProperty("--th", (thumbPx * 9 / 16) + "px");

const css = document.createElement("style");
css.textContent = `
${q}{width:100%;max-width:${S.maxWidth};margin:0 auto;padding:${S.backdropPadding};box-sizing:border-box;background:${S.background};border-radius:3px}
${q}.sc-fade{opacity:0;transform:translateY(${S.fadeRise});transition:opacity ${S.fadeDuration} ${S.fadeEasing} ${S.fadeDelay},transform ${S.fadeDuration} ${S.fadeEasing} ${S.fadeDelay}}
${q}.sc-fade.sc-in{opacity:1;transform:none}
${q} *{box-sizing:border-box;margin:0;padding:0}
${q} .view{position:relative;width:100%;aspect-ratio:${S.aspectRatio};background:#000;border-radius:3px;overflow:hidden}
${q} .view img,${q} .view iframe{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:3px}
${q} .view img{object-fit:${S.imageFit};animation:scfade .35s}
@keyframes scfade{from{opacity:0}}
${q} .bar{display:flex;gap:4px;margin-top:4px}
${q} button{border:0;border-radius:3px;cursor:pointer;color:${S.text};background:#0006}
${q} .arrow{flex:0 0 28px;font-size:14px}
${q} .arrow:hover{background:${S.accent};color:${S.background}}
${q} .strip{position:relative;flex:1;min-width:0;display:flex;align-items:flex-start;gap:4px;overflow-x:auto;scrollbar-width:none}
${q} .strip::-webkit-scrollbar{display:none}
${q} .thumb{position:relative;flex:0 0 ${S.thumbWidth};aspect-ratio:16/9;overflow:hidden;opacity:.55}
${q} .thumb:first-child{margin-left:auto}
${q} .thumb:last-child{margin-right:auto}
${q} .thumb:hover{opacity:.85}
${q} .thumb.on{opacity:1}
${q} .thumb.on::after{content:"";position:absolute;inset:0;border:2px solid ${S.accent};border-radius:3px;pointer-events:none;z-index:1}
${q} .thumb img{width:100%;height:100%;object-fit:cover;display:block;border-radius:3px}
${q} .play{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:18px;color:#fff;text-shadow:0 0 6px #000}
${q} .progress{position:absolute;left:0;bottom:0;height:4px;width:0;background:${S.accent};z-index:2}
${q} .track{position:relative;display:none;height:6px;margin-top:6px;background:#0004;border-radius:3px;cursor:pointer}
${q} .knob{position:absolute;left:0;top:0;height:100%;width:30px;background:${S.accent};border-radius:3px;cursor:grab;touch-action:none}
${q} .knob:active{cursor:grabbing}
${q} .actions{display:${S.buttons === "none" ? "none" : "grid"};grid-auto-flow:column;grid-auto-columns:1fr;gap:${S.buttonGap};margin-top:${S.buttonTopGap}}
${q} .dl{display:flex;align-items:center;justify-content:center;min-width:0;height:${S.buttonHeight};padding:0 12px;border-radius:3px;background:${S.buttonBackground};color:${S.buttonColor || S.accent};font-family:${S.buttonFont};font-weight:400;container-type:inline-size;line-height:1;white-space:nowrap;overflow:hidden;text-decoration:none;text-align:center;cursor:pointer}
${q} .dl span{display:inline-block;font-size:${S.buttonFontSize};font-size:clamp(${S.buttonFontMin},${fontScale}cqw,${S.buttonFontMax});transition:transform ${S.hoverDuration} ${S.hoverEasing}}
@media (hover:hover) and (prefers-reduced-motion:no-preference){${q} .dl:hover span{transform:scale(${S.hoverGrow ? S.hoverScale : 1})}}
/* "fill" layout: only when every thumbnail fits ("hug" and "hugLeft" are handled in JS) */
${q}.fit.l-fill .thumb{flex:1 1 0;min-width:0;aspect-ratio:auto;height:var(--th)}
`;
document.head.appendChild(css);

// Fade in on scroll (skipped if fadeIn is false or the visitor prefers reduced motion)
if (S.fadeIn && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  root.classList.add("sc-fade");
  new IntersectionObserver(([e], o) => {
    if (e.isIntersecting) { root.classList.add("sc-in"); o.disconnect(); }
  }, { threshold: S.fadeThreshold }).observe(root);
}

const ytId = v => (v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/) || [0, v])[1];
const slides = [...S.slides.filter(s => s.youtube), ...S.slides.filter(s => s.image)];
if (!slides.length) return;

root.innerHTML = `
<div class="view"></div>
<div class="bar">
<button type="button" class="arrow" aria-label="Previous"><i class="fa-solid fa-chevron-left"></i></button>
<div class="strip"></div>
<button type="button" class="arrow" aria-label="Next"><i class="fa-solid fa-chevron-right"></i></button>
</div>
<div class="track"><div class="knob"></div></div>
<div class="actions"></div>`;

const view = root.querySelector(".view");
const bar = root.querySelector(".bar");
const strip = root.querySelector(".strip");
const track = root.querySelector(".track");
const knob = root.querySelector(".knob");
const [prev, next] = root.querySelectorAll(".arrow");

if (slides.length === 1) bar.style.display = "none";

// Download buttons
const actions = root.querySelector(".actions");
const defs = S.buttons === "steamEpic"
  ? [[S.steamUrl, S.steamText], [S.epicUrl, S.epicText]]
  : S.buttons === "single"
    ? [[S.downloadUrl, S.downloadText]]
    : [];
defs.forEach(([url, label]) => {
  if (!url) return;
  const a = document.createElement("a");
  a.className = "dl";
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  const t = document.createElement("span");
  t.textContent = label;
  a.appendChild(t);
  actions.appendChild(a);
});
if (!actions.children.length) actions.style.display = "none";

let current = -1, elapsed = 0, hovering = false;
let player = null, videoPlaying = false;
let inView = false;
new IntersectionObserver(([e]) => inView = e.intersectionRatio >= 0.5, { threshold: 0.5 }).observe(view);

const thumbs = slides.map((s, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "thumb";
  b.setAttribute("aria-label", (s.youtube ? "Video " : "Image ") + (i + 1));
  const src = s.youtube ? `https://i.ytimg.com/vi/${ytId(s.youtube)}/mqdefault.jpg` : s.image;
  b.innerHTML = `<img src="${src}" alt="" referrerpolicy="no-referrer">` +
    (s.youtube ? '<i class="fa-solid fa-circle-play play"></i>' : "") +
    '<span class="progress"></span>';
  b.onclick = () => show(i);
  strip.appendChild(b);
  return b;
});

// Do all thumbnails fit without scrolling? Decides the few-slides layout.
function layout() {
  const need = slides.length * thumbPx + (slides.length - 1) * 4;
  const avail = bar.clientWidth - 28 * 2 - 8;
  const fit = need <= avail;
  root.classList.toggle("fit", fit);
  const hug = S.fewSlidesLayout === "hug";
  const hugLeft = S.fewSlidesLayout === "hugLeft";
  if (fit && (hug || hugLeft)) {
    bar.style.justifyContent = hug ? "center" : "flex-start";
    strip.style.flex = `0 0 ${need}px`;
  } else {
    bar.style.justifyContent = "";
    strip.style.flex = "";
  }
}

// Custom scroll bar that follows the thumbnail strip
function syncKnob() {
  const overflow = strip.scrollWidth > strip.clientWidth + 1;
  track.style.display = overflow ? "block" : "none";
  if (!overflow) return;
  const tw = track.clientWidth;
  const kw = Math.max(30, tw * strip.clientWidth / strip.scrollWidth);
  const max = strip.scrollWidth - strip.clientWidth;
  knob.style.width = kw + "px";
  knob.style.transform = `translateX(${strip.scrollLeft / max * (tw - kw)}px)`;
}
strip.addEventListener("scroll", syncKnob);
new ResizeObserver(() => { layout(); syncKnob(); }).observe(view);
new ResizeObserver(syncKnob).observe(strip);
window.addEventListener("load", () => { layout(); syncKnob(); });

knob.onpointerdown = e => {
  e.preventDefault();
  e.stopPropagation();
  knob.setPointerCapture(e.pointerId);
  const startX = e.clientX, startLeft = strip.scrollLeft;
  const ratio = (strip.scrollWidth - strip.clientWidth) / (track.clientWidth - knob.offsetWidth);
  knob.onpointermove = ev => { strip.scrollLeft = startLeft + (ev.clientX - startX) * ratio; };
  knob.onpointerup = () => { knob.onpointermove = null; knob.onpointerup = null; };
};
track.onpointerdown = e => {
  if (e.target !== track) return;
  const frac = (e.clientX - track.getBoundingClientRect().left) / track.clientWidth;
  strip.scrollTo({ left: frac * (strip.scrollWidth - strip.clientWidth), behavior: "smooth" });
};
layout();
syncKnob();

function resetTimer() {
  elapsed = 0;
  if (thumbs[current]) thumbs[current].querySelector(".progress").style.width = "0";
}

function show(i) {
  if (i === current) return;
  if (player && player.destroy) { try { player.destroy(); } catch (e) {} }
  player = null;
  current = i;
  elapsed = 0;
  videoPlaying = false;
  view.innerHTML = "";

  const s = slides[i];
  if (s.youtube) {
    const f = document.createElement("iframe");
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    f.src = `https://www.youtube.com/embed/${ytId(s.youtube)}?enablejsapi=1&rel=0&playsinline=1` +
      `&autoplay=${+S.autoplayVideo}&mute=${+S.muteVideo}`;
    view.appendChild(f);
    connect(f);
  } else {
    const img = document.createElement("img");
    img.referrerPolicy = "no-referrer";
    img.alt = "Slide " + (i + 1);
    img.src = s.image;
    view.appendChild(img);
  }

  thumbs.forEach((t, n) => {
    t.classList.toggle("on", n === i);
    t.querySelector(".progress").style.width = "0";
  });
  const t = thumbs[i];
  strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
}

// While a video plays, the carousel timer is frozen
function connect(frame) {
  if (!frame.isConnected) return;
  if (!(window.YT && window.YT.Player)) return setTimeout(() => connect(frame), 200);
  player = new YT.Player(frame, { events: { onStateChange: e => {
    const playing = e.data === 1 || e.data === 3;
    if (playing !== videoPlaying) {
      videoPlaying = playing;
      resetTimer();
    }
    if (e.data === 0 && S.autoCycle && inView) step(1);
  } } });
}

function step(dir) {
  const n = slides.length;
  show((current + dir + n) % n);
}

prev.onclick = () => step(-1);
next.onclick = () => step(1);
root.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hovering = true; });
root.addEventListener("pointerleave", () => hovering = false);

setInterval(() => {
  if (!inView || !S.autoCycle || document.hidden || (S.pauseOnHover && hovering)) return;
  if (videoPlaying) return;
  elapsed += 0.05;
  thumbs[current].querySelector(".progress").style.width = Math.min(elapsed / S.secondsPerSlide * 100, 100) + "%";
  if (elapsed >= S.secondsPerSlide) step(1);
}, 50);

// YouTube API, added once per page even with several carousels
if (slides.some(s => s.youtube) && !(window.YT && window.YT.Player) && !window.__scYT) {
  window.__scYT = true;
  const api = document.createElement("script");
  api.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(api);
}

const firstImage = slides.findIndex(s => s.image);
const useVideo = slides[0].youtube && (S.showVideoOnLoad || firstImage < 0);
show(useVideo ? 0 : firstImage);
};
})();