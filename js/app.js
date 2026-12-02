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

    function initAdultNotice() {
        if (BCM.store.get('bcm.adult') === '1') return;
        var dlg = document.createElement('dialog');
        dlg.setAttribute('aria-labelledby', 'adult-title');
        dlg.innerHTML =
            '<h2 id="adult-title">Adults only</h2>' +
            '<p>This site presents sexual-health statistics and relationship research for educational purposes. ' +
            'Please confirm you are 18 or older.</p>' +
            '<div class="actions">' +
            '<button class="btn" type="button" data-act="yes">I am 18 or older</button>' +
            '<button class="btn btn-secondary" type="button" data-act="no">Leave</button></div>' +
            '<p class="hint">This is a notice, not age verification. Your answer is remembered only in this browser.</p>';
        document.body.appendChild(dlg);
        dlg.addEventListener('cancel', function (e) { e.preventDefault(); }); // Esc should not skip the notice
        dlg.addEventListener('click', function (e) {
            var act = e.target && e.target.getAttribute && e.target.getAttribute('data-act');
            if (act === 'yes') { BCM.store.set('bcm.adult', '1'); dlg.close(); }
            if (act === 'no') { root.location.href = 'about:blank'; }
        });
        if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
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
       Page: prevalence (HSV-2 lookup + exposure-math explorer)
       ===================================================================== */
    BCM.register('prevalence', function () {
        var D = root.BCM_DATA && root.BCM_DATA.hsv2;
        var form = $('#hsv-form');
        if (!D || !form) return;

        var results = $('#hsv-results');
        var ageIn = $('#hsv-age'), partIn = $('#hsv-partners');
        var lastBand = null;

        function renderTable(selected) {
            var body = $('#hsv-rows');
            body.replaceChildren();
            D.byPartners.forEach(function (b) {
                var row = body.insertRow();
                row.classList.toggle('selected', b === selected);
                [b.label + (b === selected ? ' (your range)' : ''),
                 b.all.toFixed(1) + '% (' + b.ci[0] + '–' + b.ci[1] + ')',
                 b.women + '%', b.men + '%'].forEach(function (t) { row.insertCell().textContent = t; });
            });
        }

        function renderChart() {
            var canvas = $('#hsv-chart');
            if (!canvas || !root.BCMCharts) return;
            root.BCMCharts.bar(canvas, {
                labels: D.byPartners.map(function (b) { return b.label; }),
                values: D.byPartners.map(function (b) { return b.all; }),
                lows: D.byPartners.map(function (b) { return b.ci[0]; }),
                highs: D.byPartners.map(function (b) { return b.ci[1]; }),
                highlight: D.byPartners.indexOf(lastBand),
                yMax: 35,
                yFormat: function (v) { return Math.round(v) + '%'; },
                xLabel: 'Lifetime sex partners', yLabel: 'HSV-2 prevalence'
            });
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var age = readWhole(ageIn, 18, 99, 'Enter a whole-number age from 18 to 99.');
            var partners = readWhole(partIn, 0, 100000, 'Enter a whole number of 0 or higher.');
            if (age === null || partners === null) { results.hidden = true; (age === null ? ageIn : partIn).focus(); return; }

            var covered = age <= 49;
            var pb = covered ? findBand(D.byPartners, partners) : null;
            var ab = covered ? findBand(D.byAge, age <= 19 ? 19 : age) : null; // 18–19 compare with the published 14–19 group
            lastBand = pb;

            if (pb) {
                setText('hsv-tier', pb.tier);
                setText('hsv-tier-note', 'Compared with ' + D.overall.all + '% for everyone aged 14–49 in the survey.');
                setText('hsv-partner-value', pb.all.toFixed(1) + '%');
                setText('hsv-partner-note', 'Partners: ' + pb.label + '. 95% CI ' + pb.ci[0] + '–' + pb.ci[1] + '%.');
            } else {
                var why = covered ? 'The source table has no figure for people who have never had sex.' : 'The source survey did not cover people over 49.';
                setText('hsv-tier', 'Not available'); setText('hsv-tier-note', why);
                setText('hsv-partner-value', 'No data'); setText('hsv-partner-note', why);
            }
            if (ab) {
                setText('hsv-age-value', ab.all.toFixed(1) + '%');
                setText('hsv-age-note', 'Ages ' + ab.label + ', any partner count. 95% CI ' + ab.ci[0] + '–' + ab.ci[1] + '%.');
            } else {
                setText('hsv-age-value', 'No data'); setText('hsv-age-note', 'The source survey did not cover people over 49.');
            }
            results.hidden = false;
            renderTable(pb);
            renderChart();
            results.focus();
        });
        form.addEventListener('input', function (e) {
            results.hidden = true;
            e.target.removeAttribute('aria-invalid');
            setText(e.target.id + '-error', '');
        });
        root.addEventListener('resize', function () { if (!results.hidden) renderChart(); });

        /* ---- exposure-math explorer ---- */
        var exp = $('#exp-form');
        if (!exp) return;
        var ids = ['q', 'tau', 'k', 'prot', 'n'];
        var els = {}; ids.forEach(function (id) { els[id] = $('#exp-' + id); });

        function risk(q, tau, k, prot, n) {
            var perContact = tau * (1 - prot);
            var perPartner = q * (1 - Math.pow(1 - perContact, k));
            return { perPartner: perPartner, total: 1 - Math.pow(1 - perPartner, n) };
        }

        function runExplorer() {
            var q = readNumber(els.q, 0, 100, 'Enter 0–100.'),
                tau = readNumber(els.tau, 0, 100, 'Enter 0–100.'),
                k = readWhole(els.k, 1, 1000, 'Enter a whole number from 1 to 1000.'),
                prot = readNumber(els.prot, 0, 100, 'Enter 0–100.'),
                n = readWhole(els.n, 0, 500, 'Enter a whole number from 0 to 500.');
            if ([q, tau, k, prot, n].some(function (v) { return v === null; })) {
                setText('exp-total', '–'); setText('exp-per', '–'); return;
            }
            q /= 100; tau /= 100; prot /= 100;
            var r = risk(q, tau, k, prot, n);
            setText('exp-total', (r.total * 100).toFixed(1) + '%');
            setText('exp-per', (r.perPartner * 100).toFixed(2) + '%');

            var xmax = Math.max(10, Math.min(100, n)), xs = [], asEntered = [], none = [];
            for (var i = 0; i <= xmax; i++) {
                xs.push(i);
                asEntered.push(risk(q, tau, k, prot, i).total * 100);
                none.push(risk(q, tau, k, 0, i).total * 100);
            }
            var series = [{ name: 'As entered', color: '#ffb454', data: asEntered }];
            if (prot > 0) series.unshift({ name: 'No protection', color: '#5b9dff', data: none, dash: [5, 4] });
            var canvas = $('#exp-chart');
            if (canvas && root.BCMCharts) {
                root.BCMCharts.line(canvas, {
                    series: series, xValues: xs, yMin: 0, yMax: 100,
                    yFormat: function (v) { return Math.round(v) + '%'; },
                    xLabel: 'Number of new partners', yLabel: 'Chance of ≥1 infection'
                });
            }
        }
        exp.addEventListener('input', runExplorer);
        exp.addEventListener('submit', function (e) { e.preventDefault(); runExplorer(); });
        root.addEventListener('resize', runExplorer);
        runExplorer();
    });

    /* ---------- boot ---------- */
    function boot() {
        initNav();
        initAdultNotice();
        var name = document.body.getAttribute('data-page');
        if (name && typeof pages[name] === 'function') pages[name]();
    }
    // Deferred scripts run while readyState is 'interactive' but before DOMContentLoaded,
    // so wait for the event unless the page has fully loaded already.
    if (document.readyState === 'complete') boot();
    else document.addEventListener('DOMContentLoaded', boot);
}(typeof self !== 'undefined' ? self : this));
