import { Images, Tags, ScanLine } from "lucide-react";
import { useState } from "react";
import "./DatasetCollectorTycoon.css";

type Resource = "images" | "labels" | "quality";
const upgrades: {
  id: Resource;
  title: string;
  description: string;
  icon: React.ReactNode;
  cost: number;
}[] = [
  {
    id: "images",
    title: "Collector drone",
    description: "+8 images per collection run",
    icon: <Images />,
    cost: 16,
  },
  {
    id: "labels",
    title: "Labeling squad",
    description: "+6 labels per collection run",
    icon: <Tags />,
    cost: 20,
  },
  {
    id: "quality",
    title: "Quality scanner",
    description: "+4% quality per collection run",
    icon: <ScanLine />,
    cost: 24,
  },
];

export default function DatasetCollectorTycoon() {
  const [credits, setCredits] = useState(36);
  const [images, setImages] = useState(24);
  const [labels, setLabels] = useState(12);
  const [quality, setQuality] = useState(62);
  const [levels, setLevels] = useState<Record<Resource, number>>({ images: 0, labels: 0, quality: 0 });
  const [message, setMessage] = useState(
    "Your dataset lab is online. Collect a balanced set to ship it.",
  );
  const ready = images >= 80 && labels >= 60 && quality >= 84;
  const collect = () => {
    const i = 8 + levels.images * 8,
      l = 5 + levels.labels * 6,
      q = 2 + levels.quality * 4;
    setImages((v) => v + i);
    setLabels((v) => v + l);
    setQuality((v) => Math.min(100, v + q));
    setCredits((v) => v + 9);
    setMessage(`Collection complete: +${i} images, +${l} labels, +${q}% quality.`);
  };
  const buy = (upgrade: (typeof upgrades)[number]) => {
    if (credits < upgrade.cost) {
      setMessage("Not enough credits—run another collection mission.");
      return;
    }
    setCredits((v) => v - upgrade.cost);
    setLevels((v) => ({ ...v, [upgrade.id]: v[upgrade.id] + 1 }));
    setMessage(`${upgrade.title} upgraded. Your next run will be stronger.`);
  };
  return (
    <div className="tycoon">
      <header>
        <div>
          <span>DATASET COLLECTOR TYCOON</span>
          <h1>Build a dataset worth training on.</h1>
        </div>
        <div className="credit">
          ◉ {credits} <small>credits</small>
        </div>
      </header>
      <p className="tycoon-message">
        {ready ? "Dataset ready for training—excellent coverage achieved." : message}
      </p>
      <div className="tycoon-stats">
        {[
          { label: "Images", value: images, goal: 80, icon: "▦" },
          { label: "Verified labels", value: labels, goal: 60, icon: "✓" },
          { label: "Data quality", value: quality, goal: 84, icon: "✦", suffix: "%" },
        ].map((stat) => (
          <article className="glass neon-border" key={stat.label}>
            <span>{stat.icon}</span>
            <p>{stat.label}</p>
            <strong>
              {stat.value}
              {stat.suffix || ""}
            </strong>
            <small>
              goal {stat.goal}
              {stat.suffix || ""}
            </small>
            <div>
              <i style={{ width: `${Math.min(100, (stat.value / stat.goal) * 100)}%` }} />
            </div>
          </article>
        ))}
      </div>
      <section className="tycoon-console glass neon-border">
        <div>
          <span>COLLECTION CONSOLE</span>
          <h2>Scout a new batch</h2>
          <p>
            Bring in images, add verified labels, and improve quality—then earn credits for your lab.
          </p>
        </div>
        <button onClick={collect}>
          Collect dataset <b>+9 ◉</b>
        </button>
      </section>
      <h2 className="upgrade-title">Lab upgrades</h2>
      <div className="upgrades">
        {upgrades.map((upgrade) => (
          <article key={upgrade.id}>
            <span>{upgrade.icon}</span>
            <div>
              <h3>
                {upgrade.title} <small>LVL {levels[upgrade.id]}</small>
              </h3>
              <p>{upgrade.description}</p>
            </div>
            <button onClick={() => buy(upgrade)} disabled={credits < upgrade.cost}>
              Upgrade
              <br />
              <b>{upgrade.cost} ◉</b>
            </button>
          </article>
        ))}
      </div>
      {ready && (
        <div className="tycoon-win">
          <b>TRAINING READY ✦</b>
          <span>
            Balanced images, verified labels, and quality checks: your model has a strong foundation.
          </span>
        </div>
      )}
    </div>
  );
}
