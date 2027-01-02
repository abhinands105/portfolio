import { Bot, Layers, Database, Code2, BrainCircuit } from "lucide-react";
import "./HeroStats.css";

const marks = [Bot, Layers, Database, Code2, BrainCircuit];
const stats = [
  {
    label: "AI",
    value: "15+",
    text: "AI Projects",
  },
  {
    label: "GX",
    value: "5+",
    text: "GenAI Apps",
  },
  {
    label: "DB",
    value: "20+",
    text: "Datasets",
  },
  {
    label: "TS",
    value: "10K+",
    text: "Code Lines",
  },
  {
    label: "ML",
    value: "8+",
    text: "AI Models",
  },
];

export default function HeroStats() {
  return (
    <div className="stats-grid">
      {stats.map((item, i) => {
        const Mark = marks[i];
        return (
          <div className="stat-card" key={item.label}>
            <h4 aria-hidden="true">
              <Mark size={22} />
            </h4>
            <h3>{item.value}</h3>
            <p>{item.text}</p>
          </div>
        );
      })}
    </div>
  );
}
