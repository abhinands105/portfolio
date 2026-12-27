import "./About.css";
import { Link } from "react-router-dom";
import "./Intro.css";

import ProfileCard from "./components/ProfileCard";
import Summary from "./components/Summary";
import Stats from "./components/Stats";
import Expertise from "./components/Expertise";
import CurrentFocus from "./components/CurrentFocus";
import CertificationGrid from "./components/CertificationGrid";
import GithubSection from "./components/GithubSection";
import AILab from "./components/AILab";
import Education from "./components/Education";
import Timeline from "./components/Timeline";
import AchievementCards from "./components/AchievementCards";
import FutureVision from "./components/FutureVision";

export default function About() {
  return (
    <main className="about-page">
      <section className="about-intro">
        <header className="about-header">
          <p className="about-tag">/ ABOUT ME</p>
          <h1>Hi, I’m <span className="gradient-text">Abhinand S.</span></h1>
          <h2>AI Engineer &amp; Generative AI Developer</h2>
          <p className="about-subtitle">
            I build AI systems in Kerala, India. My work spans computer vision,
            multimodal AI, retrieval-augmented generation and AI agents.
            I’m especially interested in getting these systems to run offline
            on everyday hardware.
          </p>
          <nav className="intro-links" aria-label="Explore my background">
            <Link to="/projects">View projects <span aria-hidden="true">↗</span></Link>
            <Link to="/games">Play AI games <span aria-hidden="true">→</span></Link>
          </nav>
          <Stats />
        </header>
        <ProfileCard />
      </section>
      <div className="about-content about-details">
          <Summary />
          <Expertise />

          <CurrentFocus />

          <CertificationGrid />

          <GithubSection />

          <AILab />

          <Education />

          <Timeline />

          <AchievementCards />

          <FutureVision />
      </div>
    </main>
  );
}
