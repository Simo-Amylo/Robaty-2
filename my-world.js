/* ==========================================================================
   Robaty — عالمي المغربي (My World): صفحتي الشخصية + حكايتي + بطاقة المشاركة
   - النقاط والإحصائيات: من مفتاح التحدي (robaty_contest_v2) — قراءة فقط
   - حكايتي: المنشورات اللي حفظتها المستخدمة بزر {b} فـ Moments (مفتاح robaty_saves) — ما كنبدلو والو فـ moments.html
   - الاسم: robaty_user_name ، المدينة: robaty_user_city ، الغلاف: robaty_cover
   - النصوص (5 لغات) محلية فهاد الملف ؛ أسماء الألقاب من i18n.js (cc_ms1..5)
   ========================================================================== */
(function () {
    'use strict';

    var KEY = 'robaty_contest_v2';
    var SAVES_KEY = 'robaty_saves';
    var MS = [1000, 2000, 10000, 30000, 100000];
    var SHOW = [];
    for (var si = 1; si <= 8; si++) SHOW.push('heritage-show-' + si + '.webp');
    var SLIDE_MS = 5000;
    var COVERS = {
        riad: null,
        brass: 'heritage-brass.webp',
        carpet: 'heritage-carpet.webp',
        ornaments: 'heritage-ornaments.webp',
        pottery: 'heritage-pottery.webp',
        dark: 'heritage-dark.webp'
    };
    var COVER_ORDER = ['riad', 'brass', 'carpet', 'ornaments', 'pottery', 'dark'];

    var STR = {
        ar: {
            page: 'عالمي المغربي', tagline: 'هنا تبدأ حكايتك مع المغرب', add_name: 'أضيفي اسمك',
            story_title: 'حكاية {n} مع المغرب', story_title0: 'حكايتي مع المغرب', edit: 'تعديل',
            since: 'عضوة منذ {d}', lv_label: 'لقبك الحالي', pts: 'نقطة', start: 'بداية الرحلة',
            to_next: 'باقي {n} نقطة لتصبحي «{r}»', top: 'وصلتِ إلى أعلى لقب 👑',
            correct: 'إجابات صحيحة', best: 'أطول سلسلة', days: 'أيام متتالية', q_stories: 'حكايات',
            stats_empty: 'ابدئي تحدي اليوم وستظهر إحصائياتك هنا ✨',
            pass_title: 'جواز رحلتي المغربية', pass_sub: 'كل جواب صحيح هو اكتشاف جديد',
            tab_stories: 'حكايتي', tab_ach: 'إنجازاتي', tab_pass: 'الجواز',
            stories_empty: 'لم تحفظي أي لحظة بعد. اضغطي على {b} تحت أي منشور في Moments لتظهر هنا.',
            go_moments: 'اذهبي إلى Moments', more: 'المزيد', less: 'أقل',
            share_post: 'مشاركة', open_post: 'فتح', remove: 'إزالة', removed: 'أُزيلت من حكايتي',
            share: 'شاركي بطاقتي', preparing: 'جاري التحضير…', cont: 'واصلي رحلتك في التحدي',
            edit_title: 'ملفي الشخصي', f_name: 'الاسم', f_city: 'المدينة (اختياري)', f_cover: 'الغلاف', save: 'حفظ', cancel: 'إلغاء',
            cov_riad: 'رياض', cov_brass: 'نحاس', cov_carpet: 'زربية', cov_ornaments: 'زخارف', cov_pottery: 'فخار', cov_dark: 'ليل',
            saved: 'تم الحفظ ✨', card_saved: 'تم حفظ البطاقة في هاتفك 💛', card_err: 'تعذر إنشاء البطاقة، حاولي مرة أخرى',
            link_copied: 'تم نسخ الرابط ✓', gold_name: 'البطاقة الذهبية', gold_sub: 'حصلتِ عليها في {d}', back: 'رجوع', settings: 'الإعدادات'
        },
        en: {
            page: 'My Moroccan World', tagline: 'Your Moroccan story starts here', add_name: 'Add your name',
            story_title: '{n}’s Moroccan story', story_title0: 'My Moroccan story', edit: 'Edit',
            since: 'Member since {d}', lv_label: 'Your title', pts: 'points', start: 'Journey begins',
            to_next: '{n} points to reach “{r}”', top: 'You reached the top title 👑',
            correct: 'Correct answers', best: 'Best streak', days: 'Day streak', q_stories: 'stories',
            stats_empty: 'Play today’s challenge and your stats will appear here ✨',
            pass_title: 'My Moroccan passport', pass_sub: 'Every correct answer is a new discovery',
            tab_stories: 'My story', tab_ach: 'Achievements', tab_pass: 'Passport',
            stories_empty: 'You haven’t saved any moment yet. Tap {b} under any post in Moments and it will appear here.',
            go_moments: 'Go to Moments', more: 'More', less: 'Less',
            share_post: 'Share', open_post: 'Open', remove: 'Remove', removed: 'Removed from your story',
            share: 'Share my card', preparing: 'Preparing…', cont: 'Continue the challenge',
            edit_title: 'My profile', f_name: 'Name', f_city: 'City (optional)', f_cover: 'Cover', save: 'Save', cancel: 'Cancel',
            cov_riad: 'Riad', cov_brass: 'Brass', cov_carpet: 'Carpet', cov_ornaments: 'Ornaments', cov_pottery: 'Pottery', cov_dark: 'Night',
            saved: 'Saved ✨', card_saved: 'Card saved to your phone 💛', card_err: 'Could not create the card, please try again',
            link_copied: 'Link copied ✓', gold_name: 'Golden Card', gold_sub: 'Earned on {d}', back: 'Back', settings: 'Settings'
        },
        fr: {
            page: 'Mon monde marocain', tagline: 'Ton histoire avec le Maroc commence ici', add_name: 'Ajoute ton prénom',
            story_title: 'L’histoire de {n} avec le Maroc', story_title0: 'Mon histoire avec le Maroc', edit: 'Modifier',
            since: 'Membre depuis {d}', lv_label: 'Ton titre', pts: 'points', start: 'Début du voyage',
            to_next: 'Encore {n} points pour devenir « {r} »', top: 'Tu as atteint le plus haut titre 👑',
            correct: 'Bonnes réponses', best: 'Meilleure série', days: 'Jours d’affilée', q_stories: 'histoires',
            stats_empty: 'Joue le défi du jour et tes stats apparaîtront ici ✨',
            pass_title: 'Mon passeport marocain', pass_sub: 'Chaque bonne réponse est une découverte',
            tab_stories: 'Mon histoire', tab_ach: 'Succès', tab_pass: 'Passeport',
            stories_empty: 'Tu n’as encore rien enregistré. Appuie sur {b} sous une publication dans Moments pour l’ajouter ici.',
            go_moments: 'Aller à Moments', more: 'Plus', less: 'Moins',
            share_post: 'Partager', open_post: 'Ouvrir', remove: 'Retirer', removed: 'Retiré de ton histoire',
            share: 'Partager ma carte', preparing: 'Préparation…', cont: 'Continuer le défi',
            edit_title: 'Mon profil', f_name: 'Prénom', f_city: 'Ville (facultatif)', f_cover: 'Couverture', save: 'Enregistrer', cancel: 'Annuler',
            cov_riad: 'Riad', cov_brass: 'Cuivre', cov_carpet: 'Tapis', cov_ornaments: 'Ornements', cov_pottery: 'Poterie', cov_dark: 'Nuit',
            saved: 'Enregistré ✨', card_saved: 'Carte enregistrée sur ton téléphone 💛', card_err: 'Impossible de créer la carte, réessaie',
            link_copied: 'Lien copié ✓', gold_name: 'Carte dorée', gold_sub: 'Obtenue le {d}', back: 'Retour', settings: 'Réglages'
        },
        es: {
            page: 'Mi mundo marroquí', tagline: 'Aquí empieza tu historia con Marruecos', add_name: 'Añade tu nombre',
            story_title: 'La historia de {n} con Marruecos', story_title0: 'Mi historia con Marruecos', edit: 'Editar',
            since: 'Miembro desde {d}', lv_label: 'Tu título', pts: 'puntos', start: 'Inicio del viaje',
            to_next: 'Faltan {n} puntos para ser «{r}»', top: 'Has llegado al título más alto 👑',
            correct: 'Respuestas correctas', best: 'Mejor racha', days: 'Días seguidos', q_stories: 'historias',
            stats_empty: 'Juega el reto de hoy y tus estadísticas aparecerán aquí ✨',
            pass_title: 'Mi pasaporte marroquí', pass_sub: 'Cada respuesta correcta es un descubrimiento',
            tab_stories: 'Mi historia', tab_ach: 'Logros', tab_pass: 'Pasaporte',
            stories_empty: 'Aún no has guardado ningún momento. Toca {b} bajo cualquier publicación en Moments y aparecerá aquí.',
            go_moments: 'Ir a Moments', more: 'Más', less: 'Menos',
            share_post: 'Compartir', open_post: 'Abrir', remove: 'Quitar', removed: 'Quitada de tu historia',
            share: 'Compartir mi tarjeta', preparing: 'Preparando…', cont: 'Sigue con el reto',
            edit_title: 'Mi perfil', f_name: 'Nombre', f_city: 'Ciudad (opcional)', f_cover: 'Portada', save: 'Guardar', cancel: 'Cancelar',
            cov_riad: 'Riad', cov_brass: 'Latón', cov_carpet: 'Alfombra', cov_ornaments: 'Ornamentos', cov_pottery: 'Cerámica', cov_dark: 'Noche',
            saved: 'Guardado ✨', card_saved: 'Tarjeta guardada en tu teléfono 💛', card_err: 'No se pudo crear la tarjeta, inténtalo de nuevo',
            link_copied: 'Enlace copiado ✓', gold_name: 'Tarjeta Dorada', gold_sub: 'Obtenida el {d}', back: 'Volver', settings: 'Ajustes'
        },
        ru: {
            page: 'Мой марокканский мир', tagline: 'Здесь начинается твоя история с Марокко', add_name: 'Добавь имя',
            story_title: 'История {n} и Марокко', story_title0: 'Моя история с Марокко', edit: 'Изменить',
            since: 'С нами с {d}', lv_label: 'Твой титул', pts: 'очков', start: 'Начало пути',
            to_next: 'Осталось {n} очков до «{r}»', top: 'Ты достигла высшего титула 👑',
            correct: 'Верных ответов', best: 'Лучшая серия', days: 'Дней подряд', q_stories: 'историй',
            stats_empty: 'Пройди сегодняшний челлендж, и здесь появится статистика ✨',
            pass_title: 'Мой марокканский паспорт', pass_sub: 'Каждый верный ответ — новое открытие',
            tab_stories: 'Моя история', tab_ach: 'Достижения', tab_pass: 'Паспорт',
            stories_empty: 'Пока ничего не сохранено. Нажми {b} под любым постом в Moments, и он появится здесь.',
            go_moments: 'Перейти в Moments', more: 'Ещё', less: 'Меньше',
            share_post: 'Поделиться', open_post: 'Открыть', remove: 'Убрать', removed: 'Убрано из истории',
            share: 'Поделиться карточкой', preparing: 'Готовим…', cont: 'Продолжить челлендж',
            edit_title: 'Мой профиль', f_name: 'Имя', f_city: 'Город (необязательно)', f_cover: 'Обложка', save: 'Сохранить', cancel: 'Отмена',
            cov_riad: 'Риад', cov_brass: 'Латунь', cov_carpet: 'Ковёр', cov_ornaments: 'Орнаменты', cov_pottery: 'Керамика', cov_dark: 'Ночь',
            saved: 'Сохранено ✨', card_saved: 'Карточка сохранена на телефоне 💛', card_err: 'Не удалось создать карточку, попробуй ещё раз',
            link_copied: 'Ссылка скопирована ✓', gold_name: 'Золотая карта', gold_sub: 'Получена {d}', back: 'Назад', settings: 'Настройки'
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
    function I(k, fb) { try { if (window.RobatyI18n) { var v = window.RobatyI18n.t(k); if (v && v !== k) return v; } } catch (e) {} return fb || k; }
    function nf(n) { try { return Number(n).toLocaleString('en-US'); } catch (e) { return String(n); } }
    function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    function readJSON(k) { try { return JSON.parse(lsGet(k)) || {}; } catch (e) { return {}; } }
    function readContest() { return readJSON(KEY); }
    function readFacts() { try { return JSON.parse(lsGet('robaty_profile_facts') || '{}') || {}; } catch (e) { return {}; } }
    function readSaves() { return readJSON(SAVES_KEY); }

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
    function userCover() { var v = lsGet('robaty_cover'); return (v && v !== 'zellige' && COVERS.hasOwnProperty(v)) ? v : 'riad'; }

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
    function levelIndex(pts) { var n = 0; while (n < MS.length && pts >= MS[n]) n++; return n; }

    /* ---------------- الحالة ---------------- */
    var authUser = null, cardBlob = null, cardPromise = null, sharing = false, pickedCover = 'riad', storiesCount = 0;

    /* ---------------- الغلاف والهوية ---------------- */
    /* غلاف «رياض»: 8 صور (heritage-show-1..8) كتتبدل كل 5 ثواني؛ كنحملو غير الصورة اللي موراها باش ما نثقلوش */
    var slideEls = [], slideIdx = 0, slideTimer = 0;
    function stopSlides() { if (slideTimer) { clearInterval(slideTimer); slideTimer = 0; } }
    function loadSlide(i) {
        var im = slideEls[i];
        if (im && !im.getAttribute('src')) im.src = SHOW[i];
    }
    function tickSlides() {
        var next = (slideIdx + 1) % SHOW.length, n = slideEls[next];
        loadSlide(next);
        if (!(n.complete && n.naturalWidth)) return;            // لسا ما تحملات: نبقاو فنفس الصورة
        slideEls[slideIdx].classList.remove('on');
        n.classList.add('on');
        slideIdx = next;
        loadSlide((slideIdx + 1) % SHOW.length);                // نحضرو اللي موراها
    }
    function startSlides() {
        var box = $('coverSlides'); box.textContent = ''; slideEls = []; slideIdx = 0;
        SHOW.forEach(function () {
            var im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; im.draggable = false;
            box.appendChild(im); slideEls.push(im);
        });
        slideEls[0].onload = function () { slideEls[0].classList.add('on'); };
        loadSlide(0);
        if (slideEls[0].complete && slideEls[0].naturalWidth) slideEls[0].classList.add('on');
        if (REDUCED) return;                                    // بلا حركة لمن طلبت تقليلها
        loadSlide(1);
        slideTimer = setInterval(function () { if (!document.hidden) tickSlides(); }, SLIDE_MS);
    }
    function paintCover() {
        var c = $('cover'), k = userCover(), f = COVERS[k];
        stopSlides();
        c.classList.toggle('riad', k === 'riad');
        c.classList.toggle('has-img', !!f);
        c.style.setProperty('--cover-img', f ? 'url("' + f + '")' : 'none');
        if (k === 'riad') startSlides(); else $('coverSlides').textContent = '';
    }
    function initial(nm) { return nm ? Array.from(nm)[0].toUpperCase() : '✦'; }
    function paintIdentity() {
        var nm = userName(), city = userCity();
        $('uName').textContent = nm ? s('story_title', { n: nm }) : s('story_title0');
        $('tagline').textContent = nm ? s('tagline') : s('add_name');

        var pts = Math.max(0, Number(readContest().points) || 0), n = levelIndex(pts);
        $('lvPill').textContent = n === 0 ? s('start') : I('cc_ms' + n);

        var c = $('uCity'); c.hidden = !city; c.textContent = city ? '📍 ' + city : '';

        var av = $('avatar'); av.textContent = '';
        if (authUser && authUser.photoURL) {
            var img = document.createElement('img');
            img.alt = ''; img.referrerPolicy = 'no-referrer'; img.src = authUser.photoURL;
            img.onerror = function () { av.textContent = initial(nm); };
            av.appendChild(img);
        } else { av.textContent = initial(nm); }

        var since = $('uSince'), created = authUser && authUser.metadata && authUser.metadata.creationTime;
        if (created) {
            var d = new Date(created);
            if (!isNaN(d.getTime())) {
                var txt; try { txt = d.toLocaleDateString(lang(), { month: 'long', year: 'numeric' }); } catch (e) { txt = String(d.getFullYear()); }
                since.textContent = s('since', { d: txt }); since.hidden = false;
            }
        } else { since.hidden = true; }
    }

    /* ---------------- النقاط واللقب + الأرقام السريعة ---------------- */
    function animateNumber(node, target, animate) {
        if (!animate || REDUCED || !target) { node.textContent = nf(target); return; }
        var t0 = null, dur = Math.min(1400, 400 + target / 40);
        (function step(ts) {
            if (t0 === null) t0 = ts;
            var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
            node.textContent = nf(Math.round(target * e));
            if (k < 1) requestAnimationFrame(step);
        })(performance.now());
    }
    function paintLevel(animate) {
        var st = readContest().st, pts = Math.max(0, Number(readContest().points) || 0), n = levelIndex(pts);

        animateNumber($('qPts'), pts, animate);
        $('qPtsL').textContent = s('pts');
        $('qStoriesL').textContent = s('q_stories');
        $('qDays').textContent = nf(activeDays(st));
        $('qDaysL').textContent = s('days');

        $('lvLabel').textContent = s('lv_label');
        $('lvName').textContent = n === 0 ? s('start') : I('cc_ms' + n);
        $('ptsL').textContent = s('pts');
        animateNumber($('ptsN'), pts, animate);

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
    }
    function paintStats() {
        var st = readContest().st, has = st && st.played > 0;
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
        $('passTitle').textContent = s('pass_title');
        $('passSub').textContent = s('pass_sub');
        if (!CATS || !CATS.length) return;
        var counts = (readContest().st || {}).cat || {}, box = $('stamps');
        box.textContent = '';
        CATS.forEach(function (cat) {
            var n = Number(counts[cat.id]) || 0;
            var d = el('div', 'stamp' + (n > 0 ? ' on' : ''));
            d.appendChild(el('div', 'ring', emojiFor(cat)));
            d.appendChild(el('div', '', cat['label_' + lang()] || cat.label || ''));
            d.appendChild(el('div', 'cnt', n > 0 ? '×' + nf(n) : '—'));
            box.appendChild(d);
        });
    }
    function loadPassport() {
        fetch('questions.json').then(function (r) { return r.json(); }).then(function (d) {
            CATS = (d && d.cats) || []; paintPassport(); updateLock();
        }).catch(function () {});
    }

    /* ---------------- حكايتي: المنشورات المحفوظة من Moments ---------------- */
    var momentsLoading = null;
    function ensureMoments() {
        if (window.RobatyMoments) return Promise.resolve(window.RobatyMoments);
        if (momentsLoading) return momentsLoading;
        momentsLoading = new Promise(function (resolve) {
            var sc = document.createElement('script');
            sc.src = 'moments-data.js';
            sc.onload = function () { resolve(window.RobatyMoments || null); };
            sc.onerror = function () { resolve(null); };
            document.head.appendChild(sc);
        });
        return momentsLoading;
    }
    function svg(path) {
        return '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
    }
    var ICON_SHARE = svg('<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>');
    var ICON_OPEN = svg('<path d="M14 3h7v7"/><path d="M21 3l-9 9"/><path d="M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>');
    var ICON_RM = svg('<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/><path d="M9.5 8.5l5 5M14.5 8.5l-5 5"/>');

    function setStoriesCount(n) { storiesCount = n; $('qStories').textContent = nf(n); }
    function showEmpty(on) {
        $('storiesEmpty').hidden = !on;
        /* أيقونة الحفظ الحقيقية (نفس شكلها فـ Moments) بدل الإيموجي اللي كيتبدل شكلو من هاتف لهاتف */
        var p = $('emptyTxt'), parts = s('stories_empty').split('{b}');
        p.textContent = '';
        p.appendChild(document.createTextNode(parts[0]));
        if (parts.length > 1) {
            var ic = document.createElement('span');
            ic.style.cssText = 'display:inline-flex;vertical-align:middle;color:var(--gold);margin:0 4px';
            ic.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>';
            p.appendChild(ic);
            p.appendChild(document.createTextNode(parts.slice(1).join('')));
        }
        $('goMoments').textContent = s('go_moments');
    }

    function renderStories() {
        var saves = readSaves(), ids = Object.keys(saves).filter(function (k) { return saves[k]; });
        var gold = readContest().gold, goldEl = gold ? goldPost(gold) : null;
        var feed = $('feed'); feed.textContent = '';
        setStoriesCount(ids.length + (gold ? 1 : 0));
        if (!ids.length && !gold) { showEmpty(true); return; }
        showEmpty(false);
        if (goldEl) feed.appendChild(goldEl);
        if (!ids.length) return;

        ensureMoments().then(function (RM) {
            if (!RM) return;
            /* فقط المنشورات اللي حان وقتها (ما كنبينوش منشورات مستقبلية) */
            var list = RM.getPublished().filter(function (p) { return saves['post-' + p.id]; });
            feed.textContent = '';
            if (goldEl) feed.appendChild(goldEl);
            setStoriesCount(list.length + (gold ? 1 : 0));
            if (!list.length && !gold) { showEmpty(true); return; }
            list.forEach(function (p) { feed.appendChild(storyCard(p, RM)); });
        });
    }

    /* بطاقة الفوز (البطاقة الذهبية): كتبان كمنشور أول فحكايتي، بالاسم والنقاط ديال لحظة الفوز */
    function goldBlob(g) {
        return window.drawShareCard({
            name: g.n || userName(), points: g.p,
            title: { titleAr: 'تحدي سفيرة التراث المغربي', titleEn: 'Moroccan Heritage Ambassador Challenge', ribbonAr: 'البطاقة الذهبية' }
        });
    }
    function goldPost(g) {
        var card = el('article', 'post gold-post');
        var nm = g.n || userName(), when = '';
        try { when = new Date(g.t).toLocaleDateString(lang(), { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}

        var head = el('div', 'post-head');
        var photo = lsGet('robaty_photo');
        if (photo && /^https:\/\//.test(photo)) {
            var av = document.createElement('img'); av.alt = ''; av.referrerPolicy = 'no-referrer'; av.src = photo; av.width = 38; av.height = 38; head.appendChild(av);
        } else { head.appendChild(el('div', 'mini-ava', initial(nm))); }
        var who = el('div');
        who.appendChild(el('div', 'who', '👑 ' + s('gold_name')));
        who.appendChild(el('div', 'where', when ? s('gold_sub', { d: when }) : ''));
        head.appendChild(who);

        var imgBox = el('div', 'post-img gold');
        var blob = null;
        var ready = (window.drawShareCard ? goldBlob(g) : Promise.reject(new Error('card.js'))).then(function (b) {
            blob = b;
            var im = document.createElement('img'); im.alt = s('gold_name'); im.src = URL.createObjectURL(b);
            imgBox.appendChild(im);
            return b;
        }).catch(function (e) { console.warn('gold post', e); imgBox.appendChild(el('div', 'gold-fallback', '👑 ' + s('gold_name') + ' · ' + nf(g.p))); return null; });

        var acts = el('div', 'post-acts');
        var bShare = el('button', 'act'); bShare.type = 'button'; bShare.innerHTML = ICON_SHARE; bShare.appendChild(el('span', '', s('share_post')));
        bShare.addEventListener('click', function () {
            ready.then(function (b) { if (b && window.shareCard) return window.shareCard(b).then(function (r) { if (r && r.downloaded) toast(s('card_saved')); }); toast(s('card_err')); }).catch(function () { toast(s('card_err')); });
        });
        acts.appendChild(bShare);
        card.appendChild(head); card.appendChild(imgBox); card.appendChild(acts);
        return card;
    }

    function storyCard(p, RM) {
        var L = lang(), place = RM.t(p.place, L), cap = RM.t(p.caption, L).trim();
        var card = el('article', 'post');

        var head = el('div', 'post-head');
        var av = document.createElement('img'); av.src = 'robaty-profile.jpg'; av.alt = 'Robaty'; av.width = 38; av.height = 38;
        var who = el('div');
        who.appendChild(el('div', 'who', 'robaty_ai ✓'));
        who.appendChild(el('div', 'where', '📍 ' + place));
        head.appendChild(av); head.appendChild(who);

        var imgBox = el('div', 'post-img');
        var img = document.createElement('img');
        img.loading = 'lazy'; img.decoding = 'async'; img.alt = place; img.src = p.image;
        imgBox.appendChild(img);

        var acts = el('div', 'post-acts');
        var bShare = el('button', 'act'); bShare.type = 'button'; bShare.innerHTML = ICON_SHARE; bShare.appendChild(el('span', '', s('share_post')));
        var bOpen = el('a', 'act'); bOpen.href = 'moments.html#post-' + p.id; bOpen.innerHTML = ICON_OPEN; bOpen.appendChild(el('span', '', s('open_post')));
        var bRm = el('button', 'act rm'); bRm.type = 'button'; bRm.innerHTML = ICON_RM; bRm.setAttribute('aria-label', s('remove')); bRm.appendChild(el('span', '', s('remove')));
        acts.appendChild(bShare); acts.appendChild(bOpen); acts.appendChild(bRm);

        var capEl = el('p', 'post-cap clamp', cap);
        card.appendChild(head); card.appendChild(imgBox); card.appendChild(acts); card.appendChild(capEl);

        if (cap.length > 110) {
            var more = el('button', 'more', s('more')); more.type = 'button';
            more.addEventListener('click', function () {
                var open = capEl.classList.toggle('clamp');
                more.textContent = open ? s('more') : s('less');
            });
            card.appendChild(more);
        }

        bShare.addEventListener('click', function () { sharePost(p, place, img); });
        bRm.addEventListener('click', function () {
            var sv = readSaves(); delete sv['post-' + p.id]; lsSet(SAVES_KEY, JSON.stringify(sv));
            if (card.parentNode) card.parentNode.removeChild(card);
            var left = $('feed').children.length;
            setStoriesCount(left); if (!left) showEmpty(true);
            toast(s('removed'));
        });
        return card;
    }

    /* مشاركة منشور: الصورة + نص قصير + رابط المنشور (moments.html#post-...)؛ وإلا الرابط فقط؛ وإلا نسخ الرابط */
    function postUrl(p) {
        return location.origin + location.pathname.replace(/[^\/]*$/, '') + 'moments.html#post-' + p.id;
    }
    function imageFile(img) {
        return new Promise(function (resolve) {
            try {
                if (!img.complete || !img.naturalWidth) return resolve(null);
                var k = Math.min(1, 1080 / img.naturalWidth), c = document.createElement('canvas');
                c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
                c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                c.toBlob(function (b) { resolve(b ? new File([b], 'robaty-moment.jpg', { type: 'image/jpeg' }) : null); }, 'image/jpeg', 0.9);
            } catch (e) { resolve(null); }
        });
    }
    function copyText(t) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(t).then(function () { toast(s('link_copied')); }).catch(function () {});
        }
    }
    function sharePost(p, place, img) {
        var url = postUrl(p);
        var text = I('share_intro_repost', 'Robaty 👇') + '\n' + place;
        var linkData = { title: 'Robaty', text: text, url: url };
        if (!navigator.share) { copyText(url); return; }
        imageFile(img).then(function (file) {
            if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
                return navigator.share({ files: [file], title: 'Robaty', text: text + '\n' + url });
            }
            return navigator.share(linkData);
        }).catch(function (e) {
            if (e && e.name === 'AbortError') return;
            return navigator.share(linkData).catch(function (e2) { if (!e2 || e2.name !== 'AbortError') copyText(url); });
        });
    }

    /* ---------------- النصوص الثابتة ---------------- */
    function paintStatic() {
        document.title = 'Robaty - ' + s('page');
        $('editBtn').textContent = s('edit');
        $('contBtn').textContent = s('cont');
        $('tabStories').textContent = s('tab_stories');
        $('tabAch').textContent = s('tab_ach');
        $('tabPass').textContent = s('tab_pass');
        $('backBtn').setAttribute('aria-label', s('back'));
        $('settingsBtn').setAttribute('aria-label', s('settings'));
        $('sheetTitle').textContent = s('edit_title');
        $('fNameL').textContent = s('f_name');
        $('fCityL').textContent = s('f_city');
        $('fCoverL').textContent = s('f_cover');
        $('fSave').textContent = s('save');
        $('fCancel').textContent = s('cancel');
        setShareLabel(false);
    }
    function setShareLabel(busy) {
        var b = $('shareBtn'); b.textContent = busy ? s('preparing') : s('share'); b.disabled = !!busy;
    }

    /* ---------------- التبويبات ---------------- */
    /* إلى كان المحتوى كله ظاهر فالشاشة (تبويبي الإنجازات/الجواز) كنثبتو الصفحة: ما تبقاش كتتحرك لفوق وتحت */
    var currentTab = 'stories';
    function updateLock() {
        var lock = false;
        if (currentTab !== 'stories') {
            var pane = $('pane' + currentTab.charAt(0).toUpperCase() + currentTab.slice(1)), last = pane && pane.lastElementChild;
            if (last) lock = last.getBoundingClientRect().bottom <= window.innerHeight - 8;
        }
        document.documentElement.style.overflow = lock ? 'hidden' : '';
        document.body.style.overflow = lock ? 'hidden' : '';
        if (lock && window.scrollY) window.scrollTo(0, 0);
    }
    function showTab(name) {
        currentTab = name;
        $('mw').classList.toggle('compact', name !== 'stories');
        ['stories', 'ach', 'pass'].forEach(function (t) {
            var on = t === name;
            $('pane' + t.charAt(0).toUpperCase() + t.slice(1)).hidden = !on;
            var b = $('tab' + t.charAt(0).toUpperCase() + t.slice(1));
            b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        updateLock();
    }

    /* ---------------- إشعار ---------------- */
    var toastTm = 0;
    function toast(msg) {
        var t = $('toast'); t.textContent = msg; t.classList.add('show');
        clearTimeout(toastTm); toastTm = setTimeout(function () { t.classList.remove('show'); }, 2800);
    }

    /* ---------------- ورقة التعديل ---------------- */
    function buildChips() {
        var box = $('coverChips'); box.textContent = '';
        COVER_ORDER.forEach(function (k) {
            var c = el('button', 'chip' + (k === pickedCover ? ' on' : ''), s('cov_' + k));
            c.type = 'button';
            c.addEventListener('click', function () {
                pickedCover = k;
                [].forEach.call(box.children, function (x) { x.classList.remove('on'); });
                c.classList.add('on');
            });
            box.appendChild(c);
        });
    }
    function openSheet() {
        $('fName').value = userName(); $('fCity').value = userCity(); $('fErr').textContent = '';
        pickedCover = userCover(); buildChips();
        var sh = $('sheet'); sh.classList.add('on'); sh.setAttribute('aria-hidden', 'false');
        setTimeout(function () { try { $('fName').focus(); } catch (e) {} }, 300);
    }
    function closeSheet() { var sh = $('sheet'); sh.classList.remove('on'); sh.setAttribute('aria-hidden', 'true'); }
    function submitEdit(ev) {
        ev.preventDefault();
        var nm = $('fName').value.replace(/\s+/g, ' ').trim();
        var city = $('fCity').value.replace(/\s+/g, ' ').trim();
        var e = nameError(nm) || cityError(city);
        if (e) { $('fErr').textContent = e; return; }
        saveName(nm);
        if (city) lsSet('robaty_user_city', city); else { try { localStorage.removeItem('robaty_user_city'); } catch (x) {} }
        lsSet('robaty_cover', pickedCover);
        closeSheet(); paintCover(); paintIdentity(); toast(s('saved'));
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
    function paintAll(animate) {
        paintCover(); paintIdentity(); paintLevel(animate); paintStats(); paintPassport(); renderStories();
    }
    function init() {
        paintStatic(); paintAll(true); loadPassport();

        $('backBtn').addEventListener('click', function () { if (history.length > 1) history.back(); else location.href = 'index.html'; });
        $('editBtn').addEventListener('click', openSheet);
        $('shareBtn').addEventListener('click', onShare);
        $('editForm').addEventListener('submit', submitEdit);
        $('sheet').addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('[data-close]')) closeSheet(); });
        document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeSheet(); });
        window.addEventListener('resize', updateLock);
        window.addEventListener('orientationchange', function () { setTimeout(updateLock, 300); });
        $('tabs').addEventListener('click', function (ev) {
            var b = ev.target.closest && ev.target.closest('[data-tab]');
            if (b) showTab(b.getAttribute('data-tab'));
        });

        /* تحضير البطاقة مسبقا: الضغط على الزر يشارك مباشرة (مهم للآيفون) */
        prepareCard().catch(function () {});

        if (window.RobatyAuth && window.RobatyAuth.onAuthChange) {
            window.RobatyAuth.onAuthChange(function (u) {
                authUser = u || null;
                try { if (u && u.photoURL) lsSet('robaty_photo', u.photoURL); else localStorage.removeItem('robaty_photo'); } catch (e) {}
                paintIdentity();
            });
        }
        /* الرجوع من Moments (bfcache) بعد ما حفظات منشورا جديدا */
        window.addEventListener('pageshow', function (ev) {
            if (ev.persisted) { paintAll(false); cardBlob = null; cardPromise = null; prepareCard().catch(function () {}); }
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
