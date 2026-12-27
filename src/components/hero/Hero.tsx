import "./Hero.css";
import { Link } from "react-router-dom";
import { Component, lazy, Suspense, useState } from "react";
import Terminal from "../terminal/Terminal";
import HeroStats from "./HeroStats";

const PortraitCanvas = lazy(() => import("../portrait/PortraitCanvas"));

// Keep the rest of Home usable if the 3D chunk or WebGL fails.
class PortraitBoundary extends Component<{children: React.ReactNode}, {failed:boolean}> {
  state = {failed:false};
  static getDerivedStateFromError() { return {failed:true}; }
  render() {
    return this.state.failed
      ? <div className="portrait-status" role="status">3D portrait unavailable</div>
      : this.props.children;
  }
}

function HeroPortrait() {
  const [ready,setReady]=useState<boolean | null>(null);
  if(ready===false) return <div className="portrait-status">
    <button type="button" onClick={()=>setReady(null)}>Retry hologram</button>
  </div>;
  return <PortraitBoundary>
    {!ready && <div className="portrait-status" role="status" aria-label="Loading hologram">
      <i/><i/><i/><i/><i/>
    </div>}
    <Suspense fallback={null}>
      <PortraitCanvas onReady={setReady}/>
    </Suspense>
  </PortraitBoundary>;
}

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-wrapper">

        {/* LEFT SIDE */}
        <div className="hero-content">

          <span className="hero-badge">
            👋 Hello, I'm
          </span>

          <h1>
            Abhinand <span>Subramanian</span>
          </h1>

          <h2>
            Generative AI • Machine Learning • Computer Vision
          </h2>

          <p>
            B.Tech Artificial Intelligence & Data Science student passionate
            about Generative AI, Computer Vision, Large Language Models,
            and building intelligent software products.
          </p>

          <div className="hero-buttons">
            <Link to="/projects" className="primary-btn">
              View Projects
            </Link>

            <Link to="/contact" className="secondary-btn">
              Contact Me
            </Link>
          </div>

        </div>

        {/* RIGHT SIDE */}
        <div className="hero-right">

          <div className="hero-portrait">
            <HeroPortrait />
          </div>

          <div className="hero-terminal">
            <Terminal />
          </div>

        </div>

        {/* STATS */}
        <div className="hero-stats">
          <HeroStats />
        </div>

      </div>
    </section>
  );
}
