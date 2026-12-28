import type { GameId } from "./GameArt";
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);

// Project a lattice onto a vanishing point, keeping the horizon behind the object.
function Terrain({ game }: { game: GameId }) {
  const project = (i: number, j: number) => {
    const z = 15 / (17 - j);
    const x = 220 + i * 23 * z;
    const height =
      Math.min(1, Math.abs(i) / 6) *
      Math.max(0, Math.sin(i * 0.76 + j * 0.43) + Math.cos(i * 0.57 - j * 0.38) * 0.72);
    return [x, 82 + 21 * z - height * 26 * z].join(",");
  };
  return (
    <g stroke="currentColor" strokeWidth=".65" strokeLinejoin="round">
      {seq(15).map((j) => (
        <polygon
          key={j}
          fill={j % 2 ? "#191539" : "#0d1632"}
          fillOpacity=".75"
          strokeOpacity=".45"
          points={
            seq(29)
              .map((i) => project(i - 14, j))
              .join(" ") +
            " " +
            seq(29)
              .map((i) => project(14 - i, j + 1))
              .join(" ")
          }
        />
      ))}
      {seq(29).map((i) => (
        <polyline
          key={i}
          points={seq(16)
            .map((j) => project(i - 14, j))
            .join(" ")}
          fill="none"
          opacity=".3"
        />
      ))}
      {game === "escape" &&
        [-1, 1].map((side) => (
          <g key={side} transform={`translate(220 0) scale(${side} 1)`}>
            {[115, 155, 195].map((x, i) => (
              <g key={x} transform={`translate(${x} ${119 + i * 22})`}>
                <path d="M-13 0l13 -7 14 7 -14 8Z" fill="currentColor" />
                <path d="M-13 0v22l13 7V8Z" fill="#155d85" />
                <path d="M14 0v22L0 29V8Z" fill="#162550" />
              </g>
            ))}
          </g>
        ))}
    </g>
  );
}
function Skyline() {
  return (
    <>
      {[0, 1].map((j) => (
        <g key={j}>
          {seq(21).map((i) => {
            const h = 30 + ((i * 73 + j * 49) % 65) + Math.abs(i - 10) * 4;
            return (
              <g key={i} transform={`translate(${i * 23 - 12 + j * 7} ${201 - h + j * 31})`}>
                <path
                  d="M0 0l19 -6v148H0Z"
                  fill={j ? "#080d23" : "#251d49"}
                  stroke="currentColor"
                  strokeOpacity=".38"
                />
                {i % 3 === 0 && <path d="M6 -2V-24" stroke="currentColor" />}
                <path
                  d="M3 3h13M3 10h13M3 17h13M3 24h13M3 31h13M3 38h13M3 45h13M3 52h13M3 59h13M3 66h13M3 73h13"
                  stroke={i % 3 ? "currentColor" : "#ffacd7"}
                  strokeDasharray={i % 2 ? "3 2" : "8 4"}
                  strokeWidth="2"
                  opacity={0.24 + (i % 4) * 0.12}
                />
              </g>
            );
          })}
        </g>
      ))}
      <path d="M0 185Q198 114 440 188V200H0Z" fill="#0a112b" stroke="currentColor" strokeOpacity=".55" />
      <path
        d="M0 192Q198 121 440 195"
        fill="none"
        stroke="currentColor"
        strokeDasharray="18 12"
        opacity=".6"
      />
    </>
  );
}
function Circuit({ phase }: { phase: number }) {
  return (
    <g stroke="currentColor" strokeWidth="1" fill="none">
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(220 105) scale(${side} 1)`}>
          {seq(11).map((i) => {
            const y = i * 16 - 80,
              x = 104 + ((i * 37 + phase) % 88);
            const path = `M237 ${y}H${x + 22}l-22 ${i % 2 ? 22 : -22}H${x - 18}`;
            return (
              <g key={i}>
                <path d={path} opacity=".32" />
                <circle cx={x - 18} cy={y + (i % 2 ? 22 : -22)} r="2.2" fill="#0a1028" />
                {i % 3 === 1 && (
                  <path d={path} className="trace-pulse" strokeWidth="2" strokeDasharray="7 153" />
                )}
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
}
function Orbit({ phase }: { phase: number }) {
  return (
    <g transform={`translate(220 103) rotate(${phase})`}>
      {seq(6).map((i) => (
        <ellipse
          key={i}
          rx={132 + i * 16}
          ry={48 + i * 6}
          fill="none"
          stroke="currentColor"
          strokeOpacity={i % 2 ? 0.15 : 0.45}
          strokeDasharray={i % 2 ? "3 6" : "1 0"}
        />
      ))}
      <g className="stellar-dust">
        {seq(105).map((i) => {
          const a = i * 2.4,
            r = 130 + ((i * 19) % 102);
          return (
            <circle
              key={i}
              cx={Math.cos(a) * r}
              cy={Math.sin(a) * r * 0.36}
              r={0.65 + (Math.sin(a) + 1) * 0.75}
              fill={i % 4 ? "currentColor" : "white"}
            />
          );
        })}
      </g>
    </g>
  );
}
export function Scenery({ game, color }: { game: GameId; color: string }) {
  return (
    <g className="arcade-depth" color={color}>
      {game === "detection" || game === "vision" ? (
        <Skyline />
      ) : game === "escape" || game === "tycoon" || game === "network" ? (
        <Terrain game={game} />
      ) : game === "agent" || game === "attention" || game === "quiz" ? (
        <Orbit phase={game === "attention" ? 25 : -18} />
      ) : (
        <Circuit phase={game.length * 11} />
      )}
    </g>
  );
}
