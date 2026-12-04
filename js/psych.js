/*!
 * psych.js: "Myth or data?" claims quiz for the Psychology page.
 * Answers live only in memory on this page; nothing is stored or sent.
 */
(function (root) {
    'use strict';

    var BCM = root.BCM;
    if (!BCM) return;

    // Set your Amazon Associates tracking ID here (e.g. 'bodycount-20') once approved.
    // Leave empty and links go to plain Amazon search results with no commission.
    var AMAZON_TAG = '';

    var VERDICT = {
        'true':    { cls: 'v-true',    icon: '✓' },
        'false':   { cls: 'v-false',   icon: '✕' },
        'mixed':   { cls: 'v-mixed',   icon: '≈' },
        'unknown': { cls: 'v-unknown', icon: '?' }
    };
    var CHOICES = [
        { value: 'true', label: 'True' },
        { value: 'false', label: 'False' },
        { value: 'mixed', label: 'It\'s complicated' }
    ];
    var FILTERS = {
        all: function () { return true; },
        straight: function (c) { return c.topics.indexOf('straight') !== -1; },
        gay: function (c) { return c.topics.indexOf('gay') !== -1; },
        bi: function (c) { return c.topics.indexOf('bi') !== -1; },
        poly: function (c) { return c.topics.indexOf('poly') !== -1; }
    };
    var BOOK_SVG = '<svg class="book-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v16H6.5A2.5 2.5 0 0 0 4 20.5z" fill="currentColor" opacity=".25"/><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v16H6.5A2.5 2.5 0 0 0 4 20.5zm0 0V20.5A2.5 2.5 0 0 0 6.5 23H20v-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 6h8M8 9.5h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

    function bookUrl(b) {
        var q = encodeURIComponent(b.title + ' ' + b.author.split(/ & |, /)[0]);
        return 'https://www.amazon.com/s?k=' + q + '&i=stripbooks' + (AMAZON_TAG ? '&tag=' + encodeURIComponent(AMAZON_TAG) : '');
    }
    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }

    BCM.register('psychology', function () {
        var ORDER = { straight: 0, gay: 1, bi: 2, poly: 3 };
        var claims = (root.BCM_CLAIMS || []).map(function (c, i) { return { c: c, i: i }; })
            .sort(function (a, b) { return (ORDER[a.c.topics[0]] - ORDER[b.c.topics[0]]) || (a.i - b.i); })
            .map(function (x) { return x.c; });
        var list = BCM.$('#claims');
        if (!list || !claims.length) return;
        var answers = {}; // id -> choice
        var filter = 'all';

        function scoreable(c) { return c.verdict !== 'unknown'; }

        function updateScore() {
            var shown = claims; // score counts every answer, whatever filter is showing
            var answered = shown.filter(function (c) { return answers[c.id]; });
            var scored = answered.filter(scoreable);
            var right = scored.filter(function (c) { return answers[c.id] === c.verdict; });
            var total = shown.filter(scoreable).length;
            BCM.setText('score-value', scored.length ? right.length + ' / ' + scored.length : '–');
            BCM.setText('score-note', answered.length + ' of ' + shown.length + ' answered' +
                (answered.length === shown.length && total ? '. All done!' : ''));
            var share = BCM.$('#score-share');
            share.disabled = !scored.length;
            share.setAttribute('data-text', 'I matched the research on ' + right.length + ' of ' + scored.length +
                ' hot takes about relationships. Think you can beat me?');
        }

        function reveal(card, c, picked) {
            var v = VERDICT[c.verdict];
            card.classList.add('revealed');
            BCM.$$('.choice', card).forEach(function (b) {
                b.disabled = true;
                if (b.value === picked) b.classList.add('picked');
                if (c.verdict !== 'unknown' && b.value === c.verdict) b.classList.add('correct');
            });
            var body = BCM.$('.claim-reveal', card);
            body.hidden = false;

            var match = c.verdict === 'unknown' ? 'Nobody can score this one yet.'
                : (picked === c.verdict ? 'You matched the research.' : 'The research leans another way.');
            var head = el('p', 'verdict ' + v.cls);
            head.appendChild(el('span', 'verdict-icon', v.icon));
            head.appendChild(document.createTextNode(' ' + c.verdictLabel));
            body.appendChild(head);
            body.appendChild(el('p', 'match small muted', match));
            body.appendChild(el('p', null, c.summary));
            var cav = el('p', 'caveat small');
            cav.appendChild(el('strong', null, 'Keep in mind: '));
            cav.appendChild(document.createTextNode(c.caveat));
            body.appendChild(cav);
            body.appendChild(el('p', 'small muted', 'Who was studied: ' + c.sample));

            var src = el('ul', 'sources small');
            c.sources.forEach(function (s) {
                var li = el('li'); var a = el('a', null, s.title);
                a.href = s.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
                li.appendChild(a); src.appendChild(li);
            });
            body.appendChild(src);

            if (c.books && c.books.length) {
                var bk = el('div', 'books');
                bk.appendChild(el('p', 'books-head', 'Go deeper'));
                var ul = el('ul');
                c.books.forEach(function (b) {
                    var li = el('li'); var a = el('a');
                    a.href = bookUrl(b); a.target = '_blank';
                    a.rel = (AMAZON_TAG ? 'sponsored ' : '') + 'noopener noreferrer';
                    a.innerHTML = BOOK_SVG;
                    var t = el('span', 'book-text');
                    t.appendChild(el('span', 'book-title', b.title));
                    t.appendChild(el('span', 'book-author', b.author + (b.note ? ' · ' + b.note : '')));
                    a.appendChild(t);
                    li.appendChild(a); ul.appendChild(li);
                });
                bk.appendChild(ul);
                body.appendChild(bk);
            }
        }

        function render() {
            list.replaceChildren();
            claims.filter(FILTERS[filter]).forEach(function (c, i) {
                var card = el('article', 'card claim');
                card.setAttribute('aria-labelledby', 'claim-' + c.id);
                var tags = el('p', 'claim-meta small muted', 'Claim ' + (i + 1));
                card.appendChild(tags);
                var h = el('h3', 'claim-text', '“' + c.claim + '”'); h.id = 'claim-' + c.id;
                card.appendChild(h);
                var row = el('div', 'choices'); row.setAttribute('role', 'group');
                row.setAttribute('aria-label', 'Your answer');
                CHOICES.forEach(function (ch) {
                    var b = el('button', 'choice', ch.label);
                    b.type = 'button'; b.value = ch.value;
                    b.addEventListener('click', function () {
                        answers[c.id] = ch.value;
                        reveal(card, c, ch.value);
                        updateScore();
                    });
                    row.appendChild(b);
                });
                card.appendChild(row);
                var body = el('div', 'claim-reveal'); body.hidden = true; body.setAttribute('aria-live', 'polite');
                card.appendChild(body);
                if (answers[c.id]) reveal(card, c, answers[c.id]);
                list.appendChild(card);
            });
            updateScore();
        }

        BCM.$$('#claim-filters button').forEach(function (b) {
            b.addEventListener('click', function () {
                BCM.$$('#claim-filters button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
                filter = b.getAttribute('data-filter');
                render();
            });
        });

        BCM.$('#score-share').addEventListener('click', function () {
            var btn = this, text = btn.getAttribute('data-text'), url = root.location.href.split('#')[0];
            var done = function (msg) { btn.textContent = msg; setTimeout(function () { btn.textContent = 'Share my score'; }, 1800); };
            if (root.navigator.share) {
                root.navigator.share({ title: 'Body Count Matters', text: text, url: url }).catch(function () {});
            } else if (root.navigator.clipboard) {
                root.navigator.clipboard.writeText(text + ' ' + url).then(function () { done('Copied!'); }, function () { done('Copy failed'); });
            }
        });

        var disc = BCM.$('#book-disclosure');
        if (disc) disc.textContent = AMAZON_TAG
            ? 'Book links go to Amazon. As an Amazon Associate, this site earns from qualifying purchases, at no extra cost to you.'
            : 'Book links go to Amazon search results.';

        render();
    });
}(typeof self !== 'undefined' ? self : this));
