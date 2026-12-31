# PharmaLab

## Run in VS Code
1. Unzip, then in VS Code choose File > Open Folder > `PharmaLab`.
2. Extensions panel: install **Live Server** (Ritwick Dey).
3. Right-click `index.html` > **Open with Live Server**.

Needs internet (Three.js, GSAP, Chart.js load from jsDelivr) and a WebGL browser.

## Use
Top menu picks a module; bottom bar controls stages. Start simulation also turns on auto play (12 s per stage).
Receptor Activation has two stages (conformation, then ligand types). Camera reset restores the stage view.

## Scientific note
All models are conceptual and procedural, not atomic structures; distances and concentrations are illustrative.
For real β2-receptor structures see https://www.rcsb.org (PDB 2RH1, 3SN6); they are not loaded here.

## Test checklist
Each menu item and stage, every control, ligand buttons, dose slider and log toggle, concentration slider,
quiz to the final score, drag/zoom, and a tablet-width window.

## Second page
The "All content and modules" button (beside Camera reset) opens modules.html.
