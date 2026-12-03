/*!
 * Body Count Matters: Mating Strategies Automata (sim-engine.js)
 *
 * A seeded, deterministic, agent-based model on a toroidal grid. Agents are
 * either BONDERS (long-term pair-bonding / investing) or SEEKERS (high-turnover,
 * low-investment). They move, meet neighbours, form or avoid bonds, spread an
 * infection, conceive, pay reproductive costs and die. Strategy is inherited
 * (with mutation), so strategy frequencies evolve.
 *
 * THIS IS A TOY MODEL. Results follow from the assumptions and parameters,
 * not from measured human behaviour. Treat it as a way to explore trade-offs.
 *
 * Environment: no DOM, no network, no dependencies. Runs in a browser (global
 * `BCMSim`) and in Node (`require('./sim-engine.js')`), so the same engine can
 * back a web page, a headless experiment, or a mobile/game wrapper.
 *
 * Public API (see README.md for more):
 *   const sim = new BCMSim.Simulation(params, seed);
 *   sim.step(n)                 advance n ticks
 *   sim.setParams({...})        change parameters live (values are clamped)
 *   sim.reset(seed)             restart (re-reads reset-only params)
 *   sim.getStats()              latest summary statistics
 *   sim.getHistory()            time series for charts
 *   sim.getSnapshot()           compact per-cell byte grid for rendering
 *   sim.on(event, fn)           hooks: tick, generation, birth, death,
 *                               infection, bond, breakup, fixation, extinct
 *   sim.infectRandom(n), sim.convertRandom(n, strategy), sim.seedPatch(...)
 *   BCMSim.PARAM_META, BCMSim.DEFAULTS, BCMSim.PRESETS, BCMSim.runHeadless()
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.BCMSim = factory();
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var BONDER = 0, SEEKER = 1;
    var FEMALE = 0, MALE = 1;

    // Bit flags used in snapshot cells.
    var CELL = { PRESENT: 1, SEEKER: 2, MALE: 4, INFECTED: 8, BONDED: 16, JUVENILE: 32 };

    /**
     * Parameter definitions. The UI builds its controls from this list, so adding
     * a parameter here (and using it in the engine) is all that is needed.
     * resetOnly: only read when the world is (re)created.
     */
    var PARAM_META = [
        // World
        { key: 'gridSize', group: 'World', label: 'Grid size', min: 24, max: 96, step: 4, def: 60, resetOnly: true,
          help: 'Width and height of the wrap-around grid.' },
        { key: 'initialDensity', group: 'World', label: 'Starting population density', min: 0.05, max: 0.8, step: 0.05, def: 0.3, resetOnly: true,
          help: 'Share of cells occupied at the start.' },
        { key: 'crowding', group: 'World', label: 'Crowding penalty', min: 0, max: 2, step: 0.05, def: 1.0,
          help: 'How strongly nearby neighbours reduce each agent\'s income. Keeps the population from growing forever.' },

        // Strategies
        { key: 'seekerShare', group: 'Strategies', label: 'Starting share of flitters', min: 0, max: 1, step: 0.05, def: 0.3, resetOnly: true,
          help: 'Fraction of the starting population using the flitter (high-turnover) strategy.' },
        { key: 'mutationRate', group: 'Strategies', label: 'Strategy mutation rate', min: 0, max: 0.2, step: 0.005, def: 0.02,
          help: 'Chance a newborn gets the other strategy.' },
        { key: 'screening', group: 'Strategies', label: 'Bonder screening skill', min: 0, max: 1, step: 0.05, def: 0.5,
          help: 'Chance a bonder correctly turns down a flitter suitor. Screening costs energy.' },
        { key: 'seekerContacts', group: 'Strategies', label: 'Flitter contact attempts per tick', min: 0, max: 6, step: 1, def: 3,
          help: 'How many partners a flitter tries to meet each tick.' },
        { key: 'pairProb', group: 'Strategies', label: 'Pair-bonding attempt rate', min: 0, max: 1, step: 0.05, def: 0.5,
          help: 'Chance an unpaired bonder looks for a partner each tick.' },
        { key: 'breakupRate', group: 'Strategies', label: 'Bond breakup rate (per tick)', min: 0, max: 0.2, step: 0.005, def: 0.01,
          help: 'Chance an existing bond ends each tick.' },
        { key: 'extraPairRate', group: 'Strategies', label: 'Outside-contact rate for bonded agents', min: 0, max: 0.3, step: 0.005, def: 0.02,
          help: 'Chance a bonded agent has a contact outside the bond each tick.' },
        { key: 'bondedReceptivity', group: 'Strategies', label: 'Bonded agents\' receptivity to outside advances', min: 0, max: 1, step: 0.01, def: 0.5,
          help: 'Chance a bonded agent accepts an advance from a flitter. 0 = never.' },

        // STI
        { key: 'initialInfection', group: 'Infection', label: 'Starting prevalence', min: 0, max: 0.5, step: 0.01, def: 0.08, resetOnly: true,
          help: 'Share of agents infected at the start.' },
        { key: 'transmission', group: 'Infection', label: 'Transmission chance per contact', min: 0, max: 1, step: 0.01, def: 0.15,
          help: 'Chance a contact between an infected and a susceptible agent transmits.' },
        { key: 'casualProtection', group: 'Infection', label: 'Protection use in new / outside contacts', min: 0, max: 1, step: 0.05, def: 0.3,
          help: 'Reduces both transmission and conception in contacts outside an established bond.' },
        { key: 'recovery', group: 'Infection', label: 'Recovery rate (per tick)', min: 0, max: 0.5, step: 0.005, def: 0.0,
          help: '0 = lifelong infection. Higher = clears quickly, and agents can be reinfected.' },
        { key: 'fertilityPenalty', group: 'Infection', label: 'Fertility penalty', min: 0, max: 1, step: 0.05, def: 0.3,
          help: 'Reduction in conception chance when either partner is infected.' },
        { key: 'infMortality', group: 'Infection', label: 'Extra mortality when infected', min: 0, max: 0.1, step: 0.001, def: 0.002,
          help: 'Added chance of death each tick for infected agents.' },
        { key: 'maleToFemale', group: 'Infection', label: 'Male-to-female transmission multiplier', min: 0.5, max: 3, step: 0.1, def: 1.0,
          help: '1 = symmetric. Above 1 makes male-to-female transmission more likely.' },

        // Reproduction
        { key: 'conceptionProb', group: 'Reproduction', label: 'Conception chance per contact', min: 0, max: 1, step: 0.01, def: 0.25,
          help: 'Chance a contact with a fertile female leads to conception.' },
        { key: 'childCost', group: 'Reproduction', label: 'Energy cost per child', min: 0.5, max: 10, step: 0.5, def: 3,
          help: 'Total energy parents must pay per child conceived.' },
        { key: 'childrenPerBirth', group: 'Reproduction', label: 'Children per birth', min: 1, max: 3, step: 1, def: 1,
          help: 'Children conceived at once (each costs energy; each can fail to survive).' },
        { key: 'paternalShare', group: 'Reproduction', label: 'Partner\'s share of child cost', min: 0, max: 1, step: 0.05, def: 0.5,
          help: 'Share of the cost paid by an investing bonded partner. If no one invests, the mother pays everything.' },
        { key: 'investmentWeight', group: 'Reproduction', label: 'Investment weight (survival benefit)', min: 0, max: 1, step: 0.05, def: 0.3,
          help: 'How much an investing partner raises child survival: 0 = no benefit, 1 = survival guaranteed.' },
        { key: 'baseChildSurvival', group: 'Reproduction', label: 'Child survival without investment', min: 0.05, max: 1, step: 0.05, def: 0.7,
          help: 'Chance a child survives to independence when only the mother invests.' },

        // Advanced
        { key: 'seekerMobility', group: 'Advanced', label: 'Flitter movement chance', min: 0, max: 1, step: 0.05, def: 0.9 },
        { key: 'moveProb', group: 'Advanced', label: 'Unpaired bonder movement chance', min: 0, max: 1, step: 0.05, def: 0.5 },
        { key: 'searchRadius', group: 'Advanced', label: 'Meeting radius (cells)', min: 1, max: 3, step: 1, def: 2 },
        { key: 'contactRate', group: 'Advanced', label: 'Contact chance inside a bond (per tick)', min: 0, max: 1, step: 0.05, def: 0.6 },
        { key: 'seekerStay', group: 'Advanced', label: 'Ticks a flitter stays in a bond', min: 1, max: 10, step: 1, def: 2 },
        { key: 'screeningCost', group: 'Advanced', label: 'Energy cost of screening', min: 0, max: 1, step: 0.05, def: 0.15 },
        { key: 'matingEffort', group: 'Advanced', label: 'Energy cost per contact attempt (flitters)', min: 0, max: 1, step: 0.05, def: 0.1 },
        { key: 'income', group: 'Advanced', label: 'Income per tick', min: 0.5, max: 2, step: 0.05, def: 1.0 },
        { key: 'upkeep', group: 'Advanced', label: 'Upkeep per tick', min: 0.1, max: 1.5, step: 0.05, def: 0.6 },
        { key: 'energyCap', group: 'Advanced', label: 'Energy cap', min: 5, max: 50, step: 1, def: 20 },
        { key: 'startEnergy', group: 'Advanced', label: 'Newborn energy', min: 1, max: 15, step: 0.5, def: 6 },
        { key: 'baseMortality', group: 'Advanced', label: 'Background mortality (per tick)', min: 0, max: 0.05, step: 0.001, def: 0.004 },
        { key: 'maturityAge', group: 'Advanced', label: 'Age of maturity (ticks)', min: 2, max: 30, step: 1, def: 8 },
        { key: 'maxAge', group: 'Advanced', label: 'Maximum age (ticks)', min: 30, max: 200, step: 5, def: 70 },
        { key: 'gestation', group: 'Advanced', label: 'Ticks between births (mother)', min: 0, max: 10, step: 1, def: 3 },
        { key: 'generationLength', group: 'Advanced', label: 'Ticks per "generation" (reporting only)', min: 5, max: 100, step: 5, def: 25 }
    ];

    var DEFAULTS = {};
    var META_BY_KEY = {};
    PARAM_META.forEach(function (m) { DEFAULTS[m.key] = m.def; META_BY_KEY[m.key] = m; });

    /** Illustrative scenarios. These are parameter sets, not claims about reality. */
    var PRESETS = {
        baseline: { label: 'Baseline', params: {} },
        noSti: { label: 'No infection', params: { initialInfection: 0, transmission: 0 } },
        chronic: { label: 'Common chronic infection (lifelong, low harm)',
            params: { initialInfection: 0.1, transmission: 0.2, recovery: 0, fertilityPenalty: 0.05, infMortality: 0.0005 } },
        harsh: { label: 'Harsh infection (high transmission, high harm)',
            params: { initialInfection: 0.1, transmission: 0.3, recovery: 0, fertilityPenalty: 0.6, infMortality: 0.01, casualProtection: 0.1 } },
        protected: { label: 'High protection use',
            params: { casualProtection: 0.9 } },
        highInvestment: { label: 'Child survival depends heavily on a second parent',
            params: { investmentWeight: 1, baseChildSurvival: 0.25, paternalShare: 0.6 } },
        lowInvestment: { label: 'Second parent adds little',
            params: { investmentWeight: 0.1, baseChildSurvival: 0.7 } },
        savvy: { label: 'Bonders screen well',
            params: { screening: 0.95 } },
        naive: { label: 'Bonders screen poorly',
            params: { screening: 0 } }
    };

    function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

    function mulberry32(seed) {
        var a = seed >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) | 0;
            var t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function Simulation(params, seed) {
        this.params = Object.assign({}, DEFAULTS);
        this._listeners = {};
        this.setParams(params || {});
        this.reset(seed);
    }

    var P = Simulation.prototype;

    // ---------- configuration ----------

    P.setParams = function (partial) {
        for (var k in partial) {
            if (!Object.prototype.hasOwnProperty.call(partial, k)) continue;
            var m = META_BY_KEY[k];
            if (!m) continue;
            var v = Number(partial[k]);
            if (!isFinite(v)) continue;
            v = clamp(v, m.min, m.max);
            if (m.step >= 1) v = Math.round(v);
            this.params[k] = v;
        }
        return this.params;
    };

    P.reset = function (seed) {
        var p = this.params;
        this.seed = (seed == null ? (Date.now() & 0x7fffffff) : seed) >>> 0;
        this.rng = mulberry32(this.seed);
        this.width = this.height = Math.round(p.gridSize);
        this.grid = new Array(this.width * this.height);
        for (var i = 0; i < this.grid.length; i++) this.grid[i] = null;
        this.agents = [];
        this.tick = 0;
        this.extinct = false;
        this._fixationFired = false;
        this._nextId = 1;
        this._snapshot = { width: this.width, height: this.height, cells: new Uint8Array(this.width * this.height) };
        this._c = this._newCounters();
        this._tmp = [];
        this.history = this._newHistory();

        for (var y = 0; y < this.height; y++) {
            for (var x = 0; x < this.width; x++) {
                if (this.rng() >= p.initialDensity) continue;
                var age = Math.floor(p.maturityAge + this.rng() * (p.maxAge * 0.5 - p.maturityAge));
                this._spawn(x, y,
                    this.rng() < 0.5 ? FEMALE : MALE,
                    this.rng() < p.seekerShare ? SEEKER : BONDER,
                    this.rng() < p.initialInfection ? 1 : 0,
                    p.startEnergy * (0.6 + this.rng() * 0.8),
                    Math.max(age, p.maturityAge));
            }
        }
        this._record();
        return this;
    };

    // ---------- hooks ----------

    P.on = function (evt, fn) {
        (this._listeners[evt] = this._listeners[evt] || []).push(fn);
        return this;
    };
    P.off = function (evt, fn) {
        var l = this._listeners[evt];
        if (!l) return this;
        this._listeners[evt] = fn ? l.filter(function (f) { return f !== fn; }) : [];
        return this;
    };
    P._emit = function (evt, data) {
        var l = this._listeners[evt];
        if (!l || !l.length) return;
        for (var i = 0; i < l.length; i++) l[i](data, this);
    };
    P._has = function (evt) { var l = this._listeners[evt]; return !!(l && l.length); };

    // ---------- core loop ----------

    P.step = function (n) {
        n = n == null ? 1 : n;
        for (var i = 0; i < n && !this.extinct; i++) this._stepOnce();
        return this.stats;
    };

    P._stepOnce = function () {
        this.tick++;
        this._c = this._newCounters();

        var order = this.agents.slice();
        this._shuffle(order);
        for (var i = 0; i < order.length; i++) {
            if (order[i].alive) this._act(order[i]);
        }
        this._economy();
        this.agents = this.agents.filter(function (a) { return a.alive; });
        this._record();

        this._emit('tick', this.stats);
        if (this.tick % this.params.generationLength === 0) this._emit('generation', this.stats);
        if (this.agents.length === 0) {
            this.extinct = true;
            this._emit('extinct', this.stats);
        } else if (!this._fixationFired &&
                   (this.stats.bonder.n === 0 || this.stats.seeker.n === 0)) {
            this._fixationFired = true;
            this._emit('fixation', { winner: this.stats.bonder.n === 0 ? 'seeker' : 'bonder', stats: this.stats });
        }
    };

    P._act = function (a) {
        var p = this.params;
        if (a.age < p.maturityAge) return; // juveniles only age and eat

        if (a.partner) {
            if (a.deserter && this.tick - a.bondStart >= p.seekerStay) { this._breakBond(a); return; }
            if (this.rng() < p.breakupRate * 0.5) { this._breakBond(a); return; }
            if (a.sex === FEMALE && this.rng() < p.contactRate) this._contact(a, a.partner, true);
            if (this.rng() < p.extraPairRate) {
                var o = this._pick(a, p.searchRadius, 1);
                if (o) this._contact(a, o, false);
            }
            return;
        }

        this._maybeMove(a);

        var b;
        if (a.strat === BONDER) {
            if (this.rng() < p.pairProb) {
                b = this._pick(a, p.searchRadius, 0);
                if (!b) return;
                if (p.screening > 0) a.energy -= p.screeningCost * p.screening;
                if (b.strat === BONDER) {
                    this._bond(a, b, null);
                    this._contact(a, b, false);
                } else if (this.rng() >= p.screening) {
                    this._bond(a, b, b); // duped: the seeker will leave
                    this._contact(a, b, false);
                }
            }
        } else {
            for (var i = 0; i < p.seekerContacts && !a.partner; i++) {
                a.energy -= p.matingEffort;
                b = this._pick(a, p.searchRadius, 1); // may be unpaired or already bonded
                if (!b) continue;
                if (b.partner) {
                    // Advance toward a bonded agent: accepted only sometimes, and never forms a bond.
                    if (this.rng() < p.bondedReceptivity) this._contact(a, b, false);
                } else if (b.strat === SEEKER) {
                    this._contact(a, b, false);
                } else if (this.rng() >= p.screening) {
                    this._bond(a, b, a);
                    this._contact(a, b, false);
                }
            }
        }
    };

    P._maybeMove = function (a) {
        var p = this.params;
        if (this.rng() >= (a.strat === SEEKER ? p.seekerMobility : p.moveProb)) return;
        var W = this.width, H = this.height;
        var dx = Math.floor(this.rng() * 3) - 1, dy = Math.floor(this.rng() * 3) - 1;
        if (!dx && !dy) return;
        var nx = (a.x + dx + W) % W, ny = (a.y + dy + H) % H;
        if (this.grid[ny * W + nx]) return;
        this.grid[a.y * W + a.x] = null;
        a.x = nx; a.y = ny;
        this.grid[ny * W + nx] = a;
    };

    /**
     * Reservoir-sample one eligible neighbour within `r` cells.
     * mode 0: unpaired adult of the opposite sex. mode 1: any adult of the opposite sex except own partner.
     */
    P._pick = function (a, r, mode) {
        var W = this.width, H = this.height, g = this.grid, mat = this.params.maturityAge;
        var chosen = null, count = 0;
        for (var dy = -r; dy <= r; dy++) {
            var y = (a.y + dy + H) % H;
            for (var dx = -r; dx <= r; dx++) {
                if (!dx && !dy) continue;
                var b = g[y * W + ((a.x + dx + W) % W)];
                if (!b || b.sex === a.sex || b.age < mat) continue;
                if (mode === 0) { if (b.partner) continue; }
                else if (b === a.partner) continue;
                count++;
                if (this.rng() * count < 1) chosen = b;
            }
        }
        return chosen;
    };

    P._bond = function (a, b, deserter) {
        a.partner = b; b.partner = a;
        a.bondStart = b.bondStart = this.tick;
        a.deserter = (deserter === a);
        b.deserter = (deserter === b);
        a.partners++; b.partners++;
        this._c.bonds++;
        if (this._has('bond')) this._emit('bond', { a: a, b: b, deceptive: !!deserter });
    };

    P._breakBond = function (a) {
        var b = a.partner;
        if (!b) return;
        a.partner = b.partner = null;
        a.deserter = b.deserter = false;
        this._c.breakups++;
        if (this._has('breakup')) this._emit('breakup', { a: a, b: b });
    };

    /** One sexual contact. `established` = inside an existing bond (no protection). */
    P._contact = function (a, b, established) {
        var p = this.params;
        var prot = established ? 0 : p.casualProtection;
        if (!established) {
            // New-partner events (bond formation already counts once).
            if (!(a.partner === b)) { a.partners++; b.partners++; }
        }
        var anyInfected = (a.inf || b.inf) ? 1 : 0;

        if (a.inf !== b.inf) {
            var src = a.inf ? a : b, dst = a.inf ? b : a;
            var tau = p.transmission * (1 - prot);
            if (src.sex === MALE && dst.sex === FEMALE) tau = Math.min(1, tau * p.maleToFemale);
            if (this.rng() < tau) {
                dst.inf = 1;
                this._c.newInf++;
                if (this._has('infection')) this._emit('infection', { source: src, target: dst });
            }
        }

        var f = a.sex === FEMALE ? a : b, m = a.sex === FEMALE ? b : a;
        if (f.cooldown > 0 || f.age < p.maturityAge) return;
        var pc = p.conceptionProb * (1 - prot) * (anyInfected ? (1 - p.fertilityPenalty) : 1);
        if (this.rng() < pc) this._conceive(f, m);
    };

    P._conceive = function (f, m) {
        var p = this.params, n = p.childrenPerBirth, total = p.childCost * n;

        // Is there room for the children?
        var spots = this._emptyAround(f, 1);
        if (!spots.length) spots = this._emptyAround(f, 2);
        if (!spots.length) return;

        // Investment comes from the mother's bonded partner (who may not be the genetic father).
        var inv = f.partner && f.partner.alive && f.partner.sex === MALE && f.partner.strat === BONDER ? f.partner : null;
        if (inv && inv.energy < total * p.paternalShare + 1) inv = null;
        var motherPays = inv ? total * (1 - p.paternalShare) : total;
        if (f.energy < motherPays + 1) return;

        f.energy -= motherPays;
        if (inv) inv.energy -= total * p.paternalShare;
        f.cooldown = p.gestation;

        var surv = p.baseChildSurvival + (inv ? p.investmentWeight * (1 - p.baseChildSurvival) : 0);
        for (var i = 0; i < n && spots.length; i++) {
            if (this.rng() >= surv) continue;
            var s = spots.splice(Math.floor(this.rng() * spots.length), 1)[0];
            var strat = this.rng() < 0.5 ? f.strat : m.strat;
            if (this.rng() < p.mutationRate) strat = 1 - strat;
            var child = this._spawn(s.x, s.y, this.rng() < 0.5 ? FEMALE : MALE, strat, 0, p.startEnergy, 0);
            f.offspring++; m.offspring++;
            this._c.births++;
            this._c.credit[f.strat]++; this._c.credit[m.strat]++;
            if (this._has('birth')) this._emit('birth', { child: child, mother: f, father: m, invested: !!inv });
        }
    };

    P._emptyAround = function (a, r) {
        var W = this.width, H = this.height, out = [];
        for (var dy = -r; dy <= r; dy++) {
            var y = (a.y + dy + H) % H;
            for (var dx = -r; dx <= r; dx++) {
                var x = (a.x + dx + W) % W;
                if (!this.grid[y * W + x]) out.push({ x: x, y: y });
            }
        }
        return out;
    };

    P._economy = function () {
        var p = this.params, W = this.width, H = this.height, g = this.grid;
        for (var i = 0; i < this.agents.length; i++) {
            var a = this.agents[i];
            if (!a.alive) continue;

            var nb = 0;
            for (var dy = -1; dy <= 1; dy++) {
                var y = (a.y + dy + H) % H;
                for (var dx = -1; dx <= 1; dx++) {
                    if ((dx || dy) && g[y * W + ((a.x + dx + W) % W)]) nb++;
                }
            }
            var inc = p.income * (1 - p.crowding * nb / 8);
            if (inc < 0) inc = 0;
            a.energy = Math.min(p.energyCap, a.energy + inc - p.upkeep);
            a.age++;
            if (a.cooldown > 0) a.cooldown--;
            if (a.inf && p.recovery > 0 && this.rng() < p.recovery) a.inf = 0;

            if (a.energy <= 0) this._kill(a, 'starvation');
            else if (a.age >= p.maxAge) this._kill(a, 'old_age');
            else if (this.rng() < p.baseMortality) this._kill(a, 'background');
            else if (a.inf && this.rng() < p.infMortality) this._kill(a, 'disease');
        }
    };

    P._kill = function (a, cause) {
        if (a.partner) { a.partner.partner = null; a.partner.deserter = false; a.partner = null; }
        a.alive = false;
        this.grid[a.y * this.width + a.x] = null;
        this._c.deaths[cause]++;
        this._c.deathsBy[a.strat]++;
        if (this._has('death')) this._emit('death', { agent: a, cause: cause });
    };

    P._spawn = function (x, y, sex, strat, inf, energy, age) {
        var a = {
            id: this._nextId++, x: x, y: y, sex: sex, strat: strat, inf: inf,
            energy: energy, age: age, partner: null, bondStart: 0, deserter: false,
            cooldown: 0, partners: 0, offspring: 0, alive: true
        };
        this.grid[y * this.width + x] = a;
        this.agents.push(a);
        return a;
    };

    P._shuffle = function (arr) {
        for (var i = arr.length - 1; i > 0; i--) {
            var j = Math.floor(this.rng() * (i + 1));
            var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
        }
    };

    // ---------- statistics ----------

    P._newCounters = function () {
        return { births: 0, newInf: 0, bonds: 0, breakups: 0, credit: [0, 0], deathsBy: [0, 0],
                 deaths: { starvation: 0, old_age: 0, background: 0, disease: 0 } };
    };

    P._newHistory = function () {
        return { tick: [], population: [], bonder: [], seeker: [], prevalence: [], prevBonder: [], prevSeeker: [],
                 fitBonder: [], fitSeeker: [], penBonder: [], penSeeker: [], births: [], deaths: [], newInfections: [] };
    };

    P._record = function () {
        var s = { n: 0, inf: 0, energy: 0, partners: 0, offspring: 0 };
        var by = [Object.assign({}, s), Object.assign({}, s)];
        var bonded = 0, females = 0;
        for (var i = 0; i < this.agents.length; i++) {
            var a = this.agents[i], t = by[a.strat];
            t.n++; t.inf += a.inf; t.energy += a.energy; t.partners += a.partners; t.offspring += a.offspring;
            if (a.partner) bonded++;
            if (a.sex === FEMALE) females++;
        }
        function fin(t, credit, died) {
            return {
                n: t.n,
                infected: t.inf,
                prevalence: t.n ? t.inf / t.n : 0,
                meanEnergy: t.n ? t.energy / t.n : 0,
                meanPartners: t.n ? t.partners / t.n : 0,
                meanOffspring: t.n ? t.offspring / t.n : 0,
                perCapitaCredit: t.n ? credit / t.n : 0,
                deaths: died,
                perCapitaPenalty: t.n ? died / t.n : 0
            };
        }
        var pop = this.agents.length, infected = by[0].inf + by[1].inf;
        var c = this._c;
        this.stats = {
            tick: this.tick,
            generation: Math.floor(this.tick / this.params.generationLength),
            population: pop,
            bonder: fin(by[0], c.credit[BONDER], c.deathsBy[BONDER]),
            seeker: fin(by[1], c.credit[SEEKER], c.deathsBy[SEEKER]),
            infected: infected,
            prevalence: pop ? infected / pop : 0,
            bondedShare: pop ? bonded / pop : 0,
            femaleShare: pop ? females / pop : 0,
            births: c.births,
            newInfections: c.newInf,
            bondsFormed: c.bonds,
            breakups: c.breakups,
            deaths: Object.assign({}, c.deaths),   // by cause
            deathsTotal: c.deathsBy[BONDER] + c.deathsBy[SEEKER]
        };

        var h = this.history, S = this.stats;
        h.tick.push(S.tick); h.population.push(pop);
        h.bonder.push(S.bonder.n); h.seeker.push(S.seeker.n);
        h.prevalence.push(S.prevalence); h.prevBonder.push(S.bonder.prevalence); h.prevSeeker.push(S.seeker.prevalence);
        h.fitBonder.push(S.bonder.perCapitaCredit); h.fitSeeker.push(S.seeker.perCapitaCredit);
        h.penBonder.push(S.bonder.perCapitaPenalty); h.penSeeker.push(S.seeker.perCapitaPenalty);
        h.births.push(S.births); h.deaths.push(S.deathsTotal); h.newInfections.push(S.newInfections);
        if (h.tick.length > 4000) {
            for (var k in h) h[k].splice(0, 500);
        }
    };

    P.getStats = function () { return this.stats; };
    P.getHistory = function () { return this.history; };

    /** Compact render data. `cells` is reused between calls (copy it if you need to keep it). */
    P.getSnapshot = function () {
        var cells = this._snapshot.cells, g = this.grid, mat = this.params.maturityAge;
        for (var i = 0; i < g.length; i++) {
            var a = g[i];
            if (!a) { cells[i] = 0; continue; }
            cells[i] = CELL.PRESENT |
                (a.strat === SEEKER ? CELL.SEEKER : 0) |
                (a.sex === MALE ? CELL.MALE : 0) |
                (a.inf ? CELL.INFECTED : 0) |
                (a.partner ? CELL.BONDED : 0) |
                (a.age < mat ? CELL.JUVENILE : 0);
        }
        return this._snapshot;
    };

    // ---------- interventions (for game-style interaction) ----------

    P.infectRandom = function (n) {
        var healthy = this.agents.filter(function (a) { return !a.inf; });
        this._shuffle(healthy);
        var k = Math.min(n, healthy.length);
        for (var i = 0; i < k; i++) healthy[i].inf = 1;
        return k;
    };

    P.convertRandom = function (n, strategy) {
        var other = this.agents.filter(function (a) { return a.strat !== strategy; });
        this._shuffle(other);
        var k = Math.min(n, other.length);
        for (var i = 0; i < k; i++) other[i].strat = strategy;
        return k;
    };

    /** Convert every agent within `r` cells of (x, y) to `strategy`. */
    P.seedPatch = function (x, y, r, strategy) {
        var W = this.width, H = this.height, count = 0;
        for (var dy = -r; dy <= r; dy++) {
            for (var dx = -r; dx <= r; dx++) {
                var a = this.grid[((y + dy + H) % H) * W + ((x + dx + W) % W)];
                if (a && a.strat !== strategy) { a.strat = strategy; count++; }
            }
        }
        return count;
    };

    P.infectAt = function (x, y) {
        var a = this.grid[y * this.width + x];
        if (!a || a.inf) return false;
        a.inf = 1;
        return true;
    };

    // ---------- headless helper ----------

    /** Run to completion without any UI. Returns final stats plus averaged tail statistics. */
    function runHeadless(params, ticks, seed) {
        var sim = new Simulation(params, seed == null ? 1 : seed);
        sim.step(ticks);
        var h = sim.getHistory(), tail = Math.min(50, h.tick.length);
        function avg(arr) {
            var s = 0; for (var i = arr.length - tail; i < arr.length; i++) s += arr[i];
            return s / tail;
        }
        var tb = avg(h.bonder), ts = avg(h.seeker);
        return {
            extinct: sim.extinct,
            stats: sim.getStats(),
            tail: {
                population: avg(h.population),
                seekerShare: tb + ts ? ts / (tb + ts) : 0,
                prevalence: avg(h.prevalence),
                fitBonder: avg(h.fitBonder),
                fitSeeker: avg(h.fitSeeker),
                penBonder: avg(h.penBonder),
                penSeeker: avg(h.penSeeker)
            }
        };
    }

    return {
        Simulation: Simulation,
        PARAM_META: PARAM_META,
        DEFAULTS: DEFAULTS,
        PRESETS: PRESETS,
        CELL: CELL,
        BONDER: BONDER,
        SEEKER: SEEKER,
        FEMALE: FEMALE,
        MALE: MALE,
        runHeadless: runHeadless
    };
}));
