import { Terminal } from "lucide-react";
interface Props {
  value: string;
  onChange: (value: string) => void;
  onEvaluate: () => void;
}

export default function PromptEditor({ value, onChange, onEvaluate }: Props) {
  return (
    <div className="prompt-editor">
      <label htmlFor="arena-input">
        <Terminal size={18} /> PROMPT INPUT <small>{value.length} characters</small>
      </label>
      <textarea
        id="arena-input"
        rows={8}
        placeholder="Write your prompt..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />

      <button className="primary-btn" disabled={!value.trim()} onClick={onEvaluate}>
        Evaluate Prompt
      </button>
    </div>
  );
}
