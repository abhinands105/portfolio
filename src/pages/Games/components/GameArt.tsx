import { Scenery } from "./Scenery";
import { useId } from "react";
import {
  Aperture,
  Bot,
  BrainCircuit,
  Boxes,
  FileSearch,
  Focus,
  GitFork,
  Layers,
  Orbit,
  ScanEye,
  ShieldQuestion,
  Terminal,
} from "lucide-react";

export const symbols = {
  escape: Bot,
  diffusion: Layers,
  rag: FileSearch,
  agent: Orbit,
  tycoon: Boxes,
  vision: ScanEye,
  detection: Focus,
  attention: GitFork,
  hallucination: ShieldQuestion,
  network: BrainCircuit,
  prompt: Terminal,
  quiz: Aperture,
};
export type GameId = keyof typeof symbols;
export const colors: Record<GameId, string> = {
  escape: "#50eaff",
  diffusion: "#ff89d5",
  rag: "#ffc976",
  agent: "#a38aff",
  tycoon: "#49f4bf",
  vision: "#7fbaff",
  detection: "#ff966b",
  attention: "#f187ff",
  hallucination: "#ff7195",
  network: "#5be4ff",
  prompt: "#ad99ff",
  quiz: "#ffe174",
};
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);

export function Drone() {
  return (
    <g stroke="#eee5ff" strokeWidth="1.5" strokeLinejoin="round">
      <path
        d="M-42 19L-30 -1H30L42 19M-67 -17L-31 0H31L67 -17"
        stroke="#9674ff"
        strokeWidth="7"
        fill="none"
      />
      {[-65, 65].map((x) => (
        <g key={x} transform={`translate(${x} -19)`}>
          <rect x="-8" y="-4" width="16" height="15" rx="4" fill="#4f38af" />
          <ellipse cy="-5" rx="30" ry="4" fill="#c6aaff88" />
          <circle cy="7" r="3" fill="#49efff" />
        </g>
      ))}
      <path d="M-39 -9L-21 -18H21L39 -9L29 10L0 17L-29 10Z" fill="#8652fc" />
      <path d="M-38 -9H38L23 4H-23Z" fill="#29175f" />
      <circle cy="4" r="11" fill="#0e122d" />
      <circle cy="4" r="5" fill="#56faff" />
    </g>
  );
}

export function GameArt({
  game,
  seed = 0,
  children,
}: {
  game: GameId;
  seed?: number;
  children?: React.ReactNode;
}) {
  const id = useId().replace(/:/g, "");
  const paint = (name: string) => "url(#" + id + name + ")";
  const color = colors[game];
  const Icon = symbols[game];
  const scene = game === "diffusion";
  const accent = scene ? "#ac74ff" : color;
  const node = (x: number, y: number, r = 7) => (
    <circle cx={x} cy={y} r={r} fill={paint("sphere")} stroke="#ffffffaa" />
  );
  const slab = (x: number, y: number, w: number, h: number) => (
    <g
      transform={`translate(${x} ${y}) scale(${w / 100})`}
      stroke={accent}
      strokeWidth="1.3"
      strokeLinejoin="round"
    >
      <path d={`M-50 0L0 21L50 0v${h}L0 ${21 + h}L-50 ${h}Z`} fill="#131733" />
      <path d={`M-50 0L0 21v${h}L-50 ${h}Z`} fill={accent} opacity=".35" />
      <path d="M-50 0L0 -21L50 0L0 21Z" fill={paint("metal")} />
    </g>
  );
  const robot = (
    <g strokeLinejoin="round">
      <path d="M0 -41V-60" stroke={accent} strokeWidth="4" />
      {node(0, -61, 6)}
      <rect x="-54" y="-24" width="108" height="32" rx="11" fill={accent} />
      <rect x="-33" y="9" width="66" height="38" rx="16" fill={paint("metal")} stroke="white" />
      <path d="M-16 32H16" stroke="#10112b" strokeWidth="9" />
      <path d="M-11 32H9" stroke={accent} strokeWidth="3" />
      <rect
        x="-46"
        y="-46"
        width="92"
        height="68"
        rx="25"
        fill={paint("metal")}
        stroke="#fafaff"
        strokeWidth="2"
      />
      <rect
        x="-38"
        y="-36"
        width="76"
        height="48"
        rx="19"
        fill="#080f2c"
        stroke={accent}
        strokeWidth="2"
      />
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect
            x={s * 16 - 5}
            y="-22"
            width="10"
            height="18"
            rx="5"
            fill="#84ffff"
            className="art-light"
          />
          {node(s * 40, 29, 10)}
        </g>
      ))}
    </g>
  );
  function subject() {
    switch (game) {
      case "escape":
        return (
          <>
            {[-1, 1].map((s) => (
              <g key={s}>
                {[0, 1, 2].map((i) => (
                  <g key={i}>{slab(s * (102 + i * 43), 30 - i * 21, 49, 43)}</g>
                ))}
              </g>
            ))}
            {robot}
          </>
        );
      case "detection":
        return (
          <>
            <Drone />
            <path
              d="M-98 -25V-46H-72M72 -46H98V-25M-98 23V44H-72M72 44H98V23"
              stroke={accent}
              strokeWidth="3"
              fill="none"
            />
          </>
        );
      case "vision":
        return (
          <>
            <path
              d="M-111 0Q0 -100 111 0Q0 100 -111 0Z"
              fill="#0c1642"
              stroke={accent}
              strokeWidth="3"
            />
            {node(0, 0, 43)}
            <circle r="29" fill="#0b0c2b" />
            {seq(16).map((i) => (
              <path
                key={i}
                d="M0 -17L7 -28"
                stroke={accent}
                strokeWidth="2"
                transform={`rotate(${i * 22.5})`}
              />
            ))}
            <circle cx="-7" cy="-8" r="7" fill="white" />
          </>
        );
      case "tycoon":
        return (
          <>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                {slab(-59 + i * 59, 24 - i * 14, 65, 36)}
                {slab(-59 + i * 59, 5 - i * 14, 65, 25)}
                {i > 0 && slab(-59 + i * 59, -14 - i * 14, 65, 25)}
              </g>
            ))}
          </>
        );
      case "agent":
        return (
          <>
            {seq(3).map((i) => (
              <ellipse
                key={i}
                rx="102"
                ry="39"
                transform={`rotate(${i * 42 - 42})`}
                fill="none"
                stroke={accent}
                strokeWidth="1.6"
              />
            ))}
            {[-1, 1].map((s) => (
              <g key={s}>
                {node(s * 97, 0, 11)}
                {node(s * 57, s * 49, 10)}
              </g>
            ))}
            <g transform="scale(.67)">{robot}</g>
          </>
        );
      case "attention":
        return (
          <g>
            {seq(7).map((i) => {
              const x = (i - 3) * 32;
              return (
                <g key={i}>
                  <path
                    d={`M-33 31 Q${(x - 33) / 2} ${-60 - Math.abs(i - 2) * 19} ${x} 31`}
                    stroke={i === 5 ? "#fff4ac" : accent}
                    fill="none"
                    strokeWidth={i === 5 ? 5 : 2}
                  />
                  <rect
                    x={x - 13}
                    y="24"
                    width="26"
                    height="29"
                    rx="6"
                    fill={i === 5 ? "#fff4ac" : i === 2 ? paint("metal") : "#201735"}
                    stroke={accent}
                  />
                  <text
                    x={x}
                    y="43"
                    fontSize="14"
                    fontWeight="bold"
                    textAnchor="middle"
                    fill={i === 5 || i === 2 ? "#181126" : "white"}
                  >
                    {["A", "I", "?", "K", "V", "!", "Q"][i]}
                  </text>
                </g>
              );
            })}
          </g>
        );
      case "network":
        return (
          <>
            {seq(4).map((i) => (
              <g key={i}>
                {seq(3 + (i % 2)).map((j) => {
                  const x = -105 + i * 70,
                    y = (j - 1 - (i % 2) * 0.5) * 32;
                  return (
                    <g key={j}>
                      {i < 3 &&
                        seq(4 - (i % 2)).map((k) => (
                          <path
                            key={k}
                            d={`M${x} ${y} Q${x + 35} ${y} ${x + 70} ${(k - 1.5 + (i % 2) * 0.5) * 32}`}
                            stroke={accent}
                            opacity={k === j ? ".95" : ".38"}
                            fill="none"
                            strokeWidth={k === j ? 2 : 1}
                          />
                        ))}
                      {node(x, y, 9)}
                    </g>
                  );
                })}
              </g>
            ))}
          </>
        );
      case "hallucination":
        return (
          <g>
            <path
              d="M0 -64L62 -42V-8Q62 45 0 69Q-62 45 -62 -8V-42Z"
              fill={paint("metal")}
              stroke="#fff"
              strokeWidth="2"
            />
            <path d="M0 -53L51 -35V-8Q51 33 0 57Q-51 33 -51 -8V-35Z" fill="#221336" />
            <path d="M0 -53L51 -35V-8Q51 33 0 57Z" fill="#713258" />
            <path
              d="M-21 -14 Q-20 -38 2 -36 Q22 -36 21 -19 C20 -3 0 -5 0 10"
              stroke="white"
              fill="none"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <circle cy="27" r="5" fill="white" />
          </g>
        );
      case "rag":
        return (
          <>
            {[-2, -1, 0].map((i) => (
              <g key={i} transform={`translate(${i * 17 - 14} ${-i * 3}) rotate(${i * 10 + 6})`}>
                <rect
                  x="-36"
                  y="-51"
                  width="72"
                  height="100"
                  rx="9"
                  fill={i ? "#332653" : paint("metal")}
                  stroke={accent}
                  strokeWidth="2"
                />
                {seq(5).map((j) => (
                  <path
                    key={j}
                    d={`M-23 ${-32 + j * 15}h${j % 2 ? 31 : 45}`}
                    stroke="#181531"
                    strokeWidth="5"
                  />
                ))}
              </g>
            ))}
            <path d="M49 20L82 53" stroke={accent} strokeWidth="14" strokeLinecap="round" />
            <circle cx="27" cy="-1" r="33" stroke={accent} strokeWidth="6" fill="#101633" />
            <Icon x="7" y="-21" width="40" height="40" color="white" />
          </>
        );
      case "prompt":
        return (
          <g transform="skewY(-6)">
            <rect
              x="-82"
              y="-49"
              width="164"
              height="99"
              rx="12"
              stroke={accent}
              strokeWidth="3"
              fill="#10102b"
            />
            {seq(3).map((i) => (
              <circle
                key={i}
                cx={-66 + i * 12}
                cy="-34"
                r="3.6"
                fill={["#ff73bc", "#ffd87e", "#6afae5"][i]}
              />
            ))}
            <path d="M-55 -12L-29 9L-55 30M-12 30H31" fill="none" stroke={accent} strokeWidth="7" />
            <rect x="44" y="-9" width="10" height="40" fill="#fff" className="art-light" />
          </g>
        );
      default:
        return (
          <>
            {node(0, 0, 53)}
            <circle r="44" fill="#271553" stroke="#fff3a6" strokeWidth="3" />
            <text textAnchor="middle" y="25" fontSize="73" fontWeight="900" fill={color}>
              ?
            </text>
          </>
        );
    }
  }
  return (
    <svg
      viewBox="0 0 440 200"
      className="game-art"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id={id + "floor"}>
          <stop stopColor={accent} stopOpacity=".57" />
          <stop offset=".68" stopColor="#15173d" />
          <stop offset="1" stopColor="#090824" />
        </radialGradient>
        <linearGradient id={id + "beam"} x1="0" y1="1" x2="0" y2="0">
          <stop stopColor={accent} stopOpacity=".22" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + "lake"} x2="0" y2="1">
          <stop stopColor="#503c79" />
          <stop offset="1" stopColor="#0a0e23" />
        </linearGradient>
        <radialGradient id={id + "sky"} cx=".5" cy=".68" r=".75">
          <stop stopColor={accent} stopOpacity=".6" />
          <stop offset=".52" stopColor="#262253" />
          <stop offset="1" stopColor="#080c21" />
        </radialGradient>
        <linearGradient id={id + "metal"} x2=".7" y2="1">
          <stop stopColor="white" />
          <stop offset=".5" stopColor={color} />
          <stop offset="1" stopColor="#513eb0" />
        </linearGradient>
        <radialGradient id={id + "sphere"} cx=".32" cy=".24" r=".8">
          <stop stopColor="#fff" />
          <stop offset=".45" stopColor={color} />
          <stop offset="1" stopColor="#38239a" />
        </radialGradient>
      </defs>
      <rect width="440" height="200" fill={paint("sky")} />
      {seq(80).map((i) => (
        <circle
          key={i}
          cx={(i * 167 + seed) % 440}
          cy={(i * i * 17) % 187}
          r={i % 4 === 0 ? 1.4 : 0.6}
          fill="#fff"
          opacity={0.22 + (i % 5) * 0.15}
        />
      ))}
      {scene ? (
        <>
          <circle cx={276 + (seed % 36)} cy="73" r="48" fill={paint("metal")} className="art-light" />
          {seq(3).map((j) => (
            <polygon
              key={j}
              fill={["#7450ae", "#392865", "#171731"][j]}
              points={
                "0,200 " +
                seq(14)
                  .map((i) => `${i * 34},${55 + j * 35 + 38 * Math.sin(i * 4 + j + seed)}`)
                  .join(" ") +
                " 440,200"
              }
            />
          ))}
          {seq(14).map((i) => {
            const y = (k: number) => 55 + 70 + 38 * Math.sin(k * 4 + 2 + seed);
            const h = y(i);
            if (h >= Math.min(y(i - 1), y(i + 1))) return null;
            return (
              <path
                key={i}
                transform={`translate(${i * 34} ${h})`}
                fill="#c5bfff"
                opacity=".68"
                d={`M-12 ${((y(i - 1) - h) * 12) / 34}L0 0L12 ${((y(i + 1) - h) * 12) / 34}L5 10L0 16L-4 9Z`}
              />
            );
          })}
          {seq(15).map((i) => (
            <path
              key={i}
              transform={`translate(${i * 30} 172) scale(${0.35 + ((i * 31) % 9) / 10})`}
              d="M-22 0L-9 -27H-17L-6 -49H-12L0 -80L12 -49H6L17 -27H9L22 0Z"
              fill="#0a1028"
            />
          ))}
          <path d="M240 111V88H251V117" fill="#311831" />
          <path
            d="M244 87Q224 80 247 70T243 53"
            stroke="#f2cfff"
            strokeOpacity=".4"
            strokeWidth="3"
            fill="none"
          />
          <path d="M188 92L255 100L290 132L228 130Z" fill="#9b62ba" stroke="#f8d8ff" strokeWidth="3" />
          <path d="M228 130H281V171H228Z" fill="#431e52" />
          <rect x="246" y="137" width="18" height="15" fill="#ffb564" />
          <path d="M148 168V128L188 94L230 126V168Z" fill="#221635" />
          <path d="M139 133L188 91L239 133" stroke="#ecbbff" strokeWidth="5" fill="none" />
          <rect x="177" y="128" width="24" height="29" fill="#ffce70" className="art-light" />
          <path d="M189 128V157M177 142H201" stroke="#885349" strokeWidth="3" />
          <path d="M0 171Q135 151 230 169T440 157V200H0" fill={paint("lake")} />
          {seq(14).map((i) => (
            <path
              key={i}
              stroke={i % 3 ? "#ebb7ff" : "#ffcd96"}
              opacity=".52"
              d={`M${155 + ((i * 47) % 143)} ${171 + ((i * 13) % 29)}h${5 + ((i * 13) % 29)}`}
            />
          ))}
        </>
      ) : (
        <>
          <Scenery game={game} color={accent} />
          <ellipse
            cx="220"
            cy="161"
            rx="113"
            ry="25"
            fill="#0b0c22"
            stroke={accent}
            strokeOpacity=".55"
          />
          <ellipse cx="220" cy="155" rx="113" ry="25" fill={paint("floor")} stroke={accent} />
          <path d="M128 155L102 58H338L312 155Q220 184 128 155Z" fill={paint("beam")} />
          <ellipse
            cx="220"
            cy="155"
            rx="67"
            ry="11"
            fill="none"
            stroke={accent}
            strokeOpacity=".6"
            strokeDasharray="2 6"
          />
          <ellipse
            cx="220"
            cy="155"
            rx="92"
            ry="19"
            fill="none"
            stroke={accent}
            strokeWidth="2"
            className="art-light"
          />
          <g transform="translate(220 94)">
            <g className="art-parallax">
              <g className="art-object">{children ?? subject()}</g>
            </g>
          </g>
        </>
      )}
    </svg>
  );
}
