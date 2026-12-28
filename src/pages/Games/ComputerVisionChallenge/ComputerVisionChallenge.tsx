import { VisionScene } from "../components/VisionScene";
import { useState } from "react";
import "./ComputerVisionChallenge.css";

const cases = [
  {
    title: "Crosswalk at Dusk",
    prompt:
      "A vision model is detecting pedestrians at a low-light intersection. What makes this sample most valuable?",
    answers: [
      "It contains a rare low-light scene with pedestrians",
      "It uses a larger image resolution",
      "It has only one object class",
    ],
    correct: 0,
    note: "Edge cases such as low light improve a model where it is most likely to fail.",
  },
  {
    title: "The Similar Silhouette",
    prompt:
      "The model labels a bicycle as a motorcycle. Which improvement most directly addresses this?",
    answers: [
      "Train only on motorcycles",
      "Add diverse, well-labeled bicycle and motorcycle examples",
      "Remove all images with shadows",
    ],
    correct: 1,
    note: "Confusable classes need representative examples for each class and environment.",
  },
  {
    title: "False Alarm Signal",
    prompt: "A detector identifies a red backpack as a stop sign. What should you inspect first?",
    answers: [
      "The model's font selection",
      "Whether images are square",
      "Similar red, high-contrast shapes in the training data",
    ],
    correct: 2,
    note: "Visual similarity in color and shape often explains a false positive.",
  },
];

export default function ComputerVisionChallenge() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const item = cases[index];
  const correct = selected === item?.correct;
  const next = () => {
    if (correct) setScore((s) => s + 1);
    if (index === cases.length - 1) {
      setIndex(cases.length);
      return;
    }
    setIndex((v) => v + 1);
    setSelected(null);
    setChecked(false);
  };
  if (index === cases.length)
    return (
      <div className="cv-game cv-end glass neon-border">
        <span>ANALYSIS COMPLETE</span>
        <h1>Vision calibrated.</h1>
        <div className="cv-orb">◉</div>
        <p>
          You solved {score} of {cases.length} computer-vision cases.
        </p>
        <button
          onClick={() => {
            setIndex(0);
            setSelected(null);
            setChecked(false);
            setScore(0);
          }}
        >
          Run another scan ↻
        </button>
      </div>
    );
  return (
    <div className="cv-game">
      <header>
        <div>
          <span>
            COMPUTER VISION CHALLENGE · CASE {index + 1}/{cases.length}
          </span>
          <h1>{item.title}</h1>
        </div>
        <strong>
          {score} <small>correct</small>
        </strong>
      </header>
      <div className="cv-meter">
        <i style={{ width: `${((index + (checked ? 1 : 0)) / cases.length) * 100}%` }} />
      </div>
      <section className="cv-scene glass neon-border">
        <VisionScene scene={index} />
        <div className="cv-overlay">
          <span>LIVE FEED</span>
          <em>OBJECT DETECTION</em>
        </div>
      </section>
      <section className="cv-question">
        <span>DIAGNOSTIC</span>
        <h2>{item.prompt}</h2>
        <div>
          {item.answers.map((answer, i) => (
            <button
              key={answer}
              disabled={checked}
              className={`${selected === i ? "selected" : ""} ${checked && i === item.correct ? "right" : ""} ${checked && selected === i && i !== item.correct ? "wrong" : ""}`}
              onClick={() => setSelected(i)}
            >
              <b>{String.fromCharCode(65 + i)}</b>
              {answer}
              {checked && i === item.correct && <i>✓</i>}
            </button>
          ))}
        </div>
      </section>
      {!checked ? (
        <button className="cv-action" disabled={selected === null} onClick={() => setChecked(true)}>
          Analyze frame →
        </button>
      ) : (
        <div className={`cv-feedback ${correct ? "good" : "bad"}`}>
          <div>
            <b>{correct ? "Correct diagnosis" : "Try this insight"}</b>
            <p>{item.note}</p>
          </div>
          <button className="cv-action" onClick={next}>
            {index === cases.length - 1 ? "Finish scan" : "Next case →"}
          </button>
        </div>
      )}
    </div>
  );
}
