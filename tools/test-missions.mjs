import assert from "node:assert/strict";
import { createServer } from "vite";

// Run from the project root with node tools/test-missions.mjs.
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: "custom",
  optimizeDeps: { noDiscovery: true },
});
try {
  const { puzzle, topics } = await vite.ssrLoadModule(
    "/src/pages/Games/components/Exploration.tsx",
  );
  const solutions = {
    escape: [
      [6, 7, 8, 9, 10, 11, 5],
      [6, 12, 13, 14, 15, 9, 10, 11, 5],
      [1, 2, 3, 4, 5],
    ],
    tycoon: [
      [0, 10, 6],
      [0, 4, 2],
      [1, 1, 4],
    ],
    vision: [[73], [30], [70]],
    attention: [[9], [21], [50]],
    network: [
      [1, 1, -2],
      [1, 1, -1],
      [1, -1, -1],
    ],
    diffusion: [
      [14, 7, 1],
      [20, 7, 3],
      [28, 7, 2],
    ],
    detection: [[40], [35], [50]],
    rag: [
      [1, 3],
      [0, 2],
      [0, 2, 3],
    ],
    agent: [
      [1, 3, 0, 2],
      [2, 3, 0, 1],
      [4, 2, 0, 3, 1],
    ],
    prompt: [
      [1, 2, 3],
      [0, 2, 4],
      [0, 1, 3, 4],
    ],
    hallucination: [
      [0, 1, 2],
      [2, 1, 0],
      [1, 2, 0],
    ],
    quiz: [
      [2, 0, 1],
      [1, 2, 0],
      [0, 1, 2],
    ],
  };
  assert.deepEqual(Object.keys(solutions).sort(), Object.keys(topics).sort());
  for (const [game, levels] of Object.entries(solutions))
    levels.forEach((values, level) => {
      const p = puzzle(game, { level, values, update() {} });
      assert(p.pass, game + level + " " + p.feedback);
      assert(
        !puzzle(game, { level, values: [], update() {} }).pass,
        game + level + " already solved",
      );
    });
  console.log("36 solutions tested");
} finally {
  await vite.close();
}
