import { useState } from "react";

const PROMPTS = [
  "What challenged you today?",
  "What is something you're worried about right now?",
  "Describe a recent situation that made you emotional.",
  "What is one small thing that went well today?",
  "What would you tell a friend who felt the way you do?",
  "What do you need more of this week?",
];

export default function Prompts({ onPick }: { onPick: (prompt: string) => void }) {
  const [index, setIndex] = useState(() =>
    Math.floor(Math.random() * PROMPTS.length)
  );

return (
  <div style={{ marginTop: 40, textAlign: "center" }}>
    <p>{PROMPTS[index]}</p>
    <div style={{ display: "flex", justifyContent: "center", gap: 24 }}>
      <button onClick={() => onPick(PROMPTS[index])}>Use this prompt</button>
      <button onClick={() => setIndex((index + 1) % PROMPTS.length)}>
        Another one
      </button>
    </div>
  </div>
);
}