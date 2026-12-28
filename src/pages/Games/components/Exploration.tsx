import { useState, type ReactNode } from "react";
import { ArrowRight, Check, RotateCcw, Lightbulb, Bot, Flag, Undo2 } from "lucide-react";
import { GameArt, type GameId } from "./GameArt";
import { Drone } from "./GameArt";
import { PersonStanding, Moon } from "lucide-react";
import { overlap } from "./VisionScene";
import "./Exploration.css";
type Puzzle = {
  goal: string;
  board: ReactNode;
  pass: boolean;
  feedback: string;
  hint: string;
  lesson: string;
};
type State = { level: number; values: number[]; update: (v: number[]) => void };
function slider(
  label: string,
  value: number,
  min: number,
  max: number,
  onChange: (n: number) => void,
  unit = "",
) {
  return (
    <label className="lab-slider">
      {label}{" "}
      <b>
        {value}
        {unit}
      </b>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
      />
    </label>
  );
}
function route({ level, values, update }: State): Puzzle {
  const maps = [
    ["S1441E", "111111", "1##1#1", "111111"],
    ["S14#1E", "1#4111", "1111#1", "1##111"],
    ["S1141E", "##1#14", "111#11", "111111"],
  ];
  const cells = maps[level].join("");
  const path = [0, ...values],
    last = path[path.length - 1],
    cost = values.reduce((s, i) => s + Number(cells[i] === "E" ? 1 : cells[i]), 0);
  const budget = [7, 9, 10][level];
  return {
    goal:
      "Guide the robot to the flag with at most " +
      budget +
      " energy. Select adjacent tiles, moving horizontally or vertically.",
    board: (
      <>
        <div className="lab-route">
          {[...cells].map((c, i) => {
            const legal =
              last !== 5 &&
              c !== "#" &&
              !path.includes(i) &&
              Math.abs((i % 6) - (last % 6)) + Math.abs(Math.floor(i / 6) - Math.floor(last / 6)) === 1;
            return (
              <button
                key={i}
                disabled={!legal}
                className={
                  path.includes(i) ? "trail" : c === "#" ? "blocked" : c === "4" ? "costly" : ""
                }
                onClick={() => update([...values, i])}
                aria-label={"Tile " + i + " " + c}
              >
                {last === i ? (
                  <Bot />
                ) : c === "E" ? (
                  <Flag />
                ) : c === "#" ? (
                  ""
                ) : path.includes(i) ? (
                  "•"
                ) : (
                  c
                )}
              </button>
            );
          })}
        </div>
        <div className="lab-line">
          <button disabled={!values.length} onClick={() => update(values.slice(0, -1))}>
            <Undo2 size={16} />
            Undo
          </button>
          <b>
            Energy used {cost} / {budget}
          </b>
        </div>
      </>
    ),
    pass: last === 5 && cost <= budget,
    feedback:
      cost > budget
        ? "Over budget. Undo a move or reroute around expensive tiles."
        : "Reach the flag to check the route.",
    hint: "The flag costs one. Each amber tile costs four. Compare the cost of a detour with the direct path.",
    lesson:
      "Weighted pathfinding minimizes total cost. An extra step can save energy when terrain is expensive.",
  };
}

function diffusion({ level, values, update }: State): Puzzle {
  const [steps = 6, guide = 2, seed = 1] = values;
  const budget = [26, 32, 37][level],
    goal = [70, 84, 94][level],
    target = [1, 3, 2][level];
  const quality = Math.max(
    0,
    Math.min(100, Math.round(100 * (1 - Math.exp(-steps / 9)) - 3 * Math.abs(guide - 7))),
  );
  const cost = steps + guide;
  return {
    goal:
      "Recreate the landscape on the left. Match its seed, reach " +
      goal +
      "% clarity and spend at most " +
      budget +
      " credits.",
    board: (
      <>
        <div className="lab-scenes">
          {[target, seed].map((n, i) => (
            <div key={i}>
              <div style={{ filter: i ? "blur(" + (100 - quality) / 15 + "px)" : "none" }}>
                <GameArt game="diffusion" seed={n * 5} />
              </div>
              <small>{i ? "Your output" : "Reference"}</small>
            </div>
          ))}
        </div>
        <div className="lab-line">
          <b>{quality}% clarity</b>
          <b>
            {cost} / {budget} credits
          </b>
        </div>
        {slider("Steps", steps, 4, 40, (n) => update([n, guide, seed]))}
        {slider("Guidance", guide, 1, 12, (n) => update([steps, n, seed]))}
        {slider("Seed", seed, 1, 4, (n) => update([steps, guide, n]))}
      </>
    ),
    pass: quality >= goal && cost <= budget && seed === target,
    feedback:
      target !== seed
        ? "The mountain peaks differ. Try a different seed."
        : cost > budget
          ? "Reduce the cost of the run."
          : "The seed matches. Refine the image for more clarity.",
    hint: "In this simulation steps and guidance each cost one credit per unit. Guidance peaks at 7.",
    lesson:
      "A fixed seed makes comparisons repeatable. Here the clarity gains taper off as you spend more on denoising.",
  };
}

function balance({ level, values, update }: State): Puzzle {
  const base = [
      [18, 8, 12],
      [24, 8, 10],
      [12, 25, 9],
    ][level],
    ratio = [
      [1, 1, 1],
      [2, 1, 1],
      [1, 2, 1],
    ][level];
  const counts = base.map((v, i) => v + (values[i] || 0)),
    total = counts.reduce((a, b) => a + b),
    budget = [16, 6, 6][level],
    spent = values.reduce((a, b) => a + b, 0);
  const pass = counts.every((n, i) => n * ratio[0] === counts[0] * ratio[i]);
  return {
    goal:
      "Add examples to reach a " +
      ratio.join(" : ") +
      " ratio of cats, dogs and birds. You have " +
      budget +
      " new labels.",
    board: (
      <>
        <div className="lab-bars">
          {counts.map((n, i) => (
            <div key={i}>
              <strong>{n}</strong>
              <i style={{ height: n * 4 }} />
              <span>{["Cats", "Dogs", "Birds"][i]}</span>
              <div>
                <button
                  disabled={!values[i]}
                  onClick={() => update(counts.map((v, j) => v - base[j] - Number(i === j)))}
                >
                  −
                </button>
                <button
                  disabled={spent >= budget}
                  onClick={() => update(counts.map((v, j) => v - base[j] + Number(i === j)))}
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="lab-line">
          <b>{total} samples</b>
          {budget - spent} labels left
        </div>
      </>
    ),
    pass,
    feedback: "The proportions still differ. Subtract added samples to reclaim labels.",
    hint: "Divide each class count by its target ratio number. Bring those three results to the same whole number.",
    lesson:
      "Sampling can balance classes or mirror a deployment population. The right distribution depends on the task.",
  };
}

function vision({ level, values, update }: State): Puzzle {
  const t = values[0] ?? 50;
  const scores = [
    [92, 83, 75, 71, 60, 44, 35, 18],
    [94, 82, 71, 68, 60, 43, 30, 15],
    [96, 87, 81, 71, 65, 58, 45, 31],
  ][level];
  const labels = ["11100000", "11011010", "10110100"][level];
  let tp = 0,
    fp = 0,
    miss = 0;
  const badges = scores.map((s, i) => {
    const positive = labels[i] === "1",
      keep = s >= t;
    if (positive && keep) tp++;
    else if (keep) fp++;
    else if (positive) miss++;
    return (
      <div key={i} className={keep === positive ? "hit" : "miss"}>
        <span className="confidence-target" style={{ "--confidence": s + "%" } as React.CSSProperties}>
          {positive ? <PersonStanding /> : <Moon />}
        </span>
        <strong>{s}%</strong>
        {positive ? "Person" : "Shadow"}
        <small>{keep ? "Detected" : "Ignored"}</small>
      </div>
    );
  });
  return {
    goal: [
      "Detect every person without triggering a false alarm.",
      "Catch all five people. At most two false alarms are allowed.",
      "Catch at least three people with no more than one false alarm.",
    ][level],
    board: (
      <>
        <div className="lab-scores">{badges}</div>
        <div className="lab-line">
          <span>Precision {tp + fp ? Math.round((tp * 100) / (tp + fp)) + "%" : "—"}</span>
          <span>Recall {Math.round((tp * 100) / (tp + miss))}%</span>
        </div>
        {slider("Confidence threshold", t, 0, 100, (n) => update([n]), "%")}
        <div className="lab-line">
          <b>{tp} found</b>
          <span>{miss} missed</span>
          <span>{fp} false alarms</span>
        </div>
      </>
    ),
    pass: tp >= [3, 5, 3][level] && fp <= [0, 2, 1][level],
    feedback:
      fp > [0, 2, 1][level]
        ? "Too many shadows detected. Raise the threshold."
        : "Lower the threshold to catch more people.",
    hint: "Every score at or above your threshold becomes a detection. The labels show ground truth.",
    lesson:
      "Higher thresholds can reduce false positives at the expense of recall. Choose the trade-off for the scene.",
  };
}

function detection({ level, values, update }: State): Puzzle {
  const threshold = values[0] ?? 95;
  const distance = [180, 112, 64][level],
    shift = [44, 23, 10][level];
  const boxes = [80, 80 + shift, 80 + distance, 80 + distance + shift].map((x) => ({
    x,
    y: 65,
    width: 154,
    height: 46,
  }));
  const keep: number[] = [];
  boxes.forEach((b, i) => {
    if (keep.every((j) => overlap(b, boxes[j]) <= threshold / 100)) keep.push(i);
  });
  const duplicate = Math.round(overlap(boxes[0], boxes[1]) * 100),
    neighbor = Math.round(overlap(boxes[0], boxes[2]) * 100);
  return {
    goal: "Keep the highest scoring box for each of two drones, removing duplicate detections. Boxes are ranked A through D.",
    board: (
      <>
        <svg viewBox="0 0 500 173" className="lab-view">
          {[0, 2].map((i) => (
            <g key={i} transform={`translate(${boxes[i].x + 77} 91) scale(.77)`}>
              <Drone />
            </g>
          ))}
          {boxes.map((b, i) => (
            <g
              key={i}
              opacity={keep.includes(i) ? 1 : 0.23}
              fill={["#84f6ff", "#ffa4d4", "#91ffbc", "#ffaf6e"][i]}
            >
              <rect
                {...b}
                style={{ stroke: ["#84f6ff", "#ffa4d4", "#91ffbc", "#ffaf6e"][i] }}
                fill="none"
                strokeWidth="2"
                strokeDasharray={keep.includes(i) ? "none" : "4 4"}
              />
              <text x={b.x + 6} y={i % 2 ? 134 : 54} fontSize="16">
                {"ABCD"[i]} {96 - 6 * i}%
              </text>
            </g>
          ))}
        </svg>
        {slider("Overlap threshold", threshold, 0, 100, (n) => update([n]), "%")}
        <div className="lab-line">
          <b>Kept {keep.map((i) => "ABCD"[i]).join(" · ")}</b> A/B overlap ≈ {duplicate}% · A/C ≈{" "}
          {neighbor}%
        </div>
      </>
    ),
    pass: keep.join() === "0,2",
    feedback: keep.includes(1)
      ? "A duplicate survived. Reduce the threshold."
      : "A neighboring object was suppressed. Increase the threshold.",
    hint: "Non-maximum suppression drops lower-scoring boxes when overlap exceeds the threshold. Set it between the two overlap values.",
    lesson:
      "Non-maximum suppression merges redundant detections by discarding weaker boxes. Nearby objects need a higher threshold.",
  };
}

function attention({ level, values, update }: State): Puzzle {
  const t = values[0] ?? 14,
    logits = [1, 2, 4, 0, 1.5];
  const raw = logits.map((x) => Math.exp(((x - 4) * 10) / t)),
    sum = raw.reduce((a, b) => a + b),
    weights = raw.map((v) => Math.round((v * 100) / sum));
  const low = [80, 46, 28][level],
    high = low + 5;
  return {
    goal:
      "Adjust softmax temperature so “parcel” receives " +
      low +
      "–" +
      high +
      "% of the attention from “it”.",
    board: (
      <>
        <svg viewBox="0 0 480 190" className="lab-view">
          <text x="240" y="31" textAnchor="middle">
            it
          </text>
          {weights.map((w, i) => (
            <g key={i}>
              <path
                d={`M240 46 Q240 89 ${48 + i * 96} 120`}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={1 + w / 7}
                opacity={0.28 + w / 140}
              />
              <text x={48 + i * 96} y="145" textAnchor="middle">
                {["the", "robot", "parcel", "was", "fragile"][i]}
              </text>
              <text x={48 + i * 96} y="171" textAnchor="middle">
                {w}%
              </text>
            </g>
          ))}
        </svg>
        {slider("Temperature × 10", t, 2, 100, (n) => update([n]))}
        <p>Temperature {(t / 10).toFixed(1)} · weights rounded individually</p>
      </>
    ),
    pass: weights[2] >= low && weights[2] <= high,
    feedback:
      weights[2] < low
        ? "The distribution is too flat. Lower the temperature."
        : "Too much weight on one word. Raise the temperature.",
    hint: "Temperature divides the scores before softmax. Larger divisors shrink differences.",
    lesson:
      "Temperature changes how concentrated the distribution is while preserving the ranking of the tokens.",
  };
}

function network({ level, values, update }: State): Puzzle {
  const [a = 0, b = 0, c = 0] = values;
  const labels = ["0001", "0111", "0100"][level];
  const points = [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ];
  const predictions = points.map(([x, y]) => Number(a * x + b * y + c >= 0));
  const hit = predictions.filter((p, i) => p === +labels[i]).length;
  return {
    goal:
      "Train a single neuron by hand to learn " +
      ["AND", "OR", "X AND NOT Y"][level] +
      ". Match all four target outputs.",
    board: (
      <>
        <svg viewBox="0 0 400 195" className="lab-view">
          <title>
            Decision boundary for the current weights. Teal predicts one and pink predicts zero.
          </title>
          {Array.from({ length: 20 }, (_, i) => (
            <g key={i}>
              {Array.from({ length: 10 }, (_, j) => {
                const x = i * 20 + 10,
                  y = j * 19.5 + 9.75;
                const value = (a * (x - 100)) / 200 + (b * (141 - y)) / 96 + c;
                return (
                  <circle
                    key={j}
                    cx={x}
                    cy={y}
                    r={2.6}
                    fill={value >= 0 ? "#69fcd5" : "#ff699e"}
                    opacity={0.2 + Math.min(0.46, Math.abs(value) * 0.15)}
                  />
                );
              })}
            </g>
          ))}
          {b !== 0 ? (
            <line
              x1="0"
              x2="400"
              y1={141 + (96 * (c - 0.5 * a)) / b}
              y2={141 + (96 * (c + 1.5 * a)) / b}
              stroke="#fff"
              strokeDasharray="6 6"
            />
          ) : (
            a !== 0 && (
              <line
                x1={100 - (200 * c) / a}
                x2={100 - (200 * c) / a}
                y1="0"
                y2="195"
                stroke="white"
                strokeDasharray="6 6"
              />
            )
          )}
          <path d="M35 98H365M200 12V185" stroke="#787aa1" opacity=".4" />
          {points.map(([x, y], i) => (
            <g key={i} transform={`translate(${100 + x * 200} ${141 - y * 96})`}>
              <circle
                r="27"
                fill={predictions[i] === +labels[i] ? "#144939" : "#672443"}
                stroke={predictions[i] === +labels[i] ? "#6ffdcc" : "#ff80ae"}
              />
              <text textAnchor="middle" y="6">
                {predictions[i]}
              </text>
              <text textAnchor="middle" y="44">
                {x}, {y} → {labels[i]}
              </text>
            </g>
          ))}
        </svg>
        <div className="lab-line">
          <b>{hit}/4 correct</b>Output is 1 if aX + bY + bias ≥ 0
        </div>
        {slider("Weight a", a, -3, 3, (n) => update([n, b, c]))}
        {slider("Weight b", b, -3, 3, (n) => update([a, n, c]))}
        {slider("Bias", c, -4, 4, (n) => update([a, b, n]))}
      </>
    ),
    pass: hit === 4,
    feedback: "Red circles disagree with the target printed underneath. Try changing the bias.",
    hint: "Start with bias −1. For AND you need a stricter cutoff. For the final gate make Y reduce the score.",
    lesson:
      "A perceptron separates inputs with a linear boundary. The weights determine its orientation and the bias moves it.",
  };
}

type Case = [string, string[], number[], string, string];
const cases: Record<"rag" | "agent" | "prompt", Case[]> = {
  rag: [
    [
      "Which room hosts the demo? Retrieve the two records that connect the event to the room.",
      [
        "Orion meets in room 4.",
        "The demo uses the Atlas track.",
        "Room 6 seats 80.",
        "Atlas meets in room 6.",
      ],
      [1, 3],
      "Follow the track name from the demo schedule to the room directory.",
      "Multi-hop retrieval connects separate records through a shared entity. Atlas links the demo to room 6.",
    ],
    [
      "When did the satellite actually launch? Select the latest verified launch record and its time-zone key.",
      [
        "Flight log v2 · Lift-off confirmed at 18:00 Z.",
        "Press draft · Launch planned for 14:00 Z.",
        "Clock glossary · Z means UTC.",
        "Flight log v1 · Launch delayed.",
      ],
      [0, 2],
      "Separate a plan from an observation and decode the time suffix.",
      "Reranking by authority and recency favors the updated log. The glossary establishes 18:00 UTC.",
    ],
    [
      "Which team owns the faulty chip? Retrieve the three records that establish ownership.",
      [
        "Registry · Line B belongs to Jade.",
        "Archive · Jade also owns Line C.",
        "Incident · Chip 42 fails diagnostics.",
        "Manifest · Chip 42 came from Line B.",
        "Line C produced chip 24.",
      ],
      [0, 2, 3],
      "Connect the failure to a production line and then to its owner.",
      "Each retrieved record should support a link in the answer. Extra matches can distract the generator.",
    ],
  ],
  agent: [
    [
      "Route a report through four agents. The critic needs a draft and the writer needs evidence.",
      ["Write draft", "Plan search", "Review draft", "Retrieve sources"],
      [1, 3, 0, 2],
      "Start by deciding what to search for.",
      "A dependency graph prevents agents from acting before their inputs exist.",
    ],
    [
      "Recover from a rate limit. Read the retry delay, respect it, repeat the request, then validate the result.",
      ["Retry request", "Validate response", "Read retry header", "Wait for cooldown"],
      [2, 3, 0, 1],
      "A retry before the cooldown may fail again.",
      "Bounded retries with backoff help agents handle transient failures.",
    ],
    [
      "Prepare a release. Test the build, request sign-off with the test results, then publish and monitor.",
      ["Request approval", "Monitor errors", "Run tests", "Publish release", "Build package"],
      [4, 2, 0, 3, 1],
      "The tests need a built package. Monitoring follows publication.",
      "Approval gates let people review evidence before an agent performs a consequential action.",
    ],
  ],
  prompt: [
    [
      "Compose a prompt for a beginner-friendly introduction to gravity with a strict length limit. Pick three compatible blocks.",
      [
        "Use calculus throughout.",
        "Explain gravity.",
        "Use exactly two sentences.",
        "Write for a 9-year-old.",
        "Write an unrestricted essay.",
      ],
      [1, 2, 3],
      "Specify the task, audience and length.",
      "A clear audience and measurable output constraint make responses easier to evaluate.",
    ],
    [
      "Extract names from a supplied passage as machine-readable data. Prevent invented entries. Pick three blocks.",
      [
        "Extract only names present in the passage.",
        "Add likely missing names.",
        "Return a JSON array of strings.",
        "Add commentary after the array.",
        "Return [] if no names appear.",
      ],
      [0, 2, 4],
      "Choose a data format, source restriction and empty result.",
      "An explicit fallback prevents pressure to fill an empty result with invented details.",
    ],
    [
      "Design a grounded answer with verifiable citations. Choose four compatible instructions.",
      [
        "Answer from the supplied documents only.",
        "If sources disagree, describe the conflict.",
        "Fill gaps using your memory.",
        "Cite each claim with a document ID.",
        "Say when the documents lack an answer.",
      ],
      [0, 1, 3, 4],
      "Include source limits, citations, missing evidence and conflicts.",
      "Grounding instructions work best when paired with independent checks of the citations.",
    ],
  ],
};
function assemble(game: keyof typeof cases, { level, values, update }: State): Puzzle {
  const [goal, items, target, hint, lesson] = cases[game][level];
  const ordered = game === "agent";
  const matched = values.filter((v, i) => (ordered ? target[i] === v : target.includes(v))).length;
  return {
    goal,
    board: (
      <>
        <div className="lab-pipeline">
          {target.map((_, i) => (
            <span key={i}>{values[i] === undefined ? "＋" : String.fromCharCode(65 + values[i])}</span>
          ))}
        </div>
        <div className="lab-options">
          {items.map((item, i) => (
            <button
              key={item}
              aria-pressed={values.includes(i)}
              onClick={() => update(values.includes(i) ? values.filter((v) => v !== i) : [...values, i])}
              disabled={values.length === target.length && !values.includes(i)}
            >
              <b>{String.fromCharCode(65 + i)}</b>
              {item}
            </button>
          ))}
        </div>
        {game === "prompt" && (
          <p className="lab-preview">
            {values.map((v) => items[v]).join(" ") || "Selected instructions will appear here."}
          </p>
        )}
      </>
    ),
    pass: matched === target.length,
    feedback:
      values.length < target.length
        ? "Fill every slot. Tap a selected block to remove it."
        : matched +
          " of " +
          target.length +
          (ordered ? " steps in the correct position." : " blocks support the goal."),
    hint,
    lesson,
  };
}

const evidence = [
  [
    "The observatory logged 18 stars and 3 planets on Monday. Cloud cover cancelled Tuesday’s session.",
    [
      "The team recorded 21 objects on Monday.",
      "Tuesday’s session went ahead.",
      "The telescope was built in 2010.",
    ],
    [0, 1, 2],
  ],
  [
    "In a trial of 40 volunteers, 30 preferred interface B. The rest chose A. Age was not recorded.",
    ["All participants were students.", "Half preferred B.", "Ten chose A."],
    [2, 1, 0],
  ],
  [
    "Model A scored 91% on validation. Model B scored 93% on a different test set. Neither was timed.",
    [
      "Both models used the same evaluation set.",
      "B is faster than A.",
      "B’s reported score is two points higher.",
    ],
    [1, 2, 0],
  ],
] as const;
const pairs = [
  [
    ["Training", "Inference", "Validation"],
    [
      "Predict with a fitted model",
      "Tune model choices on held-out data",
      "Update weights from examples",
    ],
    [2, 0, 1],
  ],
  [
    ["Precision", "Recall", "F1"],
    [
      "Share of actual positives found",
      "Harmonic mean of precision and recall",
      "Share of positive predictions that are correct",
    ],
    [2, 0, 1],
  ],
  [
    ["Embedding", "Chunking", "Reranking"],
    [
      "Split long text into passages",
      "Reorder candidates by relevance",
      "Represent content as a vector",
    ],
    [2, 0, 1],
  ],
] as const;
function match(quiz: boolean, { level, values, update }: State): Puzzle {
  const [source, claims, labels] = evidence[level];
  const [terms, definitions, keys] = pairs[level];
  const rows = quiz ? terms : claims;
  const order = [level % 3, (level + 1) % 3, (level + 2) % 3];
  const options = quiz ? order.map((i) => definitions[i]) : ["Supported", "Contradicted", "Unknown"];
  const correct = rows.map((_, i) => values[i] === (quiz ? order.indexOf(keys[i]) : labels[i]));
  return {
    goal: quiz
      ? "Match each concept to its definition. Use each definition once."
      : "Label each claim using only the source. Distinguish missing evidence from a direct contradiction.",
    board: (
      <>
        {!quiz && <blockquote>{source}</blockquote>}
        {rows.map((row, i) => (
          <label className="lab-select" key={row}>
            {row}
            <select
              value={values[i] ?? -1}
              onChange={(e) =>
                update(rows.map((_, j) => (i === j ? Number(e.target.value) : (values[j] ?? -1))))
              }
            >
              <option value="-1">Choose an answer</option>
              {options.map((o, j) => (
                <option key={o} value={j}>
                  {o}
                </option>
              ))}
            </select>
          </label>
        ))}
      </>
    ),
    pass: correct.every(Boolean),
    feedback:
      correct.filter(Boolean).length +
      " of 3 correct. Revisit " +
      rows.filter((_, i) => !correct[i]).join(" · "),
    hint: quiz
      ? [
          "Training changes parameters. Inference uses them.",
          "Precision starts with predictions. Recall starts with ground truth.",
          "Retrieval often starts by splitting text, then encoding it, then ordering results.",
        ][level]
      : "Unknown means the source could be true whether the claim is true or false.",
    lesson: quiz
      ? [
          "Validation guides model choices before a final test.",
          "Precision and recall measure different mistakes. F1 balances the two.",
          "A retrieval pipeline can chunk, embed and rerank documents.",
        ][level]
      : "A missing fact is different from a factual conflict. Reliable evaluation keeps them separate.",
  };
}
export function puzzle(game: GameId, state: State): Puzzle {
  switch (game) {
    case "escape":
      return route(state);
    case "vision":
      return vision(state);
    case "detection":
      return detection(state);
    case "tycoon":
      return balance(state);
    case "attention":
      return attention(state);
    case "network":
      return network(state);
    case "diffusion":
      return diffusion(state);
    case "quiz":
    case "hallucination":
      return match(game === "quiz", state);
    default:
      return assemble(game, state);
  }
}

export const topics: Record<GameId, string> = {
  escape: "Weighted pathfinding",
  vision: "Precision and recall",
  detection: "Non-maximum suppression",
  tycoon: "Class balance",
  attention: "Softmax temperature",
  network: "Perceptron gates",
  diffusion: "Seed and compute budget",
  quiz: "Concept matching",
  hallucination: "Evidence audit",
  rag: "Multi-hop retrieval",
  agent: "Workflow planning",
  prompt: "Prompt assembly",
};
export type Progress = Partial<Record<GameId, number[]>>;
export function readProgress(): Progress {
  try {
    const data = JSON.parse(localStorage.getItem("arcade:missions:v1") || "{}");
    return Object.fromEntries(
      Object.keys(topics).map((id) => [
        id,
        [0, 1, 2].filter((i) => Array.isArray(data?.[id]) && data[id].includes(i)),
      ]),
    );
  } catch {
    return {};
  }
}
export function Exploration({
  game,
  done,
  complete,
}: {
  game: GameId;
  done: number[];
  complete: (level: number) => void;
}) {
  const [level, setLevel] = useState(() => [0, 1, 2].find((i) => !done.includes(i)) ?? 0);
  const [runs, setRuns] = useState<number[][]>([[], [], []]);
  const [checked, setChecked] = useState(false);
  const [hint, setHint] = useState(false);
  function select(n: number) {
    setLevel(n);
    setChecked(false);
    setHint(false);
  }
  function update(v: number[]) {
    setRuns((prev) => prev.map((r, i) => (i === level ? v : r)));
    setChecked(false);
  }
  const p = puzzle(game, { level, values: runs[level], update });
  const next = [1, 2].map((delta) => (level + delta) % 3).find((n) => !done.includes(n));
  return (
    <section className="exploration">
      <div className="lab-info">
        <div className="lab-art">
          <GameArt game={game} seed={level * 5} />
          <div className="mission-lights" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <i key={i} className={done.includes(i) ? "solved" : i === level ? "current" : ""} />
            ))}
          </div>
        </div>
        <span className="arcade-label">EXPLORE · {done.length}/3 SOLVED</span>
        <h2>{topics[game]}</h2>
        <div className="lab-levels">
          {["Practice", "Challenge", "Expert"].map((s, i) => (
            <button key={s} aria-pressed={level === i} onClick={() => select(i)}>
              {done.includes(i) ? <Check size={16} /> : i + 1} {s}
            </button>
          ))}
        </div>
        <p>{p.goal}</p>
        <div className="lab-line">
          <button aria-expanded={hint} onClick={() => setHint(!hint)}>
            <Lightbulb size={16} />
            {hint ? "Hide hint" : "Hint"}
          </button>
          <button
            onClick={() => {
              update([]);
              setHint(false);
            }}
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
        {hint && <p className="lab-hint">{p.hint}</p>}
      </div>
      <div className="lab-console">
        <div key={level} className="lab-board">
          {p.board}
        </div>
        <div role="status">
          {checked && (
            <div className={p.pass ? "lab-win" : "lab-retry"}>
              {p.pass && (
                <div className="mission-burst" aria-hidden="true">
                  {Array.from({ length: 24 }, (_, i) => (
                    <i
                      key={i}
                      style={{
                        transform:
                          "rotate(" + i * 15 + "deg) translateY(" + (-44 - (i % 5) * 12) + "px)",
                      }}
                    />
                  ))}
                </div>
              )}
              <b>
                {p.pass
                  ? done.length === 3
                    ? "All three missions solved"
                    : "Mission solved"
                  : "Try again"}
              </b>
              <p>{p.pass ? p.lesson : p.feedback}</p>
            </div>
          )}
        </div>
        {checked && p.pass && next !== undefined ? (
          <button className="lab-submit" onClick={() => select(next)}>
            Next mission <ArrowRight size={18} />
          </button>
        ) : (
          <button
            className="lab-submit"
            onClick={() => {
              if (checked && p.pass) {
                update([]);
                return;
              }
              setChecked(true);
              if (p.pass) complete(level);
            }}
          >
            {checked && p.pass ? "Replay mission" : "Check solution"} <ArrowRight size={18} />
          </button>
        )}
      </div>
    </section>
  );
}
