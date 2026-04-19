const express = require("express");
const fs = require("fs");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
const path = require("path");

// Serve frontend files
app.use(express.static(path.join(__dirname, "frontend")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "index.html"));
});

//Match-score
function calculateScore(oldEntry, newEntry) {
  let matches = 0;
  const total = 6; // updated total weight

  const matchDetails = {
    browser: false,
    canvas: false,
    webgl: false,
    audio: false,
  };

  //Browser (weight = 1)
  if (oldEntry.hashes.browser === newEntry.hashes.browser) {
    matches += 1;
    matchDetails.browser = true;
  }

  //Canvas (weight = 2)
  if (oldEntry.hashes.canvas === newEntry.hashes.canvas) {
    matches += 2;
    matchDetails.canvas = true;
  }

  //WebGL (weight = 1)
  if (oldEntry.hashes.webgl === newEntry.hashes.webgl) {
    matches += 1;
    matchDetails.webgl = true;
  }

  //Audio (weight = 2)
  if (oldEntry.hashes.audio === newEntry.hashes.audio) {
    matches += 2;
    matchDetails.audio = true;
  }

  return {
    matches,
    total,
    score: (matches / total) * 100,
    matchDetails,
  };
}

// Store fingerprints
app.post("/collect", (req, res) => {
  const data = req.body;

  const entry = {
    timestamp: new Date().toISOString(),
    hashes: {
      browser: data.browserHash,
      canvas: data.canvasHash,
      webgl: data.webglHash,
      audio: data.audioHash,
    },
    combinedHash: data.combinedHash,
  };

  let comparisons = [];

  if (fs.existsSync("db.json")) {
    const lines = fs
      .readFileSync("db.json", "utf-8")
      .split("\n")
      .filter(Boolean);

    for (let line of lines) {
      const oldEntry = JSON.parse(line);

      if (!oldEntry.hashes) {
        console.log("Skipping old format entry");
      }

      const result = calculateScore(oldEntry, entry);

      comparisons.push({
        comparedWith: oldEntry.combinedHash,
        score: parseFloat(result.score.toFixed(2)),
        matches: result.matches,
        details: result.matchDetails,
      });
    }
  }

  fs.appendFileSync("db.json", JSON.stringify(entry) + "\n");

  console.log("New Fingerprint:", entry.combinedHash);
  console.log("Comparisons:", comparisons);

  res.json({
    status: "ok",
    comparisons,
  });
});

// Optional: view all collected fingerprints
app.get("/data", (req, res) => {
  if (!fs.existsSync("db.json")) {
    return res.json([]);
  }

  const lines = fs.readFileSync("db.json", "utf-8").trim().split("\n");
  const data = lines.map((line) => JSON.parse(line));

  res.json(data);
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
