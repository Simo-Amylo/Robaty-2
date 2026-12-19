/* ROBATY تحدي سفيرة التراث — ترحيب بلغات متعددة + موسيقى هادئة
 * - أول مقطع: بلغة المستخدمة، كاملاً (الرنة + الترحيب + الموسيقى)
 * - المقاطع التالية: بلغات أخرى، تبدأ بعد الرنة (SKIP_SECONDS) فلا تتكرر
 * - الصوت ينخفض قليلاً أثناء السؤال ويعود بعد ظهور الجواب
 */
(function () {
    'use strict';

    var BTN_SELECTOR = '.c-music-btn';

    // مقطع لكل لغة (رمز اللغة هو نفسه المخزَّن في robaty_lang). لإضافة لغة: أضف سطراً هنا + ملف mp3.
    var CLIPS = {
        ar: 'concours-music-ar.mp3',
        fr: 'concours-music-fr.mp3',
        en: 'concours-music-en.mp3',
        es: 'concours-music-es.mp3',
        ru: 'concours-music-ru.mp3'
    };
    var FALLBACK_LANG = 'ar';      // إذا لم يتوفر مقطع للغة المستخدمة
    var SKIP_SECONDS = 5.4;        // مدة الرنة (متساوية في المقاطع الخمسة): لا تتكرر عند الانتقال بين المقاطع

    var OFF_KEY = 'robaty_moments_music_off';   // نفس مفتاح Moments: اختيار المستخدمة مشترك
    var SOUND_KEY = 'robaty_sound_off';           // '1' = المستخدمة طفات الموسيقى والأصوات من الإعدادات
    var ROT_KEY = 'robaty_concours_music_rot';  // يدوّر ترتيب اللغات بعد الأولى في كل زيارة

    var VOLUME = 0.30;        // المستوى العادي
    var DUCK_VOLUME = 0.18;   // أثناء السؤال
    var DUCK_MS = 500;        // مدة النزول والعودة

    function readStored(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }
    function writeStored(key, value) {
        try {
            if (value === null) localStorage.removeItem(key);
            else localStorage.setItem(key, value);
        } catch (e) { /* التخزين غير متاح: لا مشكلة */ }
    }

    // ── ترتيب المقاطع: لغة المستخدمة أولاً، ثم باقي اللغات بترتيب يدور ──
    function userLang() {
        var l = readStored('robaty_lang') || document.documentElement.lang || FALLBACK_LANG;
        l = String(l).toLowerCase().split('-')[0];
        return CLIPS[l] ? l : FALLBACK_LANG;
    }
    function buildPlaylist() {
        var first = userLang();
        var others = Object.keys(CLIPS).filter(function (k) { return k !== first; });
        var rot = parseInt(readStored(ROT_KEY), 10);
        rot = isNaN(rot) || rot < 0 ? 0 : rot;
        writeStored(ROT_KEY, String(rot + 1));
        if (others.length) {
            var r = rot % others.length;
            others = others.slice(r).concat(others.slice(0, r));
        }
        return [first].concat(others).map(function (k) { return CLIPS[k]; });
    }

    function soundOff() { return readStored(SOUND_KEY) === '1'; }

    var PLAYLIST = buildPlaylist();
    var index = 0;

    var audio = new Audio();
    audio.preload = 'auto';
    audio.loop = false;

    var userPaused = readStored(OFF_KEY) === '1';
    var wasPlayingBeforeHide = false;
    var ducked = false;
    var rampTimer = null;
    var errors = 0;

    function targetVolume() { return ducked ? DUCK_VOLUME : VOLUME; }

    // ── تغيير مستوى الصوت بنعومة ──
    function rampTo(target, ms) {
        clearInterval(rampTimer);
        var from = audio.volume, steps = Math.max(1, Math.round(ms / 40)), i = 0;
        rampTimer = setInterval(function () {
            i++;
            audio.volume = Math.max(0, Math.min(1, from + (target - from) * (i / steps)));
            if (i >= steps) clearInterval(rampTimer);
        }, 40);
    }

    // ── تحميل مقطع: الأول من البداية، والبقية بعد الرنة ──
    function loadClip(i) {
        index = i;
        audio.src = PLAYLIST[i];
        if (i > 0 || audioHasPlayedOnce) {
            var onMeta = function () {
                audio.removeEventListener('loadedmetadata', onMeta);
                try { audio.currentTime = SKIP_SECONDS; } catch (e) { /* يبدأ من الصفر */ }
            };
            audio.addEventListener('loadedmetadata', onMeta);
        }
    }
    var audioHasPlayedOnce = false;   // بعد أن يدور الدور على اللائحة كلها لا نعيد الرنة أبداً

    function playNext() {
        audioHasPlayedOnce = true;
        loadClip((index + 1) % PLAYLIST.length);
        audio.volume = 0;
        if (!userPaused && !soundOff()) {
            var p = audio.play();
            if (p && p.then) p.then(function () { rampTo(targetVolume(), 80); }, function () {});   // تدرّج قصير جداً حتى لا يضيع أول حرف من الترحيب
        }
    }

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

    // يعيد Promise: true إذا بدأ التشغيل فعلاً، false إذا رفضه المتصفح
    function startMusic() {
        if (userPaused || soundOff()) return Promise.resolve(false);
        audio.volume = targetVolume();   // المقطع الأول يبدأ بمستواه مباشرة حتى لا يضيع أول الرنة
        var p;
        try { p = audio.play(); } catch (e) { return Promise.resolve(false); }
        if (!p || !p.then) return Promise.resolve(true);
        return p.then(function () { return true; }, function () { return false; });
    }

    audio.addEventListener('ended', function () { errors = 0; playNext(); });
    audio.addEventListener('playing', function () { errors = 0; });
    audio.addEventListener('error', function () {
        updateButton(false);
        errors += 1;
        console.warn('Robaty concours music: could not load ' + audio.src);
        if (errors < PLAYLIST.length) playNext();   // نجرب اللغة التالية، وإذا فشلت كلها نتوقف
    });
    audio.addEventListener('play', function () { updateButton(true); });
    audio.addEventListener('pause', function () { updateButton(false); });

    loadClip(0);

    // ── أول تفاعل، إن رفض المتصفح التشغيل التلقائي ──
    var EVENTS = ['click', 'touchend', 'pointerup', 'keydown'];
    var trying = false;

    function removeListeners() {
        EVENTS.forEach(function (n) { document.removeEventListener(n, onInteraction, true); });
    }

    function onInteraction(event) {
        if (trying) return;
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

    // ── زر الصوت ──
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

    // ── خفض الصوت أثناء السؤال ──
    // السؤال يكون "جارياً" عندما تكون أزرار الأجوبة مفعّلة (concours.js يعطّلها عند ظهور الجواب)
    var opts = document.getElementById('cOpts');
    function questionActive() {
        var b = opts && opts.children && opts.children[0];
        return !!b && !b.disabled;
    }
    function syncDuck() {
        var want = questionActive();
        if (want === ducked) return;
        ducked = want;
        if (!audio.paused) rampTo(targetVolume(), DUCK_MS);
    }
    if (opts && window.MutationObserver) {
        new MutationObserver(syncDuck).observe(opts, { attributes: true, attributeFilter: ['disabled'], subtree: true });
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

    // قد يسمح المتصفح بالتشغيل مباشرة (مثلاً بعد تفاعل المستخدمة مع الموقع في Moments)
    startMusic().then(function (ok) { if (ok) removeListeners(); });
})();
