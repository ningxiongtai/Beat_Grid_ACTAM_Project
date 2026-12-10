function synthDrumBuffer(context, type) {
  const sr = context.sampleRate;
  const dur = type === "kick" ? 0.22 : type === "snare" ? 0.15 : 0.06;
  const len = Math.floor(sr * dur);
  const buf = context.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env = Math.min(1, t / 0.002) * Math.exp(-t / (dur * 0.35));
    if (type === "kick") {
      const freq = 48 + 105 * Math.exp(-t / 0.025);
      data[i] = 0.7 * Math.sin(2 * Math.PI * freq * t) * env;
    } else if (type === "snare") {
      const noise = Math.random() * 2 - 1;
      data[i] = (0.25 * Math.sin(2 * Math.PI * 180 * t) + 0.45 * noise) * env;
    } else {
      const noise = Math.random() * 2 - 1;
      data[i] = 0.25 * noise * env;
    }
  }
  return buf;
}

function buildLoopBuffer(context, pattern, buffers, bpm) {
  const steps = pattern[0].length;
  const stepSec = 60 / bpm / 4;
  const samplesPerStep = context.sampleRate * stepSec;
  const totalSamples = Math.round(samplesPerStep * steps);
  const loopBuf = context.createBuffer(1, totalSamples, context.sampleRate);
  const mix = loopBuf.getChannelData(0);

  for (let r = 0; r < pattern.length; r++) {
    const src = buffers[r].getChannelData(0);
    for (let s = 0; s < steps; s++) {
      const sym = pattern[r][s];
      if (sym === ".") continue;
      const gain = sym === "X" ? 1.0 : 0.5;
      const start = Math.round(s * samplesPerStep);
      for (let i = 0; i < src.length; i++) {
        mix[(start + i) % totalSamples] += gain * src[i];
      }
    }
  }
  return loopBuf;
}
