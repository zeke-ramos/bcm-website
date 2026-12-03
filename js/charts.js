/*!
 * charts.js: tiny dependency-free canvas charts (line + bar) for Body Count Matters.
 * Handles high-DPI screens and reads colours from the CSS design tokens.
 *   BCMCharts.line(canvas, { series:[{name,color,data}], yMin, yMax, yFormat, xLabel, yLabel, xValues })
 *   BCMCharts.bar(canvas, { labels, values, highlight, lows, highs, yMax, yFormat, xLabel, yLabel })
 *   BCMCharts.steps(canvas, { series:[{name,color,dash,bins:[{min,max,v}]}], xMax, log, yMin, yMax, marker, yFormat, xLabel, yLabel })
 *
 * line() and steps() accept `log: true` for a base-10 y axis (yMin must be > 0), and
 * `legend: false` to skip the in-canvas legend (use an HTML legend instead).
 */
(function (root) {
    'use strict';

    function token(name, fallback) {
        try {
            var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
            return v || fallback;
        } catch (e) { return fallback; }
    }

    function setup(canvas) {
        var dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
        var w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
        }
        var ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        return { ctx: ctx, w: w, h: h, text: token('--text', '#e8edf0'), muted: token('--muted', '#9fb0ba'), grid: token('--border', '#2c3841') };
    }

    function niceMax(v) {
        if (!isFinite(v) || v <= 0) return 1;
        var p = Math.pow(10, Math.floor(Math.log10(v)));
        var f = v / p;
        return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
    }

    function yScale(o, plot) {
        if (o.log) {
            var a = Math.log10(o.yMin), b = Math.log10(o.yMax);
            return function (v) { return plot.b - (plot.b - plot.t) * (Math.log10(Math.max(v, o.yMin)) - a) / ((b - a) || 1); };
        }
        return function (v) { return plot.b - (plot.b - plot.t) * (v - o.yMin) / ((o.yMax - o.yMin) || 1); };
    }

    function legend(c, o, plot, series) {
        if (o.legend === false) return;
        var ctx = c.ctx, lx = plot.l + 6, ly = plot.t + 8;
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = '11px ' + token('--font', 'sans-serif');
        series.forEach(function (s) {
            ctx.fillStyle = s.color; ctx.fillRect(lx, ly - 4, 10, 8);
            ctx.fillStyle = c.text; ctx.fillText(s.name, lx + 14, ly);
            lx += 22 + ctx.measureText(s.name).width;
        });
    }

    function frame(c, o, plot) {
        var ctx = c.ctx;
        ctx.font = '11px ' + token('--font', 'sans-serif');
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = c.grid; ctx.fillStyle = c.muted; ctx.lineWidth = 1;
        var fmt = o.yFormat || function (v) { return String(Math.round(v * 100) / 100); };
        ctx.textAlign = 'right';
        var vals = [];
        if (o.log) {
            for (var e = Math.ceil(Math.log10(o.yMin) - 1e-9); e <= Math.floor(Math.log10(o.yMax) + 1e-9); e++) vals.push(Math.pow(10, e));
        } else {
            for (var i = 0; i <= 4; i++) vals.push(o.yMin + (o.yMax - o.yMin) * i / 4);
        }
        vals.forEach(function (v) {
            var y = yScale(o, plot)(v);
            ctx.beginPath(); ctx.moveTo(plot.l, y + .5); ctx.lineTo(plot.r, y + .5); ctx.stroke();
            ctx.fillText(fmt(v), plot.l - 6, y);
        });
        if (o.xLabel) { ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(o.xLabel, (plot.l + plot.r) / 2, c.h - 4); }
        if (o.yLabel) {
            ctx.save(); ctx.translate(11, (plot.t + plot.b) / 2); ctx.rotate(-Math.PI / 2);
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.yLabel, 0, 0); ctx.restore();
        }
    }

    function line(canvas, o) {
        var c = setup(canvas), ctx = c.ctx;
        var series = o.series || [];
        var n = 0, max = 0;
        series.forEach(function (s) {
            n = Math.max(n, s.data.length);
            for (var i = 0; i < s.data.length; i++) if (s.data[i] > max) max = s.data[i];
        });
        o.yMin = o.yMin == null ? (o.log ? 0.01 : 0) : o.yMin;
        o.yMax = o.yMax == null ? (o.log ? Math.pow(10, Math.ceil(Math.log10(Math.max(max, o.yMin * 10)))) : niceMax(max * 1.05)) : o.yMax;
        var plot = { l: 44 + (o.yLabel ? 8 : 0), r: c.w - 10, t: o.legend === false ? 10 : 22, b: c.h - (o.xLabel ? 24 : 12) - (o.xTicks ? 16 : 0) };
        frame(c, o, plot);
        if (n < 2) return;

        var xs = o.xValues, x0 = xs ? xs[0] : 0, x1 = xs ? xs[xs.length - 1] : n - 1;
        if (o.xFromValues) { /* use provided x values */ }
        function X(i) { var v = xs ? xs[i] : i; return plot.l + (plot.r - plot.l) * (x1 === x0 ? 0 : (v - x0) / (x1 - x0)); }
        var Y = yScale(o, plot);

        if (o.xTicks && xs) {
            ctx.fillStyle = c.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
            var every = Math.max(1, Math.ceil(xs.length / Math.max(2, Math.floor((plot.r - plot.l) / 40))));
            for (var ti = 0; ti < xs.length; ti++) {
                if (ti % every && ti !== xs.length - 1) continue;
                ctx.fillText(String(xs[ti]), X(ti), plot.b + 4);
            }
        }

        series.forEach(function (s) {
            ctx.beginPath();
            ctx.strokeStyle = s.color; ctx.lineWidth = 2; ctx.lineJoin = 'round';
            if (s.dash) ctx.setLineDash(s.dash); else ctx.setLineDash([]);
            var step = Math.max(1, Math.floor(s.data.length / ((plot.r - plot.l) * 1.5)));
            for (var i = 0; i < s.data.length; i += step) {
                var px = X(i), py = Math.max(plot.t, Math.min(plot.b, Y(s.data[i])));
                if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
        });
        ctx.setLineDash([]);
        legend(c, o, { l: plot.l, t: 2 }, series);
    }

    /**
     * Step chart for binned data: each bin is a flat segment from min-0.5 to max+0.5 on a
     * numeric x axis, joined to the next bin. Open-ended bins (max: Infinity) run to xMax
     * and end in a small arrow. `marker` draws a vertical line at that x value.
     */
    function steps(canvas, o) {
        var c = setup(canvas), ctx = c.ctx, series = o.series || [];
        var xMax = o.xMax || 20, xMin = o.xMin == null ? 0 : o.xMin;
        var plot = { l: 44 + (o.yLabel ? 8 : 0), r: c.w - 14, t: 10, b: c.h - (o.xLabel ? 40 : 28) };
        frame(c, o, plot);
        var Y = yScale(o, plot);
        function X(v) { return plot.l + (plot.r - plot.l) * (v - (xMin - 0.5)) / ((xMax + 0.5) - (xMin - 0.5)); }

        // x ticks
        ctx.fillStyle = c.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.font = '11px ' + token('--font', 'sans-serif');
        var stepX = (plot.r - plot.l) / (xMax - xMin + 1) < 18 ? 5 : 1;
        for (var t = xMin; t <= xMax; t++) {
            if (t % stepX && t !== xMax) continue;
            ctx.fillText(t === xMax ? t + '+' : String(t), X(t), plot.b + 6);
        }
        if (o.xLabel) { ctx.textBaseline = 'alphabetic'; ctx.fillText(o.xLabel, (plot.l + plot.r) / 2, c.h - 4); }

        if (o.marker != null && isFinite(o.marker)) {
            var mx = X(Math.min(o.marker, xMax));
            ctx.strokeStyle = c.text; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
            ctx.beginPath(); ctx.moveTo(mx + .5, plot.t); ctx.lineTo(mx + .5, plot.b); ctx.stroke();
            ctx.setLineDash([]);
        }

        series.forEach(function (s) {
            ctx.strokeStyle = s.color; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
            ctx.setLineDash(s.dash || []);
            ctx.beginPath();
            s.bins.forEach(function (b, i) {
                var x0 = X(Math.max(b.min, xMin) - 0.5), x1 = X(Math.min(b.max, xMax) + 0.5), y = Y(b.v);
                if (i === 0) ctx.moveTo(x0, y); else ctx.lineTo(x0, y);
                ctx.lineTo(x1, y);
            });
            ctx.stroke();
            ctx.setLineDash([]);
            var last = s.bins[s.bins.length - 1];
            if (last.max === Infinity) {
                var ax = X(xMax + 0.5), ay = Y(last.v);
                ctx.fillStyle = s.color; ctx.beginPath();
                ctx.moveTo(ax, ay); ctx.lineTo(ax - 7, ay - 4); ctx.lineTo(ax - 7, ay + 4); ctx.closePath(); ctx.fill();
            }
        });
        legend(c, o, plot, series);
    }

    function bar(canvas, o) {
        var c = setup(canvas), ctx = c.ctx;
        var vals = o.values || [], n = vals.length;
        o.yMin = 0;
        o.yMax = o.yMax == null ? niceMax(Math.max.apply(null, (o.highs || vals).concat([0])) * 1.1) : o.yMax;
        var plot = { l: 44 + (o.yLabel ? 8 : 0), r: c.w - 10, t: 10, b: c.h - (o.xLabel ? 44 : 32) };
        frame(c, o, plot);
        var slot = (plot.r - plot.l) / (n || 1), bw = Math.min(64, slot * 0.6);
        var barColor = o.color || token('--accent', '#4fc3d9'), hi = o.highlightColor || token('--warn', '#ffc857');
        function Y(v) { return plot.b - (plot.b - plot.t) * v / o.yMax; }

        ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center';
        for (var i = 0; i < n; i++) {
            var cx = plot.l + slot * (i + 0.5), top = Y(vals[i]);
            ctx.fillStyle = (o.highlight === i) ? hi : barColor;
            ctx.fillRect(cx - bw / 2, top, bw, plot.b - top);
            if (o.lows && o.highs) {
                ctx.strokeStyle = c.text; ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.moveTo(cx, Y(o.lows[i])); ctx.lineTo(cx, Y(o.highs[i]));
                ctx.moveTo(cx - 5, Y(o.lows[i])); ctx.lineTo(cx + 5, Y(o.lows[i]));
                ctx.moveTo(cx - 5, Y(o.highs[i])); ctx.lineTo(cx + 5, Y(o.highs[i])); ctx.stroke();
            }
            ctx.fillStyle = c.text;
            ctx.fillText(o.labels[i] + (o.highlight === i ? ' ★' : ''), cx, plot.b + 16);
        }
    }

    root.BCMCharts = { line: line, bar: bar, steps: steps };
}(typeof self !== 'undefined' ? self : this));
