import { farlands } from "../Projects/data/projects";
import { Campaign, CampaignBanner } from "./components/Campaign";
import { topics, readProgress } from "./components/Exploration";
import { Compass } from "lucide-react";
import { lazy, Suspense, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { GameArt, colors, symbols, type GameId } from "./components/GameArt";
import { ArrowUpRight, Gamepad2, Play } from "lucide-react";
import PromptArena from "./PromptArena/PromptArena";
import NeuralNetworkBuilder from "./NeuralNetworkBuilder/NeuralNetworkBuilder";
import RAGAdventure from "./RAGAdventure/RAGAdventure";
import ComputerVisionChallenge from "./ComputerVisionChallenge/ComputerVisionChallenge";
import DatasetCollectorTycoon from "./DatasetCollectorTycoon/DatasetCollectorTycoon";
import AIEngineeringGames, { type EngineeringGame } from "./AIEngineeringGames/AIEngineeringGames";
import AIRobotEscape from "./AIRobotEscape/AIRobotEscape";
import GameSessionShell from "./components/GameSessionShell";
import "./Games.css";

const AIQuiz = lazy(() => import("./AIQuiz/AIQuiz"));
const games = [
  {
    title: "AI Robot Escape",
    id: "escape",
    category: "PATHFINDING",
    tab: "featured",
    description: "Navigate a neural maze, evade an autonomous hunter, and collect data to escape.",
  },
  {
    title: "Diffusion Lab Simulator",
    id: "diffusion",
    category: "GEN AI",
    tab: "featured",
    description: "Tune denoising steps, guidance, sampler, and seed to shape a generated scene.",
  },
  {
    title: "RAG Adventure",
    id: "rag",
    category: "RETRIEVAL",
    tab: "featured",
    description: "Retrieve reliable evidence and complete story-driven knowledge missions.",
  },
  {
    title: "AI Agent Mission Control",
    id: "agent",
    category: "AGENTIC AI",
    tab: "featured",
    description: "Plan, delegate, and complete an autonomous AI agent mission.",
  },
  {
    title: "Dataset Collector Tycoon",
    id: "tycoon",
    category: "DATA OPS",
    tab: "learning",
    description: "Build, verify, and upgrade a high-quality AI dataset.",
  },
  {
    title: "Computer Vision Challenge",
    id: "vision",
    category: "VISION",
    tab: "vision",
    description: "Analyze visual cases and diagnose the right model improvement.",
  },
  {
    title: "Object Detection Master",
    id: "detection",
    category: "VISION",
    tab: "vision",
    description: "Draw target boxes and evaluate computer-vision accuracy.",
  },
  {
    title: "Transformer Attention Explorer",
    id: "attention",
    category: "TRANSFORMERS",
    tab: "agents",
    description: "Visualize token relationships inside a Transformer attention head.",
  },
  {
    title: "Hallucination Detective",
    id: "hallucination",
    category: "EVALUATION",
    tab: "agents",
    description: "Spot unsupported claims in an AI-generated answer.",
  },
  {
    title: "Neural Network Builder",
    id: "network",
    category: "NEURAL LAB",
    tab: "learning",
    description: "Build layers, inspect signals, and learn neural-network concepts.",
  },
  {
    title: "Prompt Engineering Arena",
    id: "prompt",
    category: "PROMPTING",
    tab: "agents",
    description: "Compete by creating better prompts for AI models.",
  },
  {
    title: "AI Quiz Challenge",
    id: "quiz",
    category: "KNOWLEDGE",
    tab: "learning",
    description: "Test your AI, Machine Learning, and Generative AI knowledge.",
  },
] as const;

export default function Games() {
  type GameTab = "all" | "featured" | "agents" | "vision" | "generative" | "learning";
  const [explore, setExplore] = useState(false);
  const [progress, setProgress] = useState(readProgress);
  const solved = Object.values(progress).reduce((n, levels) => n + (levels?.length ?? 0), 0);
  const [campaign, setCampaign] = useState(false);
  function complete(level: number, game: GameId | null = activeGame) {
    if (!game) return;
    const done = progress[game] ?? [];
    if (done.includes(level)) return;
    const next = { ...progress, [game]: [...done, level] };
    setProgress(next);
    try {
      localStorage.setItem("arcade:missions:v1", JSON.stringify(next));
    } catch {
      /* Keep local session progress */
    }
  }
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [activeTab, setActiveTab] = useState<GameTab>("all");
  const [played, setPlayed] = useState<GameId[]>(() => {
    try {
      return games.filter((g) => localStorage.getItem("arcade:" + g.id) === "1").map((g) => g.id);
    } catch {
      return [];
    }
  });
  const libraryOffset = useRef(0);
  const launcher = useRef<HTMLButtonElement | null>(null);
  useLayoutEffect(() => {
    if (activeGame) window.scrollTo({ top: 0, behavior: "instant" });
    else if (launcher.current) {
      window.scrollTo({ top: libraryOffset.current, behavior: "instant" });
      launcher.current.focus({ preventScroll: true });
    }
  }, [activeGame]);
  if (campaign) return <Campaign complete={complete} exit={() => setCampaign(false)} />;
  const session = (
    title: string,
    category: string,
    difficulty: "Explorer" | "Strategist" | "Expert",
    objective: string,
    mechanics: string[],
    controls: string,
    game: ReactNode,
  ) => (
    <GameSessionShell
      game={activeGame!}
      explore={explore}
      setExplore={setExplore}
      done={progress[activeGame!] ?? []}
      complete={complete}
      title={title}
      category={category}
      difficulty={difficulty}
      objective={objective}
      mechanics={mechanics}
      controls={controls}
      onExit={() => setActiveGame(null)}
    >
      {game}
    </GameSessionShell>
  );

  if (activeGame === "quiz") {
    return session(
      "AI Quiz Challenge",
      "KNOWLEDGE ARENA",
      "Explorer",
      "Build a streak by answering AI, machine learning, and GenAI questions accurately.",
      ["Category selection", "Difficulty levels", "Question rounds", "Score summary"],
      "Choose an answer with the mouse or touch input.",
      <Suspense fallback={<p>Loading quiz…</p>}>
        <AIQuiz />
      </Suspense>,
    );
  }

  if (activeGame === "prompt") {
    return session(
      "Prompt Engineering Arena",
      "LLM PRACTICE",
      "Strategist",
      "Turn a vague task into a high-quality, structured prompt.",
      ["Prompt scoring", "Clarity checks", "Specificity feedback", "Improved-prompt preview"],
      "Write your prompt, then select Evaluate.",
      <PromptArena />,
    );
  }

  if (activeGame === "network") {
    return session(
      "Neural Network Builder",
      "NEURAL LAB",
      "Strategist",
      "Design a neural network and observe how architecture choices affect training.",
      ["Layer editing", "Forward pass", "Training control", "Loss monitoring"],
      "Use the layer controls and training buttons in the workspace.",
      <NeuralNetworkBuilder />,
    );
  }

  if (activeGame === "rag") {
    return session(
      "RAG Adventure",
      "RETRIEVAL SYSTEMS",
      "Strategist",
      "Find the strongest evidence in the knowledge vault before answering.",
      ["Source selection", "Evidence grounding", "Mission score", "Replayable story missions"],
      "Select a source card, then retrieve the evidence.",
      <RAGAdventure />,
    );
  }

  if (activeGame === "vision" || activeGame === "tycoon") {
    return activeGame === "vision"
      ? session(
          "Computer Vision Challenge",
          "VISION LAB",
          "Strategist",
          "Diagnose model behavior by choosing the most useful computer-vision intervention.",
          ["Visual diagnostics", "Model feedback", "Case scoring", "Progressive challenges"],
          "Choose the strongest analysis, then run the frame evaluation.",
          <ComputerVisionChallenge />,
        )
      : session(
          "Dataset Collector Tycoon",
          "DATA OPERATIONS",
          "Explorer",
          "Build a balanced dataset, invest in your lab, and make the model training-ready.",
          ["Resource collection", "Lab upgrades", "Quality balancing", "Training-ready goal"],
          "Collect a batch, then spend credits on upgrades.",
          <DatasetCollectorTycoon />,
        );
  }

  if (activeGame === "escape") {
    return session(
      "AI Robot Escape",
      "AUTONOMOUS AGENTS",
      "Expert",
      "Collect every data node, evade the hunter, and reach the neural-maze exit.",
      ["Keyboard navigation", "Autonomous opponent", "Power-up shield", "Level progression"],
      "Move with Arrow keys or WASD; touch controls are also available.",
      <AIRobotEscape />,
    );
  }

  if (["agent", "detection", "attention", "diffusion", "hallucination"].includes(activeGame as string)) {
    const engineering = activeGame as EngineeringGame;
    const details: Record<
      EngineeringGame,
      [string, string, "Explorer" | "Strategist" | "Expert", string, string[], string]
    > = {
      agent: [
        "AI Agent Mission Control",
        "AGENTIC AI",
        "Strategist",
        "Coordinate a specialist agent team to deliver a grounded briefing.",
        ["Agent sequencing", "Tool-like workflow", "Mission status", "Completion state"],
        "Run agents one at a time and inspect the live plan.",
      ],
      detection: [
        "Object Detection Master",
        "COMPUTER VISION",
        "Explorer",
        "Target the correct object and learn how overlap accuracy is measured.",
        ["Bounding boxes", "IoU feedback", "Visual target scan", "Accuracy insight"],
        "Drag a box around the drone or use a preset below the scene.",
      ],
      attention: [
        "Transformer Attention Explorer",
        "LLM ARCHITECTURE",
        "Strategist",
        "Explore the token relationships inside a transformer attention head.",
        ["Token focus", "Attention weights", "Reference resolution", "Visual explanations"],
        "Select any token to update the attention map.",
      ],
      diffusion: [
        "Diffusion Lab Simulator",
        "GENERATIVE AI",
        "Strategist",
        "Tune a denoising run and generate a visual concept from a latent noise field.",
        ["Steps & CFG", "Sampler selection", "Seed variations", "Animated preview"],
        "Adjust controls, then generate a variation.",
      ],
      hallucination: [
        "Hallucination Detective",
        "LLM EVALUATION",
        "Explorer",
        "Separate source-grounded facts from unsupported model claims.",
        ["Claim classification", "Evidence checking", "Score feedback", "Reliability learning"],
        "Mark each claim as supported or unsupported.",
      ],
    };
    const [title, category, difficulty, objective, mechanics, controls] = details[engineering];
    return session(
      title,
      category,
      difficulty,
      objective,
      mechanics,
      controls,
      <AIEngineeringGames game={engineering} />,
    );
  }
  const tabs = [
    ["all", "All games"],
    ["featured", "Featured"],
    ["agents", "Agents & LLMs"],
    ["vision", "Computer vision"],
    ["generative", "Generative AI"],
    ["learning", "Data & learning"],
  ] as const;
  const visible = games.filter(
    (game) =>
      activeTab === "all" ||
      (activeTab === "featured"
        ? game.tab === "featured"
        : activeTab === "generative"
          ? ["prompt", "diffusion"].includes(game.id)
          : game.tab === activeTab ||
            (activeTab === "agents" && game.tab === "featured" && game.id !== "diffusion")),
  );
  return (
    <div className="games-page">
      <header className="arcade-intro">
        <div>
          <span className="arcade-label">
            <Gamepad2 size={19} /> AI PLAYGROUND
          </span>
          <h1>
            Games <span className="gradient-text">& Experiments</span>
          </h1>
          <p>Outrun a hunter, train a neural network, or uncover a fabricated claim.</p>
        </div>
        <div className="arcade-count">
          <b>{String(visible.length).padStart(2, "0")}</b> / {games.length} GAMES
        </div>
      </header>
      <CampaignBanner launch={() => setCampaign(true)} />
      <section className="farlands-link">
        <img src={farlands.media[0].src} alt="Floating islands in Farlands" />
        <div>
          <h2>{farlands.title}</h2>
          <p>11 games · 55 levels · 660 regions</p>
        </div>
        <a href={farlands.demo} className="primary-btn" target="_blank" rel="noopener noreferrer">
          Play Arcade
        </a>
      </section>
      <div className="arcade-mode">
        <button aria-pressed={!explore} onClick={() => setExplore(false)}>
          <Play size={16} /> Play games
        </button>
        <button aria-pressed={explore} onClick={() => setExplore(true)}>
          <Compass size={18} /> Explore missions
        </button>
        <small>
          {solved} / {games.length * 3} missions solved{" "}
          <progress aria-label="Mission progress" value={solved} max={games.length * 3} />
        </small>
      </div>
      <nav className="game-tabs" aria-label="Filter games">
        {tabs.map(([id, name]) => (
          <button key={id} aria-pressed={activeTab === id} onClick={() => setActiveTab(id)}>
            {name}
          </button>
        ))}
      </nav>
      <div className="games-grid" key={activeTab + String(explore)}>
        {visible.map((game) => {
          const Icon = symbols[game.id];
          return (
            <button
              className="arcade-card"
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse") return;
                const card = e.currentTarget,
                  r = card.getBoundingClientRect();
                card.style.setProperty("--pan-x", ((e.clientX - r.left) / r.width - 0.5) * 22 + "px");
                card.style.setProperty("--pan-y", ((e.clientY - r.top) / r.height - 0.5) * 14 + "px");
              }}
              onPointerLeave={(e) => {
                e.currentTarget.style.removeProperty("--pan-x");
                e.currentTarget.style.removeProperty("--pan-y");
              }}
              key={game.id}
              ref={(el) => {
                if (el && launcher.current?.dataset.game === game.id) launcher.current = el;
              }}
              data-game={game.id}
              aria-label={explore ? "Explore " + topics[game.id] : "Play " + game.title}
              style={
                {
                  "--accent": colors[game.id],
                  "--delay": Math.min(visible.indexOf(game), 5) * 55 + "ms",
                } as React.CSSProperties
              }
              onClick={(event) => {
                launcher.current = event.currentTarget;
                libraryOffset.current = window.scrollY;
                setActiveGame(game.id);
                if (!played.includes(game.id)) {
                  setPlayed([...played, game.id]);
                  try {
                    localStorage.setItem("arcade:" + game.id, "1");
                  } catch {
                    /* Private mode keeps session progress only. */
                  }
                }
              }}
            >
              <span className="arcade-cover">
                <GameArt game={game.id} />
                <span className="game-number">/{String(games.indexOf(game) + 1).padStart(2, "0")}</span>
              </span>
              <span className="arcade-copy">
                <span className="arcade-label">
                  <Icon size={15} />
                  {game.category}
                </span>
                <strong>{explore ? topics[game.id] : game.title}</strong>
                <span>{explore ? game.title : game.description}</span>
              </span>
              <span className="arcade-launch">
                <Play size={14} fill="currentColor" />
                {explore ? (progress[game.id]?.length ?? 0) + "/3 solved · Explore" : "Play now"}{" "}
                <ArrowUpRight size={18} />
              </span>
            </button>
          );
        })}
      </div>
      <section className="arcade-badges">
        <h2>Achievement board</h2>
        <p>
          Explore each group to unlock its badge. {played.length} of {games.length} games opened.
        </p>
        <div>
          {(
            [
              ["AI Explorer", ["escape", "agent", "quiz"]],
              ["Dataset Hunter", ["tycoon", "rag", "network"]],
              ["Prompt Master", ["prompt", "attention", "hallucination", "diffusion"]],
              ["Vision Expert", ["vision", "detection"]],
            ] as const
          ).map(([title, ids]) => {
            const Badge = symbols[ids[0]];
            const count = ids.filter((id) => played.includes(id)).length;
            return (
              <article key={title} className={count === ids.length ? "earned" : ""}>
                <Badge />
                <strong>{title}</strong>
                <span>
                  {count}/{ids.length}
                </span>
                <small>{ids.map((id) => games.find((g) => g.id === id)?.title).join(" · ")}</small>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
