const fs = require("fs");

// 🔹 Load data
const raw = fs
  .readFileSync("db_final.json", "utf-8")
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line));

// 🔹 Total samples
const total = raw.length;

// ==============================
// ✅ 1. UNIQUENESS
// ==============================

const uniqueCombined = new Set(raw.map((e) => e.combinedHash));
const uniqueness = (uniqueCombined.size / total) * 100;

// ==============================
// ✅ 2. ENTROPY (simple version)
// ==============================

function calculateEntropy(values) {
  const freq = {};
  values.forEach((v) => {
    freq[v] = (freq[v] || 0) + 1;
  });

  let entropy = 0;
  for (let key in freq) {
    const p = freq[key] / values.length;
    entropy -= p * Math.log2(p);
  }

  return entropy;
}

// Collect values per signal
const browserVals = raw.map((e) => e.hashes.browser);
const canvasVals = raw.map((e) => e.hashes.canvas);
const webglVals = raw.map((e) => e.hashes.webgl);
const audioVals = raw.map((e) => e.hashes.audio);

// Compute entropy
const entropyResults = {
  browser: calculateEntropy(browserVals),
  canvas: calculateEntropy(canvasVals),
  webgl: calculateEntropy(webglVals),
  audio: calculateEntropy(audioVals),
};

// ==============================
// 📊 OUTPUT
// ==============================

console.log("Total Samples:", total);

console.log("\n=== UNIQUENESS ===");
console.log("Unique fingerprints:", uniqueCombined.size);
console.log("Uniqueness %:", uniqueness.toFixed(2) + "%");

console.log("\n=== ENTROPY (bits) ===");
for (let key in entropyResults) {
  console.log(`${key}: ${entropyResults[key].toFixed(4)}`);
}
