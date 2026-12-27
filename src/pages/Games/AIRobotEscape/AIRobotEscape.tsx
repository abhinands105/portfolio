import { useCallback, useEffect, useMemo, useState } from "react";
import "./AIRobotEscape.css";
import "./RobotEnvironment.css";

type Point = { x: number; y: number };
type GameStatus = "playing" | "won" | "lost";
const size = 9;
const key = (point: Point) => `${point.x}-${point.y}`;
const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;
const inside = (point: Point) => point.x >= 0 && point.y >= 0 && point.x < size && point.y < size;

function mazeFor(level: number) {
  const walls = new Set<string>();
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if ((x === 0 && y === 0) || (x === size - 1 && y === size - 1) || (x === 1 && y === 0) || (x === 0 && y === 1)) continue;
    const value = (x * 19 + y * 31 + level * 17) % 23;
    if (value < Math.min(6 + level, 10)) walls.add(`${x}-${y}`);
  }
  for (let i = 0; i < size; i++) { walls.delete(`${i}-0`); walls.delete(`${size - 1}-${i}`); }
  [{ x: 7, y: 7 }, { x: 1 + (level % 3), y: 5 }, { x: 6, y: 4 + (level % 3) }, { x: 2, y: 1 }, { x: 5, y: 3 }, { x: 3, y: 7 }].forEach((point, i) => {
    const adjusted = i < 3 ? point : { x: (point.x + level + (i - 3)) % 8 || 1, y: (point.y + level) % 8 || 1 };
    walls.delete(key(adjusted));
  });
  return walls;
}

export default function AIRobotEscape() {
  const [level, setLevel] = useState(1); const [score, setScore] = useState(0); const [status, setStatus] = useState<GameStatus>("playing");
  const [robot, setRobot] = useState<Point>({ x: 0, y: 0 }); const [hunter, setHunter] = useState<Point>({ x: 7, y: 7 }); const [data, setData] = useState<Point[]>([{ x: 2, y: 1 }, { x: 5, y: 3 }, { x: 3, y: 7 }]);
  const [power, setPower] = useState<Point>({ x: 1, y: 5 }); const [trap, setTrap] = useState<Point>({ x: 6, y: 5 }); const [shield, setShield] = useState(0);
  const walls = useMemo(() => mazeFor(level), [level]); const exit = { x: size - 1, y: size - 1 };
  const resetLevel = useCallback((next = level) => { setRobot({ x: 0, y: 0 }); setHunter({ x: 7, y: 7 }); setData([{ x: 2, y: 1 }, { x: 5, y: 3 }, { x: 3, y: 7 }].map((p, i) => ({ x: (p.x + next + i) % 8 || 1, y: (p.y + next) % 8 || 1 }))); setPower({ x: 1 + (next % 3), y: 5 }); setTrap({ x: 6, y: 4 + (next % 3) }); setShield(0); setStatus("playing"); }, [level]);
  const move = useCallback((dx: number, dy: number) => {
    if (status !== "playing") return;
    setRobot((current) => { const next = { x: current.x + dx, y: current.y + dy }; if (!inside(next) || walls.has(key(next))) return current; return next; });
  }, [status, walls]);
  useEffect(() => { const onKey = (event: KeyboardEvent) => { const moves: Record<string, [number, number]> = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] }; const direction = moves[event.key]; if (direction) { event.preventDefault(); move(...direction); } }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [move]);
  useEffect(() => { if (status !== "playing") return; const timer = window.setInterval(() => setHunter((current) => { const options = [{ x: current.x + (robot.x > current.x ? 1 : robot.x < current.x ? -1 : 0), y: current.y }, { x: current.x, y: current.y + (robot.y > current.y ? 1 : robot.y < current.y ? -1 : 0) }].filter((p) => inside(p) && !walls.has(key(p))); return options[0] || options[1] || current; }), Math.max(340, 820 - level * 65)); return () => window.clearInterval(timer); }, [robot, status, walls, level]);
  useEffect(() => { if (status !== "playing") return; if (same(robot, hunter)) { if (shield) { setShield(0); setHunter({ x: 7, y: 7 }); } else setStatus("lost"); } if (same(robot, trap)) { setScore((v) => Math.max(0, v - 25)); setTrap({ x: 7, y: 1 }); } if (same(robot, power)) { setShield(1); setScore((v) => v + 30); setPower({ x: -1, y: -1 }); } const found = data.find((item) => same(item, robot)); if (found) { setData((items) => items.filter((item) => !same(item, found))); setScore((v) => v + 15); } if (same(robot, exit) && data.length === 0) { setScore((v) => v + 100 * level); setStatus("won"); } }, [robot, hunter, trap, power, data, shield, status, exit]);
  const badges = [{ label: "Data Scout", unlocked: score >= 45 }, { label: "Pathfinder", unlocked: level >= 2 }, { label: "Agent Evader", unlocked: shield > 0 || score >= 150 }];
  return <section className="robot-escape"><header className="robot-header"><div><span>AI ROBOT ESCAPE · LEVEL {level}</span><h1>Escape the neural maze.</h1><p>Collect every data node, avoid the autonomous hunter, then reach the exit.</p></div><div className="robot-score"><small>SCORE</small><b>{score}</b></div></header><div className="robot-hud"><span><i className="robot-dot data-dot" /> {data.length} data nodes</span><span><i className="robot-dot shield-dot" /> shield {shield ? "active" : "offline"}</span><span><i className="robot-dot threat-dot" /> hunter tracking</span></div><main className="robot-board glass neon-border"><div className="maze" role="application" aria-label="AI Robot Escape maze">{Array.from({ length: size * size }, (_, index) => { const point = { x: index % size, y: Math.floor(index / size) }; const wall = walls.has(key(point)); const content = same(point, robot) ? "🤖" : same(point, hunter) ? "◉" : same(point, exit) ? "⇱" : data.some((item) => same(item, point)) ? "◆" : same(point, power) ? "✦" : same(point, trap) ? "⚠" : ""; return <div key={key(point)} className={`maze-cell ${wall ? "wall" : ""} ${same(point, exit) ? "exit" : ""} ${same(point, hunter) ? "hunter" : ""} ${same(point, trap) ? "trap" : ""}`}>{content}</div>; })}</div><aside className="robot-panel"><div className="ai-scan"><span>AI NAVIGATION</span><b>{status === "playing" ? "PATH SCANNING" : status === "won" ? "ESCAPE COMPLETE" : "SIGNAL LOST"}</b><i><em /></i><small>A* heuristic · target locked</small></div><div className="movement"><small>CONTROL ROBOT</small><div><button onClick={() => move(0, -1)}>↑</button></div><div><button onClick={() => move(-1, 0)}>←</button><button onClick={() => move(0, 1)}>↓</button><button onClick={() => move(1, 0)}>→</button></div><p>or use Arrow keys / WASD</p></div><div className="robot-legend"><span>🤖 You</span><span>◉ Hunter</span><span>◆ Data</span><span>✦ Power</span><span>⚠ Trap</span></div></aside></main>{status !== "playing" && <div className={`robot-outcome ${status}`}><b>{status === "won" ? "Maze escaped!" : "Hunter intercepted you."}</b><span>{status === "won" ? `+${100 * level} level bonus earned.` : "Adapt your route, use the shield, and try again."}</span><button onClick={() => { if (status === "won") { setLevel((v) => v + 1); resetLevel(level + 1); } else resetLevel(); }}>{status === "won" ? "Next level →" : "Restart level ↻"}</button></div>}<div className="robot-badges">{badges.map((badge) => <div className={badge.unlocked ? "unlocked" : ""} key={badge.label}><span>{badge.unlocked ? "✦" : "◇"}</span>{badge.label}</div>)}</div></section>;
}
