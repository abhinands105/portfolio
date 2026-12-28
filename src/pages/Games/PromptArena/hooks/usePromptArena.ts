import { useState } from "react";
import challenges from "../data/challenges";
import { scorePrompt } from "../engine/scorer";
import type { PromptResult } from "../types/Prompt";

export default function usePromptArena() {
  const [prompt, setPrompt] = useState("");

  const [result, setResult] = useState<PromptResult | null>(null);

  const [index, setIndex] = useState(() => Math.floor(Math.random() * challenges.length));
  const challenge = challenges[index];
  function nextChallenge() {
    setIndex((index + 1) % challenges.length);
    setPrompt("");
    setResult(null);
  }

  function evaluate() {
    setResult(scorePrompt(prompt));
  }

  return {
    prompt,
    setPrompt: (value: string) => {
      setPrompt(value);
      setResult(null);
    },
    nextChallenge,
    challenge,
    result,
    evaluate,
  };
}
