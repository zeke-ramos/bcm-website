/*!
 * charts.js: tiny dependency-free canvas charts (line + bar) for Body Count Matters.
 * Handles high-DPI screens and reads colours from the CSS design tokens.
 *   BCMCharts.line(canvas, { series:[{name,color,data}], yMin, yMax, yFormat, xLabel, yLabel, xValues })
 *   BCMCharts.bar(canvas, { labels, values, highlight, lows, highs, yMax, yFormat, xLabel, yLabel })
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

    function frame(c, o, plot) {
        var ctx = c.ctx;
        ctx.font = '11px ' + token('--font', 'sans-serif');
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = c.grid; ctx.fillStyle = c.muted; ctx.lineWidth = 1;
        var ticks = 4, fmt = o.yFormat || function (v) { return String(Math.round(v * 100) / 100); };
        ctx.textAlign = 'right';
        for (var i = 0; i <= ticks; i++) {
            var v = o.yMin + (o.yMax - o.yMin) * i / ticks;
            var y = plot.b - (plot.b - plot.t) * i / ticks;
            ctx.beginPath(); ctx.moveTo(plot.l, y + .5); ctx.lineTo(plot.r, y + .5); ctx.stroke();
            ctx.fillText(fmt(v), plot.l - 6, y);
        }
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
        o.yMin = o.yMin == null ? 0 : o.yMin;
        o.yMax = o.yMax == null ? niceMax(max * 1.05) : o.yMax;
        var plot = { l: 44 + (o.yLabel ? 8 : 0), r: c.w - 10, t: 10, b: c.h - (o.xLabel ? 24 : 12) };
        frame(c, o, plot);
        if (n < 2) return;

        var xs = o.xValues, x0 = xs ? xs[0] : 0, x1 = xs ? xs[xs.length - 1] : n - 1;
        if (o.xFromValues) { /* use provided x values */ }
        function X(i) { var v = xs ? xs[i] : i; return plot.l + (plot.r - plot.l) * (x1 === x0 ? 0 : (v - x0) / (x1 - x0)); }
        function Y(v) { return plot.b - (plot.b - plot.t) * (v - o.yMin) / ((o.yMax - o.yMin) || 1); }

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

        // Legend
        var lx = plot.l + 6, ly = plot.t + 8;
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = '11px ' + token('--font', 'sans-serif');
        series.forEach(function (s) {
            ctx.fillStyle = s.color; ctx.fillRect(lx, ly - 4, 10, 8);
            ctx.fillStyle = c.text; ctx.fillText(s.name, lx + 14, ly);
            lx += 22 + ctx.measureText(s.name).width;
        });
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

    root.BCMCharts = { line: line, bar: bar };
}(typeof self !== 'undefined' ? self : this));
