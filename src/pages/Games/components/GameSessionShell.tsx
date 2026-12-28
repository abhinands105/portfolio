import { Activity } from "react";
import { Compass, Play } from "lucide-react";
import { Exploration } from "./Exploration";
import { GameArt, colors, type GameId } from "./GameArt";
import { type ReactNode, useEffect, useState } from "react";
import "./GameSessionShell.css";
import "./GameSessionGuide.css";

type Props = {
  game: GameId;
  explore: boolean;
  setExplore: (v: boolean) => void;
  done: number[];
  complete: (n: number) => void;
  title: string;
  category: string;
  difficulty: "Explorer" | "Strategist" | "Expert";
  objective: string;
  mechanics: string[];
  controls: string;
  onExit: () => void;
  children: ReactNode;
};

function SessionClock() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  return <b>{time}</b>;
}
export default function GameSessionShell({
  game,
  explore,
  setExplore,
  done,
  complete,
  title,
  category,
  difficulty,
  objective,
  mechanics,
  controls,
  onExit,
  children,
}: Props) {
  const [guideOpen, setGuideOpen] = useState(false);
  const clues = category.includes("VISION")
    ? [
        ["⌖", "Inspect the signal", "Look for the visual feature that best explains the result."],
        ["◫", "Compare candidates", "Use feedback to distinguish the correct object or diagnosis."],
        ["✓", "Confirm accuracy", "Submit once the evidence supports your choice."],
      ]
    : category.includes("GENERATIVE")
      ? [
          ["◒", "Start with noise", "The preview is a latent field before it becomes a scene."],
          ["↔", "Tune deliberately", "Use steps for refinement and CFG for prompt adherence."],
          ["✦", "Generate again", "A new seed creates a fresh variation to compare."],
        ]
      : category.includes("AUTONOMOUS")
        ? [
            ["◆", "Collect first", "Gather every data node before reaching the exit."],
            ["⚠", "Watch the hunter", "The agent moves independently, so keep an escape route."],
            ["✦", "Use power-ups", "A shield can save a run when the hunter reaches you."],
          ]
        : [
            ["⌕", "Read the objective", "Start with the goal before choosing a move or answer."],
            [
              "◌",
              "Use the evidence",
              "Look for the information, relationship, or pattern that matters.",
            ],
            ["✦", "Complete the run", "Use feedback to improve and finish the mission."],
          ];
  return (
    <div
      className="game-session-shell"
      data-game={game}
      style={{ "--accent": colors[game] } as React.CSSProperties}
    >
      <header className="session-topbar">
        <button className="session-back" onClick={onExit}>
          ← <span>Game Library</span>
        </button>
        <div className="session-title">
          <small>{category} · LIVE SESSION</small>
          <h1>{title}</h1>
        </div>
        <div className="session-telemetry">
          <span>
            <i /> SYSTEM ONLINE
          </span>
          <SessionClock />
        </div>
      </header>
      <div className="arcade-mode">
        <button aria-pressed={!explore} onClick={() => setExplore(false)}>
          <Play size={16} />
          Play game
        </button>
        <button aria-pressed={explore} onClick={() => setExplore(true)}>
          <Compass size={18} />
          Explore missions · {done.length}/3
        </button>
      </div>
      <Activity mode={explore ? "hidden" : "visible"}>
        <div>
          <section className="session-mission glass neon-border">
            <div className="mission-cover">
              <GameArt game={game} />
            </div>
            <div>
              <small>MISSION OBJECTIVE</small>
              <p>{objective}</p>
            </div>
            <div className="session-actions">
              <span className={`difficulty ${difficulty.toLowerCase()}`}>{difficulty}</span>
              <button aria-expanded={guideOpen} onClick={() => setGuideOpen((value) => !value)}>
                {guideOpen ? "Close guide" : "Mission guide"} ⌄
              </button>
            </div>
          </section>
          {guideOpen && (
            <section className="session-guide">
              <div>
                <small>CORE MECHANICS</small>
                <ul>
                  {mechanics.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="session-rules">
                <small>CONTROLS</small>
                <p>{controls}</p>
              </div>
              <div className="session-clues">
                <small>VISUAL CLUES</small>
                <div>
                  {clues.map(([icon, label, text]) => (
                    <article key={label}>
                      <i>{icon}</i>
                      <b>{label}</b>
                      <p>{text}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          )}
          <div className="session-stage">{children}</div>
        </div>
      </Activity>
      <Activity mode={explore ? "visible" : "hidden"}>
        <div>
          <Exploration game={game} done={done} complete={complete} />
        </div>
      </Activity>
    </div>
  );
}
