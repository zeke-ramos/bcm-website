/*!
 * app.js: shared UI shell, tiny page registry and URL-state helper.
 *
 * Every page loads this file. The <body data-page="..."> attribute selects which
 * registered page module runs, e.g. BCM.register('home', fn) in sim-ui.js.
 * No framework, no network requests.
 */
(function (root) {
    'use strict';

    var BCM = root.BCM = root.BCM || {};
    var pages = {};

    /* ---------- registry ---------- */
    BCM.register = function (name, fn) { pages[name] = fn; };

    function $(sel, ctx) { return (ctx || document).querySelector(sel); }
    function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
    function setText(id, text) { var el = document.getElementById(id); if (el) el.textContent = text; }
    BCM.$ = $; BCM.$$ = $$; BCM.setText = setText;

    /* ---------- safe storage ---------- */
    BCM.store = {
        get: function (k) { try { return root.localStorage.getItem(k); } catch (e) { return null; } },
        set: function (k, v) { try { root.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
    };

    /* ---------- URL state (shareable scenarios) ---------- */
    BCM.state = {
        read: function () {
            var out = {};
            try {
                new URLSearchParams(root.location.hash.replace(/^#/, '')).forEach(function (v, k) { out[k] = v; });
            } catch (e) { /* ignore */ }
            return out;
        },
        write: function (obj) {
            try {
                var sp = new URLSearchParams();
                Object.keys(obj).forEach(function (k) { sp.set(k, obj[k]); });
                var h = sp.toString();
                root.history.replaceState(null, '', root.location.pathname + root.location.search + (h ? '#' + h : ''));
            } catch (e) { /* ignore */ }
        },
        url: function () { return root.location.href; }
    };

    /* ---------- common UI ---------- */
    function initNav() {
        var toggle = $('.nav-toggle'), links = $('.nav-links');
        if (toggle && links) {
            toggle.addEventListener('click', function () {
                var open = links.classList.toggle('open');
                toggle.setAttribute('aria-expanded', String(open));
            });
        }
        var here = (root.location.pathname.split('/').pop() || 'index.html');
        $$('.nav-links a').forEach(function (a) {
            var target = a.getAttribute('href').split('#')[0].split('/').pop() || 'index.html';
            if (target === here && a.getAttribute('href').indexOf('#') === -1) a.setAttribute('aria-current', 'page');
        });
        $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    }

    // The old blocking 18+ dialog stored 'bcm.adult' in localStorage. The notice is now a static
    // banner in each page's HTML, so clear the leftover flag from returning visitors' browsers.
    function clearOldAdultFlag() {
        try { root.localStorage.removeItem('bcm.adult'); } catch (e) { /* storage unavailable */ }
    }

    /* ---------- helpers ---------- */
    function readWhole(input, min, max, message) {
        var raw = input.value.trim(), v = Number(raw);
        var ok = /^\d+$/.test(raw) && v >= min && v <= max;
        input.setAttribute('aria-invalid', String(!ok));
        setText(input.id + '-error', ok ? '' : message);
        return ok ? v : null;
    }
    function readNumber(input, min, max, message) {
        var raw = input.value.trim(), v = Number(raw);
        var ok = raw !== '' && isFinite(v) && v >= min && v <= max;
        input.setAttribute('aria-invalid', String(!ok));
        setText(input.id + '-error', ok ? '' : message);
        return ok ? v : null;
    }
    function findBand(bands, v) {
        for (var i = 0; i < bands.length; i++) if (v >= bands[i].min && v <= bands[i].max) return bands[i];
        return null;
    }
    BCM.readWhole = readWhole; BCM.readNumber = readNumber; BCM.findBand = findBand;

    /* =====================================================================
       Page: prevalence (multi-STI chart by lifetime partners + exposure explorer)
       ===================================================================== */
    function pctFmt(v) {
        if (v >= 10) return Math.round(v) + '%';
        if (v >= 1) return (Math.round(v * 10) / 10) + '%';
        return Number(v.toPrecision(2)) + '%';
    }
    function axisFmt(v) { return (v >= 1 ? Math.round(v) : Number(v.toPrecision(1))) + '%'; }
    function binLabel(b) {
        if (b.max === Infinity) return b.min + '+';
        return b.min === b.max ? String(b.min) : b.min + '–' + b.max;
    }
    function buildLegend(host, series) {
        host.replaceChildren();
        series.forEach(function (s) {
            var li = document.createElement('li');
            var sw = document.createElement('span');
            sw.className = 'swatch-line' + (s.dash ? ' dashed' : '');
            sw.style.borderColor = s.color;
            li.appendChild(sw);
            li.appendChild(document.createTextNode(' ' + s.name));
            host.appendChild(li);
        });
    }
    function bindScaleToggle(group, onChange) {
        var btns = $$('button', group);
        btns.forEach(function (b) {
            b.addEventListener('click', function () {
                btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
                onChange(b.getAttribute('data-scale') === 'log');
            });
        });
    }

    BCM.register('prevalence', function () {
        var D = root.BCM_DATA;
        if (!D || !D.byPartners) return;

        /* ---- Chart 1: prevalence by lifetime partners ---- */
        var partIn = $('#lp-partners');
        var canvas = $('#lp-chart');
        var rows = $('#lp-rows');
        var useLog = true, marker = null;

        function series() {
            return D.byPartners.map(function (d) {
                return { name: d.short, color: d.color, dash: d.dash, bins: d.bins };
            });
        }
        function drawLp() {
            if (!canvas || !root.BCMCharts) return;
            root.BCMCharts.steps(canvas, {
                series: series(), xMax: 20, legend: false, marker: marker,
                log: useLog, yMin: useLog ? 0.1 : 0, yMax: useLog ? 100 : 80,
                yFormat: axisFmt, xLabel: 'Lifetime sex partners', yLabel: 'Share with the infection'
            });
        }
        function findBin(d, n) {
            for (var i = 0; i < d.bins.length; i++) if (n >= d.bins[i].min && n <= d.bins[i].max) return d.bins[i];
            return null;
        }
        function renderRows() {
            rows.replaceChildren();
            D.byPartners.forEach(function (d) {
                var r = rows.insertRow(), cell;
                var nameCell = r.insertCell();
                var sw = document.createElement('span'); sw.className = 'swatch-line' + (d.dash ? ' dashed' : ''); sw.style.borderColor = d.color;
                nameCell.appendChild(sw); nameCell.appendChild(document.createTextNode(' ' + d.name));
                if (marker == null) {
                    var lo = d.bins[0], hi = d.bins[d.bins.length - 1];
                    r.insertCell().textContent = binLabel(lo) + ' → ' + binLabel(hi);
                    r.insertCell().textContent = lo.v.toFixed(d.dp) + '% → ' + hi.v.toFixed(d.dp) + '%';
                } else {
                    var b = findBin(d, marker);
                    r.insertCell().textContent = b ? binLabel(b) : 'Not covered';
                    cell = r.insertCell();
                    if (b) {
                        cell.textContent = b.v.toFixed(d.dp) + '%' + (b.flag ? '*' : '');
                        var ci = document.createElement('span'); ci.className = 'muted small';
                        ci.textContent = ' (' + b.ci[0].toFixed(d.dp) + '–' + b.ci[1].toFixed(d.dp) + ')';
                        cell.appendChild(ci);
                    } else {
                        cell.textContent = 'No figure';
                        cell.className = 'muted';
                    }
                }
                r.insertCell().textContent = d.measure;
                var src = r.insertCell();
                var a = document.createElement('a'); a.href = d.source.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
                a.textContent = d.population + ', ' + d.years;
                src.appendChild(a);
            });
            setText('lp-colhead', marker == null ? 'Lowest → highest group' : 'Your group (' + marker + ' partners)');
            setText('lp-prevhead', marker == null ? 'Prevalence' : 'Prevalence (95% CI)');
        }
        if (partIn) {
            partIn.addEventListener('input', function () {
                var raw = partIn.value.trim();
                if (raw === '') { marker = null; partIn.removeAttribute('aria-invalid'); setText('lp-partners-error', ''); }
                else {
                    var v = readWhole(partIn, 0, 100000, 'Enter a whole number, 0 or higher.');
                    marker = v;
                }
                renderRows(); drawLp();
            });
            var lpForm = $('#lp-form');
            if (lpForm) lpForm.addEventListener('submit', function (e) { e.preventDefault(); });
        }
        var lpToggle = $('#lp-scale');
        if (lpToggle) bindScaleToggle(lpToggle, function (log) { useLog = log; drawLp(); });
        var lpLegend = $('#lp-legend');
        if (lpLegend) buildLegend(lpLegend, series());

        var others = $('#lp-others');
        if (others && D.overallOnly) {
            D.overallOnly.forEach(function (o) {
                var li = document.createElement('li');
                var strong = document.createElement('strong'); strong.textContent = o.name + ': ' + pctFmt(o.v);
                li.appendChild(strong);
                li.appendChild(document.createTextNode(' (95% CI ' + o.ci[0] + '–' + o.ci[1] + '), ' + o.measure.toLowerCase() +
                    ', ' + o.population.toLowerCase() + ', ' + o.years + '. ' + o.note + ' '));
                var a = document.createElement('a'); a.href = o.source.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Source';
                li.appendChild(a);
                others.appendChild(li);
            });
        }
        renderRows(); drawLp();

        /* ---- Chart 2: exposure explorer ---- */
        var exp = $('#exp-form');
        if (!exp) { root.addEventListener('resize', drawLp); return; }
        var els = { sex: $('#exp-sex'), n: $('#exp-n'), k: $('#exp-k'), prot: $('#exp-prot') };
        var expLog = true;

        // Chance of infection from ONE new partner, for one infection.
        function perPartner(t, fromMen, k, prot) {
            if (t.mode === 'acquire') {
                var a = fromMen ? t.perPartner.fromMen : t.perPartner.fromWomen;
                return a == null ? null : (a / 100) * (1 - prot);
            }
            var q = (fromMen ? t.q.men : t.q.women) / 100;
            if (t.mode === 'partner') {
                var beta = (fromMen ? t.perPartner.fromMen : t.perPartner.fromWomen) / 100;
                return q * beta * (1 - prot);
            }
            var tau = (fromMen ? t.perAct.fromMen : t.perAct.fromWomen) / 10000 * (1 - prot);
            return q * (1 - Math.pow(1 - tau, k));
        }
        function total(p, n) { return 1 - Math.pow(1 - p, n); }

        function runExplorer() {
            var fromMen = els.sex.value === 'men';
            var n = readWhole(els.n, 0, 500, 'Enter a whole number from 0 to 500.');
            var k = readWhole(els.k, 1, 1000, 'Enter a whole number from 1 to 1000.');
            var prot = readNumber(els.prot, 0, 100, 'Enter 0–100.');
            var tiles = $('#exp-tiles');
            if ([n, k, prot].some(function (v) { return v === null; })) return;
            prot /= 100;

            var xmax = Math.max(10, Math.min(100, n)), xs = [], ser = [], skipped = [];
            for (var i = 1; i <= xmax; i++) xs.push(i);
            tiles.replaceChildren();
            D.transmission.forEach(function (t) {
                var p = perPartner(t, fromMen, k, prot);
                var tile = document.createElement('div'); tile.className = 'stat';
                var lab = document.createElement('p'); lab.className = 'stat-label'; lab.textContent = t.name;
                var val = document.createElement('p'); val.className = 'stat-value';
                var note = document.createElement('p'); note.className = 'stat-note';
                tile.appendChild(lab); tile.appendChild(val); tile.appendChild(note);
                if (p == null) {
                    val.textContent = 'No data'; note.textContent = 'No sourced figure for this direction.';
                    skipped.push(t.name);
                } else {
                    val.textContent = pctFmt(total(p, n) * 100);
                    note.textContent = pctFmt(p * 100) + ' per partner';
                    ser.push({ name: t.name, color: t.color, data: xs.map(function (x) { return total(p, x) * 100; }) });
                }
                tile.style.borderTop = '3px solid ' + t.color;
                tiles.appendChild(tile);
            });
            setText('exp-skipped', skipped.length ? skipped.join(', ') + ': no sourced estimate for partners who are women, so not charted.' : '');
            var c2 = $('#exp-chart');
            if (c2 && root.BCMCharts) {
                root.BCMCharts.line(c2, {
                    series: ser, xValues: xs, legend: false,
                    log: expLog, yMin: expLog ? 0.001 : 0, yMax: 100, yFormat: axisFmt,
                    xLabel: 'Number of new partners', yLabel: 'Chance of ≥1 infection', xTicks: true
                });
            }
            var lg = $('#exp-legend');
            if (lg) buildLegend(lg, ser);
        }
        exp.addEventListener('input', runExplorer);
        exp.addEventListener('change', runExplorer);
        exp.addEventListener('submit', function (e) { e.preventDefault(); runExplorer(); });
        var expToggle = $('#exp-scale');
        if (expToggle) bindScaleToggle(expToggle, function (log) { expLog = log; runExplorer(); });

        var srcList = $('#exp-sources');
        if (srcList) {
            D.transmission.forEach(function (t) {
                var li = document.createElement('li');
                var s = document.createElement('strong'); s.textContent = t.name + ': ';
                li.appendChild(s); li.appendChild(document.createTextNode(t.detail + ' '));
                t.sources.forEach(function (src, i) {
                    var a = document.createElement('a'); a.href = src.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
                    a.textContent = src.title;
                    if (i) li.appendChild(document.createTextNode('; '));
                    li.appendChild(a);
                });
                srcList.appendChild(li);
            });
        }
        root.addEventListener('resize', function () { drawLp(); runExplorer(); });
        runExplorer();
    });

    /* ---------- boot ---------- */
    function boot() {
        initNav();
        clearOldAdultFlag();
        var name = document.body.getAttribute('data-page');
        if (name && typeof pages[name] === 'function') pages[name]();
    }
    // Deferred scripts run while readyState is 'interactive' but before DOMContentLoaded,
    // so wait for the event unless the page has fully loaded already.
    if (document.readyState === 'complete') boot();
    else document.addEventListener('DOMContentLoaded', boot);
}(typeof self !== 'undefined' ? self : this));
