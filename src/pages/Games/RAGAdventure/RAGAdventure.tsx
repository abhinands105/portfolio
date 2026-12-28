import { FileSearch, Search } from "lucide-react";
import { useMemo, useState } from "react";
import "./RAGAdventure.css";

type Mission = {
  title: string;
  query: string;
  context: { id: string; source: string; text: string; relevant: boolean }[];
  answer: string;
  insight: string;
};

const missions: Mission[] = [
  {
    title: "The Vanishing Field Notes",
    query: "Which storage policy keeps research notes available after a project ends?",
    context: [
      {
        id: "A",
        source: "Research handbook · §4",
        text: "Archive final field notes for seven years in the shared knowledge vault.",
        relevant: true,
      },
      {
        id: "B",
        source: "UI style guide · §2",
        text: "Use a 12 px radius for input fields and buttons.",
        relevant: false,
      },
      {
        id: "C",
        source: "Onboarding FAQ",
        text: "New teammates receive workspace access on their first day.",
        relevant: false,
      },
    ],
    answer: "Archive final field notes in the shared knowledge vault for seven years.",
    insight: "Strong retrieval grounds an answer in the most relevant source instead of guessing.",
  },
  {
    title: "Signal from the Support Queue",
    query: "What should happen before escalating a payment dispute?",
    context: [
      {
        id: "A",
        source: "Incident guide · §7",
        text: "Escalate incidents only after recording timestamps, account ID, and the customer’s stated issue.",
        relevant: true,
      },
      {
        id: "B",
        source: "Release notes · v3.2",
        text: "The dashboard now supports compact table rows.",
        relevant: false,
      },
      {
        id: "C",
        source: "Team directory",
        text: "The billing team works across three time zones.",
        relevant: false,
      },
    ],
    answer: "Record timestamps, the account ID, and the customer’s stated issue before escalating.",
    insight: "Evidence-first responses make support workflows traceable and reliable.",
  },
  {
    title: "The Model Observatory",
    query: "Which metric signals that classification predictions have become less trustworthy?",
    context: [
      {
        id: "A",
        source: "Monitoring playbook · §3",
        text: "Investigate when precision drops below the established baseline for two consecutive checks.",
        relevant: true,
      },
      {
        id: "B",
        source: "Data catalog",
        text: "Images are stored in monthly partitions by capture date.",
        relevant: false,
      },
      {
        id: "C",
        source: "Design system",
        text: "Charts should use accessible color contrast.",
        relevant: false,
      },
    ],
    answer: "A precision drop below the established baseline for two consecutive checks.",
    insight: "RAG pairs a targeted query with the right piece of knowledge to reduce hallucinations.",
  },
];

export default function RAGAdventure() {
  const [missionIndex, setMissionIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const mission = missions[missionIndex];
  const correct = selected === mission?.context.find((item) => item.relevant)?.id;
  const progress = useMemo(
    () => ((missionIndex + (checked ? 1 : 0)) / missions.length) * 100,
    [missionIndex, checked],
  );

  const nextMission = () => {
    if (correct) setScore((value) => value + 1);
    if (missionIndex === missions.length - 1) {
      setMissionIndex(missions.length);
      return;
    }
    setMissionIndex((value) => value + 1);
    setSelected(null);
    setChecked(false);
  };

  const restart = () => {
    setMissionIndex(0);
    setSelected(null);
    setChecked(false);
    setScore(0);
  };

  if (missionIndex === missions.length) {
    return (
      <section className="rag-adventure rag-complete glass neon-border">
        <span className="rag-kicker">MISSION COMPLETE</span>
        <div className="rag-trophy">✦</div>
        <h1>Knowledge Vault Secured</h1>
        <p>
          You retrieved the right evidence in {score} of {missions.length} missions.
        </p>
        <button className="rag-primary" onClick={restart}>
          Play again <span>↻</span>
        </button>
      </section>
    );
  }

  return (
    <section className="rag-adventure">
      <header className="rag-header">
        <div>
          <span className="rag-kicker">
            RAG ADVENTURE · MISSION {missionIndex + 1}/{missions.length}
          </span>
          <h1>{mission.title}</h1>
        </div>
        <div className="rag-score">
          <span>Evidence found</span>
          <strong>{score}</strong>
        </div>
      </header>
      <div className="rag-progress" aria-label="Mission progress">
        <span style={{ width: `${progress}%` }} />
      </div>

      <div className="rag-query glass neon-border">
        <span className="rag-query-icon">
          <Search />
        </span>
        <div>
          <span>RETRIEVAL QUERY</span>
          <p>{mission.query}</p>
        </div>
      </div>

      <div className="rag-instructions">
        <span>01</span>
        <p>Search the knowledge vault. Choose the source that directly supports a trustworthy answer.</p>
      </div>
      <div className="rag-sources">
        {mission.context.map((item) => {
          const isSelected = selected === item.id;
          const resultClass = checked
            ? item.relevant
              ? " is-correct"
              : isSelected
                ? " is-incorrect"
                : ""
            : "";
          return (
            <button
              aria-pressed={isSelected}
              key={item.id}
              className={`rag-source ${isSelected ? " is-selected" : ""}${resultClass}`}
              onClick={() => !checked && setSelected(item.id)}
            >
              <span className="rag-source-id">{item.id}</span>
              <span className="rag-source-copy">
                <small>
                  <FileSearch size={15} /> {item.source}
                </small>
                {item.text}
              </span>
              {checked && item.relevant && <span className="rag-check">✓</span>}
            </button>
          );
        })}
      </div>

      {!checked ? (
        <button className="rag-primary" disabled={!selected} onClick={() => setChecked(true)}>
          Retrieve evidence <span>→</span>
        </button>
      ) : (
        <div className={`rag-result ${correct ? "success" : "retry"}`}>
          <div>
            <strong>{correct ? "Evidence retrieved" : "Signal mismatch"}</strong>
            <p>
              {correct
                ? mission.answer
                : `The strongest evidence was Source ${mission.context.find((item) => item.relevant)?.id}. ${mission.answer}`}
            </p>
            <small>{mission.insight}</small>
          </div>
          <button className="rag-primary" onClick={nextMission}>
            {missionIndex === missions.length - 1 ? "Finish adventure" : "Next mission"} <span>→</span>
          </button>
        </div>
      )}
    </section>
  );
}
