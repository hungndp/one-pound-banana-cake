// One Pound, One Perfect Banana Cake — make.fun entry.
// Writes a brown-butter banana pound cake recipe to entry.txt.
// Node 22 stdlib only: no network, no secrets, deterministic output.
// The gate needs 1-1000 characters of UTF-8 text; this recipe is 997.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const HEADER = "BROWN-BUTTER BANANA POUND CAKE";
const SENSORY = "Toffee edges, tender crumb, banana in every bite.";
const BASE_INGREDIENTS =
  "1 lb each: 454 g flour, butter, sugar; 8 eggs (454 g); 3 very ripe bananas (454 g).";
const LEAVENING = "Plus 1 tsp baking soda, 1 tsp salt, 2 tsp vanilla.";
const INGREDIENTS = `${BASE_INGREDIENTS} ${LEAVENING}`;
const STEPS = [
  "1. Heat oven 175°C (350°F). Grease + line a 25 cm tube pan.",
  "2. Brown butter 5 min till nutty and amber; cool 10 min. Mash bananas, lumps left.",
  "3. Whisk flour, soda, salt. Beat butter + sugar 5 min till pale; add eggs one at a time, then vanilla, bananas.",
  "4. Fold flour in 2 batches, 30 sec; stop at the last streak. Pour in.",
  "5. Bake 60–70 min till a skewer shows moist crumbs, top gold. Cool 15 min in pan, then rack.",
].join("\n");
const EXTRAS = [
  "VARIATIONS: (1) Choc swirl: 100 g dark chocolate chunks folded in. (2) Walnut crunch: 60 g chopped walnuts + 2 tbsp sugar on top.",
  "TIPS: (1) Moist crumb: black-speckled bananas; pull at moist crumbs, never clean. (2) Even rise: room-temp eggs, middle rack, don't peek before 45 min. (3) Banana flavour: brown butter + ripest bananas; green ones taste of nothing.",
].join("\n");

function buildRecipe(): string {
  return `${HEADER}\n${SENSORY}\n${INGREDIENTS}\n\n${STEPS}\n\n${EXTRAS}`;
}

const RECIPE = buildRecipe();

const MAX_CHARS = 1000;

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function assertGate(text: string): void {
  if (text.length < 1 || text.length > MAX_CHARS) {
    throw new Error(`recipe is ${text.length} chars, gate needs 1-${MAX_CHARS}`);
  }
  if (text.trim().length === 0) {
    throw new Error("recipe is only whitespace, gate needs real text");
  }
}

function assertComplete(text: string): void {
  // Criterion 1: all five 1-lb ingredients in pounds + grams.
  // "454 g" appears 3 times: flour/butter/sugar share one mention, eggs one, bananas one.
  const grams = (text.match(/454 g/g) ?? []).length;
  if (!text.includes("1 lb each") || grams < 3) {
    throw new Error(`recipe lists ${grams} "454 g" amounts without "1 lb each", needs the five pound ingredients`);
  }
  // Criterion 5: the three tips must each name their subject.
  for (const tip of ["Moist crumb", "Even rise", "Banana flavour"]) {
    if (!text.includes(tip)) {
      throw new Error(`recipe is missing its "${tip}" tip`);
    }
  }
  if (!text.includes("VARIATIONS: (1)") || !text.includes("(2)")) {
    throw new Error("recipe needs two numbered variations");
  }
}

function main(): void {
  assertGate(RECIPE);
  assertComplete(RECIPE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, RECIPE, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== RECIPE) {
    throw new Error("read-back mismatch: entry.txt differs from the recipe text");
  }
  console.log(`wrote entry.txt (${RECIPE.length} chars)`);
}

main();
