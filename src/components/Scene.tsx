import { GameArt, type GameId } from "../pages/Games/components/GameArt";
import "./Scene.css";

const backgrounds = {
  projects: "prompt",
  skills: "network",
  experience: "diffusion",
  contact: "agent",
  film: "vision",
} as const;
type Theme = GameId | keyof typeof backgrounds;

function subject(theme: Theme) {
  switch (theme) {
    case "contact":
      return (
        <g stroke="#dddfff" strokeLinejoin="round">
          <path
            d="M-145 14Q-95 68 -69 25T-112 -3Q-130 42 -37 9"
            fill="none"
            strokeDasharray="4 6"
            className="flight-line"
          />
          <path fill="#9385ff" d="M-89 -9L92 -62L30 65L-8 28L-38 48L-43 9Z" />
          <path fill="#4841ae" d="M-43 9L92 -62L-22 16L-38 48Z" />
          <path fill="#a7faff" d="M-22 16L92 -62L30 65Z" />
          <path fill="white" d="M-89 -9L92 -62L-43 9Z" />
        </g>
      );
    case "projects":
      return (
        <g strokeLinejoin="round">
          <path
            d="M-80 34V-62L61 -73V22L92 43L-47 59Z"
            fill="#413193"
            stroke="#aaa4ff"
            strokeWidth="3"
          />
          <path d="M-74 28V-56L55 -66V16Z" fill="#110f33" />
          <path d="M-80 34L61 22L92 43L-47 56Z" fill="#c2bafa" />
          <path d="M-56 36L51 27L66 36L-40 46Z" fill="#392780" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={"M" + (-60 + (i % 3) * 12) + " " + (-40 + i * 10) + "l" + (42 + (i % 2) * 23) + " -4"}
              stroke={["#ed8bfd", "#64eafc", "#9187ff"][i % 3]}
              strokeWidth="4"
            />
          ))}
          <g transform="translate(37 -39) rotate(7)" stroke="#79fcff">
            <rect width="62" height="45" rx="7" fill="#103669" />
            <path d="M20 14l-9 9 9 8m22 -17 9 9 -9 8M35 9L26 36" strokeWidth="3" fill="none" />
          </g>
        </g>
      );
    case "skills":
      return (
        <g strokeLinejoin="round">
          {[2, 1, 0].map((i) => (
            <g key={i} transform={"translate(0 " + (i * 26 - 35) + ")"} stroke="#88faff">
              <path d="M-84 0V10L0 44L84 10V0Z" fill="#362184" />
              <path d="M-84 0L0 -34L84 0L0 34Z" fill={i ? "#186298" : "#62e7ff"} />
              <path d="M-55 0L0 -22L55 0L0 22Z" fill="#121739" />
              {[-2, -1, 0, 1, 2].map((j) => (
                <path key={j} d={"M" + j * 11 + " -6l-12 12"} strokeWidth="3" />
              ))}
            </g>
          ))}
        </g>
      );
    case "film":
      return (
        <g transform="rotate(-12)">
          <rect x="-104" y="-52" width="208" height="104" fill="#0b1126" stroke="#90deff" />
          {Array.from({ length: 17 }, (_, i) => (
            <path key={i} d={"M" + (i * 12 - 96) + " -47v6m0 82v6"} stroke="#b8dfff" strokeWidth="7" />
          ))}
          {[-1, 0, 1].map((i) => (
            <g key={i} transform={"translate(" + i * 67 + " 0)"}>
              <rect
                x="-31"
                y="-35"
                width="62"
                height="70"
                fill={["#503498", "#df569c", "#246fa3"][i + 1]}
              />
              <circle cx={i * 12} cy="-13" r="11" fill="#ffdc9a" />
              <path d="M-31 15L-10 -4L12 20L31 0V35H-31Z" fill="#141335" />
            </g>
          ))}
        </g>
      );
  }
}
export default function Scene({ theme }: { theme: Theme }) {
  const game = theme in backgrounds ? backgrounds[theme as keyof typeof backgrounds] : (theme as GameId);
  return (
    <div
      className="portfolio-scene"
      aria-hidden="true"
      onPointerMove={(e) => {
        const el = e.currentTarget,
          b = el.getBoundingClientRect();
        el.style.setProperty("--mx", ((e.clientX - b.left) / b.width - 0.5) * 32 + "px");
        el.style.setProperty("--my", ((e.clientY - b.top) / b.height - 0.5) * 18 + "px");
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--mx");
        e.currentTarget.style.removeProperty("--my");
      }}
    >
      <GameArt game={game} seed={theme.length * 7}>
        {subject(theme)}
      </GameArt>
    </div>
  );
}
