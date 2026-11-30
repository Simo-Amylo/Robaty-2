/* ROBATY Moments — موسيقى خلفية هادئة (تجريبية) */
(function () {
    'use strict';

    var button = document.getElementById('momentsMusicBtn');
    if (!button) return;

    var STORAGE_KEY = 'robaty_moments_music_off';
    var TARGET_VOLUME = 0.28;
    var FADE_MS = 1500;

    var audio = new Audio('moments-music.mp3');
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;

    var userPaused = readStored();   // المستخدمة أوقفتها بنفسها (محفوظ بين الزيارات)
    var wasPlayingBeforeHide = false;
    var fadeTimer = null;

    function readStored() {
        try { return localStorage.getItem(STORAGE_KEY) === '1'; } catch (e) { return false; }
    }
    function writeStored(off) {
        try {
            if (off) localStorage.setItem(STORAGE_KEY, '1');
            else localStorage.removeItem(STORAGE_KEY);
        } catch (e) { /* التخزين غير متاح: لا مشكلة */ }
    }

    function updateButton(isPlaying) {
        button.classList.toggle('is-playing', isPlaying);
        button.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
        var label = isPlaying ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى';
        button.setAttribute('aria-label', label);
        button.title = label;
        var icon = button.querySelector('i');
        if (icon) {
            icon.classList.toggle('fa-music', !isPlaying);
            icon.classList.toggle('fa-pause', isPlaying);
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
        if (userPaused) return Promise.resolve(false);
        var p;
        try { p = audio.play(); } catch (e) { return Promise.resolve(false); }
        if (!p || !p.then) return Promise.resolve(true);
        return p.then(function () { fadeIn(); return true; },
                      function () { return false; });
    }

    // ── أول تفاعل: نستخدم الأحداث التي تعدّها المتصفحات "تفاعلاً" (خصوصاً iPhone) ──
    var EVENTS = ['click', 'touchend', 'pointerup', 'keydown'];
    var trying = false;

    function removeListeners() {
        EVENTS.forEach(function (n) { document.removeEventListener(n, onInteraction, true); });
    }

    function onInteraction(event) {
        if (trying) return;
        // الضغط على زر الموسيقى يعالجه مستمع الزر نفسه
        if (event.target && event.target.closest && event.target.closest('#momentsMusicBtn')) return;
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

    button.addEventListener('click', function () {
        if (!audio.paused) {
            userPaused = true;
            writeStored(true);
            audio.pause();
            return;
        }
        userPaused = false;
        writeStored(false);
        startMusic();
    });

    audio.addEventListener('play', function () { updateButton(true); });
    audio.addEventListener('pause', function () { updateButton(false); });
    audio.addEventListener('error', function () {
        updateButton(false);
        console.warn('Robaty Moments music could not be loaded. Check moments-music.mp3.');
    });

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
