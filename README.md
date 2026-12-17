# G0464: Database Rescue

A complete 2D Cyber/Tech platformer-arcade game built with modular HTML5 Canvas 2D, ES6 modules, procedural Web Audio synthesis, shifting stage geometry, firewall sentries, and persistent local save progression.

## How to Play

1. **Objective:** Restore intact database records (**Green [REC]**), identify and purge corrupted entries (**Red [ERR]**), defeat/evade patrol sentries, and reach the **Extraction Node (`EXIT OPEN`)** before the countdown timer reaches `0.0s`.
2. **Intact vs Corrupted Records:**
   - **Green [REC] Orbs:** Touch to restore records and earn points.
   - **Red [ERR] Orbs:** Corrupted data! Touching unpurged `ERR` orbs damages Runner HP—use **Purge Pulse** (`F` or Click) to neutralize them safely for bonus points.
3. **Controls:**
   - **Move:** `A` / `D` or `Left` / `Right`
   - **Jump:** `W` / `Up` / `Space`
   - **Dash:** `Shift`
   - **Purge Pulse:** `F` or `Left-Click`
   - **How to Play:** `H` (or click `? HOW TO PLAY (H)` in HUD / Main Menu)
   - **Pause:** `P` or `Esc`

## How to Run Locally

```bash
cd G0464_Database_Rescue
python -m http.server 8080
```

Open `http://localhost:8080` in your browser.
