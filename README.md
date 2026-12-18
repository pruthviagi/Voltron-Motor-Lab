# Voltron Motor Lab — 3D Interactive Lab Notebook

Interactive 3D web application explaining **how single-phase induction motors start**: **Double Revolving Field Theory**, **Split Phase**, **Capacitor Start**, and **Shaded Pole**.

## Features
- **Light Lab Notebook Theme** (`#F8F7F1` paper, `#2438A8` ballpoint ink, `#C8302B` correction red, `#F6E58D` highlighter, `#D9DEE8` `36px` graph paper grid), **Caveat 600** headlines/margin notes, and **Atkinson Hyperlegible** technical labels & tables.
- **Interactive 3D Motor Workbench (Three.js)** with **3D-tracked leader arrows & part labels**:
  - **0. Why 1-phase hums (Double Revolving Field Theory):** Pulsing stator flux splitting into opposite CW and CCW rotating fields (`0` net torque) — plus a **"Push Rotor by Hand"** button to break the tie.
  - **1. Split Phase (~30°):** Main winding + thin red start winding + 3D **centrifugal switch** on the rear shaft that snaps open at 75% synchronous speed.
  - **2. Capacitor Start (~90°):** Series capacitor on top of the stator frame producing a near-circular rotating field and 3–4× starting torque.
  - **3. Shaded Pole:** Salient-pole stator with red **copper shading rings** seated in slotted pole tips and live 3D sweeping flux arrows.
- **Live Waveforms & Synchronized Notebook Diagrams:** Real-time scrolling AC oscilloscope (`I_main`, `I_start` dropping at `switch opens!`, and lagging shaded-pole flux), animated circuit schematic, live phasor diagram, segmented torque bar (`1×` to `4×` full load), and **Start All 3 Fixes** side-by-side race.

## Run Locally
```powershell
python -m http.server 8123
```
Then open `http://localhost:8123/` in your browser.

## Live Site (GitHub Pages)
In GitHub **Settings → Pages**, set **Deploy from a branch** (`main` / `/ (root)`) to publish at:
`https://pruthviagi.github.io/Voltron-Motor-Lab/`

## License
Released under the [MIT License](LICENSE) — Copyright (c) 2026 Pruthvi M.
