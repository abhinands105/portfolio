import { type ReactNode, useState } from "react";
import AIQuiz from "./AIQuiz/AIQuiz";
import PromptArena from "./PromptArena/PromptArena";
import NeuralNetworkBuilder from "./NeuralNetworkBuilder/NeuralNetworkBuilder";
import RAGAdventure from "./RAGAdventure/RAGAdventure";
import ComputerVisionChallenge from "./ComputerVisionChallenge/ComputerVisionChallenge";
import DatasetCollectorTycoon from "./DatasetCollectorTycoon/DatasetCollectorTycoon";
import AIEngineeringGames, { type EngineeringGame } from "./AIEngineeringGames/AIEngineeringGames";
import AIRobotEscape from "./AIRobotEscape/AIRobotEscape";
import GameSessionShell from "./components/GameSessionShell";
import "./Games.css";

export default function Games() {

  type ActiveGame = "quiz" | "prompt" | "network" | "rag" | "vision" | "tycoon" | "escape" | EngineeringGame | null;
  type GameTab = "all" | "featured" | "agents" | "vision" | "generative" | "learning";

  const [activeGame, setActiveGame] =
    useState<ActiveGame>(null);
  const [activeTab, setActiveTab] = useState<GameTab>("featured");
  const session = (title: string, category: string, difficulty: "Explorer" | "Strategist" | "Expert", objective: string, mechanics: string[], controls: string, game: ReactNode) => <GameSessionShell title={title} category={category} difficulty={difficulty} objective={objective} mechanics={mechanics} controls={controls} winCondition="Complete the scenario objective using the rules and interactions in the game workspace." reward="A completed training run plus a stronger understanding of the AI concept." concepts={category.split(" ")} onExit={() => setActiveGame(null)}>{game}</GameSessionShell>;

  if (activeGame === "quiz") {
    return session("AI Quiz Challenge", "KNOWLEDGE ARENA", "Explorer", "Build a streak by answering AI, machine learning, and GenAI questions accurately.", ["Category selection", "Difficulty levels", "Timed question rounds", "Score summary"], "Choose an answer with the mouse or touch input.", <AIQuiz />);
  }

  if (activeGame === "prompt") {
    return session("Prompt Engineering Arena", "LLM PRACTICE", "Strategist", "Turn a vague task into a high-quality, structured prompt.", ["Prompt scoring", "Clarity checks", "Specificity feedback", "Improved-prompt preview"], "Write your prompt, then select Evaluate.", <PromptArena />);
  }


  if (activeGame === "network") {
    return session("Neural Network Builder", "NEURAL LAB", "Strategist", "Design a neural network and observe how architecture choices affect training.", ["Layer editing", "Forward pass", "Training control", "Loss monitoring"], "Use the layer controls and training buttons in the workspace.", <NeuralNetworkBuilder />);
  }

  if (activeGame === "rag") {
    return session("RAG Adventure", "RETRIEVAL SYSTEMS", "Strategist", "Find the strongest evidence in the knowledge vault before answering.", ["Source selection", "Evidence grounding", "Mission score", "Replayable story missions"], "Select a source card, then retrieve the evidence.", <RAGAdventure />);
  }

  if (activeGame === "vision" || activeGame === "tycoon") {
    return activeGame === "vision"
      ? session("Computer Vision Challenge", "VISION LAB", "Strategist", "Diagnose model behavior by choosing the most useful computer-vision intervention.", ["Visual diagnostics", "Model feedback", "Case scoring", "Progressive challenges"], "Choose the strongest analysis, then run the frame evaluation.", <ComputerVisionChallenge />)
      : session("Dataset Collector Tycoon", "DATA OPERATIONS", "Explorer", "Build a balanced dataset, invest in your lab, and make the model training-ready.", ["Resource collection", "Lab upgrades", "Quality balancing", "Training-ready goal"], "Collect a batch, then spend credits on upgrades.", <DatasetCollectorTycoon />);
  }

  if (activeGame === "escape") {
    return session("AI Robot Escape", "AUTONOMOUS AGENTS", "Expert", "Collect every data node, evade the hunter, and reach the neural-maze exit.", ["Keyboard navigation", "Autonomous opponent", "Power-up shield", "Level progression"], "Move with Arrow keys or WASD; touch controls are also available.", <AIRobotEscape />);
  }

  if (["agent", "detection", "attention", "diffusion", "hallucination"].includes(activeGame as string)) {
    const engineering = activeGame as EngineeringGame;
    const details: Record<EngineeringGame, [string, string, "Explorer" | "Strategist" | "Expert", string, string[], string]> = {
      agent: ["AI Agent Mission Control", "AGENTIC AI", "Strategist", "Coordinate a specialist agent team to deliver a grounded briefing.", ["Agent sequencing", "Tool-like workflow", "Mission status", "Completion state"], "Run agents one at a time and inspect the live plan."],
      detection: ["Object Detection Master", "COMPUTER VISION", "Explorer", "Target the correct object and learn how overlap accuracy is measured.", ["Bounding boxes", "IoU feedback", "Visual target scan", "Accuracy insight"], "Choose a target box in the scene."],
      attention: ["Transformer Attention Explorer", "LLM ARCHITECTURE", "Strategist", "Explore the token relationships inside a transformer attention head.", ["Token focus", "Attention weights", "Reference resolution", "Visual explanations"], "Select any token to update the attention map."],
      diffusion: ["Diffusion Lab Simulator", "GENERATIVE AI", "Strategist", "Tune a denoising run and generate a visual concept from a latent noise field.", ["Steps & CFG", "Sampler selection", "Seed variations", "Animated preview"], "Adjust controls, then generate a variation."],
      hallucination: ["Hallucination Detective", "LLM EVALUATION", "Explorer", "Separate source-grounded facts from unsupported model claims.", ["Claim classification", "Evidence checking", "Score feedback", "Reliability learning"], "Mark each claim as supported or unsupported."],
    };
    const [title, category, difficulty, objective, mechanics, controls] = details[engineering];
    return session(title, category, difficulty, objective, mechanics, controls, <AIEngineeringGames game={engineering} />);
  }
  const games = [
    { title: "AI Robot Escape", status: "Interactive", icon: "🤖", category: "PATHFINDING", tab: "featured", description: "Navigate a neural maze, evade an autonomous hunter, and collect data to escape." },
    { title: "Diffusion Lab Simulator", status: "Interactive", icon: "◒", category: "GEN AI", tab: "featured", description: "Tune denoising steps, guidance, sampler, and seed to shape a generated scene." },
    { title: "RAG Adventure", status: "Interactive", icon: "⌕", category: "RETRIEVAL", tab: "featured", description: "Retrieve reliable evidence and complete story-driven knowledge missions." },
    { title: "AI Agent Mission Control", status: "Interactive", icon: "✦", category: "AGENTIC AI", tab: "featured", description: "Plan, delegate, and complete an autonomous AI agent mission." },
    { title: "Dataset Collector Tycoon", status: "Interactive", icon: "▦", category: "DATA OPS", tab: "learning", description: "Build, verify, and upgrade a high-quality AI dataset." },
    { title: "Computer Vision Challenge", status: "Interactive", icon: "◫", category: "VISION", tab: "vision", description: "Analyze visual cases and diagnose the right model improvement." },
    { title: "Object Detection Master", status: "Interactive", icon: "⌖", category: "VISION", tab: "vision", description: "Draw target boxes and evaluate computer-vision accuracy." },
    { title: "Transformer Attention Explorer", status: "Interactive", icon: "◌", category: "TRANSFORMERS", tab: "agents", description: "Visualize token relationships inside a Transformer attention head." },
    { title: "Hallucination Detective", status: "Interactive", icon: "◈", category: "EVALUATION", tab: "agents", description: "Spot unsupported claims in an AI-generated answer." },
    { title: "Neural Network Builder", status: "Interactive", icon: "◉", category: "NEURAL LAB", tab: "learning", description: "Build layers, inspect signals, and learn neural-network concepts." },
    { title: "Prompt Engineering Arena", status: "Prototype", icon: "✎", category: "PROMPTING", tab: "agents", description: "Compete by creating better prompts for AI models." },
    { title: "AI Quiz Challenge", status: "Interactive", icon: "◈", category: "KNOWLEDGE", tab: "learning", description: "Test your AI, Machine Learning, and Generative AI knowledge." },
  ];
  const tabs: { id: GameTab; label: string; icon: string }[] = [
    { id: "all", label: "All Games", icon: "▦" },
    { id: "featured", label: "Featured", icon: "✦" },
    { id: "agents", label: "Agents & LLMs", icon: "⌁" },
    { id: "vision", label: "Computer Vision", icon: "◫" },
    { id: "generative", label: "Generative AI", icon: "◒" },
    { id: "learning", label: "Data & Learning", icon: "◉" },
  ];
  const visibleGames = activeTab === "all"
    ? games
    : activeTab === "generative"
      ? games.filter((game) => game.title === "Diffusion Lab Simulator")
      : games.filter((game) => game.tab === activeTab);

  return (
    <div className="games-page">
      <div className="games-hero-top"><div><span className="games-eyebrow">AI PLAYGROUND // 11 SYSTEMS ONLINE</span><h1 className="gradient-text">
        Games & Experiments
      </h1></div><div className="games-radar"><i /><i /><i /><b>LIVE</b></div></div>

      {/* PROFILE CARD */}
      <div className="games-intro glass neon-border">
        <div><h2>
          Interactive AI Playground
        </h2><p>
          This section contains AI-themed mini games,
          experiments, learning tools and interactive
          demonstrations designed to make Artificial
          Intelligence concepts more engaging.
        </p></div><div className="intro-metrics"><span><b>11</b> GAMES</span><span><b>5</b> AI DOMAINS</span><span><b>∞</b> CURIOSITY</span></div>
      </div>

      <div className="game-tabs" role="tablist" aria-label="Game categories">
        {tabs.map((tab) => <button key={tab.id} role="tab" aria-selected={activeTab === tab.id} className={activeTab === tab.id ? "active" : ""} onClick={() => setActiveTab(tab.id)}><span>{tab.icon}</span>{tab.label}</button>)}
      </div>
      <div className="category-heading"><span>{tabs.find((tab) => tab.id === activeTab)?.icon}</span><div><small>GAME LIBRARY</small><h2>{tabs.find((tab) => tab.id === activeTab)?.label}</h2></div><b>{visibleGames.length} MODULES</b></div>

      {/* GAME GRID */}
      <div className="games-grid">
        {visibleGames.map((game) => (
          <div
            key={game.title}
            className="game-launch-card glass neon-border"
          >
            <div className="game-visual"><span>{game.icon}</span><i /><i /><i /></div>
            <div className="game-card-top"><span className="game-category">{game.category}</span><span className={`game-status ${game.status === "Interactive" ? "online" : ""}`}>{game.status}</span></div>
            <h2>{game.title}</h2>

            <p>
              {game.description}
            </p>

            <div className="game-card-bottom"><span>INTERACTIVE MODULE</span><button
              onClick={() => {
                if (game.title === "AI Quiz Challenge") {
                  setActiveGame("quiz");
                } else if (game.title === "Prompt Engineering Arena") {
                  setActiveGame("prompt");
                } else if (game.title === "Neural Network Builder") {
                  setActiveGame("network");
                } else if (game.title === "RAG Adventure") {
                  setActiveGame("rag");
                } else if (game.title === "Computer Vision Challenge") {
                  setActiveGame("vision");
                } else if (game.title === "Dataset Collector Tycoon") {
                  setActiveGame("tycoon");
                } else if (game.title === "AI Agent Mission Control") {
                  setActiveGame("agent");
                } else if (game.title === "Object Detection Master") {
                  setActiveGame("detection");
                } else if (game.title === "Transformer Attention Explorer") {
                  setActiveGame("attention");
                } else if (game.title === "Diffusion Lab Simulator") {
                  setActiveGame("diffusion");
                } else if (game.title === "Hallucination Detective") {
                  setActiveGame("hallucination");
                } else if (game.title === "AI Robot Escape") {
                  setActiveGame("escape");
                } else {
                  alert("Coming Soon 🚀");
                }
              }}
            >
              {
                game.title === "AI Quiz Challenge" ||
                game.title === "Prompt Engineering Arena" ||
                game.title === "Neural Network Builder" ||
                game.title === "RAG Adventure" ||
                game.title === "Computer Vision Challenge" ||
                game.title === "Dataset Collector Tycoon" ||
                ["AI Agent Mission Control", "Object Detection Master", "Transformer Attention Explorer", "Diffusion Lab Simulator", "Hallucination Detective", "AI Robot Escape"].includes(game.title)
                  ? "Play Now →"
                  : "Coming Soon"
              }
            </button></div>
            
          </div>
        ))}
      </div>

      {/* ACHIEVEMENTS */}
      <div className="achievement-board glass neon-border">
        <h2>
          Achievement Board
        </h2>

        <div className="achievement-grid">
          {[
            "AI Explorer",
            "Dataset Hunter",
            "Prompt Master",
            "Vision Expert",
          ].map((badge) => (
            <div key={badge} className="achievement-badge">
              <span>🏆</span><div>
                {badge}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
