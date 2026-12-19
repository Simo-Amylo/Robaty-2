/* ROBATY Moments — موسيقى خلفية هادئة: 3 مقاطع بترتيب يدور في كل زيارة */
(function () {
    'use strict';

    var BTN_SELECTOR = '.moments-music-btn';   // زر الصوت فوق كل صورة (كلها كتتحكم فنفس الموسيقى)

    // ── لائحة المقاطع (لتغيير الموسيقى لاحقاً: بدّل الأسماء هنا واستعمل أسماء ملفات جديدة) ──
    var TRACKS = [
        'moments-music.mp3',
        'moments-music-2.mp3',
        'moments-music-3.mp3'
    ];

    var OFF_KEY = 'robaty_moments_music_off';     // المستخدمة أوقفتها
    var START_KEY = 'robaty_moments_music_start'; // رقم مقطع البداية في الزيارة القادمة
    var SOUND_KEY = 'robaty_sound_off';           // '1' = المستخدمة طفات الموسيقى والأصوات من الإعدادات
    var TARGET_VOLUME = 0.35;
    var FADE_MS = 1500;

    function readStored(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }
    function writeStored(key, value) {
        try {
            if (value === null) localStorage.removeItem(key);
            else localStorage.setItem(key, value);
        } catch (e) { /* التخزين غير متاح: لا مشكلة */ }
    }

    function soundOff() { return readStored(SOUND_KEY) === '1'; }

    // ── ترتيب الدوران: زيارة 1 → (1,2,3)، زيارة 2 → (2,3,1)، زيارة 3 → (3,1,2)... ──
    var stored = parseInt(readStored(START_KEY), 10);
    var current = (isNaN(stored) || stored < 0) ? 0 : stored % TRACKS.length;
    writeStored(START_KEY, String((current + 1) % TRACKS.length));

    var audio = new Audio();
    audio.loop = false;                 // نكرر اللائحة كلها بدل المقطع الواحد
    audio.preload = 'auto';
    audio.volume = 0;
    audio.src = TRACKS[current];

    var userPaused = readStored(OFF_KEY) === '1';
    var wasPlayingBeforeHide = false;
    var fadeTimer = null;
    var consecutiveErrors = 0;

    function updateButton(isPlaying) {
        var label = isPlaying ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى';
        var buttons = document.querySelectorAll(BTN_SELECTOR);
        for (var i = 0; i < buttons.length; i++) {
            var b = buttons[i];
            b.classList.toggle('is-playing', isPlaying);
            b.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
            b.setAttribute('aria-label', label);
            b.title = label;
            var icon = b.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-volume-high', isPlaying);
                icon.classList.toggle('fa-volume-xmark', !isPlaying);
            }
        }
    }

    function fadeIn() {
        clearInterval(fadeTimer);
        audio.volume = 0;
        var step = TARGET_VOLUME / (FADE_MS / 50);
        fadeTimer = setInterval(function () {
            var v = audio.volume + step;
            if (v >= TARGET_VOLUME) { audio.volume = TARGET_VOLUME; clearInterval(fadeTimer); }
            else audio.volume = v;
        }, 50);
    }

    // يعيد Promise: true إذا بدأ التشغيل فعلاً، false إذا رفضه المتصفح
    function startMusic() {
        if (userPaused || soundOff()) return Promise.resolve(false);
        var p;
        try { p = audio.play(); } catch (e) { return Promise.resolve(false); }
        if (!p || !p.then) return Promise.resolve(true);
        return p.then(function () {
            if (audio.volume < TARGET_VOLUME && !fadeTimer) fadeIn();
            return true;
        }, function () { return false; });
    }

    // ── الانتقال للمقطع التالي (عند نهاية المقطع أو عند فشل تحميله) ──
    function playNext() {
        current = (current + 1) % TRACKS.length;
        audio.src = TRACKS[current];
        audio.volume = TARGET_VOLUME;   // المقاطع تبدأ بتدرّج صوتي قصير مدمج فيها
        if (!userPaused && !soundOff()) {
            var p = audio.play();
            if (p && p.catch) p.catch(function () { /* المتصفح رفض: يبقى الزر للمستخدمة */ });
        }
    }

    audio.addEventListener('ended', function () {
        consecutiveErrors = 0;
        playNext();
    });
    audio.addEventListener('playing', function () { consecutiveErrors = 0; });
    audio.addEventListener('error', function () {
        updateButton(false);
        consecutiveErrors += 1;
        console.warn('Robaty Moments music: could not load ' + TRACKS[current]);
        // نجرب المقطع الموالي، وإذا فشلت كلها نتوقف بدون حلقة لا نهائية
        if (consecutiveErrors < TRACKS.length) playNext();
    });
    audio.addEventListener('play', function () { updateButton(true); });
    audio.addEventListener('pause', function () { updateButton(false); });

    // ── أول تفاعل: الأحداث التي تعدّها المتصفحات "تفاعلاً" (خصوصاً iPhone) ──
    var EVENTS = ['click', 'touchend', 'pointerup', 'keydown'];
    var trying = false;

    function removeListeners() {
        EVENTS.forEach(function (n) { document.removeEventListener(n, onInteraction, true); });
    }

    function onInteraction(event) {
        if (trying) return;
        // الضغط على زر الموسيقى يعالجه مستمع الزر نفسه
        if (event.target && event.target.closest && event.target.closest(BTN_SELECTOR)) return;
        if (userPaused || soundOff()) { removeListeners(); return; }
        trying = true;
        startMusic().then(function (ok) {
            trying = false;
            if (ok) removeListeners();   // لا نزيل المستمعين إلا بعد نجاح التشغيل
        });
    }

    EVENTS.forEach(function (n) {
        document.addEventListener(n, onInteraction, { capture: true, passive: true });
    });

    // ضغطة على أي زر صوت: نعالجها هنا ونمنعها من الوصول لباقي عناصر الصورة (مثل الإعجاب)
    document.addEventListener('click', function (event) {
        var target = event.target;
        if (!target || !target.closest || !target.closest(BTN_SELECTOR)) return;
        event.preventDefault();
        event.stopPropagation();
        if (!audio.paused) {
            userPaused = true;
            writeStored(OFF_KEY, '1');
            audio.pause();
            return;
        }
        userPaused = false;
        writeStored(OFF_KEY, null);
        writeStored(SOUND_KEY, null);   // الضغط على زر الصوت كيرجع تشغيل الموسيقى من الإعدادات
        startMusic();
    }, true);

    // الصور كتتزاد فالصفحة: نحافظو على حالة الأزرار الجديدة
    var feed = document.getElementById('momentsFeed');
    if (feed && window.MutationObserver) {
        new MutationObserver(function () { updateButton(!audio.paused); })
            .observe(feed, { childList: true, subtree: true });
    }

    // عند الذهاب للخلفية تتوقف، وعند العودة تستأنف فقط إن كانت تعمل قبلها
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            wasPlayingBeforeHide = !audio.paused;
            if (wasPlayingBeforeHide) audio.pause();
        } else if (wasPlayingBeforeHide && !userPaused) {
            startMusic();
        }
    });

    updateButton(false);
})();
