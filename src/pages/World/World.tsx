import { useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiArrowDown, FiArrowUp, FiArrowUpRight, FiBox, FiX } from "react-icons/fi";
import Sidebar, { menuItems } from "../../components/layout/Sidebar";
import { createScene } from "./scene";
import "./world.css";

const notes = [
  "Abhinand Subramanian’s AI portfolio. Explore eight sections, from experiments to experience.",
  "Meet the engineer behind the models and discover what I’m building in Kerala.",
  "Follow the journey from raw datasets to trained models and generated images.",
  "Explore my tools for machine learning, computer vision and generative AI.",
  "Trace my path through training, internships and research.",
  "Build a neural network, test a prompt or take an AI challenge.",
  "Read my notes on datasets, LoRA training and multimodal retrieval.",
  "Have an idea for a project? Let’s talk.",
];

export default function World() {
  const { state } = useLocation();
  const start = Math.max(0, menuItems.findIndex(item => item.path === state?.from));
  const [stop, setStop] = useState(start);
  const [fallback, setFallback] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const current = useRef(start);
  const active = menuItems[stop];

  function jump(index: number) {
    const el = track.current!;
    el.scrollTo({ top:index * el.clientHeight, behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  useLayoutEffect(() => {
    const el = track.current!;
    let scene: ReturnType<typeof createScene> | undefined;
    try { scene = createScene(canvas.current!); }
    catch (error) { console.warn("3D preview unavailable", error); setFallback(true); }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function update() {
      const position = Math.max(0, Math.min(menuItems.length - 1, el.scrollTop / (el.clientHeight || 1)));
      const nearest = Math.round(position);
      if (nearest !== current.current) {
        current.current = nearest;
        setStop(nearest);
      }
      scene?.draw(reduced.matches ? nearest : position);
    }
    function resize() {
      el.scrollTop = current.current * el.clientHeight;
      scene?.resize();
      update();
    }
    function keys(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const destinations:Record<string,number> = {
        ArrowUp:current.current-1, ArrowDown:current.current+1,
        PageUp:current.current-1, PageDown:current.current+1, Home:0, End:menuItems.length-1,
      };
      if (e.key in destinations) { e.preventDefault(); jump(destinations[e.key]); }
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive:true });
    window.addEventListener("keydown", keys);
    return () => {
      observer.disconnect();
      window.removeEventListener("keydown", keys);
      el.removeEventListener("scroll", update);
      scene?.dispose();
    };
  }, []);

  return <>
    <Sidebar stop={stop} jump={jump} />
    <main className="world">
      <canvas ref={canvas} aria-hidden="true" />
      {fallback && <div className="world-symbol">{active.icon}</div>}
      <div className="world-track" ref={track} aria-hidden="true">
        {menuItems.map(item => <div key={item.path} />)}
      </div>
      <header><span><FiBox /> AI PORTFOLIO</span>
        <Link to={state?.from || "/"}>Exit 3D <FiX /></Link>
      </header>
      <section className="world-copy" aria-live="polite" key={active.path}>
        <small>SECTION 0{stop+1} / 08</small>
        <h1>{active.name[0]+active.name.slice(1).toLowerCase()}</h1>
        <p>{notes[stop]}</p>
        <Link to={active.path}>Open {active.name.toLowerCase()} <FiArrowUpRight /></Link>
      </section>
      <footer>
        <span>{stop === 7 ? "Scroll up to return" : "Scroll to explore"}</span>
        <div className="world-meter"><i style={{width:(stop+1)*12.5+"%"}} /></div>
        <button aria-label="Previous section" disabled={!stop} onClick={()=>jump(stop-1)}><FiArrowUp /></button>
        <button aria-label="Next section" disabled={stop===7} onClick={()=>jump(stop+1)}><FiArrowDown /></button>
      </footer>
    </main>
  </>;
}
