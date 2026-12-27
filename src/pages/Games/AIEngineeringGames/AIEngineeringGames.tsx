import { useMemo, useState } from "react";
import "./AIEngineeringGames.css";
import "./DiffusionLab.css";

export type EngineeringGame = "agent" | "detection" | "attention" | "diffusion" | "hallucination";

const gameInfo: Record<EngineeringGame, { eyebrow: string; title: string; description: string; icon: string }> = {
  agent: { eyebrow: "AGENTIC AI", title: "AI Agent Mission Control", description: "Plan a mission, assign capable agents, and watch the workflow execute.", icon: "✦" },
  detection: { eyebrow: "COMPUTER VISION", title: "Object Detection Master", description: "Place a bounding box around the target and evaluate its overlap score.", icon: "⌖" },
  attention: { eyebrow: "LLM ARCHITECTURE", title: "Transformer Attention Explorer", description: "Explore how tokens form relationships across an attention head.", icon: "◌" },
  diffusion: { eyebrow: "GENERATIVE AI", title: "Diffusion Lab Simulator", description: "Tune a denoising run and observe your generation signal emerge from noise.", icon: "◒" },
  hallucination: { eyebrow: "LLM EVALUATION", title: "Hallucination Detective", description: "Separate evidence-backed claims from unsupported model output.", icon: "◈" },
};

function AgentMission() {
  const [step, setStep] = useState(0);
  const tasks = ["Break request into research tasks", "Search the knowledge vault", "Verify source coverage", "Compose a cited briefing"];
  return <div><div className="eng-callout"><b>Mission:</b> Prepare a reliable competitor briefing before launch.</div><div className="agent-flow">{tasks.map((task, i) => <article key={task} className={i <= step ? "done" : ""}><span>{i < step ? "✓" : i + 1}</span><div><small>{["PLANNER", "RETRIEVER", "CRITIC", "WRITER"][i]}</small><b>{task}</b></div>{i === step && step < tasks.length && <em>ACTIVE</em>}</article>)}</div><button className="eng-primary" onClick={() => setStep((v) => v === tasks.length ? 0 : v + 1)}>{step === tasks.length ? "Reset mission ↻" : "Run next agent →"}</button>{step === tasks.length && <div className="eng-result">Mission complete — four agents coordinated a grounded, source-aware answer.</div>}</div>;
}

function Detection() {
  const [box, setBox] = useState("none"); const good = box === "target";
  return <div><p className="eng-hint">Find the object detector’s target: the purple delivery drone.</p><div className="detect-scene"><span className="sun" /><span className="building b1" /><span className="building b2" /><span className="drone">✦</span><span className="car">▰</span>{box !== "none" && <span className={`detect-box ${box}`} />}</div><div className="eng-options"><button className={box === "target" ? "selected" : ""} onClick={() => setBox("target")}>Draw box: drone</button><button className={box === "car" ? "selected" : ""} onClick={() => setBox("car")}>Draw box: vehicle</button></div>{box !== "none" && <div className={`eng-result ${good ? "success" : "fail"}`}><b>{good ? "IoU score: 0.91 · Excellent detection" : "IoU score: 0.18 · Target missed"}</b><span>{good ? "Your prediction overlaps the ground-truth drone box." : "The target is the flying purple object, not the street vehicle."}</span></div>}</div>;
}

function Attention() {
  const tokens = ["The", "robot", "carried", "the", "package", "because", "it", "was", "fragile"];
  const [token, setToken] = useState(6);
  const weights = token === 6 ? [6, 15, 9, 8, 55, 3, 0, 2, 2] : tokens.map((_, i) => (i === token ? 0 : Math.round(100 / (tokens.length - 1))));
  return <div><div className="attention-sentence">{tokens.map((word, i) => <button key={`${word}-${i}`} onClick={() => setToken(i)} className={token === i ? "focus" : ""}>{word}</button>)}</div><p className="eng-hint">Selected token: <b>“{tokens[token]}”</b>. Brighter links mean stronger attention.</p><div className="attention-bars">{tokens.map((word, i) => <div key={`${word}-${i}`}><span>{word}</span><i><b style={{ width: `${weights[i]}%` }} /></i><em>{weights[i]}%</em></div>)}</div><div className="eng-result">When “it” is selected, the attention head strongly connects it to “package,” resolving the reference.</div></div>;
}

function Diffusion() {
  const [steps, setSteps] = useState(30); const [cfg, setCfg] = useState(7); const [seed, setSeed] = useState(4812); const [sampler, setSampler] = useState("DPM++ 2M"); const [running, setRunning] = useState(false);
  const clarity = Math.min(100, Math.round(steps * 1.45 + cfg * 4));
  const noise = useMemo(() => Array.from({ length: 64 }, (_, i) => (i * 37 + steps * 3 + cfg * 11 + seed) % 100), [steps, cfg, seed]);
  const generate = () => { setRunning(true); setSeed((value) => (value * 73 + 19) % 9999); window.setTimeout(() => setRunning(false), 700); };
  return <div className="diffusion-lab"><div className="diffusion-toolbar"><span>LATENT PREVIEW</span><div><button className={sampler === "DPM++ 2M" ? "active" : ""} onClick={() => setSampler("DPM++ 2M")}>DPM++ 2M</button><button className={sampler === "Euler" ? "active" : ""} onClick={() => setSampler("Euler")}>Euler</button></div></div><div className={`diffusion-grid ${running ? "generating" : ""}`}>{noise.map((v, i) => <i key={i} style={{ opacity: Math.max(.08, v / 100) }} />)}<div className="diffusion-subject" style={{ opacity: clarity / 100 }}><span className="diffusion-moon" /><span className="diffusion-mountain mountain-back" /><span className="diffusion-mountain mountain-front" /><span className="diffusion-cabin"><b /><i /></span><small>SIMULATED OUTPUT</small></div></div><div className="diffusion-prompt"><span>✦</span><div><small>PROMPT</small><b>cozy mountain cabin under a violet moon, cinematic</b></div><em>SEED {seed}</em></div><div className="sliders"><label>Denoising steps <b>{steps}</b><input type="range" min="8" max="50" value={steps} onChange={(e) => setSteps(+e.target.value)} /></label><label>CFG scale <b>{cfg}</b><input type="range" min="1" max="15" value={cfg} onChange={(e) => setCfg(+e.target.value)} /></label></div><div className="diffusion-controls"><div><span>Sampler</span><b>{sampler}</b></div><div><span>Aspect ratio</span><b>1:1 Square</b></div><button className="eng-primary" onClick={generate}>{running ? "Generating…" : "Generate variation ✦"}</button></div><div className="eng-result"><b>Generation clarity: {clarity}%</b><span>More steps refine the scene; CFG controls how closely the simulation follows the prompt.</span></div></div>;
}

function Hallucination() {
  const claims = [
    { text: "The knowledge base says final reports are retained for seven years.", evidence: true },
    { text: "The system was founded in 1998 and serves 70 countries.", evidence: false },
    { text: "The incident guide requests timestamps before escalation.", evidence: true },
  ]; const [answers, setAnswers] = useState<Record<number, boolean>>({}); const complete = Object.keys(answers).length === claims.length; const score = claims.filter((c, i) => answers[i] === c.evidence).length;
  return <div><div className="claim-list">{claims.map((claim, i) => <article key={claim.text} className={answers[i] === undefined ? "" : answers[i] === claim.evidence ? "right" : "wrong"}><p>{claim.text}</p><div><button onClick={() => setAnswers((a) => ({ ...a, [i]: true }))}>Supported</button><button onClick={() => setAnswers((a) => ({ ...a, [i]: false }))}>Unsupported</button></div></article>)}</div>{complete && <div className="eng-result"><b>{score}/3 claims assessed correctly</b><span>The unsupported claim invents facts absent from the provided knowledge base — a classic hallucination.</span></div>}</div>;
}

export default function AIEngineeringGames({ game }: { game: EngineeringGame }) {
  const info = gameInfo[game];
  return <section className="engineering-game"><header><span>{info.eyebrow}</span><div className="eng-heading"><i>{info.icon}</i><div><h1>{info.title}</h1><p>{info.description}</p></div></div></header><main className="glass neon-border">{game === "agent" && <AgentMission />}{game === "detection" && <Detection />}{game === "attention" && <Attention />}{game === "diffusion" && <Diffusion />}{game === "hallucination" && <Hallucination />}</main></section>;
}
