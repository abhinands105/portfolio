import "./PromptArena.css";

import ChallengeCard from "./components/ChallengeCard";
import PromptEditor from "./components/PromptEditor";
import ScoreCard from "./components/ScoreCard";
import SuggestionList from "./components/SuggestionList";
import PromptPreview from "./components/PromptPreview";

import usePromptArena from "./hooks/usePromptArena";

export default function PromptArena() {
  const { challenge, nextChallenge, prompt, setPrompt, result, evaluate } = usePromptArena();

  return (
    <div className="prompt-arena">
      <h1>Prompt Engineering Arena</h1>

      <ChallengeCard challenge={challenge} />

      <PromptEditor value={prompt} onChange={setPrompt} onEvaluate={evaluate} />

      {result && (
        <>
          <div className="prompt-rating">
            <strong style={{ "--score": result.overallScore + "%" } as React.CSSProperties}>
              {result.overallScore}
            </strong>
            <h2>Overall score out of 100</h2>
            <button className="primary-btn" onClick={nextChallenge}>
              Next challenge →
            </button>
          </div>

          <ScoreCard title="Clarity" score={result.clarity} />

          <ScoreCard title="Specificity" score={result.specificity} />

          <ScoreCard title="Creativity" score={result.creativity} />

          <ScoreCard title="Structure" score={result.structure} />

          <SuggestionList suggestions={result.suggestions} />

          <PromptPreview original={prompt} improved={result.improvedPrompt} />
        </>
      )}
    </div>
  );
}
