/* ROBATY تحدي سفيرة التراث — عرض صور التراث (تناوب هادئ) في المستطيل 16/9 قبل بدء السؤال */
(function () {
    'use strict';

    var IMAGES = [
        'heritage-show-1.webp',
        'heritage-show-2.webp',
        'heritage-show-3.webp',
        'heritage-show-4.webp',
        'heritage-show-5.webp',
        'heritage-show-6.webp',
        'heritage-show-7.webp',
        'heritage-show-8.webp'
    ];
    var HOLD_MS = 4000;   // مدة بقاء كل صورة ظاهرة كاملة
    var FADE_MS = 1800;   // مدة الانتقال البطيء بين صورتين

    var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    var order = [];   // ترتيب عشوائي جديد في كل زيارة
    var loaded = [];
    var root = null, layers = [], active = 0, cur = 0, timer = null;

    function preload() {
        IMAGES.forEach(function (src, k) {
            if (loaded[k] !== undefined) return;
            loaded[k] = false;
            var img = new Image();
            img.onload = function () { loaded[k] = true; };
            img.src = src;
        });
    }

    function makeLayer() {
        var d = document.createElement('div');
        d.className = 'c-show-img';
        d.style.transitionDuration = FADE_MS + 'ms';
        return d;
    }
    function setImg(layer, i) { layer.style.backgroundImage = 'url("' + IMAGES[order[i]] + '")'; }

    function advance() {
        timer = null;
        if (!root) return;
        var n = (cur + 1) % IMAGES.length;   // موقع في الترتيب العشوائي
        // لا ننتقل إذا كانت الصورة التالية لم تُحمَّل بعد، أو إذا كانت الصفحة في الخلفية
        if (document.hidden || !loaded[order[n]]) {
            timer = setTimeout(advance, 600);
            return;
        }
        var incoming = layers[1 - active];
        setImg(incoming, n);
        incoming.classList.add('on');
        layers[active].classList.remove('on');
        active = 1 - active;
        cur = n;
        timer = setTimeout(advance, HOLD_MS + FADE_MS);
    }

    function start(stage) {
        stop();
        if (!stage) return;
        root = document.createElement('div');
        root.className = 'c-show';
        root.setAttribute('aria-hidden', 'true');
        layers = [makeLayer(), makeLayer()];
        root.appendChild(layers[0]);
        root.appendChild(layers[1]);
        stage.appendChild(root);       // أول عنصر في المستطيل: النصوص تأتي بعده فوقه

        order = IMAGES.map(function (_, k) { return k; });   // خلط Fisher-Yates
        for (var k = order.length - 1; k > 0; k--) {
            var r = Math.floor(Math.random() * (k + 1)), t = order[k]; order[k] = order[r]; order[r] = t;
        }
        cur = 0;
        active = 0;
        setImg(layers[0], cur);
        layers[0].classList.add('on');
        preload();

        if (!REDUCED) timer = setTimeout(advance, HOLD_MS);
    }

    function stop() {
        if (timer) { clearTimeout(timer); timer = null; }
        root = null;
        layers = [];
    }

    window.RobatyStageShow = { start: start, stop: stop };
})();
