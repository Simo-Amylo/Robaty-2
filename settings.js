/* ==========================================================================
   settings.js — منطق صفحة الإعدادات
   ========================================================================== */
(function () {
    'use strict';

    var APP_VERSION = '1.0.0';
    var APP_URL = 'https://robaty.app';
    var SUPPORT_EMAIL = 'robaty.support@gmail.com';

    var prefs = window.RobatyPrefs;
    var $ = function (id) { return document.getElementById(id); };

    /* ---- الثيم: وقت اليوم + أجواء الألوان (نفس منطق التطبيق) ---- */
    var hour = new Date().getHours();
    document.body.setAttribute('data-time-theme', (hour >= 6 && hour < 18) ? 'day' : 'night');
    prefs.applyColor();

    /* ---- رجوع ---- */
    $('settingsBack').addEventListener('click', function () {
        setTimeout(function () { window.location.href = 'index.html'; }, 380);   // كنتسناو النبضة تكمل
    });

    /* ---- إشعار صغير ---- */
    var toastTimer = null;
    function toast(msg, ms) {
        var t = $('toast');
        t.textContent = msg;
        t.classList.add('show');
        clearTimeout(toastTimer);
        if (ms !== 0) toastTimer = setTimeout(function () { t.classList.remove('show'); }, ms || 2200);
    }

    var tt = function (key) { return window.RobatyI18n ? window.RobatyI18n.t(key) : key; };

    /* ترجمة الواجهة بالذكاء الاصطناعي: بداية / نهاية / فشل */
    window.addEventListener('robaty-ui-translation', function (e) {
        var st = e.detail && e.detail.status;
        if (st === 'start') toast(tt('ui_translating'), 0);
        else if (st === 'done') toast(tt('ui_translated'));
        else if (st === 'error') toast(tt('ui_translate_failed'), 4000);
    });

    /* ---- مشاركة التطبيق ---- */
    $('shareButton').addEventListener('click', function () {
        var data = {
            title: 'Robaty',
            text: tt('st_share_text'),
            url: APP_URL
        };
        if (navigator.share) {
            navigator.share(data).catch(function () {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(APP_URL).then(function () {
                toast(tt('st_copied'));
            }, function () { toast(APP_URL); });
        } else {
            toast(APP_URL);
        }
    });

    /* ---- قائمة "جميع اللغات" ---- */
    (function () {
        var i18n = window.RobatyI18n;
        if (!i18n) return;

        var overlay = document.createElement('div');
        overlay.className = 'api-key-modal-overlay s-picker-overlay';
        overlay.setAttribute('aria-hidden', 'true');
        overlay.innerHTML =
            '<div class="api-key-modal-box s-picker-box">' +
                '<h2 id="pickerTitle"></h2>' +
                '<input type="search" class="gold-input s-picker-search" id="pickerSearch" autocomplete="off">' +
                '<div class="s-picker-list" id="pickerList"></div>' +
            '</div>';
        document.querySelector('.app-container').appendChild(overlay);

        var title = overlay.querySelector('#pickerTitle');
        var search = overlay.querySelector('#pickerSearch');
        var list = overlay.querySelector('#pickerList');

        function render(filter) {
            var reply = i18n.getReplyLanguage();
            var items = i18n.getAllLanguages().filter(function (l) {
                return i18n.matchLanguage(l, filter);
            });

            list.innerHTML = '';

            if (!items.length) {
                var empty = document.createElement('p');
                empty.className = 's-note';
                empty.textContent = i18n.t('no_language_found');
                list.appendChild(empty);
                return;
            }

            items.forEach(function (l) {
                var btn = document.createElement('button');
                btn.type = 'button';
                /* اللغات الستة: مختارة إلا كانت هي لغة التطبيق. الدول ما كنبينوش ليها اختيار (بلدان بزاف كيشتركو فنفس اللغة) */
                var isActive = l.ui
                    ? (!l.country && !reply && i18n.getCurrentLang() === l.ui &&
                        (!l.variant || i18n.getArabicVariant() === l.variant))
                    : (reply && reply.code === l.code);
                btn.className = 'lang-option' + (isActive ? ' active' : '');
                /* الاسم كيبدا بالعلم ومن اليسار، فكل لغات الواجهة (حتى العربية) */
                btn.style.direction = 'ltr';
                btn.style.textAlign = 'left';
                var second = l.label || l.en;
                btn.textContent = (l.flag ? l.flag + '  ' : '') + l.native + (l.native.toLowerCase() === second.toLowerCase() ? '' : ' · ' + second);
                btn.addEventListener('click', function () {
                    i18n.setReplyLanguage(l.code);
                    close();
                    toast('✓ ' + (l.flag ? l.flag + ' ' : '') + l.native, 1500);
                });
                list.appendChild(btn);
            });
        }

        function open() {
            title.textContent = '🌍 ' + i18n.t('all_languages_title');
            search.setAttribute('placeholder', i18n.t('search_language_placeholder'));
            search.value = '';
            render('');
            overlay.classList.add('active');
            overlay.setAttribute('aria-hidden', 'false');
        }

        function close() {
            overlay.classList.remove('active');
            overlay.setAttribute('aria-hidden', 'true');
        }

        search.addEventListener('input', function () { render(search.value); });
        overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });

        var opening = false;
        window.RobatyLangPicker = {
            open: function () {                       // كنتسناو النبضة (380ms) قبل ما تنفتح اللائحة
                if (opening) return;
                opening = true;
                setTimeout(function () { opening = false; open(); }, 380);
            },
            close: close
        };
    })();

    /* ---- مجموعة أزرار اختيار واحد ---- */
    function bindGroup(containerId, attr, getCurrent, onPick) {
        var box = $(containerId);
        if (!box) return;
        var btns = box.querySelectorAll('[data-' + attr + ']');
        function refresh() {
            var cur = getCurrent();
            btns.forEach(function (b) {
                b.classList.toggle('active', b.getAttribute('data-' + attr) === cur);
            });
        }
        btns.forEach(function (b) {
            b.addEventListener('click', function () {
                onPick(b.getAttribute('data-' + attr));
                refresh();
            });
        });
        refresh();
    }

    bindGroup('colorModeOptions', 'color-value', prefs.getColor, function (v) { prefs.setColor(v); });
    bindGroup('fontSizeOptions', 'font', prefs.getFont, function (v) { prefs.setFont(v); });

    /* ---- الاهتزاز (مخفي فالأجهزة اللي ما كتدعمهوش، بحال iPhone) ---- */
    var vibRow = $('vibrationRow');
    var vib = $('vibrationToggle');
    if (!prefs.vibrationSupported) {
        vibRow.style.display = 'none';
    } else {
        vib.setAttribute('aria-checked', prefs.vibrationOn() ? 'true' : 'false');
        vib.addEventListener('click', function () {
            var next = vib.getAttribute('aria-checked') !== 'true';
            vib.setAttribute('aria-checked', next ? 'true' : 'false');
            prefs.setVibration(next);
            if (next && navigator.vibrate) navigator.vibrate(30);
        });
    }

    /* ---- الاتصال بنا: بريد معبّأ بالإصدار واللغة ---- */
    var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        window.navigator.standalone === true;
    var subject = 'ملاحظات حول Robaty';
    var body = '\n\n---\nالإصدار: ' + APP_VERSION +
        '\nاللغة: ' + (document.documentElement.lang || 'ar') +
        '\nالعرض: ' + (standalone ? 'تطبيق' : 'متصفح');
    $('contactLink').setAttribute('href',
        'mailto:' + SUPPORT_EMAIL +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body));

    /* ---- حذف الذاكرة: خطوتين (نفس المفاتيح اللي كيمسحها زر المسح المؤقت) ---- */
    var MEMORY_KEYS = [
        'robaty_chat_history',
        'robaty_profile_facts',
        'robaty_user_name',
        'robaty_narrative_memory',
        'robaty_last_visit',
        'robatyMomentsSeen',
        'robaty_story_seen'
    ];
    var delBtn = $('deleteMemoryBtn');
    var delTimer = null;
    var armed = false;

    function disarm() {
        armed = false;
        delBtn.textContent = tt('st_mem_btn');
    }

    delBtn.addEventListener('click', function () {
        if (!armed) {
            armed = true;
            delBtn.textContent = tt('st_mem_confirm');
            clearTimeout(delTimer);
            delTimer = setTimeout(disarm, 4000);
            return;
        }
        clearTimeout(delTimer);
        try {
            MEMORY_KEYS.forEach(function (k) { localStorage.removeItem(k); });
        } catch (e) {}
        disarm();
        var ni = $('nameInput'); if (ni) ni.value = '';
        toast(tt('st_mem_done'));
    });

    /* ---- الاسم الشخصي: التحدي + المحادثة (robaty_user_name و robaty_profile_facts.name) ---- */
    (function () {
        var T = {
            ar: { title: '👤 اسمك الشخصي', save: 'حفظ', saved: 'تم حفظ اسمك ✓', invalid: 'هاد الاسم ما صالحش. اكتبي اسماً من حرفين إلى 20 حرفاً (حروف فقط).', note: 'تناديك به روباتي، ويُحفظ على جهازك فقط.' },
            en: { title: '👤 Your first name', save: 'Save', saved: 'Name saved ✓', invalid: 'Invalid name. Use 2 to 20 letters only.', note: 'Robaty uses it to call you by name. Stored on your device only.' },
            fr: { title: '👤 Ton prénom', save: 'Enregistrer', saved: 'Prénom enregistré ✓', invalid: 'Prénom invalide. Utilise de 2 à 20 lettres uniquement.', note: 'Robaty l\u2019utilise pour t\u2019appeler. Il reste sur ton appareil.' },
            es: { title: '👤 Tu nombre', save: 'Guardar', saved: 'Nombre guardado ✓', invalid: 'Nombre no válido. Usa de 2 a 20 letras.', note: 'Robaty lo usa para llamarte por tu nombre. Solo se guarda en tu dispositivo.' },
            ru: { title: '👤 Ваше имя', save: 'Сохранить', saved: 'Имя сохранено ✓', invalid: 'Недопустимое имя. Используйте от 2 до 20 букв.', note: 'Robaty обращается к вам по имени. Хранится только на вашем устройстве.' }
        };
        function L() {
            var l = 'ar';
            try { l = (window.RobatyI18n && window.RobatyI18n.getCurrentLang && window.RobatyI18n.getCurrentLang()) || document.documentElement.lang || 'ar'; } catch (e) {}
            return T[l] || T.en;
        }
        var input = $('nameInput'), saveBtn = $('nameSave');
        if (!input || !saveBtn) return;
        function readFacts() { try { return JSON.parse(localStorage.getItem('robaty_profile_facts') || '{}') || {}; } catch (e) { return {}; } }
        function paint() {
            var t = L();
            $('nameTitle').textContent = t.title; saveBtn.textContent = t.save; $('nameNote').textContent = t.note;
            input.setAttribute('aria-label', t.title.replace(/^[^\p{L}]+/u, ''));
        }
        function current() {
            try {
                var v = localStorage.getItem('robaty_user_name');
                if (v && v.trim()) return v.trim();
                var f = readFacts();
                if (typeof f.name === 'string') return f.name.trim().slice(0, 20);
            } catch (e) {}
            return '';
        }
        function valid(n) {
            if (n.length < 2 || n.length > 20) return false;
            if (!/^[\p{L}\p{M}][\p{L}\p{M} '\u2019\-]*$/u.test(n)) return false;
            try { var M = window.RobatyModeration; if (M && M.isBlocked(n)) return false; } catch (e) {}
            return true;
        }
        function save() {
            var n = input.value.replace(/\s+/g, ' ').trim();
            if (!valid(n)) { toast(L().invalid, 3500); return; }
            try { localStorage.setItem('robaty_user_name', n); } catch (e) {}
            try { var f = readFacts(); f.name = n; localStorage.setItem('robaty_profile_facts', JSON.stringify(f)); } catch (e) {}
            input.value = n;
            toast(L().saved);
        }
        paint(); input.value = current();
        /* إعادة الرسم ملي كتبدل اللغة: i18n.js كيبدل lang/dir على <html> بلا ما يعيط لهاد البطاقة */
        try {
            new MutationObserver(function () { paint(); })
                .observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
        } catch (e) {}
        document.addEventListener('click', function (e) {
            if (e.target.closest && e.target.closest('.lang-option')) setTimeout(paint, 0);
        });
        saveBtn.addEventListener('click', save);
        input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); save(); } });
    })();

    /* ---- عنوان الصفحة: i18n.js كيبدلو بعنوان التطبيق، كنرجعوه بعد ما يكمل ---- */
    document.addEventListener('DOMContentLoaded', function () {
        document.title = 'Robaty - ' + tt('settings_title').replace(/^[^\w\u0600-\u06FF\u0400-\u04FF]+/, '');
    });

    /* ---- نبضة الضغط (للداخل، بحال واجهات الدخول): الأزرار الكبيرة 1.8% مع توهج ذهبي، وأزرار الاختيار 1% بلا توهج ---- */
    (function () {
        var ACTION = '.s-btn, .s-share, .s-danger, .s-header button, .s-header a';
        var SKIP = '.s-toggle, [role="switch"], input, select, textarea';
        document.addEventListener('click', function (e) {
            var b = e.target.closest ? e.target.closest('button, .s-btn, .s-share') : null;
            if (!b || b.disabled || b.matches(SKIP)) return;
            var cls = b.matches(ACTION) ? 'beat-glow' : 'beat-soft';
            b.classList.remove('beat-glow', 'beat-soft');
            void b.offsetWidth;                         // باش النبضة تعاود حتى ملي كيتضغط بسرعة
            b.classList.add(cls);
            b.addEventListener('animationend', function done() {
                b.classList.remove(cls);
                b.removeEventListener('animationend', done);
            });
        }, true);
    })();

    /* ---- رقم الإصدار ---- */
    $('appVersion').textContent = 'Robaty v' + APP_VERSION;
})();
