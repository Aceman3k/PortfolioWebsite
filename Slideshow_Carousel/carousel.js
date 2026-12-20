/* Slide carousel, shared file. Usage: SCCarousel({ target: "carousel-1", slides: [...], ...settings })
   Blueprint / CAD theme: outlined frame with selection handles,
   hatched blueprint buttons (same as the hero "My Work" / "Contact Me" buttons). */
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
  background: "#1C2252",      // solid color behind the carousel; "transparent" lets the page's grid show through
  accent: "#dbe4ff",          // outline, active thumbnail, progress bar, button outline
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
  buttonGap: "14px",
  buttonTopGap: "14px",       // space between thumbnails and buttons (when there is no scroll bar)
  scrollbarGap: "10px",       // space above AND below the scroll bar (thumbnails to scroll bar, scroll bar to buttons)
  buttonEm: "16px",           // sets the size of the shadow, corner triangle and handles (they scale with this)
  buttonFont: '"Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif',
  buttonFontScale: 0,         // text size as % of the button's width; 0 = auto (6 for two buttons, 3 for one)
  buttonFontMin: "10px",      // text never gets smaller than this
  buttonFontMax: "16px",      // ...or bigger than this
  buttonFontSize: ".75rem",   // fallback for very old browsers
  buttonTop: "#3a4dbb",       // gradient top
  buttonBottom: "#222c78",    // gradient bottom
  buttonHoverTop: "#4a5fd0",
  buttonHoverBottom: "#2b3a9e",
  buttonShadow: "rgba(6, 9, 35, 0.55)",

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

// Mouse vs touch: the class "bp-touch" on <html> turns hover effects off while someone is using touch.
// A real mouse moving or clicking turns them back on. Added once per page.
if (!window.__bpTouchWatch) {
  window.__bpTouchWatch = true;
  const rootEl = document.documentElement;
  window.addEventListener("pointerdown", e => {
    if (e.pointerType === "touch") rootEl.classList.add("bp-touch");
    else if (e.pointerType === "mouse") rootEl.classList.remove("bp-touch");
  }, true);
  window.addEventListener("pointermove", e => {
    if (e.pointerType === "mouse") rootEl.classList.remove("bp-touch");
  }, true);
  // older browsers without pointer events
  window.addEventListener("touchstart", () => rootEl.classList.add("bp-touch"), { passive: true, capture: true });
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

const ARROW_W = 34;   // arrow button width in px
const BAR_GAP = 8;    // gap between arrows and thumbnails in px

// hatch lines (same SVG as the hero buttons)
const HATCH = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Cpath d='M-4 4L4 -4M0 16L16 0M12 20L20 12' stroke='black' stroke-width='2' fill='none'/%3E%3C/svg%3E")`;

// prefix for hover rules: they only apply while a mouse is in use (see "bp-touch" above)
const mh = "html:not(.bp-touch) " + q;

const css = document.createElement("style");
css.textContent = `
${q}{width:100%;max-width:${S.maxWidth};margin:0 auto;padding:${S.backdropPadding};box-sizing:border-box;border-radius:3px;background:${S.background}}
${q}.sc-fade{opacity:0;transform:translateY(${S.fadeRise});transition:opacity ${S.fadeDuration} ${S.fadeEasing} ${S.fadeDelay},transform ${S.fadeDuration} ${S.fadeEasing} ${S.fadeDelay}}
${q}.sc-fade.sc-in{opacity:1;transform:none}
${q} *{box-sizing:border-box;margin:0;padding:0}

/* viewer: outlined frame with CAD selection handles */
${q} .frame{position:relative;width:100%;box-shadow:0 0 0 2px ${S.accent};--sc-hs:8px;--sc-inset:-2px}
${q} .view{position:relative;width:100%;aspect-ratio:${S.aspectRatio};background:#0b0f2e;overflow:hidden}
${q} .view img,${q} .view iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
${q} .view img{object-fit:${S.imageFit};animation:scfade .35s}
@keyframes scfade{from{opacity:0}}

/* thumbnail row */
${q} .bar{display:flex;gap:${BAR_GAP}px;margin-top:12px}
${q} button{border:0;border-radius:0;cursor:pointer;color:${S.text};background:transparent}
${q} .strip{position:relative;flex:1;min-width:0;display:flex;align-items:flex-start;gap:4px;overflow-x:auto;scrollbar-width:none}
${q} .strip::-webkit-scrollbar{display:none}
${q} .thumb{position:relative;flex:0 0 ${S.thumbWidth};aspect-ratio:16/9;overflow:hidden;opacity:.55;background:#0b0f2e;transition:opacity .15s ease}
${q} .thumb:first-child{margin-left:auto}
${q} .thumb:last-child{margin-right:auto}
${q} .thumb.on{opacity:1}
${q} .thumb.on::after{content:"";position:absolute;inset:0;border:2px solid ${S.accent};pointer-events:none;z-index:1}
${q} .thumb img{width:100%;height:100%;object-fit:cover;display:block}
${q} .play{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:18px;color:#fff;text-shadow:0 0 6px #000}
${q} .progress{position:absolute;left:0;bottom:0;height:4px;width:0;background:${S.accent};z-index:2}
${q} .track{position:relative;display:none;height:6px;margin-top:${S.scrollbarGap};background:rgba(140,175,255,.15);cursor:pointer}
${q} .knob{position:absolute;left:0;top:0;height:100%;width:30px;background:${S.accent};cursor:grab;touch-action:none}
${q} .knob:active{cursor:grabbing}
${q} .actions{display:${S.buttons === "none" ? "none" : "grid"};grid-auto-flow:column;grid-auto-columns:1fr;gap:${S.buttonGap};margin-top:${S.buttonTopGap}}
/* when the scroll bar is showing, the space below it matches the space above it */
${q}.has-track .actions{margin-top:${S.scrollbarGap}}

/* ---------- blueprint buttons (arrows + download buttons) ---------- */
${q} .dl,${q} .arrow{
--sc-line:${S.accent};--sc-corner:var(--sc-line);--sc-hatch:rgba(219,228,255,.22);
--sc-top:${S.buttonTop};--sc-bottom:${S.buttonBottom};
--sc-cut:.9em;--sc-b:2px;--sc-sd:.35em;--sc-shadow:${S.buttonShadow};
--sc-tile:16px;--sc-hs:.5em;--sc-inset:0em;
position:relative;display:block;font-size:${S.buttonEm};color:#fff;text-decoration:none;cursor:pointer;
-webkit-tap-highlight-color:transparent;transition:transform .15s ease}
/* corner triangle snapped to whole pixels, so its edge never lands between pixels */
@supports (width:round(1em,1px)){
${q} .dl{--sc-cut:round(.9em,1px)}
}
${q} .dl{min-width:0;height:${S.buttonHeight};font-family:${S.buttonFont};font-weight:700;line-height:1;letter-spacing:-.02em;white-space:nowrap;-webkit-font-smoothing:antialiased}
/* arrows: plain square corner (no fold) */
${q} .arrow{flex:0 0 ${ARROW_W}px;font-size:12px;--sc-cut:0px}
${q} .arrow i{font-size:1.2em;position:relative}

${q} .sc-face{position:absolute;inset:0;display:block;background:var(--sc-line);box-shadow:var(--sc-sd) var(--sc-sd) 0 var(--sc-shadow);transition:box-shadow .15s ease}
${q} .sc-face::after{content:"";position:absolute;top:0;right:0;width:var(--sc-cut);height:var(--sc-cut);z-index:2;pointer-events:none;background:var(--sc-corner);clip-path:polygon(0 0,100% 0,100% 100%)}
${q} .sc-fill{position:absolute;inset:var(--sc-b);display:flex;align-items:center;justify-content:center;padding:0 .6em;overflow:hidden;isolation:isolate;container-type:inline-size;background:linear-gradient(180deg,var(--sc-top),var(--sc-bottom))}
${q} .arrow .sc-fill{padding:0}
${q} .sc-fill::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-color:var(--sc-hatch);
/* hatch is cut back from the corner's diagonal edge, so the moving lines never run under it */
clip-path:polygon(0 0,calc(100% + 2 * var(--sc-b) - var(--sc-cut) - 2px) 0,100% calc(var(--sc-cut) - 2 * var(--sc-b) + 2px),100% 100%,0 100%);
-webkit-mask-image:${HATCH};mask-image:${HATCH};
-webkit-mask-size:var(--sc-tile) var(--sc-tile);mask-size:var(--sc-tile) var(--sc-tile);
animation:sc-drift 1.6s linear infinite paused}
${q} .arrow .sc-fill::before{clip-path:none}
@keyframes sc-drift{from{-webkit-mask-position:0 0;mask-position:0 0}to{-webkit-mask-position:var(--sc-tile) 0;mask-position:var(--sc-tile) 0}}
${q} .sc-label{position:relative;display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.25;
font-size:${S.buttonFontSize};font-size:clamp(${S.buttonFontMin},${fontScale}cqw,${S.buttonFontMax})}

/* CAD selection handles */
${q} .sc-h{position:absolute;width:var(--sc-hs);height:var(--sc-hs);background:#fff;border:2px solid #4a5fd0;pointer-events:none;z-index:3;transform:scale(0);opacity:0;transition:transform .18s cubic-bezier(.3,1.6,.5,1),opacity .12s ease}
${q} .sc-h.tl{top:calc(var(--sc-hs) / -2 + var(--sc-inset));left:calc(var(--sc-hs) / -2 + var(--sc-inset))}
${q} .sc-h.tr{top:calc(var(--sc-hs) / -2 + var(--sc-inset));right:calc(var(--sc-hs) / -2 + var(--sc-inset));transition-delay:.03s}
${q} .sc-h.bl{bottom:calc(var(--sc-hs) / -2 + var(--sc-inset));left:calc(var(--sc-hs) / -2 + var(--sc-inset));transition-delay:.09s}
${q} .sc-h.br{bottom:calc(var(--sc-hs) / -2 + var(--sc-inset));right:calc(var(--sc-hs) / -2 + var(--sc-inset));transition-delay:.06s}
${q} .frame .sc-h{transform:none;opacity:1}

/* pressing: the button moves toward the shadow, and the shadow shrinks */
${q} .dl:active,${q} .arrow:active{transform:translate(.15em,.15em)}
${q} .dl:active .sc-face,${q} .arrow:active .sc-face{box-shadow:calc(var(--sc-sd) - .15em) calc(var(--sc-sd) - .15em) 0 var(--sc-shadow)}
/* keyboard focus */
${q} .dl:focus-visible .sc-fill::before,${q} .arrow:focus-visible .sc-fill::before{animation-play-state:running}
${q} .dl:focus-visible .sc-h{transform:scale(1);opacity:1}
${q} .dl:focus-visible,${q} .arrow:focus-visible{outline:none}
/* HOVER EFFECTS: mouse only. True only when the main input is a mouse or trackpad,
   and switched off while touch is in use (the "bp-touch" class). */
@media (hover:hover) and (pointer:fine){
${mh} .dl:hover .sc-face,${mh} .arrow:hover .sc-face{--sc-top:${S.buttonHoverTop};--sc-bottom:${S.buttonHoverBottom};--sc-line:#fff;--sc-corner:#fff;--sc-hatch:rgba(255,255,255,.32)}
${mh} .dl:hover .sc-fill::before,${mh} .arrow:hover .sc-fill::before{animation-play-state:running}
${mh} .dl:hover .sc-h{transform:scale(1);opacity:1}
${mh} .thumb:not(.on):hover{opacity:.85}
}
@media (prefers-reduced-motion:reduce){
${q} .dl,${q} .arrow,${q} .sc-face,${q} .sc-h,${q} .sc-fill::before{transition:none;animation:none}
}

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

const arrowFace = dir =>
  `<span class="sc-face"><span class="sc-fill"><i class="fa-solid fa-chevron-${dir}"></i></span></span>`;

root.innerHTML = `
<div class="frame">
<div class="view"></div>
<i class="sc-h tl"></i><i class="sc-h tr"></i><i class="sc-h bl"></i><i class="sc-h br"></i>
</div>
<div class="bar">
<button type="button" class="arrow" aria-label="Previous">${arrowFace("left")}</button>
<div class="strip"></div>
<button type="button" class="arrow" aria-label="Next">${arrowFace("right")}</button>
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
  a.innerHTML =
    '<span class="sc-face"><span class="sc-fill"><span class="sc-label"></span></span></span>' +
    '<i class="sc-h tl"></i><i class="sc-h tr"></i><i class="sc-h bl"></i><i class="sc-h br"></i>';
  a.querySelector(".sc-label").textContent = label;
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
  const avail = bar.clientWidth - ARROW_W * 2 - BAR_GAP * 2;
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
  root.classList.toggle("has-track", overflow);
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
