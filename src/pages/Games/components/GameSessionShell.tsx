import { type ReactNode, useEffect, useState } from "react";
import "./GameSessionShell.css";
import "./GameSessionGuide.css";

type Props = {
  title: string;
  category: string;
  difficulty: "Explorer" | "Strategist" | "Expert";
  objective: string;
  mechanics: string[];
  controls: string;
  winCondition: string;
  reward: string;
  concepts: string[];
  onExit: () => void;
  children: ReactNode;
};

export default function GameSessionShell({ title, category, difficulty, objective, mechanics, controls, winCondition, reward, concepts, onExit, children }: Props) {
  const [guideOpen, setGuideOpen] = useState(false);
  const [seconds, setSeconds] = useState(0);
  useEffect(() => { const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000); return () => window.clearInterval(timer); }, []);
  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const clues = category.includes("VISION")
    ? [["⌖", "Inspect the signal", "Look for the visual feature that best explains the result."], ["◫", "Compare candidates", "Use feedback to distinguish the correct object or diagnosis."], ["✓", "Confirm accuracy", "Submit once the evidence supports your choice."]]
    : category.includes("GENERATIVE")
      ? [["◒", "Start with noise", "The preview is a latent field before it becomes a scene."], ["↔", "Tune deliberately", "Use steps for refinement and CFG for prompt adherence."], ["✦", "Generate again", "A new seed creates a fresh variation to compare."]]
      : category.includes("AUTONOMOUS")
        ? [["◆", "Collect first", "Gather every data node before reaching the exit."], ["⚠", "Watch the hunter", "The agent moves independently, so keep an escape route."], ["✦", "Use power-ups", "A shield can save a run when the hunter reaches you."]]
        : [["⌕", "Read the objective", "Start with the goal before choosing a move or answer."], ["◌", "Use the evidence", "Look for the information, relationship, or pattern that matters."], ["✦", "Complete the run", "Use feedback to improve and finish the mission."]];
  return <main className="game-session-shell">
    <header className="session-topbar">
      <button className="session-back" onClick={onExit}>← <span>Game Library</span></button>
      <div className="session-title"><small>{category} · LIVE SESSION</small><h1>{title}</h1></div>
      <div className="session-telemetry"><span><i /> SYSTEM ONLINE</span><b>{time}</b></div>
    </header>
    <section className="session-mission glass neon-border">
      <div className="session-mission-icon">✦</div><div><small>MISSION OBJECTIVE</small><p>{objective}</p></div>
      <div className="session-actions"><span className={`difficulty ${difficulty.toLowerCase()}`}>{difficulty}</span><button onClick={() => setGuideOpen((value) => !value)}>{guideOpen ? "Close guide" : "Mission guide"} ⌄</button></div>
    </section>
    {guideOpen && <section className="session-guide"><div><small>CORE MECHANICS</small><ul>{mechanics.map((item) => <li key={item}>{item}</li>)}</ul><small className="guide-label">AI CONCEPTS</small><ul>{concepts.map((item) => <li key={item}>{item}</li>)}</ul></div><div className="session-rules"><small>HOW TO COMPLETE</small><p>{winCondition}</p><small className="guide-label">REWARD</small><b>{reward}</b><small className="guide-label">CONTROLS</small><p>{controls}</p><span>Every run is saved only in this browser session.</span></div><div className="session-clues"><small>VISUAL CLUES</small><div>{clues.map(([icon, label, text]) => <article key={label}><i>{icon}</i><b>{label}</b><p>{text}</p></article>)}</div></div></section>}
    <div className="session-stage">{children}</div>
  </main>;
}
