import { memo, useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const Backdrop = memo(function Backdrop({ id }: { id: string }) {
  const paint = (s: string) => "url(#" + id + s + ")";
  return (
    <>
      <defs>
        <linearGradient id={id + "sky"} x2="0" y2="1">
          <stop stopColor="#050727" />
          <stop offset=".27" stopColor="#41288e" />
          <stop offset=".47" stopColor="#ff629e" />
          <stop offset=".62" stopColor="#121235" />
        </linearGradient>
        <linearGradient id={id + "sun"} x2="0" y2="1">
          <stop stopColor="#fff5b3" />
          <stop offset=".6" stopColor="#ff9b73" />
          <stop offset="1" stopColor="#ff4e99" />
        </linearGradient>
        <linearGradient id={id + "glass"} x2=".4" y2="1">
          <stop stopColor="#edfffe" />
          <stop offset=".35" stopColor="#51e6ff" />
          <stop offset=".7" stopColor="#1557a9" />
          <stop offset="1" stopColor="#100d40" />
        </linearGradient>
        <linearGradient id={id + "tail"} x2="0" y2="1">
          <stop stopColor="white" />
          <stop offset=".22" stopColor="#4bfaff" />
          <stop offset="1" stopColor="#6350ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + "road"} x2="0" y2="1">
          <stop stopColor="#df5af3" />
          <stop offset=".18" stopColor="#3e2d95" />
          <stop offset="1" stopColor="#080a27" />
        </linearGradient>
        <radialGradient id={id + "haze"}>
          <stop stopColor="#ff9f69" />
          <stop offset="1" stopColor="#ff3cc3" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id + "disc"}>
          <circle cx="450" cy="125" r="85" />
        </clipPath>
      </defs>
      <path fill={paint("sky")} d="M0 0H900V390H0Z" />
      {range(85).map((i) => (
        <circle
          key={i}
          cx={(i * 307) % 900}
          cy={(i * i * 7) % 153}
          r={i % 7 === 1 ? 1.6 : 0.7}
          fill="white"
          opacity={0.28 + (i % 5) * 0.13}
        />
      ))}
      <ellipse cx="450" cy="123" rx="235" ry="162" fill={paint("haze")} opacity=".72" />
      <g clipPath={paint("disc")}>
        <rect x="365" y="39" width="170" height="171" fill={paint("sun")} />
        {range(10).map((i) => (
          <path
            key={i}
            d={"M360 " + (107 + i * 10) + "h180"}
            stroke="#ef6299"
            strokeWidth={1 + i * 0.55}
          />
        ))}
      </g>
      {range(3).map((j) => (
        <g key={j}>
          {range(24).map((i) => {
            const x = i * 44 - 50,
              y = 177 - (0.22 + Math.abs(x - 450) / 390) * (28 + ((i * 53 + 39 * j) % 85)) + j * 27;
            return (
              <g key={i}>
                <path
                  d={`M${x - 97} 244L${x} ${y}L${x + 118} 244Z`}
                  fill={["#533989", "#271e60", "#111337"][j]}
                />
                <path
                  d={`M${x} ${y}L${x + (x > 450 ? -97 : 118)} 244H${x + (x > 450 ? -18 : 18)}Z`}
                  fill={["#bd559d", "#633988", "#312462"][j]}
                />
              </g>
            );
          })}
        </g>
      ))}
      <rect y="201" width="900" height="189" fill="#0b0d29" />
      <path d="M433 182H467L867 390H33Z" fill={paint("road")} />
      {range(15).map((i) => (
        <path key={i} d={`M450 174 L${-530 + i * 140} 390`} stroke="#7c71ed" opacity=".33" />
      ))}
    </>
  );
});
export function FlightScene({
  pilot = 0,
  travel = 0,
  bank = 0,
  gate = 0,
  lane = 0,
  flash = "",
}: {
  pilot?: number;
  travel?: number;
  bank?: number;
  gate?: number;
  lane?: number;
  flash?: string;
}) {
  const id = useId();
  const paint = (s: string) => "url(#" + id + s + ")";
  const depth = (v: number) => 0.045 + 0.955 * v ** 2;
  return (
    <svg
      viewBox="0 0 900 390"
      className="flight-art"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <Backdrop id={id} />
      {range(16).map((i) => (
        <path
          key={i}
          d={`M0 ${182 + 218 * ((i + (travel % 1)) / 16) ** 2}H900`}
          stroke="#907afa"
          opacity=".32"
        />
      ))}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(450 0) scale(${s} 1)`}>
          <path
            d="M6 182L140 390"
            stroke="#7adfff"
            strokeWidth="2"
            strokeDasharray="10 6"
            opacity=".8"
          />
          <path d="M17 182L417 390" stroke="#fd50e8" strokeWidth="7" />
          <path d="M17 182L417 390" stroke="#fff" strokeWidth="2" />
          {range(9).map((i) => {
            const p = depth((i + (travel % 1)) / 9);
            return (
              <g key={i} transform={`translate(${450 * p} ${173 + 228 * p}) scale(${p})`}>
                <path d="M0 0L48 -145H63L17 0Z" fill="#26195e" stroke="#bc77ff" strokeWidth="3" />
                <path d="M0 -2L49 -145" stroke="#52f5ff" strokeWidth="7" />
              </g>
            );
          })}
        </g>
      ))}
      {gate > 0 && (
        <g
          transform={`translate(${450 + lane * 175 * depth(gate)} ${174 + 132 * depth(gate)}) scale(${depth(gate)})`}
        >
          {[-1, 0, 1]
            .filter((n) => n !== lane)
            .map((n) => (
              <g key={n} transform={`translate(${(n - lane) * 175} 0)`}>
                <path d="M-84 -32H84V40H-84Z" fill="#ec1d5966" stroke="#ff497d" strokeWidth="5" />
                <path d="M-17 -14L17 20M17 -14L-17 20" stroke="#ff9cba" strokeWidth="9" />
              </g>
            ))}
          <path
            d="M-84 40V-48L-51 -82H51L84 -48V40"
            fill="#42fff829"
            stroke="#74ffde"
            strokeWidth="10"
          />
          <path d="M-23 -23L0 -48L23 -23L0 2Z" fill="#a0ffff" stroke="#50ffd4" strokeWidth="5" />
        </g>
      )}
      <g className="flight-ship" transform={`translate(${450 + pilot * 175} 310) rotate(${bank})`}>
        <ellipse cy="36" rx="93" ry="13" fill="#080821" opacity=".6" />
        {[-1, 1].map((s) => (
          <g key={s} transform={`scale(${s} 1)`}>
            <path d="M20 14H49L64 110H17Z" fill={paint("tail")} />
            <path
              d="M0 -58L29 -13L101 20L76 26L27 18L0 29Z"
              fill="#737cdd"
              stroke="#bdeeff"
              strokeWidth="2"
            />
            <path d="M23 -12L97 19L43 9L11 14Z" fill="#deeaff" />
            <path d="M46 12L68 -24L65 15Z" fill="#382e87" stroke="#ff77fe" strokeWidth="2" />
            <path d="M14 5H52L48 23H17Z" fill="#101631" stroke="#7280e7" strokeWidth="2" />
            <rect x="21" y="12" width="24" height="6" rx="2" fill="#abffff" />
          </g>
        ))}
        <path d="M0 -57L22 12L0 28L-22 12Z" fill="#312682" stroke="#fff" strokeWidth="2" />
        <path d="M0 -41Q12 -26 13 -4L0 4L-13 -4Q-12 -26 0 -41Z" fill={paint("glass")} />
        <path d="M-9 14H9" stroke="#ff649b" strokeWidth="5" />
      </g>
      {flash && <rect x="4" y="4" width="892" height="382" fill="none" stroke={flash} strokeWidth="9" />}
    </svg>
  );
}
type FlightProps = { onFinish: (hits: number) => void; stage: number; hold: boolean };
export function Flight({ onFinish, stage, hold }: FlightProps) {
  const [state, setState] = useState<"ready" | "running" | "paused" | "done">("ready");
  const [route] = useState(() => {
    const list = [Math.floor(Math.random() * 3) - 1];
    while (list.length < 6)
      list.push(((list[list.length - 1] + 2 + Math.floor(Math.random() * 2)) % 3) - 1);
    return list;
  });
  const [bank, setBank] = useState(0);
  const [position, setPosition] = useState(0);
  const [index, setIndex] = useState(0);
  const [hits, setHits] = useState(0);
  const [progress, setProgress] = useState(0);
  const [flash, setFlash] = useState("");
  const elapsed = useRef(0);
  const chosen = useRef(0);
  useEffect(() => {
    if (!bank) return;
    const timeout = setTimeout(() => setBank(0), 170);
    return () => clearTimeout(timeout);
  }, [bank, position]);
  const duration = 2400 - stage * 200;
  const running = state === "running" && !hold;
  function steer(n: number) {
    setBank(Math.sign(n - chosen.current) * 12);
    chosen.current = n;
    setPosition(n);
  }
  useEffect(() => {
    if (!running) return;
    let frame = 0,
      last = window.performance.now();
    function tick(now: number) {
      elapsed.current += Math.max(0, Math.min(100, now - last));
      last = now;
      if (elapsed.current >= duration) {
        const hit = chosen.current === route[index];
        if (hit) setHits((n) => n + 1);
        setFlash(hit ? "#5bffde" : "#ff497d");
        elapsed.current = 0;
        setProgress(0);
        if (index === route.length - 1) setState("done");
        else setIndex((i) => i + 1);
        return;
      }
      setProgress(elapsed.current / duration);
      frame = requestAnimationFrame(tick);
    }
    function pause() {
      if (document.hidden) setState("paused");
    }
    function key(e: KeyboardEvent) {
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === "Escape") {
        setState("paused");
        return;
      }
      const d = ["ArrowLeft", "a"].includes(e.key) ? -1 : ["ArrowRight", "d"].includes(e.key) ? 1 : 0;
      if (d) {
        e.preventDefault();
        if (!e.repeat) steer(Math.max(-1, Math.min(1, chosen.current + d)));
      }
    }
    frame = requestAnimationFrame(tick);
    window.addEventListener("keydown", key);
    document.addEventListener("visibilitychange", pause);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [running, index, duration, route]);
  const names = ["Left", "Center", "Right"];
  return (
    <section className="flight-panel">
      <div className="flight-meta">
        <b>{state === "done" ? "Course complete" : "Gate " + (index + 1) + " / 6"}</b>
        <span>{hits} collected</span>
        {running && (
          <button onClick={() => setState("paused")}>
            <Pause size={16} /> Pause
          </button>
        )}
      </div>
      <div className="flight-window">
        <div className="gate-time" style={{ width: 100 * (1 - progress) + "%" }} />
        <FlightScene
          pilot={position}
          bank={bank}
          travel={index * 4 + progress * 4}
          gate={state === "done" ? 0 : 0.3 + progress * 0.7}
          lane={route[index]}
          flash={progress < 0.15 ? flash : ""}
        />
        {running && (
          <strong className="flight-target" aria-live="polite">
            {names[route[index] + 1]} lane
          </strong>
        )}
      </div>
      {hold ? (
        <p>Flight on hold</p>
      ) : running ? (
        <div className="flight-lanes">
          {names.map((name, i) => (
            <button key={name} aria-pressed={position === i - 1} onClick={() => steer(i - 1)}>
              {i === 0 && <ArrowLeft />}
              {name}
              {i === 2 && <ArrowRight />}
            </button>
          ))}
        </div>
      ) : state === "done" ? (
        <div className="flight-meta">
          <b>
            +{hits * 50} points {hits >= 4 ? "· +1 shield" : ""}
          </b>
          <button className="run-go" onClick={() => onFinish(hits)}>
            Continue <ArrowRight />
          </button>
        </div>
      ) : (
        <>
          <p>
            Steer through the mint gates with ← → or tap a lane. Each gate earns 50 points. Catch four to
            gain a shield.
          </p>
          <div className="flight-meta">
            <button className="run-go" onClick={() => setState("running")}>
              <Play size={17} />
              {state === "ready" ? "Launch" : "Resume"}
            </button>
            <button onClick={() => onFinish(hits)}>
              {state === "ready" ? "Skip flight" : "End flight"}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
