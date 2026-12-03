# Systemic CapEx Simulator

**Interdependency & Sequencing of Public Capital Expenditure**

Interactive research simulation of state-funded capital allocation across three linked systems:

- **Human Capital (HC)** — fiscal base, skills, shock resilience  
- **Industrial Capacity (IC)** — productive output (requires networks to monetise)  
- **Logistics & Utilities (LU)** — value-conversion networks; endogenous wear; stress threshold ≥ 50%

Web dashboard (GitHub Pages) + Python engine with GitHub Actions automation.

---

## Repository layout

```text
├── index.html, app.js, style.css   # Web model (GitHub Pages)
├── city-bg.jpg, office-bg.jpg      # UI assets
├── SPEECH_GUIDE.md                 # ~5 min oral defense script
├── run.py                          # CLI: interactive | automated
├── requirements.txt                # matplotlib>=3.8.0
├── simulation/
│   ├── engine.py
│   └── scenarios.json
├── outputs/                        # CI artifacts (dashboard.png, report.md)
├── .github/workflows/
│   └── run_simulation.yml          # Automated scenario runs
└── README.md
```

---

## GitHub Pages (web demo)

1. Push this folder to a public repository (`main` branch).  
2. **Settings → Pages → Source:** Deploy from branch  
3. Branch: `main` · Folder: `/ (root)` · Save  

Site URL:

`https://<USERNAME>.github.io/<REPO_NAME>/`

Root must contain `index.html`.

---

## GitHub Actions (Python pipeline)

Workflow: `.github/workflows/run_simulation.yml`

Triggers:

- push / pull request to `main`  
- manual **Run workflow** (choose scenario)

Scenarios: `singapore_model`, `industrial_overdrive`

Artifacts (30 days): `outputs/dashboard.png`, `outputs/report.md`

---

## Local run

```bash
pip install -r requirements.txt

# Automated scenario (same as CI)
python run.py --mode automated --scenario singapore_model

# Interactive CLI
python run.py --mode interactive
```

Web UI: open `index.html` in a browser (or use Pages URL).

---

## Model notes

- **Structural bottleneck:** index gap > 30 → −12 to all indices  
- **Revenue:** industry scaled by network throughput × skills; tax scaled by HC  
- **Network wear:** LU depreciates when industrial/demographic load exceeds capacity  
- **Terminal stress test (cycle 6):** LU < 50% → cascading IC/HC loss  

Starting postures: Balanced programme · Industrial priority · Networks first  

---

*English-language research & simulation project.*
