import { useLayoutEffect, useEffect, useRef, useState } from "react";

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const initial = (w, h) =>
  w < 600
    ? { x: -3450, y: 650, s: Math.min(w / 11900, h / 17600) }
    : { x: -2480, y: 870, s: Math.min(w / 10550, h / 8050) };
export const overview = ({ w, h }) => ({
  x: -3460,
  y: 550,
  s: Math.min((w - 48) / 13400, (h - 76) / 18100),
});

export function useViewport(root, onDismiss) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState(() => initial(innerWidth, innerHeight));
  const current = useRef(view),
    frame = useRef(0),
    pointers = useRef(new Map());
  const minimum = overview(size).s;
  function move(next) {
    const newView = {
      x: clamp(next.x, -10100, 3300),
      y: clamp(next.y, -8600, 9700),
      s: clamp(next.s, minimum, 3.5),
    };
    current.current = newView;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => setView(newView));
  }
  function zoom(factor, px = size.w / 2, py = size.h / 2, dx = 0, dy = 0) {
    const { x, y, s } = current.current;
    const scale = clamp(s * factor, minimum, 3.5);
    move({
      s: scale,
      x: x + (px - size.w / 2) * (1 / s - 1 / scale) - dx / s,
      y: y - (py - size.h / 2) * (1 / s - 1 / scale) + dy / s,
    });
  }
  useLayoutEffect(() => {
    const el = root.current;
    let w = el.clientWidth,
      h = el.clientHeight;
    setSize({ w, h });
    current.current = initial(w, h);
    setView(current.current);
    const resize = new ResizeObserver(() => {
      if (el.clientWidth === w && el.clientHeight === h) return;
      w = el.clientWidth;
      h = el.clientHeight;
      setSize({ w, h });
      current.current = {
        ...current.current,
        s: Math.max(overview({ w, h }).s, current.current.s),
      };
      setView(current.current);
    });
    resize.observe(el);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, []);
  useEffect(() => {
    const el = root.current;
    const wheel = (e) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoom(
        Math.exp(clamp(-e.deltaY * (e.deltaMode ? 0.045 : 0.0022), -0.7, 0.7)),
        e.clientX - r.x,
        e.clientY - r.y,
      );
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [size]);
  function measure() {
    const [a, b = a] = pointers.current.values();
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      d: Math.hypot(a.x - b.x, a.y - b.y),
    };
  }
  const dragged = useRef(false);
  const events = {
    onPointerDown(e) {
      if (e.button !== 0) return;
      if (!pointers.current.size) dragged.current = false;
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (!e.target.closest("button"))
        e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove(e) {
      if (!pointers.current.has(e.pointerId)) return;
      const a = measure();
      if (
        !dragged.current &&
        !a.d &&
        Math.hypot(e.clientX - a.x, e.clientY - a.y) < 4
      )
        return;
      dragged.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const b = measure(),
        r = root.current.getBoundingClientRect();
      zoom(
        a.d && b.d ? b.d / a.d : 1,
        b.x - r.x,
        b.y - r.y,
        b.x - a.x,
        b.y - a.y,
      );
    },
    onLostPointerCapture(e) {
      if (e.target === e.currentTarget) pointers.current.delete(e.pointerId);
    },
    onPointerCancel(e) {
      pointers.current.delete(e.pointerId);
    },
    onPointerUp(e) {
      pointers.current.delete(e.pointerId);
    },
    onClickCapture(e) {
      if (dragged.current && e.detail) e.stopPropagation();
    },
    onClick(e) {
      if (!e.target.closest("button")) onDismiss();
    },
    onDoubleClick(e) {
      if (e.target.closest("button")) return;
      const r = root.current.getBoundingClientRect();
      zoom(1.8, e.clientX - r.x, e.clientY - r.y);
    },
    onKeyDown(e) {
      if (["+", "=", "-"].includes(e.key)) zoom(e.key === "-" ? 0.67 : 1.5);
      if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        const { x, y, s } = view;
        const dx = { ArrowLeft: -1, ArrowRight: 1 },
          dy = { ArrowDown: -1, ArrowUp: 1 };
        move({
          x: x + ((dx[e.key] || 0) * 70) / s,
          y: y + ((dy[e.key] || 0) * 70) / s,
          s,
        });
      }
    },
  };
  return { events, move, view, size, zoom, minimum };
}
