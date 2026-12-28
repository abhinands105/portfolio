import { Detection } from "../components/VisionScene";
import { GameArt } from "../components/GameArt";
import { Route, Search, ShieldCheck, PenLine, Check } from "lucide-react";
import { useMemo, useState } from "react";
import "./AIEngineeringGames.css";
import "./DiffusionLab.css";

export type EngineeringGame = "agent" | "detection" | "attention" | "diffusion" | "hallucination";

function AgentMission() {
  const [step, setStep] = useState(0);
  const [budget, setBudget] = useState(6);
  const [confidence, setConfidence] = useState(0);
  const options = [
    [
      ["Map the two key questions", 1, 2],
      ["Commission a market survey", 3, 3],
    ],
    [
      ["Check official price sheets", 2, 4],
      ["Read a forum summary", 1, 1],
    ],
    [
      ["Check publication dates", 1, 2],
      ["Cross-check independent sources", 2, 4],
    ],
    [
      ["Write a short brief", 1, 1],
      ["Attach a citation table", 2, 3],
    ],
  ] as const;
  function choose(option: readonly [string, number, number]) {
    setBudget(budget - option[1]);
    setConfidence(confidence + option[2]);
    setStep(step + 1);
  }
  const tasks = [
    "Break request into research tasks",
    "Search the knowledge vault",
    "Verify source coverage",
    "Compose a cited briefing",
  ];
  return (
    <div>
      <div className="eng-callout">
        <b>Mission:</b> Prepare a reliable competitor briefing before launch.
      </div>
      <div className="agent-flow">
        {tasks.map((task, i) => (
          <article key={task} className={i <= step ? "done" : ""}>
            <span>
              {i < step ? <Check size={18} /> : [<Route />, <Search />, <ShieldCheck />, <PenLine />][i]}
            </span>
            <div>
              <small>{["PLANNER", "RETRIEVER", "CRITIC", "WRITER"][i]}</small>
              <b>{task}</b>
            </div>
            {i === step && step < tasks.length && <em>ACTIVE</em>}
          </article>
        ))}
      </div>
      <div className="agent-meter">
        <b>{budget} credits left</b>
        <progress value={confidence} max={14} aria-label="Evidence score" />
        <b>{confidence} / 10 needed</b>
      </div>
      {step < tasks.length ? (
        <div className="agent-choices">
          {options[step].map((option) => (
            <button
              key={option[0]}
              className="eng-primary"
              disabled={budget - option[1] < 3 - step}
              onClick={() => choose(option)}
            >
              {option[0]}
              <small>
                {option[1]} credits · +{option[2]} evidence
              </small>
            </button>
          ))}
        </div>
      ) : (
        <div className="eng-result" role="status">
          <b>{confidence >= 10 ? "Brief accepted" : "Brief needs stronger evidence"}</b>
          <span>
            {confidence >= 10
              ? "Your research met the evidence target within budget."
              : "Invest in authoritative sources before spending on the final report."}
          </span>
          <button
            className="eng-primary"
            onClick={() => {
              setBudget(6);
              setConfidence(0);
              setStep(0);
            }}
          >
            Try a new strategy
          </button>
        </div>
      )}
      {step < tasks.length && (
        <p className="eng-hint">
          Choose one action per agent. Reserve one credit for each remaining step. Reach 10 evidence
          points to deliver the report.
        </p>
      )}
    </div>
  );
}

function Attention() {
  const tokens = ["The", "robot", "carried", "the", "package", "because", "it", "was", "fragile"];
  const [token, setToken] = useState(6);
  const raw = tokens.map((_, i) => (i === token ? 0 : 1 / Math.abs(i - token)));
  const sum = raw.reduce((a, b) => a + b, 0);
  const weights =
    token === 6 ? [6, 15, 9, 8, 55, 3, 0, 2, 2] : raw.map((value) => Math.round((100 * value) / sum));
  weights[weights.indexOf(Math.max(...weights))] += 100 - weights.reduce((a, b) => a + b, 0);
  return (
    <div>
      <div className="attention-sentence">
        {tokens.map((word, i) => (
          <button
            key={`${word}-${i}`}
            onClick={() => setToken(i)}
            className={token === i ? "focus" : ""}
          >
            {word}
          </button>
        ))}
      </div>
      <p className="eng-hint">
        Selected token: <b>“{tokens[token]}”</b>. Brighter links mean stronger attention.
      </p>
      <svg viewBox="0 0 540 135" className="attention-map" aria-hidden="true">
        {weights.map((value, i) => (
          <g key={i}>
            <path
              d={`M${30 + token * 60} 102 Q${30 + (i + token) * 30} ${45 - Math.abs(token - i) * 17} ${30 + i * 60} 102`}
              fill="none"
              stroke="#d497ff"
              strokeWidth={1 + value / 9}
              opacity={Math.min(1, 0.25 + value / 42)}
            />
            <circle
              cx={30 + i * 60}
              cy="102"
              r={token === i ? 7 : 4}
              fill={token === i ? "#68fff2" : "#e1baff"}
            />
            <text x={30 + i * 60} y="125" fill="white" fontSize="13" textAnchor="middle">
              {tokens[i]}
            </text>
          </g>
        ))}
      </svg>
      <div className="attention-bars">
        {tokens.map((word, i) => (
          <div key={`${word}-${i}`}>
            <span>{word}</span>
            <i>
              <b style={{ width: `${weights[i]}%` }} />
            </i>
            <em>{weights[i]}%</em>
          </div>
        ))}
      </div>
      <div className="eng-result">
        {token === 6
          ? "In this example, “it” refers to the fragile package."
          : "These illustrative weights favor nearby words. Select “it” to see a reference across tokens."}
      </div>
    </div>
  );
}

function Diffusion() {
  const [steps, setSteps] = useState(30);
  const [cfg, setCfg] = useState(7);
  const [seed, setSeed] = useState(4812);
  const [sampler, setSampler] = useState("DPM++ 2M");
  const [running, setRunning] = useState(false);
  const clarity = Math.min(100, Math.round(steps * (sampler === "Euler" ? 1.25 : 1.45) + cfg * 4));
  const noise = useMemo(
    () => Array.from({ length: 64 }, (_, i) => (i * 37 + steps * 3 + cfg * 11 + seed) % 100),
    [steps, cfg, seed],
  );
  const generate = () => {
    setRunning(true);
    setSeed((value) => (value * 73 + 19) % 9999);
    window.setTimeout(() => setRunning(false), 700);
  };
  return (
    <div className="diffusion-lab">
      <div className="diffusion-toolbar">
        <span>LATENT PREVIEW</span>
        <div>
          <button
            className={sampler === "DPM++ 2M" ? "active" : ""}
            onClick={() => setSampler("DPM++ 2M")}
          >
            DPM++ 2M
          </button>
          <button className={sampler === "Euler" ? "active" : ""} onClick={() => setSampler("Euler")}>
            Euler
          </button>
        </div>
      </div>
      <div className={`diffusion-grid ${running ? "generating" : ""}`}>
        {noise.map((v, i) => (
          <i key={i} style={{ opacity: Math.max(0.08, v / 100) }} />
        ))}
        <div
          className="latent-scene"
          style={{
            opacity: running ? 0.05 : clarity / 100,
            filter: "blur(" + (100 - clarity) / 18 + "px)",
          }}
        >
          <GameArt game="diffusion" seed={seed} />
        </div>
      </div>
      <div className="diffusion-prompt">
        <span>✦</span>
        <div>
          <small>PROMPT</small>
          <b>cozy mountain cabin under a violet moon, cinematic</b>
        </div>
        <em>SEED {seed}</em>
      </div>
      <div className="sliders">
        <label>
          Denoising steps <b>{steps}</b>
          <input
            type="range"
            min="8"
            max="50"
            value={steps}
            onChange={(e) => setSteps(+e.target.value)}
          />
        </label>
        <label>
          CFG scale <b>{cfg}</b>
          <input type="range" min="1" max="15" value={cfg} onChange={(e) => setCfg(+e.target.value)} />
        </label>
      </div>
      <div className="diffusion-controls">
        <div>
          <span>Sampler</span>
          <b>{sampler}</b>
        </div>
        <div>
          <span>Aspect ratio</span>
          <b>11:5 Wide</b>
        </div>
        <button className="eng-primary" disabled={running} onClick={generate}>
          {running ? "Generating…" : "Generate variation ✦"}
        </button>
      </div>
      <div className="eng-result">
        <b>Generation clarity: {clarity}%</b>
        <span>
          More steps refine the scene; CFG controls how closely the simulation follows the prompt.
        </span>
      </div>
    </div>
  );
}

function Hallucination() {
  const claims = [
    { text: "The knowledge base says final reports are retained for seven years.", evidence: true },
    { text: "The system was founded in 1998 and serves 70 countries.", evidence: false },
    { text: "The incident guide requests timestamps before escalation.", evidence: true },
  ];
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const complete = Object.keys(answers).length === claims.length;
  const score = claims.filter((c, i) => answers[i] === c.evidence).length;
  return (
    <div>
      <div className="eng-callout">
        <b>Source notes</b>
        <p>Keep final reports for seven years. Record timestamps before escalating an incident.</p>
      </div>
      <div className="claim-list">
        {claims.map((claim, i) => (
          <article
            key={claim.text}
            className={answers[i] === undefined ? "" : answers[i] === claim.evidence ? "right" : "wrong"}
          >
            <p>{claim.text}</p>
            <div>
              <button
                aria-pressed={answers[i] === true}
                onClick={() => setAnswers((a) => ({ ...a, [i]: true }))}
              >
                Supported
              </button>
              <button
                aria-pressed={answers[i] === false}
                onClick={() => setAnswers((a) => ({ ...a, [i]: false }))}
              >
                Unsupported
              </button>
            </div>
          </article>
        ))}
      </div>
      {complete && (
        <div className="eng-result">
          <b>{score}/3 claims assessed correctly</b>
          <span>
            The unsupported claim invents facts absent from the provided knowledge base — a classic
            hallucination.
          </span>
        </div>
      )}
    </div>
  );
}

export default function AIEngineeringGames({ game }: { game: EngineeringGame }) {
  return (
    <section className="engineering-game">
      <main className="glass neon-border">
        {game === "agent" && <AgentMission />}
        {game === "detection" && <Detection />}
        {game === "attention" && <Attention />}
        {game === "diffusion" && <Diffusion />}
        {game === "hallucination" && <Hallucination />}
      </main>
    </section>
  );
}
