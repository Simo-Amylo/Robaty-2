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
            snd: '🔊 الموسيقى والأصوات', mot: '✨ تقليل الحركة والتوهج',
            inst: '📲 ثبتي روباتي على الشاشة',
            instb: 'كتفتحيها بنقرة وحدة بحال أي تطبيق.',
            instbtn: 'تثبيت التطبيق',
            insti: 'فـ Safari: اضغطي على زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».',
            exp: '📤 تصدير محادثاتي',
            expb: 'كتحملي نسخة ديال محادثاتك مع روباتي فملف نصي. المحادثات كتبقى فجهازك، وهادي نسخة ليك أنتي.',
            expbtn: 'تصدير المحادثات',
            expn: 'كنصدرو آخر 40 رسالة، وهي اللي كتبقى فالجهاز.',
            expe: 'ما كاينش شي محادثة باش تتصدر.',
            exph: 'محادثاتي مع روباتي',
            me: 'أنا',
            instd: '✅ تثبت التطبيق فهاتفك، فتحيه دابا من أيقونة روباتي فالشاشة الرئيسية ديال هاتفك.',
            instdt: 'تثبتات بنجاح 🎉',
            delhint: 'غادي تفتح نافذة Google: اختاري نفس الحساب باش نأكدو الحذف.',
            privLink: 'قراءة السياسة كاملة', termsLink: 'قراءة الشروط كاملة'
        },
        fus: {
            title: '💬 رسائلك لهذا اليوم',
            left: function (r, l) { return 'بقي لك ' + r + ' من ' + l + ' رسائل'; },
            none: 'انتهت رسائل اليوم، عودي غداً 💛',
            renew: 'تتجدد الحصة كل يوم.',
            wp: 'حصة الترحيب مفعّلة', wu: 'حتى',
            snd: '🔊 الموسيقى والأصوات', mot: '✨ تقليل الحركة والتوهج',
            inst: '📲 ثبّتي روباتي على الشاشة',
            instb: 'افتحيها بنقرة واحدة كأي تطبيق.',
            instbtn: 'تثبيت التطبيق',
            insti: 'في Safari: اضغطي على زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».',
            exp: '📤 تصدير محادثاتي',
            expb: 'نزّلي نسخة من محادثاتك مع روباتي في ملف نصي. تبقى المحادثات على جهازك، وهذه نسخة لك.',
            expbtn: 'تصدير المحادثات',
            expn: 'تُصدَّر آخر 40 رسالة، وهي التي تبقى على الجهاز.',
            expe: 'لا توجد محادثة للتصدير.',
            exph: 'محادثاتي مع روباتي',
            me: 'أنا',
            instd: '✅ تم تثبيت التطبيق على هاتفك، افتحيه الآن من أيقونة روباتي في الشاشة الرئيسية لهاتفك.',
            instdt: 'تم التثبيت بنجاح 🎉',
            delhint: 'ستفتح نافذة Google: اختاري الحساب نفسه لتأكيد الحذف.',
            privLink: 'قراءة السياسة كاملة', termsLink: 'قراءة الشروط كاملة'
        },
        en: {
            title: '💬 Your messages today',
            left: function (r, l) { return r + ' of ' + l + ' messages left'; },
            none: 'No messages left today. Come back tomorrow 💛',
            renew: 'Your quota renews every day.',
            wp: 'Welcome quota active', wu: 'until',
            snd: '🔊 Music & sounds', mot: '✨ Reduce motion',
            inst: '📲 Install Robaty',
            instb: 'Open it in one tap, like any app.',
            instbtn: 'Install app',
            insti: 'In Safari: tap Share, then “Add to Home Screen”.',
            exp: '📤 Export my conversations',
            expb: 'Download a copy of your conversations with Robaty as a text file. Conversations stay on your device; this is a copy for you.',
            expbtn: 'Export conversations',
            expn: 'The last 40 messages are exported, which is what is kept on the device.',
            expe: 'There is no conversation to export.',
            exph: 'My conversations with Robaty',
            me: 'Me',
            instd: '✅ The app is now installed on your phone. Open it from the Robaty icon on your phone’s home screen.',
            instdt: 'Installed successfully 🎉',
            delhint: 'A Google window will open: choose the same account to confirm the deletion.',
            privLink: 'Read the full policy', termsLink: 'Read the full terms'
        },
        fr: {
            title: '💬 Tes messages du jour',
            left: function (r, l) { return 'Il te reste ' + r + ' message(s) sur ' + l; },
            none: 'Plus de messages aujourd\u2019hui. Reviens demain 💛',
            renew: 'Le quota se renouvelle chaque jour.',
            wp: 'Quota de bienvenue actif', wu: 'jusqu\u2019au',
            snd: '🔊 Musique et sons', mot: '✨ Réduire les animations',
            inst: '📲 Installer Robaty',
            instb: 'Ouvre-la en un geste, comme n\u2019importe quelle app.',
            instbtn: 'Installer l\u2019app',
            insti: 'Dans Safari : touche Partager puis « Sur l\u2019écran d\u2019accueil ».',
            exp: '📤 Exporter mes conversations',
            expb: 'Télécharge une copie de tes conversations avec Robaty dans un fichier texte. Les conversations restent sur ton appareil ; c\u2019est une copie pour toi.',
            expbtn: 'Exporter les conversations',
            expn: 'Les 40 derniers messages sont exportés, ce sont ceux conservés sur l\u2019appareil.',
            expe: 'Aucune conversation à exporter.',
            exph: 'Mes conversations avec Robaty',
            me: 'Moi',
            instd: '✅ L\u2019app est installée sur ton téléphone. Ouvre-la maintenant depuis l\u2019icône Robaty de l\u2019écran d\u2019accueil de ton téléphone.',
            instdt: 'Installée avec succès 🎉',
            delhint: 'Une fenêtre Google va s\u2019ouvrir : choisis le même compte pour confirmer la suppression.',
            privLink: 'Lire la politique complète', termsLink: 'Lire les conditions complètes'
        },
        es: {
            title: '💬 Tus mensajes de hoy',
            left: function (r, l) { return 'Te quedan ' + r + ' de ' + l + ' mensajes'; },
            none: 'Hoy ya no quedan mensajes. Vuelve mañana 💛',
            renew: 'La cuota se renueva cada día.',
            wp: 'Cuota de bienvenida activa', wu: 'hasta el',
            snd: '🔊 Música y sonidos', mot: '✨ Reducir animaciones',
            inst: '📲 Instala Robaty',
            instb: 'Ábrela con un toque, como cualquier app.',
            instbtn: 'Instalar la app',
            insti: 'En Safari: toca Compartir y luego «Añadir a pantalla de inicio».',
            exp: '📤 Exportar mis conversaciones',
            expb: 'Descarga una copia de tus conversaciones con Robaty en un archivo de texto. Las conversaciones siguen en tu dispositivo; esta es una copia para ti.',
            expbtn: 'Exportar conversaciones',
            expn: 'Se exportan los últimos 40 mensajes, que son los que se guardan en el dispositivo.',
            expe: 'No hay ninguna conversación para exportar.',
            exph: 'Mis conversaciones con Robaty',
            me: 'Yo',
            instd: '✅ La app ya está instalada en tu teléfono. Ábrela ahora desde el icono de Robaty en la pantalla de inicio de tu teléfono.',
            instdt: '¡Instalada con éxito! 🎉',
            delhint: 'Se abrirá una ventana de Google: elige la misma cuenta para confirmar la eliminación.',
            privLink: 'Leer la política completa', termsLink: 'Leer los términos completos'
        },
        ru: {
            title: '💬 Ваши сообщения на сегодня',
            left: function (r, l) { return 'Осталось ' + r + ' из ' + l + ' сообщений'; },
            none: 'Сообщения на сегодня закончились. Возвращайтесь завтра 💛',
            renew: 'Лимит обновляется каждый день.',
            wp: 'Приветственный лимит действует', wu: 'до',
            snd: '🔊 Музыка и звуки', mot: '✨ Меньше анимации',
            inst: '📲 Установить Robaty',
            instb: 'Открывайте одним касанием, как любое приложение.',
            instbtn: 'Установить приложение',
            insti: 'В Safari: нажмите «Поделиться», затем «На экран “Домой”».',
            exp: '📤 Экспорт моих чатов',
            expb: 'Скачайте копию ваших бесед с Robaty в текстовом файле. Беседы остаются на вашем устройстве, это копия для вас.',
            expbtn: 'Экспортировать чаты',
            expn: 'Экспортируются последние 40 сообщений, именно они хранятся на устройстве.',
            expe: 'Нет беседы для экспорта.',
            exph: 'Мои беседы с Robaty',
            me: 'Я',
            instd: '✅ Приложение установлено на вашем телефоне. Откройте его значком Robaty на главном экране телефона.',
            instdt: 'Успешно установлено 🎉',
            delhint: 'Откроется окно Google: выберите тот же аккаунт, чтобы подтвердить удаление.',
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
        if ($('soundLabel')) $('soundLabel').textContent = t.snd;
        if ($('motionLabel')) $('motionLabel').textContent = t.mot;
    }

    // ---- تثبيت التطبيق ----
    var deferred = null;
    var installedNow = false;
    var isStandalone = function () {
        return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    };
    var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    function renderInstall() {
        var card = $('installCard');
        if (!card) return;
        var t = T[key()];
        var btn = $('installBtn'), body = $('installBody');
        btn.textContent = t.instbtn;
        $('installTitle').textContent = installedNow ? t.instdt : t.inst;
        card.classList.toggle('is-done', installedNow);
        body.classList.toggle('s-install-done', installedNow);
        if (isStandalone()) { card.hidden = true; return; }
        if (installedNow) {
            body.textContent = t.instd;
            btn.hidden = true;
        } else if (deferred) {
            body.textContent = t.instb;
            btn.hidden = false;
        } else if (isIOS) {
            body.textContent = t.insti;
            btn.hidden = true;
        } else { card.hidden = true; return; }
        card.hidden = false;
        if (installedNow && card.scrollIntoView) { try { card.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {} }
    }
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; renderInstall(); });
    window.addEventListener('appinstalled', function () { deferred = null; installedNow = true; renderInstall(); });
    if ($('installBtn')) $('installBtn').addEventListener('click', function () {
        if (!deferred) return;
        deferred.prompt();
        deferred.userChoice.then(function (c) {
            if (c && c.outcome === 'accepted') installedNow = true;
            deferred = null; renderInstall();
        }, function () {});
    });

    // ---- تصدير المحادثات ----
    var toastTimer;
    function toast(msg) {
        var el = $('toast');
        if (!el) return;
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2800);
    }
    function renderExport() {
        var t = T[key()];
        if ($('exportTitle')) $('exportTitle').textContent = t.exp;
        if ($('exportBody')) $('exportBody').textContent = t.expb;
        if ($('exportBtn')) $('exportBtn').textContent = t.expbtn;
        if ($('exportNote')) $('exportNote').textContent = t.expn;
    }
    function exportChats() {
        var t = T[key()], list = [];
        try { list = JSON.parse(localStorage.getItem('robaty_chat_history') || '[]'); } catch (e) {}
        if (!Array.isArray(list) || !list.length) { toast(t.expe); return; }
        var lines = ['Robaty \u2014 ' + t.exph, new Date().toLocaleString(), ''];
        list.forEach(function (m) {
            var who = m && m.role === 'user' ? t.me : 'Robaty';
            lines.push((m && m.time ? '[' + m.time + '] ' : '') + who + ': ' + String((m && m.text) || ''));
            lines.push('');
        });
        var text = '\ufeff' + lines.join('\r\n');
        var name = 'robaty-conversations-' + new Date().toISOString().slice(0, 10) + '.txt';
        try {
            var file = new File([text], name, { type: 'text/plain;charset=utf-8' });
            if (isIOS && navigator.canShare && navigator.canShare({ files: [file] })) {
                navigator.share({ files: [file] }).catch(function () {});
                return;
            }
            var url = URL.createObjectURL(file);
            var a = document.createElement('a');
            a.href = url; a.download = name;
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        } catch (e) { toast(t.expe); }
    }
    if ($('exportBtn')) $('exportBtn').addEventListener('click', exportChats);

    // ---- الروسية: الإيموجي فوق أسماء الألوان (كلها بنفس الشكل) ----
    var stacking = false;
    function stackEmoji() {
        var box = $('colorModeOptions');
        if (!box || stacking || key() !== 'ru') return;
        stacking = true;
        try {
            var btns = box.querySelectorAll('.color-option');
            for (var i = 0; i < btns.length; i++) {
                var b = btns[i];
                if (b.querySelector('.s-emo')) continue;
                var m = (b.textContent || '').match(/^\s*(\p{Extended_Pictographic}\uFE0F?)\s*([\s\S]+)$/u);
                if (!m) continue;
                b.textContent = '';
                var e = document.createElement('span'); e.className = 's-emo'; e.textContent = m[1];
                var t = document.createElement('span'); t.className = 's-txt'; t.textContent = m[2].trim();
                b.appendChild(e); b.appendChild(t);
            }
        } catch (err) {}
        stacking = false;
    }
    try {
        if ($('colorModeOptions')) new MutationObserver(stackEmoji)
            .observe($('colorModeOptions'), { childList: true, characterData: true, subtree: true });
    } catch (e) {}

    function renderHint() {
        var el = $('delAccHint');
        if (!el) return;
        var A2 = window.RobatyAuth;
        el.textContent = T[key()].delhint;
        el.hidden = !(A2 && A2.isSignedIn && A2.isSignedIn());
    }

    function paint() { paintLinks(); renderQuota(); renderInstall(); renderExport(); stackEmoji(); renderHint(); }

    paint();

    // الموسيقى والأصوات + تقليل الحركة
    var P = window.RobatyPrefs;
    function bindToggle(id, getOn, setOn) {
        var el = $(id);
        if (!el || !P) return;
        el.setAttribute('aria-checked', getOn() ? 'true' : 'false');
        el.addEventListener('click', function () {
            var next = el.getAttribute('aria-checked') !== 'true';
            el.setAttribute('aria-checked', next ? 'true' : 'false');
            setOn(next);
        });
    }
    bindToggle('soundToggle', function () { return P.soundOn(); }, function (on) { P.setSound(on); });
    bindToggle('motionToggle', function () { return P.reduceMotion(); }, function (on) { P.setReduceMotion(on); });

    // الحصة
    var A = window.RobatyAuth;
    if (A) {
        try {
            A.onQuotaChange(renderQuota);
            A.onAuthChange(function (u) { if (u) A.refreshQuota(); renderQuota(); renderHint(); });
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
