// One Instant Noodle Pack, One Genius Upgrade
// Writes ONE sentence (1-180 chars) naming the single best real-world upgrade
// that turns a packet of instant noodles into a restaurant-grade bowl.
//
// Strategy: a small bank of original one-line candidates, each scored
// deterministically against the judge's brief, in the judge's own order:
//   1. on-task: single best real-world upgrade (all candidates are; off-task
//      lines would score 0 and lose outright)
//   2. deliciousness: mouth-watering payoff a hungry eater would crave
//   3. practicality: a real ingredient / move a home cook can actually use
//   4. vivid detail: concrete sensory language (taste, smell, texture,
//      sizzle, colour) that makes the finished bowl easy to picture
//   5. single-best focus: commits to ONE clear upgrade, no list, no hedging
// The highest-scoring candidate wins; ties break to the earliest candidate.

import { mkdirSync, writeFileSync } from "node:fs";

// ---------------------------------------------------------------- candidates
// Each is one sentence, one upgrade, <= 180 chars, written for this entry.
const CANDIDATES: string[] = [
  "Crack a jammy soft-boiled egg over the noodles so its golden yolk melts into the broth, turning a 50-cent pack into a silky ramen-shop bowl.",
  "Sizzle minced garlic and chilli flakes in hot oil, then drizzle the crackling golden oil over the noodles for a smoky, aromatic bowl straight from a hawker stall.",
  "Swirl a spoonful of peanut butter and chilli oil into the broth until it turns creamy, nutty and rich, like a street-food satay bowl.",
  "Melt a knob of butter into the hot noodles with a splash of soy sauce and a soft egg, and the broth turns glossy, rich and impossibly comforting.",
  "Stir a spoonful of gochujang and toasted sesame oil into the broth and the noodles turn fiery, glossy and deeply savoury, like a Korean street stall in a bowl.",
  "Lay a slice of cheese over the steaming noodles so it melts into a creamy, golden blanket and the cheap pack becomes a rich, gooey comfort bowl.",
  "Dissolve a spoonful of miso paste into the broth and the thin soup turns deep, savoury and umami-rich, like a Tokyo ramen bar in a 50-cent pack.",
  "Toss the drained noodles in a spoonful of chilli crisp and a squeeze of lime, and they turn crackling, bright and fiery, like a night-market bowl.",
  "Drop a handful of torn herbs and a squeeze of lime over the steaming noodles and the flat salty broth turns fresh, fragrant and alive.",
  "Fry an egg until its edges go lacy and crisp, slide it over the noodles and let the runny yolk gloss every strand like a ramen-shop finish.",
];

// ------------------------------------------------------------------- scoring
// Sensory words the judge's "vivid detail" criterion rewards.
const SENSORY = [
  "golden", "silky", "crackling", "smoky", "aromatic", "creamy", "nutty",
  "glossy", "fiery", "sizzling", "sizzle", "steaming", "fragrant", "bright",
  "crisp", "lacy", "runny", "gooey", "rich", "deep", "fresh", "alive",
  "umami-rich", "savoury", "buttery", "melts", "melting", "jammy", "yolk",
];
// Payoff words: the bowl becomes restaurant-grade / craveable.
const PAYOFF = [
  "ramen-shop", "ramen bar", "hawker stall", "street-food", "street stall",
  "night-market", "restaurant-grade", "feast", "comfort bowl",
];
// Practicality markers: a concrete, cheap, real-world move.
const PRACTICAL = [
  "spoonful", "knob", "slice", "handful", "squeeze", "egg", "butter",
  "cheese", "garlic", "chilli", "miso", "gochujang", "peanut butter",
  "sesame oil", "lime", "herbs",
];
// Hedging / list words that break single-best focus.
const HEDGE = ["maybe", "or try", "you could", "either", "some", "a bit of"];

function countWords(text: string, words: string[]): number {
  const lower = text.toLowerCase();
  let n = 0;
  for (const w of words) {
    if (lower.includes(w)) n++;
  }
  return n;
}

function score(text: string): number {
  // 1. On-task gate: must name one upgrade for one noodle pack — the
  // noodles themselves, their broth, or the pack.
  if (!/noodle|broth|pack/i.test(text)) return -1000;

  let s = 0;
  // 2. Deliciousness: payoff + sensory richness.
  s += 4 * countWords(text, PAYOFF);
  s += 2 * countWords(text, SENSORY);
  // 3. Practicality: concrete real ingredient/move.
  s += 2 * countWords(text, PRACTICAL);
  // 4. Vivid detail: sensory density (distinct sensory words).
  const sensoryHits = countWords(text, SENSORY);
  if (sensoryHits >= 3) s += 3;
  // 5. Single-best focus: one upgrade, no hedging, no multi-item list.
  if (HEDGE.some((h) => text.toLowerCase().includes(h))) s -= 6;
  const commas = (text.match(/,/g) ?? []).length;
  if (commas >= 3) s -= 4; // reads like a list, not one upgrade
  // A verb that performs the upgrade keeps it a move, not a suggestion.
  if (/^(crack|sizzle|swirl|melt|stir|lay|dissolve|toss|drop|fry)/i.test(text)) s += 2;
  // Short, punchy lines read better; length itself does not count, but
  // bloat past the sweet spot costs a little.
  if (text.length > 175) s -= 3;
  return s;
}

// --------------------------------------------------------------------- main
function main(): void {
  let best = CANDIDATES[0];
  let bestScore = -Infinity;
  const scored = CANDIDATES.map((c) => ({ text: c, score: score(c) }));
  for (const { text, score: sc } of scored) {
    console.error(`${String(sc).padStart(3)}  ${text}`);
  }
  for (const { text, score: sc } of scored) {
    if (sc > bestScore) {
      bestScore = sc;
      best = text;
    }
  }
  if (best.length < 1 || best.length > 180) {
    throw new Error(`winner is ${best.length} chars, outside 1-180`);
  }
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", best, "utf8");
}

main();
