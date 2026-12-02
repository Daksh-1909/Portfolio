import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import "./CertificateViewer.css";

/**
 * CertificateViewer — full-window certificate lightbox.
 *
 * Props
 *   items   [{ id, src, title, issuer?, date?, alt? }]   only certificates that have an image
 *   openId  id of the certificate to open, or null when closed
 *   onClose called after the close animation finishes (set openId back to null)
 *
 * Optional markup on your cards (does not change how they look):
 *   data-cert-id={id}      on the card  -> the viewer grows out of / shrinks back into that card
 *   data-cert-thumb        on the card's top area (optional, makes the animation target more precise)
 */

const MAX_SCALE = 6;
const DOUBLE_TAP_SCALE = 2.6;
const CLOSE_MS = 440;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const soft = (v, limit, k = 0.35) =>
  v > limit ? limit + (v - limit) * k : v < -limit ? -limit + (v + limit) * k : v;
const reduced = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let hintSeen = false;

const Icon = ({ children }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

/** Transform that places `imgEl` exactly over the card it came from (FLIP). */
function originTransform(id, imgEl) {
  const card = document.querySelector(`[data-cert-id="${String(id).replace(/"/g, '\\"')}"]`);
  if (!card) return null;
  const target = card.querySelector("[data-cert-thumb]") || card;
  const o = target.getBoundingClientRect();
  const r = imgEl.getBoundingClientRect();
  if (!o.width || !r.width || o.bottom < 0 || o.top > window.innerHeight) return null;
  const scale = Math.min(o.width / r.width, o.height / r.height);
  const dx = o.left + o.width / 2 - (r.left + r.width / 2);
  const dy = o.top + o.height / 2 - (r.top + r.height / 2);
  return `translate(${dx}px, ${dy}px) scale(${scale})`;
}

export default function CertificateViewer({ items = [], openId = null, onClose }) {
  const [mounted, setMounted] = useState(false);
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [hint, setHint] = useState(false);
  const [loaded, setLoaded] = useState(() => new Set());

  const rootRef = useRef(null);
  const bdRef = useRef(null);
  const uiRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const imgRef = useRef(null);
  const closeBtnRef = useRef(null);
  const prevFocus = useRef(null);

  const view = useRef({ s: 1, x: 0, y: 0 });
  const busy = useRef(false);
  const closing = useRef(false);
  const ptrs = useRef(new Map());
  const g = useRef({ mode: null });

  const indexRef = useRef(0);
  indexRef.current = index;
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  /* ---------------------------------------------------------------- helpers */

  const panes = () => Array.from(rootRef.current?.querySelectorAll(".cv-pane") ?? []);

  const markLoaded = (id) =>
    setLoaded((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));

  const applyView = (animate = false, ms = 380) => {
    const st = stageRef.current;
    if (!st) return;
    const { s, x, y } = view.current;
    st.style.transition = animate ? `transform ${ms}ms ${EASE}` : "none";
    st.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
    setZoom((prev) => (Math.abs(prev - s) > 0.005 ? s : prev));
  };

  const limits = (s) => {
    const vp = viewportRef.current;
    const img = imgRef.current;
    const vw = vp.clientWidth;
    const vh = vp.clientHeight;
    return {
      x: Math.max(0, (img.offsetWidth * s - vw) / 2),
      y: Math.max(0, (img.offsetHeight * s - vh) / 2),
    };
  };

  const clampView = () => {
    const v = view.current;
    v.s = clamp(v.s, 1, MAX_SCALE);
    const L = limits(v.s);
    v.x = clamp(v.x, -L.x, L.x);
    v.y = clamp(v.y, -L.y, L.y);
  };

  const zoomAt = (cx, cy, target, animate = true) => {
    const rect = viewportRef.current.getBoundingClientRect();
    const px = cx - (rect.left + rect.width / 2);
    const py = cy - (rect.top + rect.height / 2);
    const v = view.current;
    const s2 = clamp(target, 1, MAX_SCALE);
    const r = s2 / v.s;
    view.current = { s: s2, x: px - (px - v.x) * r, y: py - (py - v.y) * r };
    if (s2 === 1) view.current.x = view.current.y = 0;
    else clampView();
    applyView(animate);
  };

  const zoomBy = (factor) => {
    if (busy.current || closing.current) return;
    const rect = viewportRef.current.getBoundingClientRect();
    zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, view.current.s * factor, true);
  };

  const settleZoom = () => {
    if (view.current.s < 1.04) view.current = { s: 1, x: 0, y: 0 };
    else clampView();
    applyView(true, 320);
  };

  const setDim = (v, animate) => {
    [bdRef, uiRef].forEach((r) => {
      const el = r.current;
      if (!el) return;
      el.style.transition = animate ? "opacity 0.35s ease" : "none";
      el.style.opacity = v === null ? "" : String(v);
    });
  };

  const paintSwipe = (off) => {
    const vw = viewportRef.current.clientWidth;
    const p = clamp(Math.abs(off) / vw, 0, 1);
    trackRef.current.style.transform = `translate3d(${off}px, 0, 0)`;
    panes().forEach((pane) => {
      const active = pane.dataset.pos === "0";
      pane.style.transition = "none";
      pane.style.transform = `scale(${active ? 1 - p * 0.1 : 0.9 + p * 0.1})`;
      pane.style.opacity = String(active ? 1 - p * 0.5 : 0.45 + p * 0.55);
    });
  };

  /** dir: -1 previous, 1 next, 0 spring back */
  const settleSwipe = (dir) => {
    const track = trackRef.current;
    if (!track) return;
    const vw = viewportRef.current.clientWidth;
    const dur = reduced() ? 1 : dir === 0 ? 380 : 520;
    busy.current = true;
    track.style.transition = `transform ${dur}ms ${EASE}`;
    track.style.transform = `translate3d(${-dir * vw}px, 0, 0)`;
    panes().forEach((pane) => {
      const pos = Number(pane.dataset.pos);
      const onScreen = dir === 0 ? pos === 0 : pos === dir;
      pane.style.transition = `transform ${dur}ms ${EASE}, opacity ${dur}ms ${EASE}`;
      pane.style.transform = `scale(${onScreen ? 1 : 0.9})`;
      pane.style.opacity = onScreen ? "1" : "0.45";
    });
    window.setTimeout(() => {
      if (!rootRef.current) return;
      if (dir !== 0) flushSync(() => setIndex(indexRef.current + dir));
      track.style.transition = "none";
      track.style.transform = "translate3d(0, 0, 0)";
      panes().forEach((pane) => {
        pane.style.transition = "none";
        pane.style.transform = "";
        pane.style.opacity = "";
      });
      if (dir !== 0) {
        view.current = { s: 1, x: 0, y: 0 };
        setZoom(1);
      }
      busy.current = false;
    }, dur + 30);
  };

  const nudge = (dir) => {
    const track = trackRef.current;
    if (!track || !track.animate) return;
    busy.current = true;
    const a = track.animate(
      [
        { transform: "translate3d(0,0,0)" },
        { transform: `translate3d(${-dir * 36}px,0,0)`, offset: 0.4 },
        { transform: "translate3d(0,0,0)" },
      ],
      { duration: 420, easing: EASE }
    );
    a.finished.catch(() => {}).then(() => (busy.current = false));
  };

  const go = (dir) => {
    if (busy.current || closing.current) return;
    const next = indexRef.current + dir;
    if (next < 0 || next >= itemsRef.current.length) return nudge(dir);
    if (view.current.s > 1.02) {
      view.current = { s: 1, x: 0, y: 0 };
      applyView(true, 300);
    }
    settleSwipe(dir);
  };

  const requestClose = async (opts = {}) => {
    if (closing.current || !rootRef.current) return;
    closing.current = true;
    busy.current = true;
    const root = rootRef.current;
    const frame = frameRef.current;
    const stage = stageRef.current;
    const img = imgRef.current;
    const track = trackRef.current;
    const quiet = reduced();
    const anims = [];

    setDim(null, true);
    root.classList.remove("is-open");
    root.classList.add("is-closing");

    if (quiet) {
      anims.push(root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }));
    } else if (opts.fling) {
      anims.push(
        track.animate(
          [
            { transform: track.style.transform || "none", opacity: 1 },
            { transform: `translate3d(0, ${opts.fling * window.innerHeight * 0.55}px, 0) scale(0.75)`, opacity: 0 },
          ],
          { duration: CLOSE_MS, easing: EASE, fill: "forwards" }
        )
      );
    } else {
      const cur = view.current;
      const curT = `translate3d(${cur.x}px, ${cur.y}px, 0) scale(${cur.s})`;
      stage.style.transition = "none";
      stage.style.transform = "none";
      const to = originTransform(itemsRef.current[indexRef.current].id, img);
      stage.style.transform = curT;
      if (cur.s !== 1 || cur.x || cur.y) {
        anims.push(
          stage.animate([{ transform: curT }, { transform: "none" }], {
            duration: CLOSE_MS,
            easing: EASE,
            fill: "forwards",
          })
        );
      }
      anims.push(
        frame.animate(
          to
            ? [
                { transform: "none", opacity: 1 },
                { opacity: 1, offset: 0.65 },
                { transform: to, opacity: 0 },
              ]
            : [
                { transform: "none", opacity: 1 },
                { transform: "translateY(18px) scale(0.94)", opacity: 0 },
              ],
          { duration: CLOSE_MS, easing: "cubic-bezier(0.5, 0, 0.2, 1)", fill: "forwards" }
        )
      );
    }

    await Promise.all(anims.map((a) => a.finished.catch(() => {})));
    closing.current = false;
    busy.current = false;
    setMounted(false);
    onCloseRef.current?.();
  };

  /* --------------------------------------------------------------- gestures */

  const onPointerDown = (e) => {
    if (busy.current || closing.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    viewportRef.current.setPointerCapture?.(e.pointerId);
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const G = g.current;
    const now = performance.now();

    if (ptrs.current.size === 1) {
      Object.assign(G, {
        mode: "pending",
        sx: e.clientX, sy: e.clientY,
        lx: e.clientX, ly: e.clientY, lt: now,
        vx: 0, vy: 0,
        sv: { ...view.current },
        target: e.target,
      });
      if (stageRef.current) stageRef.current.style.transition = "none";
    } else if (ptrs.current.size === 2) {
      const [a, b] = [...ptrs.current.values()];
      const rect = viewportRef.current.getBoundingClientRect();
      Object.assign(G, {
        mode: "pinch",
        dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        mid: {
          x: (a.x + b.x) / 2 - rect.left - rect.width / 2,
          y: (a.y + b.y) / 2 - rect.top - rect.height / 2,
        },
        sv: { ...view.current },
      });
      const track = trackRef.current;
      track.style.transition = `transform 250ms ${EASE}`;
      track.style.transform = "translate3d(0,0,0)";
      panes().forEach((p) => { p.style.transform = ""; p.style.opacity = ""; });
      setDim(null, true);
    }
  };

  const onPointerMove = (e) => {
    const p = ptrs.current.get(e.pointerId);
    if (!p) return;
    p.x = e.clientX;
    p.y = e.clientY;
    const G = g.current;
    const vp = viewportRef.current;

    if (G.mode === "pinch" && ptrs.current.size >= 2) {
      const [a, b] = [...ptrs.current.values()];
      const rect = vp.getBoundingClientRect();
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const mid = {
        x: (a.x + b.x) / 2 - rect.left - rect.width / 2,
        y: (a.y + b.y) / 2 - rect.top - rect.height / 2,
      };
      const s = clamp((G.sv.s * d) / G.dist, 0.75, MAX_SCALE);
      const px = (G.mid.x - G.sv.x) / G.sv.s;
      const py = (G.mid.y - G.sv.y) / G.sv.s;
      view.current = { s, x: mid.x - px * s, y: mid.y - py * s };
      applyView(false);
      return;
    }
    if (ptrs.current.size !== 1 || !G.mode) return;

    const now = performance.now();
    const dt = now - G.lt;
    if (dt > 0) {
      G.vx = 0.7 * ((e.clientX - G.lx) / dt) + 0.3 * G.vx;
      G.vy = 0.7 * ((e.clientY - G.ly) / dt) + 0.3 * G.vy;
      G.lx = e.clientX; G.ly = e.clientY; G.lt = now;
    }
    const dx = e.clientX - G.sx;
    const dy = e.clientY - G.sy;

    if (G.mode === "pending") {
      if (Math.hypot(dx, dy) < 7) return;
      if (view.current.s > 1.02) G.mode = "pan";
      else {
        G.mode = Math.abs(dx) > Math.abs(dy) ? "swipe" : "dismiss";
        view.current = { s: 1, x: 0, y: 0 };
        applyView(false);
      }
      vp.classList.add("is-dragging");
      const track = trackRef.current;
      track.style.transition = "none";
    }

    if (G.mode === "pan") {
      const L = limits(view.current.s);
      view.current.x = soft(G.sv.x + dx, L.x);
      view.current.y = soft(G.sv.y + dy, L.y);
      applyView(false);
    } else if (G.mode === "swipe") {
      const i = indexRef.current;
      const n = itemsRef.current.length;
      const atEdge = (dx > 0 && i === 0) || (dx < 0 && i === n - 1);
      paintSwipe(atEdge ? dx * 0.28 : dx);
    } else if (G.mode === "dismiss") {
      const vh = vp.clientHeight;
      const prog = clamp(Math.abs(dy) / vh, 0, 1);
      trackRef.current.style.transform =
        `translate3d(${dx * 0.2}px, ${dy}px, 0) scale(${1 - prog * 0.25})`;
      setDim(clamp(1 - prog * 1.3, 0, 1), false);
    }
  };

  const finishSwipe = (e) => {
    const G = g.current;
    const vw = viewportRef.current.clientWidth;
    const dx = e.clientX - G.sx;
    let dir = 0;
    if (Math.abs(dx) > vw * 0.18 || Math.abs(G.vx) > 0.45) {
      const sign = Math.abs(G.vx) > 0.45 ? Math.sign(G.vx) : Math.sign(dx);
      dir = sign > 0 ? -1 : 1;
      const next = indexRef.current + dir;
      if (next < 0 || next >= itemsRef.current.length) dir = 0;
    }
    settleSwipe(dir);
  };

  const finishDismiss = (e) => {
    const G = g.current;
    const vh = viewportRef.current.clientHeight;
    const dy = e.clientY - G.sy;
    const fast = Math.abs(G.vy) > 0.55 && Math.sign(G.vy) === Math.sign(dy);
    if (Math.abs(dy) > vh * 0.16 || fast) {
      requestClose({ fling: dy >= 0 ? 1 : -1 });
    } else {
      const track = trackRef.current;
      busy.current = true;
      track.style.transition = `transform 400ms ${EASE}`;
      track.style.transform = "translate3d(0,0,0)";
      setDim(null, true);
      window.setTimeout(() => {
        if (track) track.style.transition = "none";
        busy.current = false;
      }, 420);
    }
  };

  const handleTap = (e) => {
    const G = g.current;
    const now = performance.now();
    if (now - (G.tapT || 0) < 300 && Math.hypot(e.clientX - G.tapX, e.clientY - G.tapY) < 32) {
      G.tapT = 0;
      zoomAt(e.clientX, e.clientY, view.current.s > 1.05 ? 1 : DOUBLE_TAP_SCALE, true);
      return;
    }
    G.tapT = now; G.tapX = e.clientX; G.tapY = e.clientY;
    const onImage = G.target && G.target.tagName === "IMG";
    if (!onImage && view.current.s <= 1.02) requestClose();
  };

  const onPointerUp = (e) => {
    if (!ptrs.current.has(e.pointerId)) return;
    const G = g.current;
    ptrs.current.delete(e.pointerId);
    viewportRef.current.releasePointerCapture?.(e.pointerId);
    const cancelled = e.type === "pointercancel";

    if (G.mode === "pinch") {
      if (ptrs.current.size === 1) {
        const [rest] = [...ptrs.current.values()];
        Object.assign(G, {
          mode: "pan", sx: rest.x, sy: rest.y, lx: rest.x, ly: rest.y,
          lt: performance.now(), vx: 0, vy: 0, sv: { ...view.current },
        });
      } else if (ptrs.current.size === 0) {
        G.mode = null;
        settleZoom();
      }
      return;
    }
    if (ptrs.current.size > 0) return;

    const mode = G.mode;
    G.mode = null;
    viewportRef.current.classList.remove("is-dragging");
    if (mode === "pending") { if (!cancelled) handleTap(e); }
    else if (mode === "pan") settleZoom();
    else if (mode === "swipe") finishSwipe(e);
    else if (mode === "dismiss") finishDismiss(e);
  };

  /* ---------------------------------------------------------------- effects */

  useEffect(() => {
    if (openId == null) { setMounted(false); return; }
    const i = items.findIndex((it) => it.id === openId);
    if (i < 0) return;
    closing.current = false;
    busy.current = false;
    view.current = { s: 1, x: 0, y: 0 };
    setZoom(1);
    setIndex(i);
    setReady(false);
    setMounted(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  useEffect(() => {
    if (!mounted) return;
    const raf = requestAnimationFrame(() => rootRef.current?.classList.add("is-open"));
    let cancelled = false;
    const done = () => !cancelled && setReady(true);
    const im = new Image();
    im.src = itemsRef.current[indexRef.current].src;
    const timer = window.setTimeout(done, 2500);
    (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => {
      window.clearTimeout(timer);
      done();
    });
    return () => { cancelled = true; cancelAnimationFrame(raf); window.clearTimeout(timer); };
  }, [mounted]);

  useLayoutEffect(() => {
    if (!mounted || !ready) return;
    const frame = frameRef.current;
    const img = imgRef.current;
    if (!frame || !img || !frame.animate) return;
    const quiet = reduced();
    const from = quiet ? null : originTransform(itemsRef.current[indexRef.current].id, img);
    const frames = quiet
      ? [{ opacity: 0 }, { opacity: 1 }]
      : from
      ? [{ transform: from, opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "none", opacity: 1 }]
      : [{ transform: "translateY(28px) scale(0.94)", opacity: 0 }, { transform: "none", opacity: 1 }];
    frame.animate(frames, { duration: quiet ? 160 : 720, easing: EASE });
  }, [mounted, ready]);

  useEffect(() => {
    if (!mounted || !ready || hintSeen) return;
    hintSeen = true;
    setHint(true);
    const t = window.setTimeout(() => setHint(false), 3800);
    return () => window.clearTimeout(t);
  }, [mounted, ready]);

  useLayoutEffect(() => {
    if (!mounted) return;
    rootRef.current?.querySelectorAll("img[data-id]").forEach((im) => {
      if (im.complete && im.naturalWidth) markLoaded(im.dataset.id);
    });
  }, [mounted, index]);

  useEffect(() => {
    if (!mounted) return;
    [-2, -1, 1, 2].forEach((d) => {
      const it = items[index + d];
      if (it) new Image().src = it.src;
    });
  }, [mounted, index, items]);

  useEffect(() => {
    if (!mounted) return;
    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyWidth = body.style.width;
    const prevPad = html.style.paddingRight;
    const sbw = window.innerWidth - html.clientWidth;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    if (sbw > 0) html.style.paddingRight = `${sbw}px`;

    const blockScroll = (e) => {
      e.preventDefault();
    };
    window.addEventListener("wheel", blockScroll, { passive: false });
    window.addEventListener("touchmove", blockScroll, { passive: false });

    const inerted = [];
    Array.from(document.body.children).forEach((el) => {
      if (el !== rootRef.current && !el.inert) { el.inert = true; inerted.push(el); }
    });

    prevFocus.current = document.activeElement;
    const raf = requestAnimationFrame(() => closeBtnRef.current?.focus({ preventScroll: true }));

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", blockScroll);
      window.removeEventListener("touchmove", blockScroll);
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.width = prevBodyWidth;
      html.style.paddingRight = prevPad;
      window.scrollTo({ top: scrollY, behavior: "auto" });
      inerted.forEach((el) => { el.inert = false; });
      prevFocus.current?.focus?.({ preventScroll: true });
    };
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    const el = viewportRef.current;
    const onWheel = (e) => {
      e.preventDefault();
      if (busy.current || closing.current) return;
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoomAt(e.clientX, e.clientY, view.current.s * Math.exp(-dy * (e.ctrlKey ? 0.012 : 0.0022)), false);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    const onKey = (e) => {
      if (closing.current) return;
      switch (e.key) {
        case "Escape": e.preventDefault(); requestClose(); break;
        case "ArrowRight": e.preventDefault(); go(1); break;
        case "ArrowLeft": e.preventDefault(); go(-1); break;
        case "ArrowUp":
        case "ArrowDown":
        case "PageUp":
        case "PageDown":
        case "Home":
        case "End":
        case " ":
          e.preventDefault();
          break;
        case "+": case "=": e.preventDefault(); zoomBy(1.5); break;
        case "-": case "_": e.preventDefault(); zoomBy(1 / 1.5); break;
        case "0": e.preventDefault(); zoomBy(0.0001); break;
        case "Tab": {
          const f = [...rootRef.current.querySelectorAll("button, a[href]")].filter(
            (n) => !n.disabled && n.getClientRects().length
          );
          if (!f.length) break;
          const first = f[0];
          const last = f[f.length - 1];
          const active = document.activeElement;
          if (!rootRef.current.contains(active)) { e.preventDefault(); first.focus(); }
          else if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
          break;
        }
        default:
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    const onResize = () => { view.current = { s: 1, x: 0, y: 0 }; applyView(false); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  /* ----------------------------------------------------------------- render */

  if (!mounted || !items[index]) return null;

  const item = items[index];
  const total = items.length;
  const atStart = index === 0;
  const atEnd = index === total - 1;
  const coarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;

  return createPortal(
    <div
      ref={rootRef}
      className="cv"
      role="dialog"
      aria-modal="true"
      aria-label={`Certificate viewer: ${item.title}`}
    >
      <div ref={bdRef} className="cv-backdrop" />

      <div
        ref={viewportRef}
        className="cv-viewport"
        data-zoomed={zoom > 1.02}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div ref={trackRef} className="cv-track">
          {[-1, 0, 1].map((pos) => {
            const it = items[index + pos];
            if (!it) return null;
            const cur = pos === 0;
            const isLoaded = loaded.has(String(it.id));
            return (
              <div
                key={it.id}
                className="cv-pane"
                data-pos={pos}
                data-ready={cur && ready ? "" : undefined}
                style={{ left: `${pos * 100}%` }}
                aria-hidden={!cur}
              >
                <div ref={cur ? stageRef : undefined} className="cv-stage">
                  <div ref={cur ? frameRef : undefined} className="cv-frame">
                    <img
                      ref={cur ? imgRef : undefined}
                      className="cv-img"
                      src={it.src}
                      alt={cur ? it.alt || it.title : ""}
                      draggable={false}
                      decoding="async"
                      data-id={String(it.id)}
                      onLoad={() => markLoaded(String(it.id))}
                    />
                  </div>
                </div>
                {!isLoaded && <span className="cv-spinner" />}
              </div>
            );
          })}
        </div>
      </div>

      <div ref={uiRef} className="cv-ui-layer">
        <header className="cv-top">
          <div className="cv-info" aria-live="polite">
            <h2 className="cv-title">{item.title}</h2>
            {(item.issuer || item.date) && (
              <p className="cv-meta">
                {item.issuer && <span>{item.issuer}</span>}
                {item.date && <span>{item.date}</span>}
              </p>
            )}
          </div>
          <div className="cv-actions">
            {total > 1 && (
              <span className="cv-count" aria-label={`Certificate ${index + 1} of ${total}`}>
                {index + 1} / {total}
              </span>
            )}
            <a className="cv-btn cv-ui" href={item.src} download aria-label="Download certificate">
              <Icon>{<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />}</Icon>
            </a>
            <button
              type="button"
              ref={closeBtnRef}
              className="cv-btn cv-ui"
              onClick={() => requestClose()}
              aria-label="Close viewer"
            >
              <Icon><path d="M18 6 6 18M6 6l12 12" /></Icon>
            </button>
          </div>
        </header>

        {total > 1 && (
          <>
            <button
              type="button"
              className="cv-btn cv-ui cv-side cv-side-prev"
              data-disabled={atStart}
              onClick={() => go(-1)}
              aria-label="Previous certificate"
            >
              <Icon><path d="m15 18-6-6 6-6" /></Icon>
            </button>
            <button
              type="button"
              className="cv-btn cv-ui cv-side cv-side-next"
              data-disabled={atEnd}
              onClick={() => go(1)}
              aria-label="Next certificate"
            >
              <Icon><path d="m9 18 6-6-6-6" /></Icon>
            </button>
          </>
        )}

        {hint && (
          <p className="cv-hint" role="status">
            {coarse ? "Swipe to browse. Double-tap to zoom." : "Use the arrow keys to browse. Scroll to zoom."}
          </p>
        )}

        <div className="cv-bar">
          {total > 1 && (
            <button
              type="button"
              className="cv-btn cv-ui cv-nav"
              data-disabled={atStart}
              onClick={() => go(-1)}
              aria-label="Previous certificate"
            >
              <Icon><path d="m15 18-6-6 6-6" /></Icon>
            </button>
          )}
          <button
            type="button"
            className="cv-btn cv-ui"
            onClick={() => zoomBy(1 / 1.5)}
            disabled={zoom <= 1.001}
            aria-label="Zoom out"
          >
            <Icon><path d="M5 12h14" /></Icon>
          </button>
          <button
            type="button"
            className="cv-zoom cv-ui"
            onClick={() => zoomBy(0.0001)}
            aria-label="Reset zoom"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            className="cv-btn cv-ui"
            onClick={() => zoomBy(1.5)}
            disabled={zoom >= MAX_SCALE - 0.001}
            aria-label="Zoom in"
          >
            <Icon><path d="M12 5v14M5 12h14" /></Icon>
          </button>
          {total > 1 && (
            <button
              type="button"
              className="cv-btn cv-ui cv-nav"
              data-disabled={atEnd}
              onClick={() => go(1)}
              aria-label="Next certificate"
            >
              <Icon><path d="m9 18 6-6-6-6" /></Icon>
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
