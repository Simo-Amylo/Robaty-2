// ==========================================================================
// Robaty — صفحة الإعدادات: إضافات (حصة الرسائل اليومية + روابط الخصوصية والشروط)
// كيعتمد على robaty-auth.js (window.RobatyAuth) و i18n.js (window.RobatyI18n)
// ==========================================================================
(function () {
    'use strict';

    var $ = function (id) { return document.getElementById(id); };

    var T = {
        ma: {
            title: '💬 رسائلك ديال اليوم',
            left: function (r, l) { return 'بقاو ليك ' + r + ' من ' + l + ' رسائل'; },
            none: 'سالاو ليك رسائل اليوم، ارجعي غدا 💛',
            renew: 'الحصة كتتجدد كل نهار.',
            wp: 'حصة الترحيب مفعلة', wu: 'حتى',
            privLink: 'قراءة السياسة كاملة', termsLink: 'قراءة الشروط كاملة'
        },
        fus: {
            title: '💬 رسائلك لهذا اليوم',
            left: function (r, l) { return 'بقي لك ' + r + ' من ' + l + ' رسائل'; },
            none: 'انتهت رسائل اليوم، عودي غداً 💛',
            renew: 'تتجدد الحصة كل يوم.',
            wp: 'حصة الترحيب مفعّلة', wu: 'حتى',
            privLink: 'قراءة السياسة كاملة', termsLink: 'قراءة الشروط كاملة'
        },
        en: {
            title: '💬 Your messages today',
            left: function (r, l) { return r + ' of ' + l + ' messages left'; },
            none: 'No messages left today. Come back tomorrow 💛',
            renew: 'Your quota renews every day.',
            wp: 'Welcome quota active', wu: 'until',
            privLink: 'Read the full policy', termsLink: 'Read the full terms'
        },
        fr: {
            title: '💬 Tes messages du jour',
            left: function (r, l) { return 'Il te reste ' + r + ' message(s) sur ' + l; },
            none: 'Plus de messages aujourd\u2019hui. Reviens demain 💛',
            renew: 'Le quota se renouvelle chaque jour.',
            wp: 'Quota de bienvenue actif', wu: 'jusqu\u2019au',
            privLink: 'Lire la politique complète', termsLink: 'Lire les conditions complètes'
        },
        es: {
            title: '💬 Tus mensajes de hoy',
            left: function (r, l) { return 'Te quedan ' + r + ' de ' + l + ' mensajes'; },
            none: 'Hoy ya no quedan mensajes. Vuelve mañana 💛',
            renew: 'La cuota se renueva cada día.',
            wp: 'Cuota de bienvenida activa', wu: 'hasta el',
            privLink: 'Leer la política completa', termsLink: 'Leer los términos completos'
        },
        ru: {
            title: '💬 Ваши сообщения на сегодня',
            left: function (r, l) { return 'Осталось ' + r + ' из ' + l + ' сообщений'; },
            none: 'Сообщения на сегодня закончились. Возвращайтесь завтра 💛',
            renew: 'Лимит обновляется каждый день.',
            wp: 'Приветственный лимит действует', wu: 'до',
            privLink: 'Читать политику полностью', termsLink: 'Читать условия полностью'
        }
    };

    // مفتاح القاموس: المغربية/الفصحى كيتفرقو بمتغير النسخة، وباقي اللغات بالرمز
    function key() {
        var lang = 'ar', variant = 'ma';
        try {
            var I = window.RobatyI18n;
            if (I) {
                lang = I.getCurrentLang() || lang;
                if (I.getArabicVariant) variant = I.getArabicVariant() || variant;
            }
        } catch (e) {}
        if (lang === 'ar') return variant === 'fus' ? 'fus' : 'ma';
        return T[lang] ? lang : 'en';
    }

    function dateLabel(v) {
        if (!v) return '';
        var n = typeof v === 'number' ? v : Date.parse(v);
        if (typeof v === 'number' && v < 1e12) n = v * 1000;       // ثواني
        if (!n || isNaN(n)) return '';
        var loc = { ma: 'ar-MA-u-nu-latn', fus: 'ar-u-nu-latn', en: 'en', fr: 'fr', es: 'es', ru: 'ru' }[key()] || 'en';
        try { return new Date(n).toLocaleDateString(loc, { day: 'numeric', month: 'long' }); } catch (e) { return ''; }
    }

    function renderQuota() {
        var card = $('quotaCard');
        if (!card) return;
        var t = T[key()];
        var A = window.RobatyAuth;
        var q = A && A.getQuota && A.getQuota();
        var signed = !!(A && A.isSignedIn && A.isSignedIn());

        $('quotaTitle').textContent = t.title;

        if (!signed || !q || typeof q.limit !== 'number') { card.hidden = true; return; }

        var lim = q.limit;
        var rem = typeof q.remaining === 'number' ? q.remaining : lim - (q.used || 0);
        rem = Math.max(0, Math.min(lim, rem));

        $('quotaText').textContent = rem > 0 ? t.left(rem, lim) : t.none;
        var pct = lim > 0 ? Math.round((rem / lim) * 100) : 0;
        $('quotaFill').style.width = pct + '%';
        var bar = $('quotaBar');
        bar.setAttribute('aria-valuemin', '0');
        bar.setAttribute('aria-valuemax', String(lim));
        bar.setAttribute('aria-valuenow', String(rem));

        var note = t.renew;
        if (q.welcome) {
            var d = dateLabel(q.welcomeEndsAt);
            note += ' ' + t.wp + (d ? ' ' + t.wu + ' ' + d : '') + '.';
        }
        $('quotaNote').textContent = note;
        card.hidden = false;
    }

    function paintLinks() {
        var t = T[key()];
        var p = $('privacyFullLink'), m = $('termsFullLink');
        if (p) p.textContent = t.privLink;
        if (m) m.textContent = t.termsLink;
    }

    function paint() { paintLinks(); renderQuota(); }

    paint();

    // الحصة
    var A = window.RobatyAuth;
    if (A) {
        try {
            A.onQuotaChange(renderQuota);
            A.onAuthChange(function (u) { if (u) A.refreshQuota(); renderQuota(); });
            A.whenReady().then(function () {
                if (A.isSignedIn()) A.refreshQuota().then(renderQuota);
                renderQuota();
            });
        } catch (e) {}
    }

    // إعادة الرسم ملي كتبدل اللغة
    try {
        new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    } catch (e) {}
    document.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('.lang-option')) setTimeout(paint, 0);
    });
})();
