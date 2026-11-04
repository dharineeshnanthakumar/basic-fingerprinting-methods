const fs = require("fs");

const raw = fs
  .readFileSync("db_final.json", "utf-8")
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line));

// Similarity function
function similarity(a, b) {
  let matches = 0;
  let total = 4;

  if (a.browser === b.browser) matches++;
  if (a.canvas === b.canvas) matches++;
  if (a.webgl === b.webgl) matches++;
  if (a.audio === b.audio) matches++;

  return matches / total;
}

// Threshold
const THRESHOLD = 0.5;

// Metrics
let TP = 0,
  TN = 0,
  FP = 0,
  FN = 0;

for (let i = 0; i < raw.length; i++) {
  for (let j = i + 1; j < raw.length; j++) {
    const a = raw[i];
    const b = raw[j];

    const score = similarity(a.hashes, b.hashes);

    const actualSame = a.deviceId === b.deviceId;
    const predictedSame = score >= THRESHOLD;

    if (actualSame && predictedSame) TP++;
    else if (!actualSame && !predictedSame) TN++;
    else if (!actualSame && predictedSame) FP++;
    else if (actualSame && !predictedSame) FN++;
  }
}

// Accuracy
const accuracy = (TP + TN) / (TP + TN + FP + FN);

console.log("=== ACCURACY ===");
console.log("Accuracy:", (accuracy * 100).toFixed(2) + "%");

console.log("\nConfusion Matrix:");
console.log("TP:", TP, "FP:", FP);
console.log("FN:", FN, "TN:", TN);
