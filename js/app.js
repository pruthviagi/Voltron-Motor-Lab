import { MOTOR_MODES, APP_ICONS_SVG } from './motors-data.js';
import { Motor3DStage } from './motor-3d.js';
import { renderCircuitStatic, updateCircuitLive, renderPhasorLive, WaveScope } from './diagrams-2d.js';

// DOM references
const tabButtons = [...document.querySelectorAll('.tab-btn')];
const cameraPills = [...document.querySelectorAll('.camera-pills [data-view]')];
const btnLabels = document.getElementById('btn-labels');
const btnCutaway = document.getElementById('btn-cutaway');
const btnSlowmo = document.getElementById('btn-slowmo');

const btnStart = document.getElementById('btn-start');
const btnStartText = document.getElementById('btn-start-text');
const btnPush = document.getElementById('btn-push');
const btnReset = document.getElementById('btn-reset');

const modeTitle = document.getElementById('mode-title');
const modeNote = document.getElementById('mode-note');
const hudRpm = document.getElementById('hud-rpm');
const hudTorque = document.getElementById('hud-torque');
const hudSwitch = document.getElementById('hud-switch');
const hudCallout = document.getElementById('hud-callout');
const phaseSteps = [...document.querySelectorAll('.phase-step')];

const annotationsSvg = document.getElementById('annotations-svg');
const annotationsLayer = document.getElementById('annotations-layer');

const waveNote = document.getElementById('wave-note');
const legendPrimary = document.getElementById('legend-primary');
const legendSecondary = document.getElementById('legend-secondary');
const waveCanvas = document.getElementById('wave-canvas');
const waveScope = new WaveScope(waveCanvas);

const circuitSvg = document.getElementById('circuit-svg');
const circuitNote = document.getElementById('circuit-note');
const phasorSvg = document.getElementById('phasor-svg');
const phasorAngleBadge = document.getElementById('phasor-angle-badge');
const phasorCaption = document.getElementById('phasor-caption');
const phasorHandnote = document.getElementById('phasor-handnote');

const torqueRangeLabel = document.getElementById('torque-range-label');
const torqueSegs = [...document.querySelectorAll('#torque-bar .torque-fill')];
const torqueNeedle = document.getElementById('torque-needle');
const appIcon = document.getElementById('app-icon');
const appTitle = document.getElementById('app-title');
const appSub = document.getElementById('app-sub');
const stepsList = document.getElementById('steps-list');

// Race DOM
const btnRace = document.getElementById('btn-race');
const btnRaceText = document.getElementById('btn-race-text');
const raceCards = [...document.querySelectorAll('[data-jump]')];

// Initialize 3D Stage
const canvas = document.getElementById('motor-canvas');
const stage3D = new Motor3DStage(canvas);

// Simulation State
const sim = {
  mode: 'problem',
  running: false,
  pushed: false,
  slowMo: false,
  showLabels: true,
  speedNorm: 0,
  rpm: 0,
  liveTorque: 0,
  switchOpen: false,
  elecPhase: 0,
  humJitter: 0,
  alphaDeg: 0
};

// Race State (Same problem, three fixes!)
const race = {
  active: false,
  motors: {
    split: { speed: 0, angle: 0, switched: false },
    capacitor: { speed: 0, angle: 0, switched: false },
    shaded: { speed: 0, angle: 0, switched: false }
  }
};

function renderStaticTorqueBar(spec) {
  torqueSegs.forEach((fill, idx) => {
    const segStart = idx;
    const segEnd = idx + 1;
    fill.classList.remove('is-solid', 'is-range');

    if (spec.torqueMax <= segStart) {
      fill.style.width = '0%';
      return;
    }

    const pct = Math.min(1, spec.torqueMax - segStart) * 100;
    fill.style.width = `${pct}%`;

    if (segEnd <= spec.torqueMin + 0.01) {
      fill.classList.add('is-solid');
    } else {
      fill.classList.add('is-range');
    }
  });
}

function updatePhaseTracker(stageName) {
  const order = ['idle', 'starting', 'running'];
  const currentIdx = order.indexOf(stageName);
  phaseSteps.forEach((el) => {
    const idx = order.indexOf(el.dataset.step);
    el.classList.remove('is-now', 'is-done');
    if (idx < currentIdx) el.classList.add('is-done');
    if (idx === currentIdx) el.classList.add('is-now');
  });
}

function selectMode(modeId, autoStart = false) {
  const spec = MOTOR_MODES[modeId];
  if (!spec) return;

  sim.mode = modeId;
  sim.running = false;
  sim.pushed = false;
  sim.speedNorm = 0;
  sim.rpm = 0;
  sim.liveTorque = 0;
  sim.switchOpen = false;
  sim.humJitter = 0;
  sim.alphaDeg = spec.angleDeg;

  btnStart.classList.remove('is-running');
  btnStartText.textContent = 'Hit Start';

  tabButtons.forEach((b) => {
    const active = b.dataset.mode === modeId;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });

  modeTitle.textContent = spec.title;
  modeNote.textContent = spec.note;
  circuitNote.textContent = spec.circuitNote;
  phasorAngleBadge.textContent = spec.angleBadge;
  phasorCaption.textContent = spec.phasorCaption;
  phasorHandnote.textContent = spec.phasorHandnote;
  torqueRangeLabel.textContent = spec.torqueLabel;
  appIcon.innerHTML = APP_ICONS_SVG[spec.appIcon];
  appTitle.textContent = spec.appTitle;
  appSub.textContent = spec.appSub;

  stepsList.innerHTML = spec.steps.map((s) => `<li>${s}</li>`).join('');
  btnPush.hidden = !spec.hasManualPush;

  renderStaticTorqueBar(spec);
  renderCircuitStatic(circuitSvg, modeId);
  waveScope.reset();

  const waveMeta = {
    problem: { note: 'single AC wave -> 0 start torque', p: 'I_main (AC)', s: 'T_net (0 unless pushed)' },
    split: { note: 'start current leads by ~30°', p: 'I_main', s: 'I_start (drops at 75%)' },
    capacitor: { note: 'capacitor shifts start ~90° ahead', p: 'I_main', s: 'I_start (drops at 75%)' },
    shaded: { note: 'ringed flux lags open pole flux', p: 'Φ_open', s: 'Φ_ringed (lags)' }
  }[modeId];
  if (waveMeta) {
    waveNote.textContent = waveMeta.note;
    legendPrimary.textContent = waveMeta.p;
    legendSecondary.textContent = waveMeta.s;
  }

  stage3D.setMode(modeId);
  syncHUD();

  if (autoStart) {
    toggleStart(true);
  }
}

function toggleStart(forceStart = null) {
  const next = forceStart !== null ? forceStart : !sim.running;
  sim.running = next;

  if (!next) {
    btnStart.classList.remove('is-running');
    btnStartText.textContent = 'Hit Start';
  } else {
    btnStart.classList.add('is-running');
    btnStartText.textContent = 'Power ON · Stop';
  }
}

function resetSimulation() {
  sim.running = false;
  sim.pushed = false;
  sim.speedNorm = 0;
  sim.rpm = 0;
  sim.liveTorque = 0;
  sim.switchOpen = false;
  sim.humJitter = 0;
  waveScope.reset();
  btnStart.classList.remove('is-running');
  btnStartText.textContent = 'Hit Start';
  syncHUD();
}

btnStart.addEventListener('click', () => toggleStart());
btnReset.addEventListener('click', resetSimulation);

btnPush.addEventListener('click', () => {
  if (!sim.running) {
    toggleStart(true);
  }
  sim.pushed = true;
  sim.speedNorm = Math.max(sim.speedNorm, 0.22);
});

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => selectMode(btn.dataset.mode));
});

cameraPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    cameraPills.forEach((p) => p.classList.remove('is-active'));
    pill.classList.add('is-active');
    stage3D.setCameraView(pill.dataset.view);
  });
});

btnLabels.addEventListener('click', () => {
  sim.showLabels = !sim.showLabels;
  btnLabels.setAttribute('aria-pressed', String(sim.showLabels));
  annotationsSvg.classList.toggle('is-hidden', !sim.showLabels);
  annotationsLayer.classList.toggle('is-hidden', !sim.showLabels);
});

btnCutaway.addEventListener('click', () => {
  const next = btnCutaway.getAttribute('aria-pressed') !== 'true';
  btnCutaway.setAttribute('aria-pressed', String(next));
  stage3D.setCutaway(next);
});

btnSlowmo.addEventListener('click', () => {
  sim.slowMo = !sim.slowMo;
  btnSlowmo.setAttribute('aria-pressed', String(sim.slowMo));
});

// Comparison Cards -> Jump to 3D Stage & Start
raceCards.forEach((el) => {
  el.addEventListener('click', (e) => {
    const targetMode = el.dataset.jump;
    if (!targetMode) return;
    if (e.target.closest('.card-link') && el.tagName === 'ARTICLE') return;
    selectMode(targetMode, true);
    document.querySelector('.stage-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Simultaneous 3-Fix Race
btnRace.addEventListener('click', () => {
  if (race.active) {
    race.active = false;
    btnRace.classList.remove('is-running');
    btnRaceText.textContent = 'Start All 3 Fixes';
    Object.keys(race.motors).forEach((k) => {
      race.motors[k] = { speed: 0, angle: 0, switched: false };
    });
    updateRaceDOM();
    return;
  }

  Object.keys(race.motors).forEach((k) => {
    race.motors[k] = { speed: 0, angle: 0, switched: false };
  });
  race.active = true;
  btnRace.classList.add('is-running');
  btnRaceText.textContent = 'Reset 3-Fix Race';
});

function updateRaceDOM() {
  const configs = {
    split: { targetRpm: 1430, closedText: 'Switch closed · 30° lead', openText: 'Switch OPEN (75%+) · Main only' },
    capacitor: { targetRpm: 1445, closedText: 'Switch closed · ~90° cap push!', openText: 'Switch OPEN (75%+) · Fast cruise' },
    shaded: { targetRpm: 1360, closedText: 'No switch · sweeping flux', openText: 'Steady gentle spin' }
  };

  for (const key of ['split', 'capacitor', 'shaded']) {
    const m = race.motors[key];
    const cfg = configs[key];
    const rpmEl = document.getElementById(`race-rpm-${key}`);
    const statusEl = document.getElementById(`race-status-${key}`);
    const rotorEl = document.getElementById(`race-rotor-${key}`);

    const rpmVal = Math.round(m.speed * cfg.targetRpm);
    if (rpmEl) rpmEl.textContent = String(rpmVal);
    if (rotorEl) rotorEl.style.transform = `rotate(${m.angle.toFixed(1)}deg)`;
    if (statusEl) {
      if (!race.active) {
        statusEl.textContent = cfg.closedText;
      } else if (m.switched || (key === 'shaded' && m.speed > 0.75)) {
        statusEl.textContent = cfg.openText;
      } else {
        statusEl.textContent = cfg.closedText;
      }
    }
  }
}

function render3DAnnotations() {
  if (!sim.showLabels) return;

  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;

  const items = stage3D.getProjectedAnnotations(sim);
  annotationsSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);

  let svgMarkup = `
    <defs>
      <marker id="arrow-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1 L 9 5 L 1 9 z" fill="#2438A8" />
      </marker>
      <marker id="arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1 L 9 5 L 1 9 z" fill="#C8302B" />
      </marker>
    </defs>`;

  // Reuse or rebuild label chips cleanly
  if (annotationsLayer.childElementCount !== items.length) {
    annotationsLayer.innerHTML = items
      .map(
        () => `<div class="label-chip"><span class="label-title"></span><span class="label-sub"></span></div>`
      )
      .join('');
  }

  const chips = annotationsLayer.children;
  items.forEach((item, idx) => {
    const color = item.isKey ? '#C8302B' : '#2438A8';
    const marker = item.isKey ? 'url(#arrow-red)' : 'url(#arrow-ink)';

    // Curved notebook leader line ending in an arrowhead pointing right onto the 3D part
    const mx = (item.lx + item.ax) * 0.5;
    const my = item.ly + (item.ay - item.ly) * 0.3;

    svgMarkup += `
      <path d="M ${item.lx.toFixed(1)} ${item.ly.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${item.ax.toFixed(1)} ${item.ay.toFixed(1)}"
            fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" marker-end="${marker}" />
      <circle cx="${item.ax.toFixed(1)}" cy="${item.ay.toFixed(1)}" r="3.2" fill="${color}" />
    `;

    const chip = chips[idx];
    if (chip) {
      chip.classList.toggle('is-key', Boolean(item.isKey));
      chip.style.left = `${item.lx.toFixed(1)}px`;
      chip.style.top = `${item.ly.toFixed(1)}px`;
      chip.querySelector('.label-title').textContent = item.title;
      chip.querySelector('.label-sub').textContent = item.sub;
    }
  });

  annotationsSvg.innerHTML = svgMarkup;
}

function syncHUD() {
  const spec = MOTOR_MODES[sim.mode];
  hudRpm.textContent = `${Math.round(sim.rpm)} RPM`;
  hudTorque.textContent = `${sim.liveTorque.toFixed(1)}× FL`;

  const needlePct = Math.min(100, Math.max(0, (sim.liveTorque / 4.0) * 100));
  torqueNeedle.style.left = `${needlePct}%`;
  torqueNeedle.style.opacity = sim.liveTorque > 0.01 ? '1' : '0';

  if (sim.mode === 'problem') {
    hudSwitch.textContent = sim.running ? (sim.pushed ? 'Manual spin' : 'Locked (0 T)') : 'Off';
  } else if (sim.mode === 'shaded') {
    hudSwitch.textContent = sim.running ? 'Ring lagging' : 'No switch';
  } else {
    hudSwitch.textContent = !sim.running ? 'Closed (idle)' : sim.switchOpen ? 'OPEN (cut out)' : 'Closed (start)';
  }

  if (!sim.running && sim.speedNorm < 0.02) {
    updatePhaseTracker('idle');
    hudCallout.textContent = spec.calloutIdle;
  } else if (sim.mode === 'problem') {
    if (!sim.pushed) {
      updatePhaseTracker('idle');
      hudCallout.textContent = spec.calloutRunningLocked;
    } else {
      updatePhaseTracker(sim.speedNorm > 0.75 ? 'running' : 'starting');
      hudCallout.textContent = spec.calloutRunningPushed;
    }
  } else if (sim.mode === 'shaded') {
    updatePhaseTracker(sim.speedNorm > 0.75 ? 'running' : 'starting');
    hudCallout.textContent = sim.speedNorm > 0.75 ? spec.calloutRunning : spec.calloutStarting;
  } else {
    if (!sim.switchOpen) {
      updatePhaseTracker('starting');
      hudCallout.textContent = spec.calloutStarting;
    } else if (sim.speedNorm < 0.92) {
      updatePhaseTracker('running');
      hudCallout.textContent = spec.calloutCutout;
    } else {
      updatePhaseTracker('running');
      hudCallout.textContent = spec.calloutRunning;
    }
  }
}

let lastTime = performance.now();
window.addEventListener('resize', () => stage3D.resize());

function tick(now) {
  const rawDt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const dt = sim.slowMo ? rawDt * 0.25 : rawDt;

  const spec = MOTOR_MODES[sim.mode];

  if (sim.running) {
    sim.elecPhase += dt * 7.2;

    if (sim.mode === 'problem') {
      if (!sim.pushed) {
        sim.speedNorm = 0;
        sim.liveTorque = 0;
        sim.humJitter = Math.sin(now * 0.06) * 0.032;
      } else {
        sim.speedNorm = Math.min(1, sim.speedNorm + dt * 0.34);
        sim.liveTorque = sim.speedNorm < 0.85 ? 1.15 : 1.0;
      }
    } else if (sim.mode === 'split' || sim.mode === 'capacitor') {
      const cutoutNorm = spec.cutoutRatio * (spec.syncRpm / spec.ratedRpm);
      if (!sim.switchOpen && sim.speedNorm >= cutoutNorm) {
        sim.switchOpen = true;
      }
      const activeRate = sim.switchOpen ? spec.accelRate * 0.65 : spec.accelRate;
      sim.speedNorm = Math.min(1, sim.speedNorm + dt * activeRate);

      if (!sim.switchOpen) {
        const peak = (spec.torqueMin + spec.torqueMax) * 0.52;
        sim.liveTorque = peak * (0.85 + 0.15 * Math.sin(sim.speedNorm * Math.PI));
      } else {
        sim.liveTorque = 1.0 + (1 - sim.speedNorm) * 1.4;
      }
    } else if (sim.mode === 'shaded') {
      sim.speedNorm = Math.min(1, sim.speedNorm + dt * spec.accelRate);
      sim.liveTorque = sim.speedNorm < 0.6 ? 0.45 : 0.45 + (1 - sim.speedNorm) * 0.3;
    }
  } else {
    sim.speedNorm = Math.max(0, sim.speedNorm - rawDt * 0.45);
    sim.liveTorque = 0;
    if (sim.speedNorm < 0.3) {
      sim.switchOpen = false;
    }
    if (sim.speedNorm === 0) {
      sim.pushed = false;
    }
  }

  sim.rpm = sim.speedNorm * spec.ratedRpm;

  if (race.active) {
    const accelMap = { split: 0.36, capacitor: 0.68, shaded: 0.19 };
    for (const key of ['split', 'capacitor', 'shaded']) {
      const m = race.motors[key];
      m.speed = Math.min(1, m.speed + rawDt * accelMap[key]);
      if (key !== 'shaded' && m.speed >= 0.78) {
        m.switched = true;
      }
      m.angle += m.speed * rawDt * 720;
    }
    updateRaceDOM();
  }

  syncHUD();
  updateCircuitLive(circuitSvg, sim.mode, sim);
  renderPhasorLive(phasorSvg, sim.mode, sim);
  waveScope.pushSample(sim.mode, sim, dt);
  waveScope.draw(sim.mode, sim);
  stage3D.update(sim, dt);
  render3DAnnotations();

  requestAnimationFrame(tick);
}

// Boot
selectMode('problem');
requestAnimationFrame(tick);
