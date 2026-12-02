/**
 * Molten Studio — wow layer (additive only).
 *
 * Runs once after the template mounts. It only ADDS elements and inline
 * styles; it never rewrites the loader, hero ink, WebGL canvases, roaming
 * blob or showreel/manifesto animation code. If anything here conflicts
 * with a pre-existing animation, this layer is the one that gets removed.
 */

const $ = <T extends Element = Element>(sel: string, root: ParentNode = document): T | null =>
  root.querySelector(sel) as T | null;

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarsePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

let started = false;

export function initWow() {
  if (started || typeof document === "undefined") return;
  const root = $(".mit-root");
  if (!root) return;
  started = true;

  const video = $(".mit-reel-video") as HTMLVideoElement | null;
  const reelCard = $(".mit-reel-card");
  const foot = $(".mit-foot") as HTMLElement | null;
  const sign = $(".mit-sign") as HTMLElement | null;
  const signB = sign ? $("b", sign) : null;
  const glove = $(".mit-glove") as HTMLElement | null;
  const about = $(".mit-about");
  const aboutBody = $(".mit-about-body");
  const works = $(".mit-works");
  const grid = $(".mit-grid");
  const tag = $(".mit-tag");
  const hero = $(".mit-hero");

  /* (e) Hero liquid-glass CTA — "See the work" */
  if (tag && !$(".mit-wow-cta")) {
    const cta = document.createElement("a");
    cta.className = "mit-wow-cta";
    cta.href = "#mit-works";
    cta.textContent = "See the work ↓";
    tag.after(cta);
  }

  /* (a) "Scroll to expand" tag on the showreel card */
  if (reelCard && !$(".mit-wow-tag", reelCard)) {
    const t = document.createElement("div");
    t.className = "mit-wow-tag";
    t.textContent = "Scroll to expand";
    reelCard.appendChild(t);
  }

  /* (e) Glass play button + progress ring + bottom bar, wired to the REAL video */
  const CIRC = 2 * Math.PI * 26;
  let playBtn: HTMLButtonElement | null = null;
  let ringProg: SVGCircleElement | null = null;
  let barFill: HTMLElement | null = null;
  let userPaused = false;
  if (reelCard && video && !$(".mit-wow-play", reelCard)) {
    playBtn = document.createElement("button");
    playBtn.className = "mit-wow-play";
    playBtn.type = "button";
    playBtn.setAttribute("aria-label", "Play or pause showreel");
    playBtn.innerHTML =
      '<svg class="ring" viewBox="0 0 76 76" width="76" height="76" aria-hidden="true">' +
      '<circle class="track" cx="38" cy="38" r="26" fill="none" stroke-width="3"/>' +
      '<circle class="prog" cx="38" cy="38" r="26" fill="none" stroke-width="3" stroke-dasharray="' +
      CIRC.toFixed(1) +
      '" stroke-dashoffset="' +
      CIRC.toFixed(1) +
      '"/>' +
      "</svg>" +
      '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path class="ico-play" d="M8 5.5v13l11-6.5z"/><g class="ico-pause" style="display:none"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></g></svg>';
    reelCard.appendChild(playBtn);
    const bar = document.createElement("div");
    bar.className = "mit-wow-bar";
    bar.innerHTML = "<i></i>";
    reelCard.appendChild(bar);
    ringProg = $("circle.prog", playBtn) as unknown as SVGCircleElement | null;
    barFill = $("i", bar) as HTMLElement | null;

    const setIcon = () => {
      const play = $(".ico-play", playBtn!) as unknown as SVGElement | null;
      const pause = $(".ico-pause", playBtn!) as unknown as SVGElement | null;
      const paused = video.paused;
      if (play) play.style.display = paused ? "" : "none";
      if (pause) pause.style.display = paused ? "none" : "";
    };
    const setProgress = () => {
      const p = video.duration ? clamp(video.currentTime / video.duration, 0, 1) : 0;
      if (ringProg) ringProg.style.strokeDashoffset = (CIRC * (1 - p)).toFixed(1);
      if (barFill) barFill.style.width = (p * 100).toFixed(2) + "%";
    };
    playBtn.addEventListener("click", () => {
      if (video.paused) {
        userPaused = false;
        void video.play();
      } else {
        userPaused = true;
        video.pause();
      }
      setIcon();
    });
    video.addEventListener("play", setIcon);
    video.addEventListener("pause", setIcon);
    video.addEventListener("timeupdate", setProgress);
    video.addEventListener("loadedmetadata", setProgress);
    setIcon();
    setProgress();
    // Pause when scrolled away; resume only if the visitor never paused it.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              if (!userPaused && video.paused) void video.play().catch(() => undefined);
            } else if (!video.paused) {
              video.pause();
            }
          }
        },
        { threshold: 0.25 },
      ).observe(reelCard);
    }
  }

  /* (c) Interactive image accordion — first 5 works, above the intact grid.
     Tile colours MUST stay in the same order as DEFAULT_WORKS in
     molten-ink-template.tsx (first 5 works); each strip is letterboxed on
     its own tile colour so the transparent gadget PNG shows whole. */
  const ACC_TILES = ["#ff4b3a", "#f6d400", "#2b6cff", "#ff7a1a", "#ff8fb2"];
  if (works && grid && !$(".mit-wow-acc")) {
    const cards = Array.from(grid.querySelectorAll<HTMLElement>(".mit-card")).slice(0, 5);
    if (cards.length === 5) {
      const acc = document.createElement("div");
      acc.className = "mit-wow-acc";
      cards.forEach((card, i) => {
        const img = card.querySelector("img");
        const meta = card.querySelector(".mit-meta");
        const title = meta?.querySelector("span")?.textContent?.trim() ?? "Work " + (i + 1);
        const kind = meta?.querySelectorAll("span")?.[1]?.textContent?.trim() ?? "";
        const strip = document.createElement("div");
        strip.className = "mit-wow-strip" + (i === 0 ? " is-open" : "");
        strip.style.background = ACC_TILES[i % ACC_TILES.length];
        strip.tabIndex = 0;
        strip.setAttribute("role", "button");
        strip.setAttribute("aria-label", title);
        if (img) {
          const im = document.createElement("img");
          im.src = img.currentSrc || img.src;
          im.alt = "";
          im.loading = "lazy";
          strip.appendChild(im);
        }
        const v = document.createElement("span");
        v.className = "v-lbl";
        v.textContent = title;
        strip.appendChild(v);
        const lbl = document.createElement("span");
        lbl.className = "lbl";
        lbl.textContent = title + (kind ? " — " + kind : "");
        strip.appendChild(lbl);
        const open = () => {
          acc.querySelectorAll(".mit-wow-strip").forEach((s) => s.classList.remove("is-open"));
          strip.classList.add("is-open");
        };
        strip.addEventListener("mouseenter", open);
        strip.addEventListener("click", open);
        strip.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            open();
          }
        });
        acc.appendChild(strip);
      });
      grid.before(acc);
    }
  }

  /* (d) Manifesto text-rotate — "We make them loud / liquid / unforgettable" */
  if (aboutBody && !$(".mit-wow-rotate")) {
    const line = document.createElement("p");
    line.className = "mit-wow-rotate";
    line.innerHTML = 'We make them <span class="mit-wow-chip">loud</span>';
    aboutBody.appendChild(line);
    const chip = $(".mit-wow-chip", line) as HTMLElement | null;
    const words = ["loud", "liquid", "unforgettable"];
    let wi = 0;
    if (chip && !reducedMotion()) {
      window.setInterval(() => {
        chip.classList.add("swap");
        window.setTimeout(() => {
          wi = (wi + 1) % words.length;
          chip.textContent = words[wi];
          chip.classList.remove("swap");
        }, 260);
      }, 1700);
    }
  }

  /* (f) Low-opacity amber aurora behind the manifesto ONLY */
  if (about && !$(".mit-wow-aurora")) {
    const a = document.createElement("div");
    a.className = "mit-wow-aurora";
    a.setAttribute("aria-hidden", "true");
    about.prepend(a);
  }

  /* (b) Diagonal yellow-on-black marquee above the footer */
  if (foot && !$(".mit-wow-marquee-wrap")) {
    const wrap = document.createElement("div");
    wrap.className = "mit-wow-marquee-wrap";
    wrap.setAttribute("aria-hidden", "true");
    const m = document.createElement("div");
    m.className = "mit-wow-marquee";
    const chunk =
      "<span>Molten Studio</span><span>•</span><span>Interfaces</span><span>•</span><span>Motion</span><span>•</span><span>Identity</span><span>•</span>";
    m.innerHTML = chunk.repeat(4);
    wrap.appendChild(m);
    foot.before(wrap);
  }

  /* (b) Magnetic email pill (spring lerp in the shared rAF loop below) */
  const pill = foot ? ($('a[href^="mailto:"]', foot) as HTMLAnchorElement | null) : null;
  if (pill) pill.classList.add("mit-wow-pill");

  /* (b) Footer curtain clip reveal + parallax + REACH OUT wipe-in (scroll-driven) */
  if (foot && sign && signB && !reducedMotion()) {
    foot.classList.add("mit-wow-curtain");
    signB.classList.add("mit-wow-wipe");
  }

  /* (3) Glove cursor-follow: ≤10px / ≤8px drift, ≤±3.5° tilt within 260px.
     Static on touch devices and reduced motion. */
  let mx = -1e4;
  let my = -1e4;
  let gx = 0;
  let gy = 0;
  let gr = 0;
  let tgx = 0;
  let tgy = 0;
  let tgr = 0;
  let px = 0;
  let py = 0;
  let tpx = 0;
  let tpy = 0;
  const gloveOK = glove && !coarsePointer() && !reducedMotion();
  const pillOK = pill && !reducedMotion();

  window.addEventListener(
    "pointermove",
    (e) => {
      mx = e.clientX;
      my = e.clientY;
    },
    { passive: true },
  );

  const loop = () => {
    // glove follow
    if (gloveOK && glove) {
      const r = glove.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = mx - cx;
      const dy = my - cy;
      const d = Math.hypot(dx, dy);
      if (d < 260 && d > 1) {
        tgx = clamp(dx * 0.045, -10, 10);
        tgy = clamp(dy * 0.045, -8, 8);
        tgr = clamp(dx * 0.012, -3.5, 3.5);
      } else {
        tgx = 0;
        tgy = 0;
        tgr = 0;
      }
      gx = lerp(gx, tgx, 0.12);
      gy = lerp(gy, tgy, 0.12);
      gr = lerp(gr, tgr, 0.12);
      glove.style.setProperty("--gx", gx.toFixed(2) + "px");
      glove.style.setProperty("--gy", gy.toFixed(2) + "px");
      glove.style.setProperty("--gr", gr.toFixed(2) + "deg");
    }
    // magnetic pill
    if (pillOK && pill) {
      const r = pill.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = mx - cx;
      const dy = my - cy;
      const d = Math.hypot(dx, dy);
      if (d < 140 && d > 1) {
        tpx = clamp(dx * 0.32, -18, 18);
        tpy = clamp(dy * 0.32, -14, 14);
      } else {
        tpx = 0;
        tpy = 0;
      }
      px = lerp(px, tpx, 0.16);
      py = lerp(py, tpy, 0.16);
      pill.style.transform = "translate(" + px.toFixed(2) + "px," + py.toFixed(2) + "px)";
    }
    requestAnimationFrame(loop);
  };
  if (gloveOK || pillOK) requestAnimationFrame(loop);

  /* (b) Scroll-driven footer effects (separate lightweight listener) */
  const onScroll = () => {
    if (!foot || !sign || !signB || reducedMotion()) return;
    const vh = window.innerHeight;
    const r = foot.getBoundingClientRect();
    const p = clamp((vh - r.top) / (vh * 0.7), 0, 1);
    const e = easeInOut(p);
    foot.style.clipPath = "inset(" + ((1 - e) * 22).toFixed(2) + "% 0 0 0)";
    sign.style.transform = "translateY(" + ((1 - e) * 36).toFixed(1) + "px)";
    signB.style.setProperty("--wipe", (e * 100).toFixed(1) + "%");
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* (g) Post-loader scroll-morph: 12 thumbnails scatter, coalesce into an
     ink blob, fan into an arc over the wordmark, dissolve. One run only,
     after the loader has gone; skipped on reduced motion. */
  const runMorph = () => {
    if (reducedMotion() || !hero || $(".mit-wow-morph")) return;
    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>(".mit-card img"));
    if (imgs.length < 12) return;
    const layer = document.createElement("div");
    layer.className = "mit-wow-morph";
    layer.setAttribute("aria-hidden", "true");
    const nodes = imgs.slice(0, 12).map((im) => {
      const n = document.createElement("img");
      n.src = im.currentSrc || im.src;
      n.alt = "";
      layer.appendChild(n);
      return n;
    });
    document.body.appendChild(layer);
    const hr = hero.getBoundingClientRect();
    const cx = hr.left + hr.width / 2;
    const cy = hr.top + hr.height * 0.42;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const starts = nodes.map((_, i) => ({
      x: (0.08 + 0.84 * ((i * 0.61803) % 1)) * vw,
      y: (0.1 + 0.8 * ((i * 0.38197) % 1)) * vh,
      s: 0.6 + ((i * 7) % 5) * 0.12,
    }));
    const arc = nodes.map((_, i) => {
      const a = Math.PI * (0.15 + (0.7 * i) / 11);
      return { x: cx + Math.cos(Math.PI - a) * Math.min(hr.width * 0.42, 560), y: cy - Math.sin(a) * 150 - 40 };
    });
    const t0 = performance.now();
    const DUR = 2400;
    const tick = (now: number) => {
      const t = clamp((now - t0) / DUR, 0, 1);
      nodes.forEach((n, i) => {
        let x: number;
        let y: number;
        let s: number;
        let o = 1;
        if (t < 0.34) {
          const k = easeInOut(t / 0.34);
          x = lerp(starts[i].x, cx, k);
          y = lerp(starts[i].y, cy, k);
          s = lerp(starts[i].s, 0.45, k);
        } else if (t < 0.67) {
          const k = easeInOut((t - 0.34) / 0.33);
          x = lerp(cx, arc[i].x, k);
          y = lerp(cy, arc[i].y, k);
          s = lerp(0.45, 1, k);
        } else {
          const k = easeInOut((t - 0.67) / 0.33);
          x = arc[i].x;
          y = arc[i].y + k * -30;
          s = 1;
          o = 1 - k;
        }
        n.style.transform =
          "translate(" + (x - 32).toFixed(1) + "px," + (y - 32).toFixed(1) + "px) scale(" + s.toFixed(2) + ")";
        n.style.opacity = o.toFixed(2);
      });
      if (t < 1) requestAnimationFrame(tick);
      else layer.remove();
    };
    requestAnimationFrame(tick);
  };
  const loaderGone = () => {
    const loader = $(".mit-loader");
    if (!loader) return true;
    const cs = getComputedStyle(loader);
    return cs.display === "none" || parseFloat(cs.opacity || "1") === 0;
  };
  const morphTimer = window.setInterval(() => {
    if (loaderGone()) {
      window.clearInterval(morphTimer);
      window.setTimeout(runMorph, 150);
    }
  }, 200);
  window.setTimeout(() => window.clearInterval(morphTimer), 9000);
}
