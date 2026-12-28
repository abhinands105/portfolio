import { Bot, ScanEye, DoorOpen, Gem, Shield, TriangleAlert } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import "./AIRobotEscape.css";
import "./RobotEnvironment.css";

type Point = { x: number; y: number };
type GameStatus = "playing" | "won" | "lost";
const size = 9;
const exit = { x: size - 1, y: size - 1 };
const key = (point: Point) => `${point.x}-${point.y}`;
const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;
const inside = (point: Point) => point.x >= 0 && point.y >= 0 && point.x < size && point.y < size;

function mazeFor(level: number) {
  const walls = new Set<string>();
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      if (
        (x === 0 && y === 0) ||
        (x === size - 1 && y === size - 1) ||
        (x === 1 && y === 0) ||
        (x === 0 && y === 1)
      )
        continue;
      const value = (x * 19 + y * 31 + level * 17) % 23;
      if (value < Math.min(6 + level, 10)) walls.add(`${x}-${y}`);
    }
  for (let i = 0; i < size; i++) {
    walls.delete(`${i}-0`);
    walls.delete(`${size - 1}-${i}`);
  }
  // Keep each objective connected to the outer escape route.
  for (const point of [
    ...dataFor(level),
    { x: 7, y: 7 },
    { x: 1 + (level % 3), y: 5 },
    { x: 6, y: 4 + (level % 3) },
  ]) {
    walls.delete(key(point));
    for (let y = point.y; y > 0 && !firstStep(point, { x: 0, y: 0 }, walls); y--)
      walls.delete(key({ x: point.x, y: y - 1 }));
  }
  return walls;
}

function dataFor(level: number) {
  return [
    { x: 2, y: 1 },
    { x: 5, y: 3 },
    { x: 3, y: 7 },
  ].map((p, i) => ({ x: 1 + ((p.x + level - 2) % 5), y: [1, 3, 7][i] }));
}

function firstStep(from: Point, to: Point, walls: Set<string>) {
  const seen = new Set([key(from)]);
  const queue = [{ point: from, first: from }];
  for (const { point, first } of queue) {
    if (same(point, to)) return first;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const next = { x: point.x + dx, y: point.y + dy };
      if (!inside(next) || walls.has(key(next)) || seen.has(key(next))) continue;
      seen.add(key(next));
      queue.push({ point: next, first: same(point, from) ? next : first });
    }
  }
}

export default function AIRobotEscape() {
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<GameStatus>("playing");
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [checkpoint, setCheckpoint] = useState(0);
  const [robot, setRobot] = useState<Point>({ x: 0, y: 0 });
  const [hunter, setHunter] = useState<Point>({ x: 7, y: 7 });
  const [data, setData] = useState<Point[]>(() => dataFor(1));
  const [power, setPower] = useState<Point>({ x: 2, y: 5 });
  const [trap, setTrap] = useState<Point>({ x: 6, y: 5 });
  const [shield, setShield] = useState(0);
  const walls = useMemo(() => mazeFor(level), [level]);
  const resetLevel = useCallback(
    (next = level) => {
      setStarted(false);
      setPaused(false);
      setRobot({ x: 0, y: 0 });
      setHunter({ x: 7, y: 7 });
      setData(dataFor(next));
      setPower({ x: 1 + (next % 3), y: 5 });
      setTrap({ x: 6, y: 4 + (next % 3) });
      setShield(0);
      setStatus("playing");
    },
    [level],
  );
  const move = useCallback(
    (dx: number, dy: number) => {
      if (status !== "playing" || paused) return;
      setStarted(true);
      setRobot((current) => {
        const next = { x: current.x + dx, y: current.y + dy };
        if (!inside(next) || walls.has(key(next))) return current;
        return next;
      });
    },
    [status, walls, paused],
  );
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const moves: Record<string, [number, number]> = {
        ArrowUp: [0, -1],
        w: [0, -1],
        ArrowDown: [0, 1],
        s: [0, 1],
        ArrowLeft: [-1, 0],
        a: [-1, 0],
        ArrowRight: [1, 0],
        d: [1, 0],
      };
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "Escape" && started) setPaused((v) => !v);
      const direction = moves[event.key];
      if (direction) {
        event.preventDefault();
        move(...direction);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move, started]);
  const destination = useRef(robot);
  useEffect(() => {
    destination.current = robot;
  }, [robot]);
  useEffect(() => {
    if (status !== "playing" || !started || paused) return;
    const hide = () => {
      if (document.hidden) setPaused(true);
    };
    document.addEventListener("visibilitychange", hide);
    const timer = window.setInterval(
      () => {
        const goal = destination.current;
        setHunter((current) => firstStep(current, goal, walls) ?? current);
      },
      Math.max(520, 1150 - level * 65),
    );
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [level, status, walls, started, paused]);
  useEffect(() => {
    if (status !== "playing") return;
    if (same(robot, hunter)) {
      if (shield) {
        setShield(0);
        setHunter({ x: 7, y: 7 });
      } else {
        setStatus("lost");
        return;
      }
    }
    if (same(robot, trap)) {
      setScore((v) => Math.max(0, v - 25));
      setTrap({ x: -1, y: -1 });
    }
    if (same(robot, power)) {
      setShield(1);
      setScore((v) => v + 30);
      setPower({ x: -1, y: -1 });
    }
    const found = data.find((item) => same(item, robot));
    if (found) {
      setData((items) => items.filter((item) => !same(item, found)));
      setScore((v) => v + 15);
    }
    if (same(robot, exit) && data.length === 0) {
      setScore((v) => v + 100 * level);
      setStatus("won");
    }
  }, [robot, hunter, trap, power, data, shield, status]);
  const badges = [
    { label: "Data Scout", unlocked: score >= 45 },
    { label: "Pathfinder", unlocked: level >= 2 },
    { label: "Agent Evader", unlocked: shield > 0 || score >= 150 },
  ];
  return (
    <section className="robot-escape">
      <header className="robot-header">
        <div>
          <span>AI ROBOT ESCAPE · LEVEL {level}</span>
          <h1>Escape the neural maze.</h1>
          <p>Collect every data node, avoid the autonomous hunter, then reach the exit.</p>
        </div>
        <div className="robot-score">
          <small>SCORE</small>
          <b>{score}</b>
        </div>
      </header>
      <div className="robot-hud">
        <span>
          <i className="robot-dot data-dot" /> {data.length} data nodes
        </span>
        <span>
          <i className="robot-dot shield-dot" /> shield {shield ? "active" : "offline"}
        </span>
        <span>
          <i className="robot-dot threat-dot" />{" "}
          {!started ? "Move to start" : paused ? "Paused" : "Hunter tracking"}
        </span>
        {status === "playing" && started && (
          <button className="maze-pause" onClick={() => setPaused((v) => !v)}>
            {paused ? "Resume" : "Pause"}
          </button>
        )}
      </div>
      <main className="robot-board glass neon-border">
        <div className="maze" role="application" aria-label="AI Robot Escape maze">
          {Array.from({ length: size * size }, (_, index) => {
            const point = { x: index % size, y: Math.floor(index / size) };
            const wall = walls.has(key(point));
            const content = same(point, robot) ? (
              <Bot color="#66f5ff" />
            ) : same(point, hunter) ? (
              <ScanEye color="#ff638a" />
            ) : same(point, exit) ? (
              <DoorOpen color="#92ffba" />
            ) : data.some((item) => same(item, point)) ? (
              <Gem color="#ca99ff" />
            ) : same(point, power) ? (
              <Shield color="#ffe772" />
            ) : same(point, trap) ? (
              <TriangleAlert color="#ff975b" />
            ) : (
              ""
            );
            return (
              <div
                key={key(point)}
                className={`maze-cell ${wall ? "wall" : ""} ${same(point, exit) ? "exit" : ""} ${same(point, hunter) ? "hunter" : ""} ${same(point, trap) ? "trap" : ""}`}
              >
                {content}
              </div>
            );
          })}
        </div>
        <aside className="robot-panel">
          <div className="ai-scan">
            <span>AI NAVIGATION</span>
            <b>
              {status === "playing"
                ? "PATH SCANNING"
                : status === "won"
                  ? "ESCAPE COMPLETE"
                  : "SIGNAL LOST"}
            </b>
            <i>
              <em />
            </i>
            <small>Shortest path · tracking</small>
          </div>
          <div className="movement">
            <small>CONTROL ROBOT</small>
            <div>
              <button onClick={() => move(0, -1)}>↑</button>
            </div>
            <div>
              <button onClick={() => move(-1, 0)}>←</button>
              <button onClick={() => move(0, 1)}>↓</button>
              <button onClick={() => move(1, 0)}>→</button>
            </div>
            <p>or use Arrow keys / WASD</p>
          </div>
          <div className="robot-legend">
            <span>
              <Bot color="#66f5ff" /> You
            </span>
            <span>
              <ScanEye color="#ff638a" /> Hunter
            </span>
            <span>
              <Gem color="#ca99ff" /> Data
            </span>
            <span>
              <Shield color="#ffe772" /> Power
            </span>
            <span>
              <TriangleAlert color="#ff975b" /> Trap
            </span>
          </div>
        </aside>
      </main>
      {status !== "playing" && (
        <div className={`robot-outcome ${status}`}>
          <b>{status === "won" ? "Maze escaped!" : "Hunter intercepted you."}</b>
          <span>
            {status === "won"
              ? `+${100 * level} level bonus earned.`
              : "Adapt your route, use the shield, and try again."}
          </span>
          <button
            onClick={() => {
              if (status === "won") {
                setCheckpoint(score);
                setLevel((v) => v + 1);
                resetLevel(level + 1);
              } else {
                setScore(checkpoint);
                resetLevel();
              }
            }}
          >
            {status === "won" ? "Next level →" : "Restart level ↻"}
          </button>
        </div>
      )}
      <div className="robot-badges">
        {badges.map((badge) => (
          <div className={badge.unlocked ? "unlocked" : ""} key={badge.label}>
            <span>{badge.unlocked ? "✦" : "◇"}</span>
            {badge.label}
          </div>
        ))}
      </div>
    </section>
  );
}
