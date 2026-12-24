/* ==========================================================================
   Robaty — عالمي المغربي (My World): الملف الشخصي الخاص + بطاقة المشاركة
   - النقاط والإحصائيات: من نفس مفتاح التحدي (robaty_contest_v2) — قراءة فقط
   - الاسم: robaty_user_name (نفس مفتاح التحدي والإعدادات) ، المدينة: robaty_user_city
   - النصوص (5 لغات) محلية فهاد الملف باش ما نلمسوش i18n.js ؛ أسماء الألقاب من i18n.js (cc_ms1..5)
   ========================================================================== */
(function () {
    'use strict';

    var KEY = 'robaty_contest_v2';
    var MS = [1000, 2000, 10000, 30000, 100000];

    var STR = {
        ar: {
            page: 'عالمي المغربي', tagline: 'هنا تبدأ حكايتك مع المغرب', add_name: 'أضيفي اسمك', edit: 'تعديل الملف الشخصي',
            since: 'عضوة منذ {d}', lv_label: 'لقبك الحالي', pts: 'نقطة', start: 'بداية الرحلة',
            to_next: 'باقي {n} نقطة لتصبحي «{r}»', top: 'وصلتِ إلى أعلى لقب 👑',
            correct: 'إجابات صحيحة', best: 'أطول سلسلة', days: 'أيام متتالية',
            stats_empty: 'ابدئي تحدي اليوم وستظهر إحصائياتك هنا ✨',
            pass_title: 'جواز رحلتي المغربية', pass_sub: 'كل جواب صحيح هو اكتشاف جديد',
            share: 'شاركي بطاقتي', preparing: 'جاري تحضير البطاقة…', cont: 'واصلي رحلتك في التحدي',
            edit_title: 'ملفي الشخصي', f_name: 'الاسم', f_city: 'المدينة (اختياري)', save: 'حفظ', cancel: 'إلغاء',
            saved: 'تم الحفظ ✨', card_saved: 'تم حفظ البطاقة في هاتفك 💛', card_err: 'تعذر إنشاء البطاقة، حاولي مرة أخرى',
            back: 'رجوع', settings: 'الإعدادات'
        },
        en: {
            page: 'My Moroccan World', tagline: 'Your Moroccan story starts here', add_name: 'Add your name', edit: 'Edit profile',
            since: 'Member since {d}', lv_label: 'Your title', pts: 'points', start: 'Journey begins',
            to_next: '{n} points to reach “{r}”', top: 'You reached the top title 👑',
            correct: 'Correct answers', best: 'Best streak', days: 'Day streak',
            stats_empty: 'Play today’s challenge and your stats will appear here ✨',
            pass_title: 'My Moroccan passport', pass_sub: 'Every correct answer is a new discovery',
            share: 'Share my card', preparing: 'Preparing your card…', cont: 'Continue the challenge',
            edit_title: 'My profile', f_name: 'Name', f_city: 'City (optional)', save: 'Save', cancel: 'Cancel',
            saved: 'Saved ✨', card_saved: 'Card saved to your phone 💛', card_err: 'Could not create the card, please try again',
            back: 'Back', settings: 'Settings'
        },
        fr: {
            page: 'Mon monde marocain', tagline: 'Ton histoire avec le Maroc commence ici', add_name: 'Ajoute ton prénom', edit: 'Modifier le profil',
            since: 'Membre depuis {d}', lv_label: 'Ton titre', pts: 'points', start: 'Début du voyage',
            to_next: 'Encore {n} points pour devenir « {r} »', top: 'Tu as atteint le plus haut titre 👑',
            correct: 'Bonnes réponses', best: 'Meilleure série', days: 'Jours d’affilée',
            stats_empty: 'Joue le défi du jour et tes stats apparaîtront ici ✨',
            pass_title: 'Mon passeport marocain', pass_sub: 'Chaque bonne réponse est une découverte',
            share: 'Partager ma carte', preparing: 'Préparation de la carte…', cont: 'Continuer le défi',
            edit_title: 'Mon profil', f_name: 'Prénom', f_city: 'Ville (facultatif)', save: 'Enregistrer', cancel: 'Annuler',
            saved: 'Enregistré ✨', card_saved: 'Carte enregistrée sur ton téléphone 💛', card_err: 'Impossible de créer la carte, réessaie',
            back: 'Retour', settings: 'Réglages'
        },
        es: {
            page: 'Mi mundo marroquí', tagline: 'Aquí empieza tu historia con Marruecos', add_name: 'Añade tu nombre', edit: 'Editar perfil',
            since: 'Miembro desde {d}', lv_label: 'Tu título', pts: 'puntos', start: 'Inicio del viaje',
            to_next: 'Faltan {n} puntos para ser «{r}»', top: 'Has llegado al título más alto 👑',
            correct: 'Respuestas correctas', best: 'Mejor racha', days: 'Días seguidos',
            stats_empty: 'Juega el reto de hoy y tus estadísticas aparecerán aquí ✨',
            pass_title: 'Mi pasaporte marroquí', pass_sub: 'Cada respuesta correcta es un descubrimiento',
            share: 'Compartir mi tarjeta', preparing: 'Preparando tu tarjeta…', cont: 'Sigue con el reto',
            edit_title: 'Mi perfil', f_name: 'Nombre', f_city: 'Ciudad (opcional)', save: 'Guardar', cancel: 'Cancelar',
            saved: 'Guardado ✨', card_saved: 'Tarjeta guardada en tu teléfono 💛', card_err: 'No se pudo crear la tarjeta, inténtalo de nuevo',
            back: 'Volver', settings: 'Ajustes'
        },
        ru: {
            page: 'Мой марокканский мир', tagline: 'Здесь начинается твоя история с Марокко', add_name: 'Добавь имя', edit: 'Изменить профиль',
            since: 'С нами с {d}', lv_label: 'Твой титул', pts: 'очков', start: 'Начало пути',
            to_next: 'Осталось {n} очков до «{r}»', top: 'Ты достигла высшего титула 👑',
            correct: 'Верных ответов', best: 'Лучшая серия', days: 'Дней подряд',
            stats_empty: 'Пройди сегодняшний челлендж, и здесь появится статистика ✨',
            pass_title: 'Мой марокканский паспорт', pass_sub: 'Каждый верный ответ — новое открытие',
            share: 'Поделиться карточкой', preparing: 'Готовим карточку…', cont: 'Продолжить челлендж',
            edit_title: 'Мой профиль', f_name: 'Имя', f_city: 'Город (необязательно)', save: 'Сохранить', cancel: 'Отмена',
            saved: 'Сохранено ✨', card_saved: 'Карточка сохранена на телефоне 💛', card_err: 'Не удалось создать карточку, попробуй ещё раз',
            back: 'Назад', settings: 'Настройки'
        }
    };

    /* ---------------- أدوات ---------------- */
    function $(id) { return document.getElementById(id); }
    function lang() {
        try { if (window.RobatyI18n && window.RobatyI18n.getCurrentLang) return window.RobatyI18n.getCurrentLang(); } catch (e) {}
        return document.documentElement.lang || 'ar';
    }
    function fmt(t, o) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return o && o[k] !== undefined ? o[k] : m; }); }
    function s(k, o) { var l = STR[lang()] || STR.ar; return fmt(l[k] != null ? l[k] : STR.ar[k], o); }
    function I(k) { try { if (window.RobatyI18n) return window.RobatyI18n.t(k); } catch (e) {} return k; }
    function nf(n) { try { return Number(n).toLocaleString('en-US'); } catch (e) { return String(n); } }
    function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    function readContest() { try { return JSON.parse(lsGet(KEY)) || {}; } catch (e) { return {}; } }
    function readFacts() { try { return JSON.parse(lsGet('robaty_profile_facts') || '{}') || {}; } catch (e) { return {}; } }

    /* الاسم: نفس منطق التحدي بالضبط */
    function userName() {
        var v = lsGet('robaty_user_name');
        if (v && v.trim()) return v.trim();
        var f = readFacts();
        if (typeof f.name === 'string' && f.name.trim()) return f.name.trim().slice(0, 20);
        return '';
    }
    function saveName(n) {
        lsSet('robaty_user_name', n);
        var f = readFacts(); f.name = n; lsSet('robaty_profile_facts', JSON.stringify(f));
    }
    function userCity() { var v = lsGet('robaty_user_city'); return v && v.trim() ? v.trim() : ''; }

    function moderated(t) {
        try { var M = window.RobatyModeration; if (M && typeof M.isBlocked === 'function') return !!M.isBlocked(t); } catch (e) {}
        return false;
    }
    function nameError(n) {
        if (n.length < 2) return I('cc_err_short');
        if (n.length > 20) return I('cc_err_long');
        if (!/^[\p{L}\p{M}][\p{L}\p{M} '’\-]*$/u.test(n)) return I('cc_err_chars');
        if (moderated(n)) return I('cc_err_blocked');
        return '';
    }
    function cityError(c) {
        if (!c) return '';
        if (c.length < 2 || c.length > 24) return I('cc_err_chars');
        if (!/^[\p{L}\p{M}][\p{L}\p{M} '’\-.]*$/u.test(c)) return I('cc_err_chars');
        if (moderated(c)) return I('cc_err_blocked');
        return '';
    }

    function dayKey(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function activeDays(st) {
        if (!st || !st.last) return 0;
        var now = new Date(), y = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        return (st.last === dayKey(now) || st.last === dayKey(y)) ? (st.days || 0) : 0;
    }

    /* ---------------- الحالة ---------------- */
    var authUser = null, cardBlob = null, cardPromise = null, sharing = false;

    /* ---------------- الهوية ---------------- */
    function paintIdentity() {
        var nm = userName(), city = userCity();
        $('uName').textContent = nm || s('add_name');
        var c = $('uCity'); c.hidden = !city; c.textContent = city ? '📍 ' + city : '';

        var av = $('avatar');
        av.textContent = '';
        if (authUser && authUser.photoURL) {
            var img = document.createElement('img');
            img.alt = ''; img.referrerPolicy = 'no-referrer'; img.src = authUser.photoURL;
            img.onerror = function () { av.textContent = initial(nm); };
            av.appendChild(img);
        } else {
            av.textContent = initial(nm);
        }

        var since = $('uSince');
        var created = authUser && authUser.metadata && authUser.metadata.creationTime;
        if (created) {
            var d = new Date(created);
            if (!isNaN(d.getTime())) {
                var txt;
                try { txt = d.toLocaleDateString(lang(), { month: 'long', year: 'numeric' }); } catch (e) { txt = String(d.getFullYear()); }
                since.textContent = s('since', { d: txt }); since.hidden = false;
            }
        } else { since.hidden = true; }
    }
    function initial(nm) { return nm ? Array.from(nm)[0].toUpperCase() : '✦'; }

    /* ---------------- اللقب والنقاط ---------------- */
    function paintLevel(animate) {
        var pts = Math.max(0, Number(readContest().points) || 0);
        var n = 0; while (n < MS.length && pts >= MS[n]) n++;

        $('lvName').textContent = n === 0 ? s('start') : I('cc_ms' + n);
        $('ptsL').textContent = s('pts');

        var pct, next;
        if (n >= MS.length) { pct = 100; next = s('top'); }
        else {
            var prev = n > 0 ? MS[n - 1] : 0;
            pct = Math.max(0, Math.min(100, (pts - prev) / (MS[n] - prev) * 100));
            next = s('to_next', { n: nf(MS[n] - pts), r: I('cc_ms' + (n + 1)) });
        }
        $('lvNext').textContent = next;
        $('bar').setAttribute('aria-valuenow', String(Math.round(pct)));
        setTimeout(function () { $('barFill').style.width = pct + '%'; }, 60);

        var el = $('ptsN');
        if (!animate || REDUCED || !pts) { el.textContent = nf(pts); return; }
        var t0 = null, dur = Math.min(1400, 400 + pts / 40);
        (function step(ts) {
            if (t0 === null) t0 = ts;
            var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
            el.textContent = nf(Math.round(pts * e));
            if (k < 1) requestAnimationFrame(step);
        })(performance.now());
    }

    /* ---------------- الإحصائيات ---------------- */
    function paintStats() {
        var st = readContest().st;
        var has = st && st.played > 0;
        $('statsRow').hidden = !has;
        $('statsEmpty').hidden = !!has;
        $('statsEmpty').textContent = s('stats_empty');
        if (!has) return;
        $('stCorrect').textContent = Math.round(st.correct / st.played * 100) + '%';
        $('stBest').textContent = nf(st.best || 0);
        $('stDays').textContent = nf(activeDays(st));
        $('stCorrectL').textContent = s('correct');
        $('stBestL').textContent = s('best');
        $('stDaysL').textContent = s('days');
    }

    /* ---------------- جواز الرحلة (الأنواع من questions.json) ---------------- */
    var CATS = null;
    function emojiFor(cat) {
        var t = String(cat.id || '') + ' ' + String(cat.label || '');
        if (/proverb|أمثال|مثل/i.test(t)) return '📜';
        if (/cook|food|cuisine|recipe|طبخ|مطبخ|وصف/i.test(t)) return '🍲';
        if (/person|figure|famous|wom[ae]n|شخصي|نساء|ناجح/i.test(t)) return '👩';
        if (/natur|product|طبيع|منتج/i.test(t)) return '🌿';
        if (/cit|monument|landmark|histor|معالم|مدن|تاريخ|حضار/i.test(t)) return '🏛️';
        return '✦';
    }
    function paintPassport() {
        if (!CATS || !CATS.length) return;
        var st = readContest().st || {}, counts = st.cat || {}, box = $('stamps');
        $('passTitle').textContent = s('pass_title');
        $('passSub').textContent = s('pass_sub');
        box.textContent = '';
        CATS.forEach(function (cat) {
            var n = Number(counts[cat.id]) || 0;
            var d = document.createElement('div'); d.className = 'stamp' + (n > 0 ? ' on' : '');
            var ring = document.createElement('div'); ring.className = 'ring'; ring.textContent = emojiFor(cat);
            var lb = document.createElement('div'); lb.textContent = cat['label_' + lang()] || cat.label || '';
            var ct = document.createElement('div'); ct.className = 'cnt'; ct.textContent = n > 0 ? '×' + nf(n) : '—';
            d.appendChild(ring); d.appendChild(lb); d.appendChild(ct);
            box.appendChild(d);
        });
        $('passCard').hidden = false;
    }
    function loadPassport() {
        fetch('questions.json').then(function (r) { return r.json(); }).then(function (d) {
            CATS = (d && d.cats) || []; paintPassport();
        }).catch(function () { /* بدون جواز إذا تعذر التحميل */ });
    }

    /* ---------------- النصوص الثابتة ---------------- */
    function paintStatic() {
        document.title = 'Robaty - ' + s('page');
        $('tagline').textContent = s('tagline');
        $('editBtn').textContent = s('edit');
        $('lvLabel').textContent = s('lv_label');
        $('contBtn').textContent = s('cont');
        $('backBtn').setAttribute('aria-label', s('back'));
        $('settingsBtn').setAttribute('aria-label', s('settings'));
        $('sheetTitle').textContent = s('edit_title');
        $('fNameL').textContent = s('f_name');
        $('fCityL').textContent = s('f_city');
        $('fSave').textContent = s('save');
        $('fCancel').textContent = s('cancel');
        setShareLabel(false);
    }
    function setShareLabel(busy) {
        var b = $('shareBtn');
        b.textContent = busy ? s('preparing') : s('share');
        b.disabled = !!busy;
    }

    /* ---------------- إشعار ---------------- */
    var toastTm = 0;
    function toast(msg) {
        var t = $('toast'); t.textContent = msg; t.classList.add('show');
        clearTimeout(toastTm); toastTm = setTimeout(function () { t.classList.remove('show'); }, 2800);
    }

    /* ---------------- ورقة التعديل ---------------- */
    function openSheet() {
        $('fName').value = userName(); $('fCity').value = userCity(); $('fErr').textContent = '';
        var sh = $('sheet'); sh.classList.add('on'); sh.setAttribute('aria-hidden', 'false');
        setTimeout(function () { try { $('fName').focus(); } catch (e) {} }, 300);
    }
    function closeSheet() {
        var sh = $('sheet'); sh.classList.remove('on'); sh.setAttribute('aria-hidden', 'true');
    }
    function submitEdit(ev) {
        ev.preventDefault();
        var nm = $('fName').value.replace(/\s+/g, ' ').trim();
        var city = $('fCity').value.replace(/\s+/g, ' ').trim();
        var e = nameError(nm) || cityError(city);
        if (e) { $('fErr').textContent = e; return; }
        saveName(nm);
        if (city) lsSet('robaty_user_city', city); else { try { localStorage.removeItem('robaty_user_city'); } catch (x) {} }
        closeSheet(); paintIdentity(); toast(s('saved'));
        cardBlob = null; cardPromise = null; prepareCard().catch(function () {});
    }

    /* ---------------- بطاقة المشاركة ---------------- */
    function prepareCard() {
        if (!window.drawShareCard) return Promise.reject(new Error('card.js'));
        var nm = userName();
        if (!nm) return Promise.resolve(null);
        var pts = Math.max(0, Number(readContest().points) || 0);
        cardPromise = window.drawShareCard({ name: nm, points: pts }).then(function (b) { cardBlob = b; return b; });
        return cardPromise;
    }
    function onShare() {
        if (sharing) return;
        if (!userName()) { openSheet(); return; }
        if (!window.shareCard) { toast(s('card_err')); return; }
        sharing = true;
        var ready = cardBlob ? Promise.resolve(cardBlob) : (setShareLabel(true), cardPromise || prepareCard());
        ready.then(function (b) {
            if (!b) throw new Error('no card');
            return window.shareCard(b);
        }).then(function (r) {
            if (r && r.downloaded) toast(s('card_saved'));
        }).catch(function (err) {
            console.warn('share card', err); toast(s('card_err'));
        }).then(function () { sharing = false; setShareLabel(false); });
    }

    /* ---------------- التشغيل ---------------- */
    function init() {
        paintStatic(); paintIdentity(); paintLevel(true); paintStats(); loadPassport();

        $('backBtn').addEventListener('click', function () { if (history.length > 1) history.back(); else location.href = 'index.html'; });
        $('editBtn').addEventListener('click', openSheet);
        $('shareBtn').addEventListener('click', onShare);
        $('editForm').addEventListener('submit', submitEdit);
        $('sheet').addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('[data-close]')) closeSheet(); });
        document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeSheet(); });

        /* تحضير البطاقة مسبقا: الضغط على الزر يشارك مباشرة (مهم للآيفون) */
        prepareCard().catch(function () {});

        /* صورة حساب Google (إن كانت مسجلة الدخول) */
        if (window.RobatyAuth && window.RobatyAuth.onAuthChange) {
            window.RobatyAuth.onAuthChange(function (u) { authUser = u || null; paintIdentity(); });
        }
        /* رجوع من شاشة أخرى بالـ back (bfcache): نحدّث النقاط */
        window.addEventListener('pageshow', function (ev) {
            if (ev.persisted) { paintIdentity(); paintLevel(false); paintStats(); paintPassport(); cardBlob = null; cardPromise = null; prepareCard().catch(function () {}); }
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
