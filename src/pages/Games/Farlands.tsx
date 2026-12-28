import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Maximize2 } from "lucide-react";
import "./Farlands.css";

export default function Farlands() {
  const frame = useRef<HTMLIFrameElement>(null);
  const container = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = frame.current;
    if (!node) return;
    let resize: ResizeObserver | undefined, screen: MutationObserver | undefined;
    function bind() {
      resize?.disconnect();
      screen?.disconnect();
      const body = node?.contentDocument?.body;
      const menu = body?.querySelector("#home");
      if (!body || !menu || !node) return;
      const syncHeight = () => {
        node.style.height = Math.ceil(body.getBoundingClientRect().height) + "px";
      };
      resize = new ResizeObserver(syncHeight);
      resize.observe(body);
      syncHeight();
      // Keep the selected world in view even when launched from the last row of cards.
      screen = new MutationObserver(() => {
        if (document.fullscreenElement) {
          container.current?.scrollTo(0, 0);
        } else window.scrollTo({ top: 0, behavior: "instant" });
      });
      screen.observe(menu, { attributes: true, attributeFilter: ["hidden"] });
    }
    node.addEventListener("load", bind);
    bind();
    return () => {
      node.removeEventListener("load", bind);
      resize?.disconnect();
      screen?.disconnect();
    };
  }, []);
  return (
    <section ref={container} className="game-session-shell farlands-stage">
      <nav aria-label="Arcade controls">
        <Link to="/games">
          <ArrowLeft size={17} />
          Game library
        </Link>
        {document.fullscreenEnabled && (
          <button
            onClick={() => {
              if (document.fullscreenElement) void document.exitFullscreen();
              else void container.current?.requestFullscreen();
            }}
          >
            <Maximize2 size={16} />
            <span>Full screen</span>
            <span>Exit full screen</span>
          </button>
        )}
      </nav>
      <iframe
        ref={frame}
        title="Farlands Expedition Arcade"
        src={import.meta.env.BASE_URL + "farlands/index.html"}
      />
    </section>
  );
}
