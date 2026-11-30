/* ROBATY تحدي سفيرة التراث — مقدمة ترحيبية مرة واحدة ثم موسيقى هادئة في حلقة */
(function () {
    'use strict';

    var BTN_SELECTOR = '.c-music-btn';

    var INTRO = 'concours-intro.mp3';          // تُشغَّل مرة واحدة عند فتح الشاشة
    var MUSIC = ['concours-music.mp3'];        // لتغيير الموسيقى لاحقاً: بدّل الاسم هنا (واستعمل اسماً جديداً للملف)

    var OFF_KEY = 'robaty_moments_music_off';  // نفس مفتاح Moments: اختيار المستخدمة مشترك بين الشاشتين
    var TARGET_VOLUME = 0.30;
    var FADE_MS = 1200;

    function readStored(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }
    function writeStored(key, value) {
        try {
            if (value === null) localStorage.removeItem(key);
            else localStorage.setItem(key, value);
        } catch (e) { /* التخزين غير متاح: لا مشكلة */ }
    }

    var audio = new Audio();
    audio.preload = 'auto';
    audio.volume = 0;
    audio.src = INTRO;

    var inIntro = true;
    var musicIndex = 0;
    var userPaused = readStored(OFF_KEY) === '1';
    var wasPlayingBeforeHide = false;
    var fadeTimer = null;
    var errors = 0;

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
            if (v >= TARGET_VOLUME) { audio.volume = TARGET_VOLUME; clearInterval(fadeTimer); fadeTimer = null; }
            else audio.volume = v;
        }, 50);
    }

    // يعيد Promise: true إذا بدأ التشغيل فعلاً، false إذا رفضه المتصفح
    function startMusic() {
        if (userPaused) return Promise.resolve(false);
        var p;
        try { p = audio.play(); } catch (e) { return Promise.resolve(false); }
        if (!p || !p.then) return Promise.resolve(true);
        return p.then(function () {
            if (audio.volume < TARGET_VOLUME && !fadeTimer) fadeIn();
            return true;
        }, function () { return false; });
    }

    function loadMusic() {
        inIntro = false;
        audio.loop = (MUSIC.length === 1);   // مقطع واحد: حلقة بلا فراغ
        audio.src = MUSIC[musicIndex];
        audio.volume = TARGET_VOLUME;
    }
    function playNext() {
        if (inIntro) musicIndex = 0;
        else musicIndex = (musicIndex + 1) % MUSIC.length;
        loadMusic();
        if (!userPaused) {
            var p = audio.play();
            if (p && p.catch) p.catch(function () { /* المتصفح رفض: يبقى الزر للمستخدمة */ });
        }
    }

    audio.addEventListener('ended', function () { errors = 0; playNext(); });
    audio.addEventListener('playing', function () { errors = 0; });
    audio.addEventListener('error', function () {
        updateButton(false);
        errors += 1;
        console.warn('Robaty concours music: could not load ' + audio.src);
        if (errors < 2) playNext();   // إذا فشلت المقدمة ننتقل للموسيقى، وإذا فشلت الموسيقى نتوقف
    });
    audio.addEventListener('play', function () { updateButton(true); });
    audio.addEventListener('pause', function () { updateButton(false); });

    // ── المحاولة الأولى عند فتح الشاشة، وإن رفضها المتصفح ننتظر أول تفاعل ──
    var EVENTS = ['click', 'touchend', 'pointerup', 'keydown'];
    var trying = false;

    function removeListeners() {
        EVENTS.forEach(function (n) { document.removeEventListener(n, onInteraction, true); });
    }

    function onInteraction(event) {
        if (trying) return;
        if (event.target && event.target.closest && event.target.closest(BTN_SELECTOR)) return;
        if (userPaused) { removeListeners(); return; }
        trying = true;
        startMusic().then(function (ok) {
            trying = false;
            if (ok) removeListeners();   // لا نزيل المستمعين إلا بعد نجاح التشغيل
        });
    }

    EVENTS.forEach(function (n) {
        document.addEventListener(n, onInteraction, { capture: true, passive: true });
    });

    // ضغطة زر الصوت: نعالجها هنا ولا نتركها تصل لعناصر الشاشة الأخرى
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
        startMusic();
    }, true);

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

    // قد يسمح المتصفح بالتشغيل مباشرة (مثلاً بعد تفاعل المستخدمة مع الموقع في Moments)
    startMusic().then(function (ok) { if (ok) removeListeners(); });
})();
