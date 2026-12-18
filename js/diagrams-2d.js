// Live SVG schematic & phasor diagrams in Design E Lab Notebook ink style.

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

export function renderCircuitStatic(svg, mode) {
  svg.innerHTML = '';

  const ink = 'var(--ink)';
  const red = 'var(--red)';

  // Helper coil path (vertical inductor loops)
  const makeCoil = (x, y1, turns = 4, w = 10, h = 11) => {
    let d = `M ${x} ${y1}`;
    for (let i = 0; i < turns; i++) {
      const cy = y1 + i * h;
      d += ` C ${x + w} ${cy}, ${x + w} ${cy + h}, ${x} ${cy + h}`;
    }
    return d;
  };

  if (mode === 'problem') {
    svg.innerHTML = `
      <g fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M 60 32 H 235 V 62 M 235 126 V 158 H 60 V 112 M 60 72 V 32" />
        <circle cx="60" cy="92" r="20" />
        <path d="M 50 92 Q 55 82 60 92 T 70 92" />
        <path d="${makeCoil(235, 62, 5, 13, 12.8)}" stroke-width="2.5" />
      </g>
      <ellipse cx="235" cy="94" rx="22" ry="39" fill="none" stroke="${red}" stroke-width="2.2" />
      <text x="60" y="96" text-anchor="middle" font-size="11" fill="${ink}" font-family="Atkinson Hyperlegible, sans-serif"></text>
      <text x="262" y="96" font-size="13" font-weight="700" fill="${ink}" font-family="Atkinson Hyperlegible, sans-serif">main only</text>
      <text x="150" y="24" text-anchor="middle" font-size="17" font-weight="600" fill="${red}" font-family="Caveat, cursive">no start winding -> hums</text>
      <circle id="c-dot-main" cx="150" cy="32" r="4" fill="${ink}" opacity="0" />
    `;
    return;
  }

  if (mode === 'split') {
    svg.innerHTML = `
      <g fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <!-- Outer rails -->
        <path d="M 54 28 H 252 V 62 M 252 126 V 158 H 54 V 112 M 54 72 V 28" />
        <!-- AC Source -->
        <circle cx="54" cy="92" r="20" />
        <path d="M 44 92 Q 49 82 54 92 T 64 92" />
        <!-- Main winding (thick) -->
        <path d="${makeCoil(252, 62, 5, 13, 12.8)}" stroke-width="2.7" />
        <!-- Start branch rails -->
        <path d="M 156 28 V 44 M 156 64 V 78 M 156 132 V 158" />
        <!-- Thin start winding -->
        <path d="${makeCoil(156, 78, 5, 8, 10.8)}" stroke-width="1.6" />
        <!-- Switch blade (animated via transform) -->
        <g id="svg-switch-blade" transform="rotate(0 156 64)">
          <line x1="156" y1="64" x2="156" y2="44" stroke="${red}" stroke-width="2.4" />
        </g>
        <circle cx="156" cy="44" r="2.5" fill="${ink}" />
        <circle cx="156" cy="64" r="2.5" fill="${ink}" />
      </g>
      <ellipse cx="156" cy="105" rx="18" ry="32" fill="none" stroke="${red}" stroke-width="2.2" />
      <text x="172" y="54" font-size="12" font-weight="700" fill="${ink}" font-family="Atkinson Hyperlegible, sans-serif">switch</text>
      <text x="112" y="106" font-size="12" font-weight="700" fill="${ink}" font-family="Atkinson Hyperlegible, sans-serif">start</text>
      <text x="178" y="108" font-size="17" font-weight="600" fill="${red}" font-family="Caveat, cursive">thin wire</text>
      <text x="272" y="96" font-size="12" font-weight="700" fill="${ink}" font-family="Atkinson Hyperlegible, sans-serif">main</text>
      <circle id="c-dot-main" cx="252" cy="45" r="4" fill="${ink}" opacity="0" />
      <circle id="c-dot-start" cx="156" cy="70" r="4" fill="${red}" opacity="0" />
    `;
    return;
  }

  if (mode === 'capacitor') {
    svg.innerHTML = `
      <g fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M 54 28 H 252 V 62 M 252 126 V 158 H 54 V 112 M 54 72 V 28" />
        <circle cx="54" cy="92" r="20" />
        <path d="M 44 92 Q 49 82 54 92 T 64 92" />
        <path d="${makeCoil(252, 62, 5, 13, 12.8)}" stroke-width="2.7" />
        <!-- Start branch -->
        <path d="M 152 28 V 42 M 152 60 V 74 M 152 84 V 98 M 152 142 V 158" />
        <!-- Capacitor plates -->
        <line x1="138" y1="74" x2="166" y2="74" stroke-width="2.6" />
        <line x1="138" y1="84" x2="166" y2="84" stroke-width="2.6" />
        <!-- Start coil -->
        <path d="${makeCoil(152, 98, 4, 10, 11)}" stroke-width="2.1" />
        <!-- Switch -->
        <g id="svg-switch-blade" transform="rotate(0 152 60)">
          <line x1="152" y1="60" x2="152" y2="42" stroke="${red}" stroke-width="2.4" />
        </g>
        <circle cx="152" cy="42" r="2.5" fill="${ink}" />
        <circle cx="152" cy="60" r="2.5" fill="${ink}" />
      </g>
      <ellipse cx="152" cy="79" rx="22" ry="15" fill="none" stroke="${red}" stroke-width="2.2" />
      <text x="168" y="52" font-size="12" font-weight="700" fill="${ink}" font-family="Atkinson Hyperlegible, sans-serif">switch</text>
      <text x="178" y="83" font-size="17" font-weight="600" fill="${red}" font-family="Caveat, cursive">capacitor</text>
      <text x="110" y="122" font-size="12" font-weight="700" fill="${ink}" font-family="Atkinson Hyperlegible, sans-serif">start</text>
      <text x="272" y="96" font-size="12" font-weight="700" fill="${ink}" font-family="Atkinson Hyperlegible, sans-serif">main</text>
      <circle id="c-dot-main" cx="252" cy="45" r="4" fill="${ink}" opacity="0" />
      <circle id="c-dot-start" cx="152" cy="90" r="4" fill="${red}" opacity="0" />
    `;
    return;
  }

  // Shaded pole cross-section (matching poster diagram)
  svg.innerHTML = `
    <g fill="none" stroke="${ink}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <rect x="64" y="16" width="192" height="154" rx="4" />
      <!-- Top & bottom salient poles -->
      <path d="M 140 16 V 54 H 104 V 70 H 216 V 54 H 180 V 16" />
      <path d="M 140 170 V 132 H 104 V 116 H 216 V 132 H 180 V 170" />
      <!-- Excitation coils -->
      <path d="M 134 26 H 186 M 134 34 H 186 M 134 42 H 186" />
      <path d="M 134 144 H 186 M 134 152 H 186 M 134 160 H 186" />
      <!-- Rotor -->
      <circle cx="160" cy="93" r="19" />
      <circle cx="160" cy="93" r="5" />
      <path d="M 141 93 H 179 M 160 74 V 112" stroke-dasharray="3 2" />
      <!-- Sweep arrows -->
      <path d="M 92 46 H 126" />
      <polyline points="120,42 126,46 120,50" />
      <path d="M 228 140 H 194" />
      <polyline points="200,136 194,140 200,144" />
    </g>
    <!-- Red copper shading rings -->
    <rect x="184" y="54" width="32" height="16" fill="none" stroke="${red}" stroke-width="2.3" />
    <rect x="104" y="116" width="32" height="16" fill="none" stroke="${red}" stroke-width="2.3" />
    <text x="72" y="38" font-size="16" font-weight="600" fill="${ink}" font-family="Caveat, cursive">field sweeps</text>
    <text x="220" y="42" font-size="16" font-weight="600" fill="${red}" font-family="Caveat, cursive">copper ring</text>
    <text x="98" y="97" font-size="12" font-weight="700" fill="${ink}" font-family="Atkinson Hyperlegible, sans-serif">rotor</text>
    <text x="194" y="156" font-size="16" font-weight="600" fill="${ink}" font-family="Caveat, cursive">field sweeps</text>
    <circle id="c-dot-sweep" cx="135" cy="62" r="4.5" fill="${red}" opacity="0" />
  `;
}

export function updateCircuitLive(svg, mode, simState) {
  const blade = svg.querySelector('#svg-switch-blade');
  if (blade) {
    const cx = mode === 'split' ? 156 : 152;
    const cy = mode === 'split' ? 64 : 60;
    const angle = simState.switchOpen ? 38 : 0;
    blade.setAttribute('transform', `rotate(${angle} ${cx} ${cy})`);
  }

  const dotMain = svg.querySelector('#c-dot-main');
  if (dotMain) {
    if (!simState.running) {
      dotMain.setAttribute('opacity', '0');
    } else {
      dotMain.setAttribute('opacity', '0.95');
      const s = Math.sin(simState.elecPhase);
      dotMain.setAttribute('cy', String(94 - s * 28));
    }
  }

  const dotStart = svg.querySelector('#c-dot-start');
  if (dotStart) {
    const active = simState.running && !simState.switchOpen;
    if (!active) {
      dotStart.setAttribute('opacity', '0');
    } else {
      dotStart.setAttribute('opacity', '0.95');
      const alpha = (simState.alphaDeg * Math.PI) / 180;
      const s = Math.sin(simState.elecPhase + alpha);
      dotStart.setAttribute('cy', String(104 - s * 26));
    }
  }

  const dotSweep = svg.querySelector('#c-dot-sweep');
  if (dotSweep) {
    if (!simState.running) {
      dotSweep.setAttribute('opacity', '0');
    } else {
      dotSweep.setAttribute('opacity', '0.95');
      const t = (Math.sin(simState.elecPhase) + 1) * 0.5;
      dotSweep.setAttribute('cx', String(115 + t * 88));
    }
  }
}

export function renderPhasorLive(svg, mode, simState) {
  const ink = 'var(--ink)';
  const red = 'var(--red)';
  const grid = 'var(--grid)';

  const ox = 36;
  const oy = 92;
  const rMain = 76;
  const rStart = 58;

  // Spinning phasor visual angle or fixed textbook reference + live projection
  const pulse = simState.running ? 0.5 + 0.5 * Math.sin(simState.elecPhase) : 1;

  if (mode === 'problem') {
    const fLen = 30;
    const ang = simState.running ? simState.elecPhase : 0.4;
    const fx = 78 + Math.cos(-ang) * fLen;
    const fy = 66 + Math.sin(-ang) * fLen;
    const bx = 78 + Math.cos(ang + Math.PI) * fLen;
    const by = 66 + Math.sin(ang + Math.PI) * fLen;

    svg.innerHTML = `
      <circle cx="78" cy="66" r="34" fill="none" stroke="${grid}" stroke-width="1.5" stroke-dasharray="4 3" />
      <line x1="78" y1="66" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" />
      <circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="3.5" fill="${ink}" />
      <line x1="78" y1="66" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${red}" stroke-width="2.6" stroke-linecap="round" />
      <circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="3.5" fill="${red}" />
      <text x="10" y="20" font-size="11" font-weight="700" fill="${ink}" font-family="Atkinson Hyperlegible, sans-serif">Φ forward</text>
      <text x="86" y="20" font-size="11" font-weight="700" fill="${red}" font-family="Atkinson Hyperlegible, sans-serif">Φ backward</text>
      <text x="78" y="118" text-anchor="middle" font-size="14" font-weight="600" fill="${red}" font-family="Caveat, cursive">equal &amp; opposite</text>
    `;
    return;
  }

  if (mode === 'shaded') {
    const openAngle = -0.25;
    const ringAngle = 0.52;
    const x1 = ox + Math.cos(openAngle) * 76;
    const y1 = 64 + Math.sin(openAngle) * 76;
    const x2 = ox + Math.cos(ringAngle) * 66;
    const y2 = 64 + Math.sin(ringAngle) * 66;

    svg.innerHTML = `
      <line x1="${ox}" y1="64" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" />
      <line x1="${ox}" y1="64" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${red}" stroke-width="2.6" stroke-linecap="round" />
      <path d="M ${ox + 34} 56 A 34 34 0 0 1 ${ox + 29} 81" fill="none" stroke="${ink}" stroke-width="1.6" />
      <text x="${x1 - 24}" y="${y1 - 8}" font-size="12" font-weight="700" fill="${ink}" font-family="Atkinson Hyperlegible, sans-serif">open</text>
      <text x="${x2 - 22}" y="${y2 + 16}" font-size="12" font-weight="700" fill="${red}" font-family="Atkinson Hyperlegible, sans-serif">ringed</text>
      <text x="${ox + 42}" y="72" font-size="14" font-weight="600" fill="${red}" font-family="Caveat, cursive">lags</text>
      <circle cx="${ox}" cy="64" r="${3 + pulse * 1.5}" fill="${ink}" />
    `;
    return;
  }

  // Split phase (~30°) and Capacitor start (~90°)
  const alphaRad = (simState.alphaDeg * Math.PI) / 180;
  const startDim = simState.switchOpen ? 0.28 : 1.0;
  const sx = ox + Math.cos(-alphaRad) * rStart;
  const sy = oy + Math.sin(-alphaRad) * rStart;
  const mx = ox + rMain;
  const my = oy;

  // Arc indicator
  const arcR = 26;
  const ax = ox + Math.cos(-alphaRad) * arcR;
  const ay = oy + Math.sin(-alphaRad) * arcR;

  svg.innerHTML = `
    <line x1="${ox}" y1="${oy}" x2="${mx}" y2="${my}" stroke="${ink}" stroke-width="2.8" stroke-linecap="round" />
    <line x1="${ox}" y1="${oy}" x2="${sx.toFixed(1)}" y2="${sy.toFixed(1)}" stroke="${red}" stroke-width="2.8" stroke-linecap="round" opacity="${startDim}" />
    <path d="M ${ox + arcR} ${oy} A ${arcR} ${arcR} 0 0 0 ${ax.toFixed(1)} ${ay.toFixed(1)}" fill="none" stroke="${ink}" stroke-width="1.6" opacity="${startDim}" />
    <text x="${mx - 26}" y="${my + 16}" font-size="12" font-weight="700" fill="${ink}" font-family="Atkinson Hyperlegible, sans-serif">main</text>
    <text x="${sx + 6}" y="${sy + 2}" font-size="12" font-weight="700" fill="${red}" opacity="${startDim}" font-family="Atkinson Hyperlegible, sans-serif">start</text>
    <text x="${ox + 32}" y="${oy - 12}" font-size="12" font-weight="700" fill="${ink}" opacity="${startDim}" font-family="Atkinson Hyperlegible, sans-serif">${simState.alphaDeg}°</text>
    ${simState.switchOpen ? `<text x="78" y="22" text-anchor="middle" font-size="15" font-weight="600" fill="${red}" font-family="Caveat, cursive">switch open (start off)</text>` : ''}
    <circle cx="${ox}" cy="${oy}" r="${3 + pulse * 1.4}" fill="${ink}" />
  `;
}

export class WaveScope {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.maxSamples = 180;
    this.samples = [];
    this.sampleAccum = 0;
  }

  reset() {
    this.samples = [];
    this.sampleAccum = 0;
  }

  pushSample(mode, simState, dt) {
    if (!simState.running) return;

    // Sample interval scales naturally with dt (so 0.25x Slow slows the trace cleanly!)
    this.sampleAccum += dt;
    const step = 0.022;
    while (this.sampleAccum >= step) {
      this.sampleAccum -= step;
      const ph = simState.elecPhase;
      let primary = Math.sin(ph);
      let secondary = 0;
      let hasSecondary = true;

      if (mode === 'problem') {
        secondary = simState.pushed ? 0.38 + 0.14 * Math.sin(ph * 2) : 0;
      } else if (mode === 'split' || mode === 'capacitor') {
        const alpha = (simState.alphaDeg * Math.PI) / 180;
        secondary = simState.switchOpen ? 0 : Math.sin(ph + alpha) * (mode === 'capacitor' ? 0.92 : 0.72);
      } else if (mode === 'shaded') {
        secondary = Math.sin(ph - 0.95) * 0.82;
      }

      const prev = this.samples[this.samples.length - 1];
      const justOpened = Boolean(simState.switchOpen && prev && !prev.switchOpen);

      this.samples.push({
        primary,
        secondary,
        hasSecondary,
        switchOpen: simState.switchOpen,
        justOpened
      });

      if (this.samples.length > this.maxSamples) {
        this.samples.shift();
      }
    }
  }

  draw(mode, simState) {
    const canvas = this.canvas;
    const ctx = this.ctx;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Notebook scope grid
    const gridColor = '#D9DEE8';
    const inkColor = '#2438A8';
    const redColor = '#C8302B';

    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    const stepX = 28;
    const stepY = 24;
    for (let x = stepX; x < w; x += stepX) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = stepY; y < h; y += stepY) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const midY = h * 0.5;
    const amp = h * 0.36;

    // Zero baseline
    ctx.strokeStyle = 'rgba(36, 56, 168, 0.28)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();
    ctx.setLineDash([]);

    if (this.samples.length < 2) {
      ctx.fillStyle = redColor;
      ctx.font = '600 18px Caveat, cursive';
      ctx.textAlign = 'center';
      ctx.fillText('hit start to trace live AC waveforms', w * 0.5, midY - 10);
      ctx.restore();
      return;
    }

    const padRight = 14;
    const drawW = w - padRight;
    const startIdx = this.maxSamples - this.samples.length;
    const xAt = (i) => ((startIdx + i) / (this.maxSamples - 1)) * drawW;

    // Draw switch-open event markers
    this.samples.forEach((s, i) => {
      if (!s.justOpened) return;
      const x = xAt(i);
      ctx.strokeStyle = redColor;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(x, 12);
      ctx.lineTo(x, h - 10);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = redColor;
      ctx.font = '600 15px Caveat, cursive';
      ctx.textAlign = x > w * 0.72 ? 'right' : 'left';
      ctx.fillText('switch opens!', x + (x > w * 0.72 ? -5 : 5), 18);
    });

    // Primary wave (Blue ink)
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    this.samples.forEach((s, i) => {
      const x = xAt(i);
      const y = midY - s.primary * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Secondary wave (Correction red)
    ctx.strokeStyle = redColor;
    ctx.lineWidth = 2.2;
    if (mode === 'problem') ctx.setLineDash([5, 4]);
    ctx.beginPath();
    this.samples.forEach((s, i) => {
      const x = xAt(i);
      const y = midY - s.secondary * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Live endpoint dots
    const last = this.samples[this.samples.length - 1];
    const lx = xAt(this.samples.length - 1);

    ctx.fillStyle = inkColor;
    ctx.beginPath();
    ctx.arc(lx, midY - last.primary * amp, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = redColor;
    ctx.beginPath();
    ctx.arc(lx, midY - last.secondary * amp, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
