import { useLayoutEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { menuItems } from "./Sidebar";

function atEdge(direction: number) {
  const root = document.scrollingElement ?? document.documentElement;
  return direction > 0
    ? root.scrollTop + root.clientHeight >= root.scrollHeight - 2
    : root.scrollTop <= 2;
}

function canSwitch(event: Event) {
  if (document.querySelector(".game-session-shell") || document.fullscreenElement || event.defaultPrevented) return false;
  if (!(event.target instanceof Element) ||
      event.target.closest('input,textarea,select,[contenteditable="true"],[role="dialog"],dialog,.terminal')) return false;
  for (let el: Element | null = event.target; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return false;
  }
  return true;
}

export default function ScrollToTop() {
  const { pathname, key } = useLocation();
  const navigate = useNavigate();

  useLayoutEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant"
    });
    const index = menuItems.findIndex(item => item.path === pathname);
    if (index < 0) return;

    // One gesture per tab. A gesture that scrolls through content must
    // finish before another can leave that page.
    let lastWheel = -Infinity;
    let distance = 0;
    let armed = false;
    let settling = false;
    let switching = false;
    const ready = performance.now() + (matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 720);
    function change(direction: number) {
      const next = menuItems[index + direction];
      if (!next || switching) return;
      switching = true;
      navigate(next.path);
    }
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || event.shiftKey ||
          Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const now = performance.now();
      const direction = Math.sign(event.deltaY);
      const fresh = now - lastWheel > 180;
      lastWheel = now;
      if (fresh) settling = now < ready;
      if (switching || settling) {
        if (canSwitch(event)) event.preventDefault();
        return;
      }
      if (fresh) {
        armed = atEdge(direction) && canSwitch(event);
        distance = 0;
      }
      if (!armed || !menuItems[index + direction] || !atEdge(direction) ||
          distance * direction < 0 || !canSwitch(event)) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
      distance += event.deltaY * unit;
      if (Math.abs(distance) >= 40) change(direction);
    }

    let swipe: { x: number; y: number; top: boolean; bottom: boolean } | undefined;
    function start(event: TouchEvent) {
      swipe = undefined;
      if (event.touches.length !== 1 || !canSwitch(event) || performance.now() < ready) return;
      const touch = event.touches[0];
      swipe = { x: touch.clientX, y: touch.clientY, top: atEdge(-1), bottom: atEdge(1) };
    }
    function end(event: TouchEvent) {
      if (!swipe || event.touches.length || !canSwitch(event)) return;
      const touch = event.changedTouches[0];
      const dy = swipe.y - touch.clientY;
      if (Math.abs(dy) < 65 || Math.abs(dy) < 1.5 * Math.abs(swipe.x - touch.clientX)) return;
      if (dy > 0 ? swipe.bottom : swipe.top) change(Math.sign(dy));
    }
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchend", end, { passive: true });
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchend", end);
    };
  }, [pathname, key, navigate]);

  return null;
}
