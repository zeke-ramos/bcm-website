# Body Count Matters: foundation

Static site. No build step, no package manager, no external requests.

## Run locally

```bash
cd bcm-site
python3 -m http.server 8000
# open http://localhost:8000
```

Use a server rather than opening files directly, so relative paths and `localStorage` behave as they will in production.

## Structure

```
index.html              Hub: hero, simulation, links, balanced-view section, merch/affiliate placeholders
css/styles.css          Design system: tokens (:root), layout, components, simulation layout
js/app.js               Shell: nav, audience banner cleanup, URL-state helper, page registry, prevalence page logic
js/sim-engine.js        Agent-based simulation engine (no DOM; works in browser and Node)
js/sim-ui.js            Binds the engine to the home page (controls, canvas, charts, share link)
js/charts.js            Dependency-free canvas line/bar/step charts (log scale supported)
js/data.js              Sourced datasets only (see rules at top of file)
pages/prevalence.html   Multi-STI prevalence by lifetime partners + multi-STI exposure explorer
pages/psychology.html   "Myth or data?" claims quiz (js/claims.js data, js/psych.js UI)
pages/demographics.html Scaffold: no statistics until sourced
privacy.html            Your existing Privacy Policy (not part of this bundle)
```

`js/charts.js`, `js/data.js` and `js/sim-ui.js` are additions to the layout you specified, to keep `app.js` and the engine focused.

### How pages boot

Each page sets `<body data-page="name">`. `app.js` runs the shared setup, then calls the function registered with `BCM.register('name', fn)`. To add a page: create the HTML, set `data-page`, register a function.

## Simulation engine

`js/sim-engine.js` exposes `BCMSim` (browser) or `module.exports` (Node).

```js
const sim = new BCMSim.Simulation({ transmission: 0.2 }, /* seed */ 42);
sim.on('generation', stats => console.log(stats.generation, stats.seeker.n));
sim.step(500);
sim.getStats();      // latest summary
sim.getHistory();    // time series arrays
sim.getSnapshot();   // { width, height, cells: Uint8Array } (bit flags in BCMSim.CELL)
sim.setParams({ screening: 0.9 });   // values are clamped to PARAM_META ranges
sim.infectRandom(20); sim.convertRandom(50, BCMSim.SEEKER); sim.seedPatch(x, y, 4, BCMSim.BONDER);
BCMSim.runHeadless(params, ticks, seed);   // returns final + tail-averaged stats
```

- **Hooks:** `tick`, `generation`, `birth`, `death`, `infection`, `bond`, `breakup`, `fixation`, `extinct`.
- **Deterministic:** same seed and parameters give the same run (seeded PRNG).
- **Data-driven UI:** `BCMSim.PARAM_META` describes every parameter (range, step, group, help text). New parameters appear as sliders automatically.
- **Mobile/game path:** the engine has no DOM or browser dependencies. Wrap it in any renderer; use `getSnapshot()` for drawing and the `intervene` methods for player actions.
- **Speed:** roughly 2,000 ticks per second on a 60x60 grid (about 1,000 agents) in Node on the test machine.

### Model summary

Two inherited strategies (bonder, flitter; the code calls flitters `SEEKER`) on a wrap-around grid. Contacts can transmit infection (SIS dynamics) and cause conception. Children cost energy, shared with an investing bonded partner, and survive more often with that investment. Crowding limits growth. Infection lowers fertility and survival. Strategy is inherited from a random parent with mutation. Fitness is surviving children credited per agent (each child credits both parents). Penalty is deaths per agent per tick, by strategy (`stats.bonder.perCapitaPenalty`, `history.penBonder`/`penSeeker`; `stats.deathsTotal` for the tick's total, `stats.deaths` by cause).

### Calibration note

Defaults were chosen **so that both strategies and the infection persist long enough to watch**, not to match real-world data. Test runs showed:

- With a large survival benefit from a second parent, bonders win.
- With no such benefit, flitters coexist or win.
- Most settings in between settle at a mixed equilibrium where the two strategies' fitness roughly equalises.

Treat any conclusion as conditional on the assumptions shown in the parameter panel.

## Content status

| Page | Status |
|---|---|
| Prevalence: STIs by lifetime partners | Sourced: HSV-2, HPV (women/men), chlamydia, trichomoniasis, M. genitalium, HIV; plus overall-only HSV-1, syphilis, gonorrhea. Each uses its source's own partner bins. All figures double-checked Dec 3, 2026. |
| Prevalence: exposure explorer | Sourced transmission figures for HPV, chlamydia, HSV-2, HIV (see `transmission` in `js/data.js`) |
| Psychology | Claims quiz live: 28 sourced claims, 7 each for straight, gay & lesbian, bi, and non-monogamy (two marked "Not enough research", unscored). Update the "Last reviewed" date in `pages/psychology.html` when claims change. Set `AMAZON_TAG` in `js/psych.js` to turn book links into affiliate links. |
| Demographics | Scaffold, no data |

Add numbers to `js/data.js` only after checking them against the cited source.

## Before going live

1. ~~Update `privacy.html` for local charts and URL-fragment share links~~ (done Dec 3, 2026). The blocking 18+ dialog was replaced with a static audience banner (`.audience-note`) on each page; `app.js` clears the old `bcm.adult` flag.
2. ~~Add a contact email to the privacy policy~~ (info@bodycountmatters.org).
3. ~~Add citations to the Psychology page~~ (done; every claim links its sources).
4. If you add ads or affiliate links, add disclosures and a consent flow where required (EU/UK).
5. The audience banner is a notice, not age verification.
