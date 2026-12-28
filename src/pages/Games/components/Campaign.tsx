import { useState, useLayoutEffect, useRef, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Flame,
  Lightbulb,
  RotateCcw,
  Shield,
  Trophy,
  Rocket,
} from "lucide-react";
import { Flight, FlightScene } from "./Flight";
import { puzzle, topics } from "./Exploration";
import { colors, GameArt, symbols, type GameId } from "./GameArt";
import "./Campaign.css";
const ids = Object.keys(topics) as GameId[];
const bestKey = "arcade:star-run:best";
function getBest() {
  try {
    return Number(localStorage.getItem(bestKey)) || 0;
  } catch {
    return 0;
  }
}
function shuffle() {
  const games = [...ids];
  for (let i = games.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [games[i], games[j]] = [games[j], games[i]];
  }
  return games;
}
export function CampaignBanner({ launch }: { launch: () => void }) {
  return (
    <section className="run-banner">
      <div className="run-illustration">
        <FlightScene />
      </div>
      <div className="run-lead">
        <span>
          <Rocket size={16} /> ARCADE CAMPAIGN
        </span>
        <h2>Star Run</h2>
        <p>12 AI challenges. Three flight stages. One high score.</p>
        <button className="run-go" onClick={launch}>
          Start campaign <ArrowRight size={18} />
        </button>
      </div>
    </section>
  );
}
type Props = { exit: () => void; complete: (level: number, id: GameId) => void };
export function Campaign({ exit, complete }: Props) {
  const [games, setGames] = useState(shuffle);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [shields, setShields] = useState(3);
  const [best, setBest] = useState(getBest);
  const [values, setValues] = useState<number[]>([]);
  const [hint, setHint] = useState(false);
  const [result, setResult] = useState<"idle" | "wrong" | "solved">("idle");
  const [phase, setPhase] = useState<"flight" | "puzzle" | "finished">("flight");
  const [bonus, setBonus] = useState(0);
  const [confirmExit, setConfirmExit] = useState(false);
  const stage = Math.floor(round / 4);
  const game = games[round];
  const solved = result === "solved";
  const success = shields > 0 && round === 11 && solved;
  const start = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    start.current?.focus({ preventScroll: true });
  }, [round, phase]);
  function add(amount: number) {
    const total = score + amount;
    setScore(total);
    if (total > best) {
      setBest(total);
      try {
        localStorage.setItem(bestKey, String(total));
      } catch {
        /* In-memory record */
      }
    }
  }
  function update(v: number[]) {
    if (!solved) {
      setValues(v);
      setResult("idle");
    }
  }
  const mission = puzzle(game, { level: stage, values, update });
  function check() {
    if (result !== "idle") return;
    if (!mission.pass) {
      setStreak(0);
      setShields(shields - 1);
      setResult("wrong");
      if (shields === 1) setPhase("finished");
      return;
    }
    const award = 200 * (stage + 1) + Math.min(5, streak) * 50 + (hint ? 0 : 100);
    setBonus(award);
    add(award);
    setStreak(streak + 1);
    setResult("solved");
    complete(stage, game);
  }
  function next() {
    setConfirmExit(false);
    if (round === 11) {
      setPhase("finished");
      return;
    }
    setValues([]);
    setResult("idle");
    setHint(false);
    setRound(round + 1);
    if ((round + 1) % 4 === 0) setPhase("flight");
  }
  function replay() {
    setGames(shuffle());
    setRound(0);
    setScore(0);
    setShields(3);
    setStreak(0);
    setPhase("flight");
    setValues([]);
    setHint(false);
    setResult("idle");
    setConfirmExit(false);
  }
  return (
    <div
      className="game-session-shell star-run"
      ref={start}
      tabIndex={-1}
      style={{ "--accent": colors[game] } as CSSProperties}
    >
      <header className="run-hud">
        <button onClick={() => (phase === "finished" ? exit() : setConfirmExit(!confirmExit))}>
          <ArrowLeft size={16} />
          Game library
        </button>
        <b>Star Run</b>
        <span>
          <Flame /> {streak} streak
        </span>
        <span>
          <Shield /> {shields} shields
        </span>
        <strong>{score.toLocaleString()} pts</strong>
      </header>
      {confirmExit && (
        <div className="flight-meta">
          <span>End this run? Solved missions and your best score will stay saved.</span>
          <button onClick={() => setConfirmExit(false)}>Keep playing</button>
          <button onClick={exit}>End run</button>
        </div>
      )}
      <div className="run-track" aria-label="Campaign progress">
        {games.map((id, i) => {
          const Icon = symbols[id],
            cleared = i < round || (i === round && solved);
          return (
            <span
              key={id}
              title={topics[id]}
              className={cleared ? "cleared" : i === round ? "current" : ""}
            >
              {cleared ? <Check /> : <Icon />}
            </span>
          );
        })}
      </div>
      {phase === "flight" && (
        <>
          <p className="run-sector">SECTOR 0{stage + 1} / 03 · BONUS FLIGHT</p>
          <Flight
            hold={confirmExit}
            stage={stage}
            onFinish={(hits) => {
              add(hits * 50);
              if (hits >= 4) setShields(shields + 1);
              setPhase("puzzle");
              setConfirmExit(false);
            }}
          />
        </>
      )}
      {phase === "puzzle" && (
        <section className="exploration">
          <div className="lab-info">
            <div className="lab-art">
              <GameArt game={game} />
            </div>
            <span className="arcade-label">
              ROUND {round + 1} / 12 · {["PRACTICE", "CHALLENGE", "EXPERT"][stage]}
            </span>
            <h2>{topics[game]}</h2>
            <p>{mission.goal}</p>
            <small>
              Misses cost a shield and reset the streak. Solve without a hint for 100 extra points.
            </small>
            {!solved && (
              <div className="lab-line">
                <button disabled={hint} onClick={() => setHint(true)}>
                  <Lightbulb size={16} />
                  Hint
                </button>
                <button onClick={() => update([])}>
                  <RotateCcw size={16} />
                  Reset
                </button>
              </div>
            )}
            {hint && <p className="lab-hint">{mission.hint}</p>}
          </div>
          <div className="lab-console">
            <fieldset className="lab-board" disabled={solved} key={round}>
              {mission.board}
            </fieldset>
            <div role="status">
              {result !== "idle" && (
                <div className={solved ? "lab-win" : "lab-retry"}>
                  <b>{solved ? "+" + bonus + " points" : "Shield lost"}</b>
                  <p>{solved ? mission.lesson : mission.feedback}</p>
                </div>
              )}
            </div>
            <button className="lab-submit" disabled={result === "wrong"} onClick={solved ? next : check}>
              {solved
                ? round === 11
                  ? "Finish run"
                  : round % 4 === 3
                    ? "Next flight"
                    : "Next mission"
                : result === "wrong"
                  ? "Change your answer to retry"
                  : "Submit answer"}{" "}
              <ArrowRight size={16} />
            </button>
          </div>
        </section>
      )}
      {phase === "finished" && (
        <section className="run-result">
          <Trophy size={54} />
          <h2>{success ? "Campaign complete" : "Out of shields"}</h2>
          <strong>{score.toLocaleString()} points</strong>
          <p>
            {success ? 12 : round} / 12 solved · Personal best {best.toLocaleString()}
          </p>
          {!success && (
            <p>
              {topics[game]} · {mission.lesson}
            </p>
          )}
          <button className="run-go" onClick={replay}>
            <RotateCcw size={16} />
            New run
          </button>
          <button onClick={exit}>Game library</button>
        </section>
      )}
    </div>
  );
}
