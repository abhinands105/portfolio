import { useId, useRef, useState, type PointerEvent } from "react";
import { Backpack, Bike, PersonStanding } from "lucide-react";
import { Drone } from "./GameArt";

type Box = { x: number; y: number; width: number; height: number };
const target = { x: 339, y: 69, width: 134, height: 36 };
const vehicle = { x: 112, y: 157, width: 146, height: 65 };

export function overlap(a: Box, b: Box) {
  const w = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
  const h = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
  return (w * h) / (a.width * a.height + b.width * b.height - w * h);
}

export function VisionScene({ scene = 3, box }: { scene?: number; box?: Box }) {
  const id = useId();
  return (
    <svg
      className="vision-frame"
      viewBox="0 0 640 300"
      role="img"
      aria-label={
        [
          "Pedestrians at dusk",
          "Bicycle and motorcycle",
          "Red backpack beside a stop sign",
          "Drone above a car",
        ][scene]
      }
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#161742" />
          <stop offset=".36" stopColor="#8750cc" />
          <stop offset=".65" stopColor="#ffa083" />
        </linearGradient>
      </defs>
      <rect width="640" height="300" fill={"url(#" + id + ")"} />
      <circle cx="281" cy="130" r="49" fill="#ffbd9c" />
      {Array.from({ length: 27 }, (_, i) => {
        const h = 24 + ((i * 53) % 78) + Math.abs(i - 13) * 3;
        return (
          <g key={i} transform={`translate(${i * 24} ${192 - h})`}>
            <rect width="26" height={h} fill={i % 2 ? "#302555" : "#1b1942"} />
            {Array.from({ length: Math.floor(h / 9) }, (_, j) => (
              <path
                key={j}
                d={"M4 " + (6 + j * 9) + "h17"}
                stroke={(i + j) % 3 ? "#8283ff" : "#ffad99"}
                strokeDasharray="4 3"
                opacity={((i * j) % 7) / 8}
              />
            ))}
          </g>
        );
      })}
      <path d="M0 185H640V300H0Z" fill="#101128" />
      <path d="M0 295L235 185H405L640 295" fill="#252146" stroke="#7c86ff" strokeWidth="3" />
      {Array.from({ length: 11 }, (_, i) => (
        <path key={i} d={`M${168 + i * 28} 225h18l${(i - 4) * 9} 45h-26Z`} fill="#b1a9dc" opacity=".5" />
      ))}
      {scene === 0 &&
        [211, 350, 405].map((x, i) => (
          <g key={x}>
            <rect x={x} y={119 + 14 * i} width="64" height="115" stroke="#3ffadb" fill="#38f9e111" />
            <PersonStanding x={x - 26} y={119 + 14 * i} width={115} height={115} color="#c5f9ff" />
          </g>
        ))}
      {scene === 1 && (
        <>
          <Bike x="130" y="107" width="145" height="145" color="#61f6ff" strokeWidth="1.3" />
          <g fill="#16142e" stroke="#ff95ce" strokeWidth="8">
            <circle cx="370" cy="214" r="30" />
            <circle cx="489" cy="214" r="30" />
            <path
              d="M370 214L406 168H468L438 214Z M489 214L451 141H432M410 170L347 151"
              fill="#912978"
            />
          </g>
        </>
      )}
      {scene === 2 && (
        <>
          <Backpack x="164" y="131" width="112" height="112" fill="#e82d59" color="#ffb1ad" />
          <path d="M440 143V240" stroke="#bbb" strokeWidth="8" />
          <path
            d="M420 65h40l30 30v40l-30 30h-40l-30-30V95Z"
            fill="#e3314a"
            stroke="white"
            strokeWidth="4"
          />
          <text x="440" y="124" textAnchor="middle" fill="white" fontSize="25" fontWeight="bold">
            STOP
          </text>
        </>
      )}
      {scene === 3 && (
        <>
          <g transform="translate(406 89) scale(.7)">
            <Drone />
          </g>
          <path
            d="M112 210V186L147 179L169 157H222L242 180L258 186V210Z"
            fill="#417be9"
            stroke="#92f8ff"
            strokeWidth="2"
          />
          <path d="M159 179L175 162H217L231 179Z" fill="#141638" />
          {[146, 227].map((x) => (
            <circle key={x} cx={x} cy="208" r="14" fill="#0d102a" stroke="#68d9ff" strokeWidth="3" />
          ))}
        </>
      )}
      {box && <rect {...box} stroke="#60ffdb" strokeWidth="2" fill="#68ffda24" />}
    </svg>
  );
}

export function Detection() {
  const [box, setBox] = useState<Box>();
  const start = useRef<{ x: number; y: number } | null>(null);
  function point(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: 640 * Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      y: 300 * Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
    };
  }
  function draw(e: PointerEvent<HTMLDivElement>) {
    if (!start.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const a = start.current,
      b = point(e);
    setBox({
      x: Math.min(a.x, b.x),
      y: Math.min(a.y, b.y),
      width: Math.abs(a.x - b.x),
      height: Math.abs(a.y - b.y),
    });
  }
  const score = box ? Math.round(overlap(box, target) * 100) : 0;
  return (
    <div>
      <p className="eng-hint">Drag a tight box around the purple drone. Aim for at least 75% overlap.</p>
      <div
        className="detection-view"
        onPointerDown={(e) => {
          if (!e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = point(e);
          setBox(undefined);
        }}
        onPointerMove={draw}
        onPointerUp={(e) => {
          if (e.isPrimary) {
            draw(e);
            start.current = null;
          }
        }}
        onPointerCancel={() => {
          start.current = null;
          setBox(undefined);
        }}
      >
        <VisionScene box={box} />
      </div>
      <div className="box-tools">
        <button onClick={() => setBox(vehicle)}>Box car</button>
        <button onClick={() => setBox(target)}>Reveal drone box</button>
        <button onClick={() => setBox(undefined)}>Clear</button>
      </div>
      <div className="eng-result" role="status">
        <b>{box ? score + "% IoU" : "Waiting for a box"}</b>
        <span>
          {score >= 75
            ? "Target locked."
            : box
              ? "Try matching all four edges of the drone."
              : "IoU divides the overlapping area by the combined area."}
        </span>
      </div>
    </div>
  );
}
