const TRACKS = ["kick", "snare", "hihat"];
const LABELS = ["Kick", "Snare", "Hi-hat"];
const CYCLE = { ".": "x", "x": "X", "X": "." };

let grid = [
  "x...x...x...x...".split(""),
  "....x.......x...".split(""),
  "x.x.x.x.x.x.x.x.".split(""),
];

const tempoEl = document.querySelector("#tempo");
const playBtn = document.querySelector("#play");
const stopBtn = document.querySelector("#stop");
const statusEl = document.querySelector("#status");
const headRow = document.querySelector("#step-numbers");
const bodyEl = document.querySelector("#grid tbody");

let ctx, drums, sourceNode;
const buttons = [];

function renderGrid() {
  for (let s = 0; s < 16; s++) {
    const th = document.createElement("th");
    th.textContent = s + 1;
    headRow.append(th);
  }
  TRACKS.forEach((_, r) => {
    const tr = bodyEl.insertRow();
    const th = document.createElement("th");
    th.textContent = LABELS[r];
    tr.append(th);
    buttons[r] = [];
    for (let s = 0; s < 16; s++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "step";
      btn.addEventListener("click", () => {
        grid[r][s] = CYCLE[grid[r][s]];
        syncCell(r, s);
      });
      const td = tr.insertCell();
      td.append(btn);
      buttons[r][s] = btn;
      syncCell(r, s);
    }
  });
}

function syncCell(r, s) {
  const sym = grid[r][s];
  const btn = buttons[r][s];
  btn.textContent = sym;
  btn.classList.toggle("hit", sym === "x");
  btn.classList.toggle("accent", sym === "X");
}

async function play() {
  const bpm = Number(tempoEl.value) || 120;
  ctx = ctx || new AudioContext();
  await ctx.resume();
  drums = drums || TRACKS.map((t) => synthDrumBuffer(ctx, t));
  const loopBuf = buildLoopBuffer(ctx, grid, drums, bpm);

  sourceNode = ctx.createBufferSource();
  sourceNode.buffer = loopBuf;
  sourceNode.loop = true;
  sourceNode.connect(ctx.destination);
  sourceNode.start();

  playBtn.disabled = true;
  stopBtn.disabled = false;
  statusEl.textContent = `Playing at ${bpm} BPM.`;
}

function stop() {
  if (sourceNode) {
    sourceNode.stop();
    sourceNode.disconnect();
    sourceNode = null;
  }
  playBtn.disabled = false;
  stopBtn.disabled = true;
  statusEl.textContent = "Stopped.";
}

renderGrid();
playBtn.addEventListener("click", play);
stopBtn.addEventListener("click", stop);
