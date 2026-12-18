// Authoritative specs and physics parameters for the 3D Lab Notebook motor simulator.

export const MOTOR_MODES = {
  problem: {
    id: 'problem',
    title: 'Why it only hums',
    note: 'equal and opposite, so the rotor only hums',
    circuitNote: 'single winding only',
    angleDeg: 0,
    angleBadge: 'α = 0° (no split)',
    torqueMin: 0,
    torqueMax: 0,
    torqueLabel: '0×',
    syncRpm: 1500,
    ratedRpm: 1425,
    accelRate: 0.0,
    hasSwitch: false,
    cutoutRatio: 0,
    hasManualPush: true,
    calloutIdle: 'hit start to energize the single winding!',
    calloutRunningLocked: 'forward = backward torque -> rotor only hums! try pushing by hand.',
    calloutRunningPushed: 'manual spin broke the tie — forward torque wins!',
    phasorCaption:
      'One pulsing stator field splits into equal forward and backward fields. Net start torque is zero.',
    phasorHandnote: 'push rotor to break the tie!',
    appTitle: 'Needs manual spin',
    appSub: 'Not self-starting on 1-phase AC alone',
    appIcon: 'problem',
    steps: [
      '<strong>Pulsing field:</strong> Single winding creates flux oscillating on one axis.',
      '<strong>Equal split:</strong> Two opposite rotating fields pull CW & CCW equally.',
      '<strong>Zero start:</strong> Net torque is 0 — unless you push the shaft!'
    ]
  },

  split: {
    id: 'split',
    title: 'Split phase',
    note: 'thin wire gives a ~30° push!',
    circuitNote: 'thin wire + centrifugal switch',
    angleDeg: 30,
    angleBadge: 'α ≈ 30°',
    torqueMin: 1.5,
    torqueMax: 2.0,
    torqueLabel: '1.5 to 2×',
    syncRpm: 1500,
    ratedRpm: 1430,
    accelRate: 0.36,
    hasSwitch: true,
    cutoutRatio: 0.75,
    hasManualPush: false,
    calloutIdle: 'hit start to energize main + thin start windings!',
    calloutStarting: 'switch closed: thin start winding leads main by ~30°!',
    calloutCutout: '75% speed reached — centrifugal switch snaps open!',
    calloutRunning: 'running smoothly on main winding alone.',
    phasorCaption:
      'Thin high-resistance start winding makes its current lead main current by ~30°, creating an elliptical rotating field.',
    phasorHandnote: 'this gives the push!',
    appTitle: 'Fans, blowers',
    appSub: 'Up to about 0.4 kW',
    appIcon: 'fan',
    steps: [
      '<strong>Phase split:</strong> Thin start winding leads main winding by ~30°.',
      '<strong>Rotor push:</strong> Elliptical rotating field spins rotor up (1.5–2× torque).',
      '<strong>Switch opens:</strong> At ~75% speed, centrifugal switch cuts start winding out.'
    ]
  },

  capacitor: {
    id: 'capacitor',
    title: 'Capacitor start',
    note: 'capacitor pushes lead to ~90°!',
    circuitNote: 'series capacitor + switch',
    angleDeg: 88,
    angleBadge: 'α ≈ 90°',
    torqueMin: 3.0,
    torqueMax: 4.0,
    torqueLabel: '3 to 4×',
    syncRpm: 1500,
    ratedRpm: 1445,
    accelRate: 0.68,
    hasSwitch: true,
    cutoutRatio: 0.75,
    hasManualPush: false,
    calloutIdle: 'hit start to see high-torque ~90° capacitor starting!',
    calloutStarting: 'capacitor pushes start current ~90° ahead -> circular field!',
    calloutCutout: 'fast spin-up! centrifugal switch disconnects capacitor at 75% speed.',
    calloutRunning: 'cruising on main winding at high efficiency.',
    phasorCaption:
      'Series capacitor shifts start current nearly 90° ahead of main current — maximum sin(α) push and near-circular field.',
    phasorHandnote: 'strongest starting kick!',
    appTitle: 'Compressors, pumps',
    appSub: 'Up to several kW',
    appIcon: 'compressor',
    steps: [
      '<strong>Near-90° shift:</strong> Series capacitor aligns windings into an almost circular field.',
      '<strong>High start torque:</strong> 3–4× full-load torque accelerates heavy loads fast.',
      '<strong>Switch opens:</strong> Centrifugal switch drops capacitor out at ~75% speed.'
    ]
  },

  shaded: {
    id: 'shaded',
    title: 'Shaded pole',
    note: 'copper ring makes that flux lag',
    circuitNote: 'no switch · salient poles',
    angleDeg: 28,
    angleBadge: 'Flux lags',
    torqueMin: 0.35,
    torqueMax: 0.5,
    torqueLabel: 'up to 0.5×',
    syncRpm: 1500,
    ratedRpm: 1360,
    accelRate: 0.19,
    hasSwitch: false,
    cutoutRatio: 0,
    hasManualPush: false,
    calloutIdle: 'hit start to watch magnetic flux sweep across the poles!',
    calloutStarting: 'induced current in copper ring delays shaded flux -> field sweeps!',
    calloutRunning: 'flux sweeps unshaded -> shaded continuously (no switch needed).',
    phasorCaption:
      'Induced eddy current in the copper shading ring opposes flux change, making shaded flux lag open-pole flux.',
    phasorHandnote: 'field sweeps across pole!',
    appTitle: 'Small fans, hoods',
    appSub: 'Up to about 40 W',
    appIcon: 'hood',
    steps: [
      '<strong>Flux builds:</strong> Unshaded pole half magnetizes first while copper ring opposes change.',
      '<strong>Field sweeps:</strong> As AC peaks and falls, net flux shifts toward the copper ring.',
      '<strong>Gentle spin:</strong> Sweeping field drags the squirrel-cage rotor (up to 0.5× torque).'
    ]
  }
};

export const APP_ICONS_SVG = {
  problem: `
    <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
      <circle cx="22" cy="22" r="16" stroke-dasharray="4 3"/>
      <path d="M16 22 H28 M22 16 V28" />
    </svg>`,
  fan: `
    <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="22" cy="22" r="18"/>
      <circle cx="22" cy="22" r="3"/>
      <path d="M22 19 C17 12, 23 7, 27 12 C29 15, 25 19, 22 19 Z"/>
      <path d="M25 23 C33 21, 36 28, 30 31 C27 32, 24 27, 25 23 Z"/>
      <path d="M19 23 C14 30, 8 25, 12 20 C14 17, 19 20, 19 23 Z"/>
    </svg>`,
  compressor: `
    <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="8" y="16" width="28" height="16" rx="8"/>
      <circle cx="15" cy="11" r="5"/>
      <path d="M15 11 L18 9"/>
      <path d="M26 16 V11 H33"/>
      <path d="M13 32 V37 M31 32 V37"/>
    </svg>`,
  hood: `
    <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M17 7 H27 V18 L37 29 H7 L17 18 Z"/>
      <path d="M13 33 L12 37 M19 33 L19 38 M25 33 L25 38 M31 33 L32 37"/>
    </svg>`
};
