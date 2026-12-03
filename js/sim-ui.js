/*!
 * sim-ui.js: binds the simulation engine (sim-engine.js) to the home page.
 * The engine knows nothing about the DOM; everything visual lives here, so a
 * different front end (mobile game, tests) can drive the same engine.
 */
(function (root) {
    'use strict';

    var BCM = root.BCM, Sim = root.BCMSim;
    if (!BCM || !Sim) {
        if (root.console) console.error('sim-ui.js needs app.js and sim-engine.js loaded first.');
        return;
    }

    var COLORS = { bonder: '#5b9dff', seeker: '#ffb454', infected: '#ff5d73', bg: '#05080a' };
    var GROUP_ORDER = ['World', 'Strategies', 'Infection', 'Reproduction', 'Advanced'];
    var HISTORY_WINDOW = 600;

    function smooth(arr, w) {
        var out = new Array(arr.length), sum = 0;
        for (var i = 0; i < arr.length; i++) {
            sum += arr[i];
            if (i >= w) sum -= arr[i - w];
            out[i] = sum / Math.min(i + 1, w);
        }
        return out;
    }
    function tail(arr) { return arr.length > HISTORY_WINDOW ? arr.slice(arr.length - HISTORY_WINDOW) : arr; }
    function pct(v, d) { return (v * 100).toFixed(d == null ? 0 : d) + '%'; }

    BCM.register('home', function () {
        var canvas = BCM.$('#sim-canvas');
        if (!canvas) return;
        var ctx = canvas.getContext('2d');
        var controlsHost = BCM.$('#sim-controls');
        var statsHost = BCM.$('#sim-stats');
        var statusEl = BCM.$('#sim-status');
        var seedInput = BCM.$('#sim-seed');
        var presetSel = BCM.$('#sim-preset');
        var toolSel = BCM.$('#sim-tool');
        var speedInput = BCM.$('#sim-speed');
        var speedOut = BCM.$('#sim-speed-out');
        var playBtn = BCM.$('#sim-play');

        // ---------- initial state (URL hash can carry a scenario) ----------
        var hash = BCM.state.read();
        var initial = {};
        Sim.PARAM_META.forEach(function (m) { if (hash[m.key] != null) initial[m.key] = hash[m.key]; });
        var seed = hash.seed != null && isFinite(Number(hash.seed)) ? Number(hash.seed) >>> 0 : (Math.random() * 1e9) >>> 0;

        var sim = new Sim.Simulation(initial, seed);
        BCM.sim = sim; // handy in the browser console for experiments
        var running = !(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
        var pendingReset = false;
        var controls = {}; // key -> { input, out, flag }
        var lastChartDraw = 0, acc = 0, lastTs = 0;

        // ---------- controls ----------
        function buildControls() {
            controlsHost.replaceChildren();
            GROUP_ORDER.forEach(function (group) {
                var metas = Sim.PARAM_META.filter(function (m) { return m.group === group; });
                if (!metas.length) return;
                var det = document.createElement('details');
                var sum = document.createElement('summary'); sum.textContent = group; det.appendChild(sum);
                var body = document.createElement('div'); body.className = 'details-body'; det.appendChild(body);

                metas.forEach(function (m) {
                    var wrap = document.createElement('div'); wrap.className = 'control';
                    var row = document.createElement('div'); row.className = 'control-row';
                    var label = document.createElement('label'); label.setAttribute('for', 'p-' + m.key); label.textContent = m.label;
                    var out = document.createElement('span'); out.className = 'control-value'; out.id = 'p-' + m.key + '-out';
                    row.appendChild(label); row.appendChild(out); wrap.appendChild(row);

                    var input = document.createElement('input');
                    input.type = 'range'; input.id = 'p-' + m.key;
                    input.min = m.min; input.max = m.max; input.step = m.step;
                    if (m.help) input.setAttribute('aria-describedby', 'p-' + m.key + '-help');
                    wrap.appendChild(input);

                    if (m.help) {
                        var help = document.createElement('p'); help.className = 'hint'; help.id = 'p-' + m.key + '-help';
                        help.textContent = m.help + (m.resetOnly ? ' (Applies on reset.)' : '');
                        wrap.appendChild(help);
                    }
                    body.appendChild(wrap);
                    controls[m.key] = { input: input, out: out, meta: m };

                    input.addEventListener('input', function () {
                        var v = Number(input.value);
                        sim.setParams((function (o) { o[m.key] = v; return o; })({}));
                        showValue(m.key);
                        if (m.resetOnly) { pendingReset = true; flagReset(); }
                        saveState();
                    });
                });
                controlsHost.appendChild(det);
            });
            syncControls();
        }

        function showValue(key) {
            var c = controls[key], v = sim.params[key], s = c.meta.step;
            var text = s >= 1 ? String(v) : (s < 0.01 ? v.toFixed(3) : v.toFixed(2));
            c.out.textContent = text;
        }
        function syncControls() {
            Object.keys(controls).forEach(function (k) { controls[k].input.value = sim.params[k]; showValue(k); });
        }
        function flagReset() {
            statusEl.textContent = pendingReset ? 'Some changes apply after you press Reset.' : '';
        }

        // ---------- sharing / state ----------
        var saveTimer = null;
        function saveState() {
            clearTimeout(saveTimer);
            saveTimer = setTimeout(function () {
                var o = { seed: sim.seed };
                Sim.PARAM_META.forEach(function (m) {
                    if (sim.params[m.key] !== Sim.DEFAULTS[m.key]) o[m.key] = sim.params[m.key];
                });
                BCM.state.write(o);
            }, 250);
        }

        // ---------- rendering ----------
        function sizeCanvas() {
            var cell = Math.max(4, Math.floor(640 / sim.width));
            canvas.width = canvas.height = sim.width * cell;
            canvas.setAttribute('data-cell', cell);
        }

        function drawWorld() {
            var snap = sim.getSnapshot(), cells = snap.cells, W = snap.width;
            var cell = Number(canvas.getAttribute('data-cell')) || 8;
            var C = Sim.CELL, h = (cell / 4) | 0;
            ctx.fillStyle = COLORS.bg;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            for (var i = 0; i < cells.length; i++) {
                var v = cells[i];
                if (!v) continue;
                var x = (i % W) * cell, y = ((i / W) | 0) * cell;
                ctx.fillStyle = (v & C.SEEKER) ? COLORS.seeker : COLORS.bonder;
                if (v & C.JUVENILE) ctx.fillRect(x + h, y + h, cell - 2 * h, cell - 2 * h);
                else ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
                if (v & C.INFECTED) {
                    ctx.fillStyle = COLORS.infected;
                    ctx.fillRect(x + h + 1, y + h + 1, Math.max(2, cell - 2 * h - 2), Math.max(2, cell - 2 * h - 2));
                }
            }
        }

        function buildStats() {
            var tiles = [
                ['tick', 'Tick'], ['gen', 'Generation'], ['pop', 'Population'], ['sshare', 'Flitter share'],
                ['prev', 'Infection prevalence'], ['bonded', 'Bonded agents'], ['births', 'Births this tick'], ['deaths', 'Deaths this tick']
            ];
            statsHost.replaceChildren();
            tiles.forEach(function (t) {
                var d = document.createElement('div'); d.className = 'stat';
                d.innerHTML = '<p class="stat-label"></p><p class="stat-value" id="st-' + t[0] + '">–</p>';
                d.firstChild.textContent = t[1];
                statsHost.appendChild(d);
            });
        }

        function updateStats() {
            var s = sim.getStats(), tot = s.bonder.n + s.seeker.n;
            BCM.setText('st-tick', s.tick);
            BCM.setText('st-gen', s.generation);
            BCM.setText('st-pop', s.population);
            BCM.setText('st-sshare', tot ? pct(s.seeker.n / tot) : '–');
            BCM.setText('st-prev', pct(s.prevalence, 1));
            BCM.setText('st-bonded', pct(s.bondedShare));
            BCM.setText('st-births', s.births);
            BCM.setText('st-deaths', s.deathsTotal);
        }

        function drawCharts() {
            var h = sim.getHistory(), xs = tail(h.tick), w = 25;
            root.BCMCharts.line(BCM.$('#chart-pop'), {
                xValues: xs, xLabel: 'Tick', yLabel: 'Agents',
                series: [
                    { name: 'Bonders', color: COLORS.bonder, data: tail(h.bonder) },
                    { name: 'Flitters', color: COLORS.seeker, data: tail(h.seeker) }
                ]
            });
            root.BCMCharts.line(BCM.$('#chart-fit'), {
                xValues: xs, xLabel: 'Tick', yLabel: 'Offspring credit per agent', yFormat: function (v) { return v.toFixed(2); },
                series: [
                    { name: 'Bonders', color: COLORS.bonder, data: tail(smooth(h.fitBonder, w)) },
                    { name: 'Flitters', color: COLORS.seeker, data: tail(smooth(h.fitSeeker, w)) }
                ]
            });
            root.BCMCharts.line(BCM.$('#chart-sti'), {
                xValues: xs, xLabel: 'Tick', yLabel: 'Prevalence', yMin: 0, yMax: 1,
                yFormat: function (v) { return Math.round(v * 100) + '%'; },
                series: [
                    { name: 'All', color: '#e8edf0', data: tail(h.prevalence) },
                    { name: 'Bonders', color: COLORS.bonder, data: tail(h.prevBonder) },
                    { name: 'Flitters', color: COLORS.seeker, data: tail(h.prevSeeker) }
                ]
            });
            root.BCMCharts.line(BCM.$('#chart-pen'), {
                xValues: xs, xLabel: 'Tick', yLabel: 'Deaths per agent', yFormat: function (v) { return v.toFixed(3); },
                series: [
                    { name: 'Bonders', color: COLORS.bonder, data: tail(smooth(h.penBonder, w)) },
                    { name: 'Flitters', color: COLORS.seeker, data: tail(smooth(h.penSeeker, w)) }
                ]
            });
        }

        // ---------- loop ----------
        function setRunning(on) {
            running = on;
            playBtn.textContent = on ? 'Pause' : 'Play';
            playBtn.setAttribute('aria-pressed', String(on));
            lastTs = 0;
        }

        function frame(ts) {
            if (running && !sim.extinct) {
                if (!lastTs) lastTs = ts;
                acc += Math.min(ts - lastTs, 100) / 1000 * Number(speedInput.value);
                lastTs = ts;
                var n = Math.min(20, Math.floor(acc));
                if (n > 0) { acc -= n; sim.step(n); }
            }
            drawWorld();
            if (ts - lastChartDraw > 100) { lastChartDraw = ts; updateStats(); drawCharts(); }
            requestAnimationFrame(frame);
        }

        function announce() {
            if (sim.extinct) statusEl.textContent = 'The population went extinct. Press Reset to start again.';
        }
        sim.on('extinct', announce);
        sim.on('fixation', function (d) {
            statusEl.textContent = (d.winner === 'bonder' ? 'Flitters' : 'Bonders') +
                ' have died out. Mutation may bring them back.';
        });

        // ---------- buttons ----------
        function doReset(newSeed) {
            if (newSeed) sim.seed = (Math.random() * 1e9) >>> 0;
            sim.reset(newSeed ? sim.seed : Number(seedInput.value) >>> 0);
            seedInput.value = sim.seed;
            pendingReset = false; statusEl.textContent = '';
            sizeCanvas(); drawWorld(); updateStats(); drawCharts(); saveState();
        }

        playBtn.addEventListener('click', function () { setRunning(!running); updateStats(); drawCharts(); });
        BCM.$('#sim-step').addEventListener('click', function () { setRunning(false); sim.step(1); updateStats(); drawCharts(); });
        BCM.$('#sim-reset').addEventListener('click', function () { doReset(false); });
        BCM.$('#sim-newseed').addEventListener('click', function () { doReset(true); });
        speedInput.addEventListener('input', function () { speedOut.textContent = speedInput.value + ' ticks/s'; });
        seedInput.addEventListener('change', function () { var v = Number(seedInput.value); if (isFinite(v)) { sim.seed = v >>> 0; saveState(); } });

        presetSel.addEventListener('change', function () {
            var p = Sim.PRESETS[presetSel.value];
            if (!p) return;
            sim.setParams(Sim.DEFAULTS);
            sim.setParams(p.params);
            syncControls();
            doReset(false);
        });

        BCM.$('#sim-share').addEventListener('click', function () {
            saveState();
            setTimeout(function () {
                var url = BCM.state.url(), btn = BCM.$('#sim-share');
                var done = function (msg) { btn.textContent = msg; setTimeout(function () { btn.textContent = 'Copy share link'; }, 1800); };
                if (root.navigator.clipboard && root.navigator.clipboard.writeText) {
                    root.navigator.clipboard.writeText(url).then(function () { done('Link copied'); }, function () { done('Copy from address bar'); });
                } else done('Copy from address bar');
            }, 300);
        });

        canvas.addEventListener('click', function (e) {
            var r = canvas.getBoundingClientRect();
            var x = Math.floor((e.clientX - r.left) / r.width * sim.width);
            var y = Math.floor((e.clientY - r.top) / r.height * sim.height);
            var tool = toolSel.value;
            if (tool === 'infect') { if (!sim.infectAt(x, y)) infectNear(x, y); }
            else if (tool === 'bonders') sim.seedPatch(x, y, 4, Sim.BONDER);
            else if (tool === 'seekers') sim.seedPatch(x, y, 4, Sim.SEEKER);
            drawWorld();
        });
        function infectNear(x, y) {
            for (var r = 1; r <= 3; r++) {
                for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
                    if (sim.infectAt((x + dx + sim.width) % sim.width, (y + dy + sim.height) % sim.height)) return;
                }
            }
        }

        // ---------- presets list ----------
        Object.keys(Sim.PRESETS).forEach(function (k) {
            var o = document.createElement('option'); o.value = k; o.textContent = Sim.PRESETS[k].label; presetSel.appendChild(o);
        });
        presetSel.insertBefore(Object.assign(document.createElement('option'), { value: '', textContent: 'Scenario…' }), presetSel.firstChild);
        presetSel.value = '';

        // ---------- go ----------
        buildControls(); buildStats(); sizeCanvas();
        seedInput.value = sim.seed;
        speedOut.textContent = speedInput.value + ' ticks/s';
        setRunning(running);
        drawWorld(); updateStats(); drawCharts();
        root.addEventListener('resize', drawCharts);
        requestAnimationFrame(frame);
    });
}(typeof self !== 'undefined' ? self : this));
