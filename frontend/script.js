//Browser Properties
async function getBrowserFingerprint() {
  const bf = {};

  // Device & browser info
  bf.userAgent = navigator.userAgent;
  bf.platform = navigator.platform;
  bf.language = navigator.language;
  bf.hardwareConcurrency = navigator.hardwareConcurrency;
  bf.deviceMemory = navigator.deviceMemory;

  // Screen info
  bf.screen = {
    width: screen.width,
    height: screen.height,
    colorDepth: screen.colorDepth,
  };

  // Timezone
  bf.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return bf;
}

//Canvas fingerprint
function getCanvasFingerprint() {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  ctx.textBaseline = "top";
  ctx.font = "14px Arial";
  ctx.fillText("Fingerprint Test", 2, 2);

  return canvas.toDataURL();
}

//WebGL fingerprint
function getWebGLFingerprint() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl");

  if (!gl) return "no-webgl";

  const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");

  return {
    vendor: gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL),
    renderer: gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL),
  };
}

//Audio fingerprint
async function getAudioFingerprint() {
  try {
    const audioCtx = new (
      window.OfflineAudioContext || window.webkitOfflineAudioContext
    )(1, 44100, 44100);

    const oscillator = audioCtx.createOscillator();
    oscillator.type = "triangle";
    oscillator.frequency.value = 10000;

    const compressor = audioCtx.createDynamicsCompressor();

    oscillator.connect(compressor);
    compressor.connect(audioCtx.destination);
    oscillator.start(0);

    const buffer = await audioCtx.startRendering();

    let sum = 0;
    for (let i = 0; i < buffer.getChannelData(0).length; i++) {
      sum += Math.abs(buffer.getChannelData(0)[i]);
    }

    return sum.toString();
  } catch (e) {
    return "audio-error";
  }
}

// Hash function
async function hashFingerprint(bf) {
  const str = JSON.stringify(bf);
  const buffer = new TextEncoder().encode(str);

  const hash = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Main function
async function generateFingerprint() {
  const browser = getBrowserFingerprint();
  const canvas = getCanvasFingerprint();
  const webgl = getWebGLFingerprint();
  const audio = await getAudioFingerprint();

  //Individual Hashes
  const browserHash = await hashFingerprint(browser);
  const canvasHash = await hashFingerprint(canvas);
  const webglHash = await hashFingerprint(webgl);
  const audioHash = await hashFingerprint(audio);

  //Combined Hash
  const combinedHash = await hashFingerprint({
    browserHash,
    canvasHash,
    webglHash,
    audioHash,
  });

  console.log("Browser:", browser);
  console.log("Canvas:", canvas);
  console.log("WebGL:", webgl);
  console.log("Audio:", audio);
  console.log("Combined Hash:", combinedHash);

  document.getElementById("fingerprint").innerText = combinedHash;

  await fetch("http://localhost:3000/collect", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      browser,
      canvas,
      webgl,
      audio,

      browserHash,
      canvasHash,
      webglHash,
      audioHash,

      combinedHash,
    }),
  });
}
