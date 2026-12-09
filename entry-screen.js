/* ==========================================================================
   ROBATY — شاشة الدخول المدمجة: السبلاش + اختيار اللغة فشاشة وحدة
   - كتخدم غير فأول زيارة (html.entry-first، كيحطها السكريبت اللي فـ <head>)
   - الدخول كيتسجل فـ localStorage: robaty_entry_done
   - كتعتمد على i18n.js (RobatyI18n) وعلى السبلاش اللي فـ index.html
   ========================================================================== */
(function () {
    'use strict';

    var root = document.documentElement;
    if (!root.classList.contains('entry-first')) { window.__robatyEntryReady = true; return; }

    var I18N = window.RobatyI18n;
    var splash = document.getElementById('splash');
    var top = document.getElementById('splashTop');
    var panel = document.getElementById('entryPanel');
    var grid = document.getElementById('languageOptions');
    var enterBtn = document.getElementById('entryEnter');

    // إلا نقص شي حاجة، ما نعلنوش الجاهزية: السبلاش القديم كيسد بوحدو بعد 9 ثواني
    if (!I18N || !splash || !top || !panel || !grid || !enterBtn) return;
    window.__robatyEntryReady = true;

    var ENTER = {
        ma:  'دخلي عندي مرحبا بيك',
        fus: 'تفضّلي بالدخول، أهلاً بكِ',
        en:  'Come in, you’re welcome',
        fr:  'Entre chez moi, sois la bienvenue',
        es:  'Pasa, bienvenida',
        ru:  'Заходи, добро пожаловать'
    };
    var SEARCH = {
        ma:  'قلبي على لغة...',
        fus: 'ابحثي عن لغة...',
        en:  'Search a language...',
        fr:  'Chercher une langue...',
        es:  'Buscar un idioma...',
        ru:  'Найти язык...'
    };

    function textKey() {
        var lang = I18N.getCurrentLang();
        if (lang === 'ar') return I18N.getArabicVariant() === 'fus' ? 'fus' : 'ma';
        return ENTER[lang] ? lang : 'en';
    }

    function refreshTexts() {
        var k = textKey();
        enterBtn.textContent = ENTER[k];
        if (picker) searchInput.placeholder = SEARCH[k];
    }

    function markChosen() {
        splash.classList.add('chosen');
        refreshTexts();
    }

    /* ---------- نافذة «جميع اللغات» ---------- */
    var picker = null, searchInput = null, listEl = null, allLangs = [];

    function buildPicker() {
        picker = document.createElement('div');
        picker.className = 'entry-picker';
        picker.hidden = true;

        var box = document.createElement('div');
        box.className = 'entry-picker-box';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');

        var title = document.createElement('p');
        title.className = 'entry-picker-title';
        title.setAttribute('data-i18n', 'all_languages_btn');
        title.textContent = '🌍 ' + I18N.t('all_languages_btn');

        searchInput = document.createElement('input');
        searchInput.type = 'search';
        searchInput.className = 'entry-picker-search';
        searchInput.autocomplete = 'off';
        searchInput.addEventListener('input', renderList);

        listEl = document.createElement('div');
        listEl.className = 'entry-picker-list';

        box.appendChild(title);
        box.appendChild(searchInput);
        box.appendChild(listEl);
        picker.appendChild(box);
        picker.addEventListener('click', function (e) { if (e.target === picker) closePicker(); });
        splash.appendChild(picker);

        allLangs = I18N.getAllLanguages();
    }

    function renderList() {
        var q = (searchInput.value || '').trim().toLowerCase();
        listEl.innerHTML = '';
        allLangs.forEach(function (l) {
            var hay = ((l.native || '') + ' ' + (l.en || '') + ' ' + (l.code || '')).toLowerCase();
            if (q && hay.indexOf(q) === -1) return;
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'entry-picker-item';
            b.textContent = (l.flag ? l.flag + ' ' : '') + (l.native || l.en) +
                (l.en && l.en !== l.native ? ' · ' + l.en : '');
            b.addEventListener('click', function () {
                I18N.setReplyLanguage(l.code);
                closePicker();
                markChosen();
            });
            listEl.appendChild(b);
        });
    }

    function openPicker() {
        if (!picker) buildPicker();
        searchInput.value = '';
        refreshTexts();
        renderList();
        picker.hidden = false;
        listEl.scrollTop = 0;
    }

    function closePicker() { if (picker) picker.hidden = true; }

    // i18n.js كيناديه ملي كتضغط على «جميع اللغات» (فالإعدادات كيتعرّف فـ settings.js)
    window.RobatyLangPicker = { open: openPicker, close: closePicker };

    /* ---------- اختيار لغة من الشبكة ----------
       زر اللغة كيتنفذ هو الأول (setLanguage فـ i18n.js)، وهاد المستمع كيجي من بعدو */
    grid.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.lang-option') : null;
        if (!b || b.hasAttribute('data-all-langs')) return;
        markChosen();
    });

    /* ---------- الدخول ---------- */
    var entering = false;
    enterBtn.addEventListener('click', function () {
        if (entering) return;
        entering = true;
        enterBtn.disabled = true;
        try { localStorage.setItem('robaty_entry_done', '1'); } catch (e) {}
        document.dispatchEvent(new Event('entry:done'));
    });

    /* ---------- الانتقال: الصورة كتطلع للفوق وكتبان اللوحة ---------- */
    document.addEventListener('splash:entry', function () {
        splash.removeAttribute('aria-hidden');
        refreshTexts();

        var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var rect = top.getBoundingClientRect();
        var scale = window.innerHeight < 680 ? 0.5 : 0.6;
        var targetTop = 28;

        top.style.transform = 'translateY(' + (targetTop - rect.top) + 'px) scale(' + scale + ')';
        panel.style.top = Math.round(targetTop + rect.height * scale + 10) + 'px';

        splash.classList.add('entry-on');
        if (reduced) top.style.transition = 'none';
    }, { once: true });
})();
