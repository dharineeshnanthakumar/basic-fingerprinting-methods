const fs = require("fs");

// Load data
const raw = fs
  .readFileSync("db_windows.json", "utf-8")
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line));

// Group by combinedHash (same device/session assumption)
const groups = {};

// 🔹 Group similar fingerprints (approx same device)
raw.forEach((entry) => {
  const key = entry.hashes.webgl; // use stable signal as grouping key

  if (!groups[key]) groups[key] = [];
  groups[key].push(entry);
});

// Stability counters
let counts = {
  browser: { same: 0, total: 0 },
  canvas: { same: 0, total: 0 },
  webgl: { same: 0, total: 0 },
  audio: { same: 0, total: 0 },
};

// Compare within each group
Object.values(groups).forEach((group) => {
  for (let i = 0; i < group.length - 1; i++) {
    const a = group[i].hashes;
    const b = group[i + 1].hashes;

    for (let key of ["browser", "canvas", "webgl", "audio"]) {
      counts[key].total++;

      if (a[key] === b[key]) {
        counts[key].same++;
      }
    }
  }
});

// Output stability
console.log("=== STABILITY ===");

for (let key in counts) {
  const { same, total } = counts[key];
  const stability = total === 0 ? 0 : (same / total) * 100;

  console.log(`${key}: ${stability.toFixed(2)}%`);
}
