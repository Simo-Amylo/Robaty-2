/* تحدي سفيرة التراث: أسئلة متتالية بعدّاد 10 ثوانٍ ونقاط دائمة (+100 / −50) */
(function () {
    'use strict';
    /* الترجمة: القاموس فـ i18n.js (مفاتيح cc_* للنصوص، cd_* لعبارات Robaty) */
    function T(k) { try { if (window.RobatyI18n) return window.RobatyI18n.t(k); } catch (e) {} return k; }
    function fmt(s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o && o[k] !== undefined ? o[k] : m; }); }
    function curLang() { try { return window.RobatyI18n ? window.RobatyI18n.getCurrentLang() : 'ar'; } catch (e) { return 'ar'; } }
    var KEY = 'robaty_contest_v2', WIN = 100, LOSS = 50, SECS = 15;
    var $ = function (id) { return document.getElementById(id); };
    var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* نص أبيض افتراضياً؛ إذا كان ثيم الشاشة فاتحاً نستعمل نصاً داكناً */
    try {
        var bgc = getComputedStyle(document.querySelector('.app-container') || document.body).backgroundColor;
        var m = bgc.match(/[\d.]+/g);
        if (m && (m[3] === undefined || +m[3] > 0.5) && (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255 > 0.6) {
            document.body.style.setProperty('--c-text', '#2b1a08');
            document.body.style.setProperty('--c-bubble-bg', 'linear-gradient(135deg,rgba(229,179,92,.28),rgba(255,255,255,.65))');
            document.body.style.setProperty('--c-tail', '#f4ead7');
        }
    } catch (e) {}

    /* ---------- التخزين (النقاط تبقى دائماً) ---------- */
    function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
    var S = load();
    S.points = S.points || 0; S.ci = S.ci || 0; S.qi = S.qi || {}; S.streak = S.streak || 0;
    /* إحصائيات الملف الشخصي (شاشة عالمي المغربي): played/correct/cat/best/days/last — كتبدأ من هاد التحديث */
    S.st = S.st || {}; S.st.played = S.st.played || 0; S.st.correct = S.st.correct || 0; S.st.cat = S.st.cat || {};
    S.st.best = S.st.best || 0; S.st.days = S.st.days || 0; S.st.last = S.st.last || '';
    function dayKey(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function track(ok) {
        var st = S.st, now = new Date(), today = dayKey(now);
        st.played++;
        if (ok) { st.correct++; if (curCat) st.cat[curCat] = (st.cat[curCat] || 0) + 1; }
        if (S.streak > st.best) st.best = S.streak;
        if (st.last !== today) {
            var y = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
            st.days = (st.last === dayKey(y)) ? st.days + 1 : 1;
            st.last = today;
        }
    }

    /* ---------- محطات النقط ---------- */
    var MS = [
        { p: 1000,   e: '🌱', k: 'cc_ms1' },
        { p: 2000,   e: '🌸', k: 'cc_ms2' },
        { p: 10000,  e: '🌟', k: 'cc_ms3' },
        { p: 30000,  e: '💎', k: 'cc_ms4' },
        { p: 100000, e: '👑', k: 'cc_ms5' }
    ];
    function nf(n) { try { return Number(n).toLocaleString('en-US'); } catch (e) { return String(n); } }
    function reached() { var n = 0; while (n < MS.length && S.points >= MS[n].p) n++; return n; }
    /* المستعملات اللواتي عندهن نقط سابقة: نسجّل المحطات المحققة بصمت بدون إشعار */
    if (typeof S.ms !== 'number') { S.ms = reached(); save(); }
    function paintRank() {
        var nxt = S.ms >= MS.length ? MS[MS.length - 1] : MS[S.ms], prev = S.ms > 0 ? MS[S.ms - 1].p : 0;
        var pct = S.ms >= MS.length ? 100 : Math.max(0, Math.min(100, (S.points - prev) / (nxt.p - prev) * 100));
        $('cRkE').textContent = nxt.e; $('cRkT').textContent = nf(nxt.p);
        $('cRkFill').style.width = pct + '%';
        var box = $('cRank'); box.setAttribute('aria-valuenow', Math.round(pct));
        box.title = fmt(T('cc_ms_next'), { r: T(nxt.k), p: nf(nxt.p) });
    }
    /* TEMP (للتجارب فقط، احذفيه قبل الإطلاق): concours.html?pts=900 يضبط النقط على 900 (و?pts=0 يرجعها للصفر) */
    try {
        var qp = new URLSearchParams(location.search).get('pts');
        if (qp !== null && /^\d{1,6}$/.test(qp)) {
            S.points = +qp; S.streak = 0; S.ms = reached(); save();
            history.replaceState(null, '', location.pathname);
        }
    } catch (e) {}
    /* TEMP (للتجارب فقط): concours.html?gold=1 كيعرض البطاقة الذهبية فورا بالنقط الحالية، و ?gold=0 كيمسح البطاقة المسجلة */
    try {
        if (new URLSearchParams(location.search).get('gold') === '1') {
            history.replaceState(null, '', location.pathname);
            delete S.gold; goldBlobP = null; save();  /* تجربة: كنمسحو اللقطة القديمة باش تتسجل بالنقط الحالية */
            setTimeout(function () { showGoldCard(); }, 1200);
        } else if (new URLSearchParams(location.search).get('gold') === '0') {
            history.replaceState(null, '', location.pathname);
            delete S.gold; goldBlobP = null; save();  /* ?gold=0 كيمسح البطاقة المسجلة */
        }
    } catch (e) {}
    setTimeout(function () { if (S.gold) paintGoldSlot(); }, 500);
    var toastEl = null, toastTm = 0;
    function hideToast() {
        if (!toastEl) return; var n = toastEl; toastEl = null; clearTimeout(toastTm);
        n.classList.remove('show'); setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 500);
    }
    function showMilestone(m) {
        hideToast();
        var n = el('div', 'c-ms-toast'); n.setAttribute('role', 'status');
        n.appendChild(el('span', 'e', m.e));
        var t = el('div', 't');
        t.appendChild(el('small', '', T('cc_ms_title'))); t.appendChild(el('b', '', T(m.k)));
        t.appendChild(el('span', '', fmt(T('cc_ms_pts'), { p: nf(m.p) })));
        n.appendChild(t); n.addEventListener('click', hideToast);
        document.body.appendChild(n); toastEl = n;
        void n.offsetWidth; n.classList.add('show');
        toastTm = setTimeout(hideToast, 4600);
        if (mode === 'review') { say('joy', fmt(T('cc_ms_say'), { r: T(m.k) })); confetti(); avatarSparkles(14); }
        vibrate([30, 40, 30, 40, 80]);
    }
    /* بعد كل جواب: إذا تجاوزت النقط محطة جديدة نسجّلها فوراً (تبقى حتى لو نزلت النقط) ونعرض الإشعار بعد انتهاء العدّ */
    function checkMilestone(delta) {
        var n = reached(), got = null;
        if (n > S.ms) { got = MS[n - 1]; S.ms = n; save(); }
        paintRank();
        if (got) {
            var wait = Math.min(8000, Math.abs(delta) * 30) + 350;
            setTimeout(function () { showMilestone(got); }, wait);
            if (got.p === GOLD_AT) setTimeout(showGoldCard, wait + 2600);
        }
    }

    /* ---------- البطاقة الذهبية: كتبان فشاشة كاملة عند بلوغ GOLD_AT نقطة، وكتبقى فخانة خاصة فشاشة التحدي (robaty-card.js) ---------- */
    var GOLD_AT = 2000;   /* TEMP للتجربة: رجّعيها 100000 قبل الإطلاق */
    var GOLD_STR = {
        ar: { title: 'مبروك! حصلتِ على البطاقة الذهبية 👑', share: 'مشاركة', close: 'إغلاق', name: 'البطاقة الذهبية', pts: 'نقطة', open: 'اضغطي على البطاقة لعرضها' },
        en: { title: 'Congratulations! You earned the Golden Card 👑', share: 'Share', close: 'Close', name: 'Golden Card', pts: 'points', open: 'Tap the card to view it' },
        fr: { title: 'Bravo ! Tu as gagné la Carte dorée 👑', share: 'Partager', close: 'Fermer', name: 'Carte dorée', pts: 'points', open: 'Touche la carte pour la voir' },
        es: { title: '¡Felicidades! Has ganado la Tarjeta Dorada 👑', share: 'Compartir', close: 'Cerrar', name: 'Tarjeta Dorada', pts: 'puntos', open: 'Toca la tarjeta para verla' },
        ru: { title: 'Поздравляем! Ты получила Золотую карту 👑', share: 'Поделиться', close: 'Закрыть', name: 'Золотая карта', pts: 'очков', open: 'Нажми на карту, чтобы открыть' }
    };
    function goldLang() { var l = 'ar'; try { l = window.RobatyI18n.getCurrentLang(); } catch (e) {} return GOLD_STR[l] ? l : 'ar'; }
    function goldT(k) { return GOLD_STR[goldLang()][k]; }
    var goldBlobP = null;
    function loadCardLib() {
        if (window.drawShareCard) return Promise.resolve();
        return new Promise(function (res, rej) {
            var s = document.createElement('script'); s.src = 'robaty-card.js'; s.onload = res; s.onerror = rej;
            document.head.appendChild(s);
        });
    }
    function ensureGoldCss() {
        if (document.getElementById('cGoldCss')) return;
        var st = document.createElement('style'); st.id = 'cGoldCss';
        st.textContent =
            '.c-gold{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;padding:14px;opacity:0;transition:opacity .35s ease}' +
            '.c-gold.on{opacity:1}' +
            '.c-gold-box{display:flex;flex-direction:column;align-items:center;gap:12px;max-height:100%;width:100%}' +
            '.c-gold-t{color:#f8d77b;font-weight:800;font-size:18px;text-align:center;line-height:1.5}' +
            '.c-gold-img{max-height:66vh;max-width:100%;width:auto;height:auto;border-radius:18px;box-shadow:0 0 40px rgba(229,179,92,.55);transform:scale(.86);transition:transform .65s cubic-bezier(.2,.9,.3,1.2)}' +
            '.c-gold.on .c-gold-img{transform:scale(1)}' +
            '.c-gold-row{display:flex;gap:10px;width:100%;max-width:340px}' +
            '.c-gold-b{flex:1;min-height:46px;border-radius:23px;border:1px solid rgba(229,179,92,.5);background:transparent;color:#f6f0e1;font-family:inherit;font-weight:700;font-size:15px;cursor:pointer}' +
            '.c-gold-b.gold{background:#e5b35c;color:#14100c;border-color:#e5b35c}' +
            /* الخانة الدائمة فشاشة التحدي */
            '.c-gold-slot{display:flex;align-items:center;gap:14px;margin:14px 12px 8px;padding:10px;border:1px solid rgba(229,179,92,.45);border-radius:18px;background:rgba(0,0,0,.35);box-shadow:0 0 18px rgba(229,179,92,.12)}' +
            '.c-gold-thumb{flex:0 0 auto;width:96px;aspect-ratio:9/16;padding:0;border:1px solid #e5b35c;border-radius:10px;overflow:hidden;background:#0b2a22;cursor:pointer;box-shadow:0 0 14px rgba(229,179,92,.4)}' +
            '.c-gold-thumb img{width:100%;height:100%;display:block;object-fit:cover}' +
            '.c-gold-info{display:flex;flex-direction:column;gap:4px;min-width:0}' +
            '.c-gold-info b{color:#f8d77b;font-size:15px}' +
            '.c-gold-info span{color:#cfc7b2;font-size:12.5px;line-height:1.5}' +
            '.c-gold-info button{margin-top:6px;align-self:flex-start;min-height:38px;padding:0 18px;border-radius:19px;border:1px solid rgba(229,179,92,.6);background:transparent;color:#f6f0e1;font-family:inherit;font-weight:700;font-size:13.5px;cursor:pointer}';
        document.head.appendChild(st);
    }
    /* لقطة وقت الفوز: الاسم والنقاط كيتسجلو مرة وحدة وكتبقى البطاقة بيهم (فشاشة التحدي وفصفحة «عالمي المغربي») */
    function getGoldBlob() {
        if (!S.gold) { S.gold = { p: S.points, n: userName() || '', t: Date.now() }; save(); }
        var g = S.gold;
        if (!goldBlobP) {
            goldBlobP = loadCardLib().then(function () {
                return window.drawShareCard({
                    name: g.n || userName() || '', points: g.p,
                    title: { titleAr: 'تحدي سفيرة التراث المغربي', titleEn: 'Moroccan Heritage Ambassador Challenge', ribbonAr: 'البطاقة الذهبية' }
                });
            }).catch(function (e) { goldBlobP = null; throw e; });
        }
        return goldBlobP;
    }
    function openGoldOverlay(blob) {
        if (document.getElementById('cGold')) return;
        ensureGoldCss();
        var url = URL.createObjectURL(blob);
        var ov = el('div', 'c-gold'); ov.id = 'cGold'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
        var box = el('div', 'c-gold-box');
        box.appendChild(el('div', 'c-gold-t', goldT('title')));
        var img = document.createElement('img'); img.className = 'c-gold-img'; img.alt = ''; img.src = url;
        box.appendChild(img);
        var row = el('div', 'c-gold-row');
        var bs = el('button', 'c-gold-b gold', goldT('share')); bs.type = 'button';
        var bc = el('button', 'c-gold-b', goldT('close')); bc.type = 'button';
        row.appendChild(bs); row.appendChild(bc); box.appendChild(row); ov.appendChild(box);
        function close() { document.removeEventListener('keydown', onKey); if (ov.parentNode) ov.parentNode.removeChild(ov); URL.revokeObjectURL(url); }
        function onKey(ev) { if (ev.key === 'Escape') close(); }
        bs.addEventListener('click', function () { if (window.shareCard) window.shareCard(blob).catch(function () {}); });
        bc.addEventListener('click', close);
        ov.addEventListener('click', function (ev) { if (ev.target === ov) close(); });
        document.addEventListener('keydown', onKey);
        document.body.appendChild(ov); void ov.offsetWidth; ov.classList.add('on');
    }
    function showGoldCard() {
        getGoldBlob().then(function (blob) {
            openGoldOverlay(blob);
            paintGoldSlot();
            try { confetti(); } catch (e) {}
            vibrate([40, 50, 40, 50, 120]);
        }).catch(function (e) { console.warn('gold card', e); });
    }
    /* الخانة الدائمة: صورة صغيرة للبطاقة فآخر شاشة التحدي (كتبان غير إلى كانت البطاقة مربوحة) */
    function paintGoldSlot() {
        var g = S.gold, slot = document.getElementById('cGoldSlot');
        if (!g) { if (slot && slot.parentNode) slot.parentNode.removeChild(slot); return; }
        var main = document.querySelector('.s-scroll'); if (!main) return;
        ensureGoldCss();
        if (!slot) { slot = el('section', 'c-gold-slot'); slot.id = 'cGoldSlot'; main.appendChild(slot); }
        slot.textContent = '';
        var thumb = el('button', 'c-gold-thumb'); thumb.type = 'button'; thumb.setAttribute('aria-label', goldT('name'));
        var info = el('div', 'c-gold-info');
        var when = ''; try { when = new Date(g.t).toLocaleDateString(goldLang(), { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
        info.appendChild(el('b', '', '👑 ' + goldT('name')));
        info.appendChild(el('span', '', g.p.toLocaleString('en-US') + ' ' + goldT('pts') + (when ? ' · ' + when : '')));
        info.appendChild(el('span', '', goldT('open')));
        var bs = el('button', '', goldT('share')); bs.type = 'button'; info.appendChild(bs);
        slot.appendChild(thumb); slot.appendChild(info);
        var blobP = getGoldBlob();
        blobP.then(function (blob) {
            var im = document.createElement('img'); im.alt = ''; im.src = URL.createObjectURL(blob); thumb.appendChild(im);
        }).catch(function () {});
        thumb.addEventListener('click', function () { blobP.then(openGoldOverlay).catch(function () {}); });
        bs.addEventListener('click', function () { blobP.then(function (b) { return window.shareCard(b); }).catch(function () {}); });
    }
    /* بعد 10 إجابات صحيحة متتالية تتضاعف نقاط الربح (×2) إلى أن تخطئ أو ينتهي الوقت */
    function mult() { return S.streak >= 10 ? 2 : 1; }

    /* الاسم الشخصي: يُحفظ فمفتاحين: robaty_user_name (التحدي والإعدادات) و robaty_profile_facts.name (ذاكرة المحادثة) */
    function readFacts() { try { return JSON.parse(localStorage.getItem('robaty_profile_facts') || '{}') || {}; } catch (e) { return {}; } }
    function saveName(n) {
        try { localStorage.setItem('robaty_user_name', n); } catch (e) {}
        try { var f = readFacts(); f.name = n; localStorage.setItem('robaty_profile_facts', JSON.stringify(f)); } catch (e) {}
    }
    function userName() {
        try {
            var v = localStorage.getItem('robaty_user_name');
            if (v && v.trim()) return v.trim();
            var f = readFacts();                                   /* اسم عرفته Robaty فالمحادثة */
            if (typeof f.name === 'string' && f.name.trim()) return f.name.trim().slice(0, 20);
            if (window.ROBATY_USER_NAME) return String(window.ROBATY_USER_NAME).split(' ')[0];
        } catch (e) {}
        return '';
    }
    function vibrate(p) { try { if (navigator.vibrate && localStorage.getItem('robaty_vibration') !== 'off') navigator.vibrate(p); } catch (e) {} }

    /* ---------- صورة Robaty: انتقال ناعم (الصورة الجديدة تظهر فوق القديمة) ---------- */
    var POSES = ['calm', 'warmth', 'smile'], layer = 0, poseName = '', introOn = true, busy = false, pending = '';
    function setPose(name) {
        if (name === poseName && !busy) return;
        if (busy) { pending = name; return; }
        poseName = name; busy = true;
        var L = [$('cPoseA'), $('cPoseB')], cur = L[layer], next = L[1 - layer];
        next.style.transition = 'none'; next.style.opacity = '0'; next.style.zIndex = '2'; cur.style.zIndex = '1';
        var fade = REDUCED ? 0 : 1.3;
        function done() {
            cur.style.transition = 'none'; cur.style.opacity = '0'; cur.style.zIndex = '0';
            layer = 1 - layer; busy = false;
            if (pending && pending !== poseName) { var p = pending; pending = ''; setPose(p); } else { pending = ''; }
        }
        function go() {
            void next.offsetWidth;
            next.style.transition = 'opacity ' + fade + 's ease-in-out'; next.style.opacity = '1';
            setTimeout(done, fade * 1000 + 60);
        }
        next.onload = function () { if (next.decode) { next.decode().then(go, go); } else { go(); } };
        next.onerror = function () { busy = false; pending = ''; };
        next.src = name + '.png';
    }
    function playIntro() {
        setPose(POSES[0]);
        if (REDUCED) { setPose(POSES[2]); return; }
        setTimeout(function () { if (introOn) setPose(POSES[1]); }, 2200);
        setTimeout(function () { if (introOn) setPose(POSES[2]); }, 4400);
    }

    /* ---------- فقاعة Robaty (كتابة حرفاً بحرف عند الترحيب) ---------- */
    var typeTok = 0;
    /* الفقاعة بارتفاع ثابت: إذا طالت الجملة يصغر الخط قليلاً بدل أن تتحرك بقية الشاشة */
    function fitBubble() {
        var b = $('cSay'); b.style.fontSize = '';
        var s = parseFloat(getComputedStyle(b).fontSize);
        while (b.scrollHeight > b.clientHeight + 1 && s > 11) { s -= 1; b.style.fontSize = s + 'px'; }
    }
    function say(pose, text, typed) {
        var el = $('cSay'), tok = ++typeTok;
        $('cSr').textContent = text;
        if (pose) { introOn = false; setPose(pose); }
        el.textContent = text; fitBubble();
        if (!typed || REDUCED) return;
        var ch = Array.from(text), i = 0; el.textContent = '';
        (function step() {
            if (tok !== typeTok) return;
            i++; el.textContent = ch.slice(0, i).join('');
            if (i < ch.length) setTimeout(step, 40);
        })();
    }

    /* ---------- حوار Robaty: عدة عبارات لكل حالة (من i18n.js)، بدون تكرار آخر 3 ---------- */
    var usedPh = {};
    function phrase(group) {
        var list = T('cd_' + group), used = usedPh[group] || (usedPh[group] = []);
        if (!Array.isArray(list) || !list.length) return '';
        var free = list.filter(function (t) { return used.indexOf(t) < 0; });
        if (!free.length) { free = list.slice(); used.length = 0; }
        var t = free[Math.floor(Math.random() * free.length)];
        used.push(t); if (used.length > 3) used.shift();
        return t;
    }
    function withName(t) {
        var nm = userName();
        return (!nm || Math.random() > 0.3 || t.indexOf(nm) >= 0) ? t : nm + T('cc_sep') + t;
    }
    function speak(group, pose, extra) { say(pose, withName(phrase(group)) + (extra || '')); }

    /* ---------- النقاط ---------- */
    /* عدّاد سريع: الرقم يتغيّر بالتسلسل (يزيد أو ينقص) */
    var cntRaf = 0, shown = 0;
    function countTo(to, onDone) {
        cancelAnimationFrame(cntRaf);
        var from = shown, span = Math.abs(to - from), nEl = $('cPtsN');
        if (REDUCED || !span) { shown = to; nEl.textContent = to; if (onDone) onDone(); return; }
        /* 30ms لكل نقطة: +50 ← 1.5 ث، +100 ← 3 ث، +200 ← 6 ث (بإيقاع ثابت، كل رقم يظهر) */
        var dur = Math.min(8000, span * 30), t0 = null;
        function step(ts) {
            if (t0 === null) t0 = ts;
            var k = Math.min(1, (ts - t0) / dur);
            shown = k >= 1 ? to : Math.round(from + (to - from) * k);
            nEl.textContent = shown;
            if (k < 1) cntRaf = requestAnimationFrame(step); else if (onDone) onDone();
        }
        cntRaf = requestAnimationFrame(step);
    }
    /* شارة ×2: تظهر بنعومة وتتلاشى بنعومة عند كسر السلسلة */
    var multTok = 0;
    function setMult(on) {
        var m = $('cMult'), tok = ++multTok;
        if (on) { if (m.hidden) { m.hidden = false; m.classList.add('out'); void m.offsetWidth; } m.classList.remove('out'); return; }
        if (m.hidden) return;
        if (REDUCED) { m.hidden = true; return; }
        m.classList.add('out');
        setTimeout(function () { if (tok === multTok) m.hidden = true; }, 900);
    }
    function wiggleStar() {
        if (REDUCED) return;
        var st = $('cStar'); st.classList.remove('wiggle'); void st.offsetWidth; st.classList.add('wiggle');
    }
    function showPoints(delta) {
        setMult(mult() >= 2);
        if (!delta) { shown = S.points; $('cPtsN').textContent = S.points; return; }
        countTo(S.points, delta > 0 ? wiggleStar : null);   /* النجمة تتحرك عند نهاية العدّ، وعند الربح فقط */
        var pill = $('cPts'), d = document.createElement('span');
        d.className = 'c-delta ' + (delta > 0 ? 'up' : 'down'); d.textContent = (delta > 0 ? '+' : '−') + Math.abs(delta);
        pill.appendChild(d); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1200);
        pill.classList.remove('pop'); void pill.offsetWidth; pill.classList.add('pop');
    }

    /* ---------- الشاشة 16/9 ---------- */
    var stage = $('cStage');
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
    function morph() {
        if (REDUCED) return;
        stage.classList.remove('morph'); void stage.offsetWidth; stage.classList.add('morph');
    }
    /* نجوم تتناثر حول صورة Robaty (تُضاف إلى الحاوية لأن الصورة نفسها تقصّ ما يخرج عنها) */
    function avatarSparkles(n) {
        if (REDUCED) return;
        var av = document.querySelector('.c-avatar'), box = av && av.parentNode;
        if (!box) return;
        var cx = av.offsetLeft + av.offsetWidth / 2, cy = av.offsetTop + av.offsetHeight / 2, S4 = ['⭐', '✨', '🌟', '💫'];
        for (var i = 0; i < n; i++) {
            var sp = el('span', 'avatar-sparkle', S4[Math.floor(Math.random() * S4.length)]);
            var ang = Math.random() * Math.PI * 2, dist = 56 + Math.random() * 40;
            sp.style.setProperty('--tx', Math.cos(ang) * dist + 'px'); sp.style.setProperty('--ty', Math.sin(ang) * dist + 'px');
            sp.style.left = cx + 'px'; sp.style.top = cy + 'px';
            box.appendChild(sp); (function (nd) { setTimeout(function () { if (nd.parentNode) nd.parentNode.removeChild(nd); }, 1300); })(sp);
        }
    }
    /* صورة السؤال الحالية (من cat.imgs أو it.img): تظهر مع السؤال وتبقى مع المعلومة بعد الجواب */
    var curImg = '', lastImg = {}, warmed = {};
    function pickImg(cat, it) {
        if (it.img) return it.img;
        var L = cat.imgs;
        /* مجموعة صور مرتبطة بموضوع السؤال (it.g) تتقدم على السحب العشوائي العام */
        if (it.g && cat.groups && cat.groups[it.g] && cat.groups[it.g].length) L = cat.groups[it.g];
        if (!L || !L.length) return '';
        var pool = L.length > 1 ? L.filter(function (s) { return s !== lastImg[cat.id]; }) : L;
        var p = pool[Math.floor(Math.random() * pool.length)];
        lastImg[cat.id] = p; return p;
    }
    /* تحميل تدريجي: صورة واحدة إضافية فقط وراء الظهر بعد كل سؤال، ولا نحمّل أبداً صور نوع لم تُلعب */
    function warmImg(cat) {
        var L = cat.imgs; if (!L) return;
        for (var i = 0; i < L.length; i++) if (!warmed[L[i]]) { warmed[L[i]] = 1; (new Image()).src = L[i]; return; }
    }
    function imgBg(a) { return 'linear-gradient(rgba(0,0,0,' + a + '),rgba(0,0,0,' + a + ')),url("' + curImg + '")'; }
    function stageClear() { if (window.RobatyStageShow) window.RobatyStageShow.stop(); stage.innerHTML = ''; stage.style.backgroundImage = ''; stage.classList.remove('has-img'); }
    function stageIdle() {
        stageClear();
        if (window.RobatyStageShow) window.RobatyStageShow.start(stage);
        stage.appendChild(el('p', 'c-res-h', T('cc_title')));
        stage.appendChild(el('p', 'c-hint', T('cc_hint')));
    }
    function stageQuestion(it) {
        stageClear(); morph();
        if (curImg) { stage.classList.add('has-img'); stage.style.backgroundImage = imgBg(0.12); stage.appendChild(el('div', 'c-qtop', it.q)); }
        else { stage.appendChild(el('p', 'c-q', it.q)); }
    }
    function stageResult(head, it) {
        stageClear(); morph();
        if (curImg) { stage.classList.add('has-img'); stage.style.backgroundImage = imgBg(0.62); }
        stage.appendChild(el('p', 'c-res-h', head));
        stage.appendChild(el('p', 'c-res-i', it.info));
    }
    function confetti() {
        if (REDUCED) return;
        var E = ['🎉', '✨', '🎊', '⭐', '🏆'];
        for (var i = 0; i < 16; i++) {
            var c = el('span', 'c-conf', E[i % E.length]);
            c.style.left = (4 + Math.random() * 90) + '%'; c.style.animationDelay = (Math.random() * 0.5) + 's';
            stage.appendChild(c); (function (n) { setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 2600); })(c);
        }
    }

    /* ---------- الأزرار ---------- */
    var optBtns = Array.prototype.slice.call($('cOpts').children);
    function setOpts(texts, enabled) {
        optBtns.forEach(function (b, i) { b.textContent = texts ? texts[i] : ''; b.disabled = !enabled; b.classList.remove('c-ok', 'c-bad'); });
    }
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    var mainBtn = $('cMain');

    /* ---------- الزر الرئيسي: نفس شكل زر Moments (heritage-live-btn) + خلفيات التراث ----------
       الخلفية السوداء بالنقوش الذهبية (dark) ترافق كل الجمل؛ الخلفيات الملونة ترافق اسم نوع السؤال.
       لتغيير الخلفية: عدّلي BG_RULES (حسب id أو اسم النوع) أو أضيفي الحقل "bg" للنوع فـ questions.json. */
    var BG_IMG = { dark: 'heritage-dark.webp', pottery: 'heritage-pottery.webp', ornaments: 'heritage-ornaments.webp', brass: 'heritage-brass.webp', carpet: 'heritage-carpet.webp' };
    var BG_GOLD = 'carpet';                                   /* الخلفية الذهبية: سيدات مغربيات ناجحات */
    var BG_COLORED = ['pottery', 'ornaments', 'brass'];       /* الخلفيات الملونة (توزيع احتياطي بالتناوب) */
    var BG_RULES = [
        [/person|figure|famous|wom[ae]n|شخصي|نساء|ناجح/i, BG_GOLD],
        [/cook|food|cuisine|proverb|folk|popular|culture|طبخ|مطبخ|أمثال|شعبي|ثقاف/i, 'pottery'],
        [/\bcit|monument|landmark|histor|civil|custom|tradition|heritage|مدن|معالم|تاريخ|حضار|عادات|تراث|تمغربيت/i, 'ornaments'],
        [/natur|product|recipe|طبيع|منتج|وصف/i, 'brass']
    ];
    function bgFor(cat) {
        if (cat.bg && BG_IMG[cat.bg]) return cat.bg;
        var id = String(cat.id || '') + ' ' + String(cat.label || '');
        for (var i = 0; i < BG_RULES.length; i++) if (BG_RULES[i][0].test(id)) return BG_RULES[i][1];
        return BG_COLORED[Math.max(0, CATS.indexOf(cat)) % BG_COLORED.length];
    }
    var mainLayers = {}, mainTxt;
    ['dark', 'pottery', 'ornaments', 'brass', 'carpet'].forEach(function (k) {
        var b = el('span', 'c-bn' + (k === 'dark' ? ' dark on' : ''));
        b.style.backgroundImage = 'url("' + BG_IMG[k] + '")';
        if (k !== 'dark') new Image().src = BG_IMG[k];      /* تحميل مسبق */
        mainLayers[k] = b;
    });
    /* الطبقات أولاً ثم النص فوقها */
    mainBtn.textContent = '';
    Object.keys(mainLayers).forEach(function (k) { mainBtn.appendChild(mainLayers[k]); });
    mainTxt = el('span', 'c-main-txt'); mainBtn.appendChild(mainTxt);
    /* تصغير الخط تلقائياً إذا كانت الجملة أعرض من الزر (بدل القطع) */
    function fitMain() {
        var s = 16; mainTxt.style.fontSize = s + 'px';
        while (mainTxt.scrollWidth > mainTxt.clientWidth + 1 && s > 11) { s -= 0.5; mainTxt.style.fontSize = s + 'px'; }
    }
    function setMain(text, key) {
        key = mainLayers[key] ? key : 'dark';
        mainTxt.textContent = text;
        mainTxt.classList.toggle('is-white', key !== 'dark');
        Object.keys(mainLayers).forEach(function (k) { mainLayers[k].classList.toggle('on', k === key); });
        fitMain();
    }
    window.addEventListener('resize', fitMain);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitMain);

    /* ---------- العدّاد (10 ثوانٍ) ---------- */
    var tEnd = 0, tInt = null;
    function tick() {
        var now = Date.now(), left = Math.max(0, Math.ceil((tEnd - now) / 1000));
        $('cTimeN').textContent = left; $('cTimer').classList.toggle('low', left > 0 && left <= 5);
        if (now >= tEnd) { clearInterval(tInt); endQuestion(); }
    }
    function startTimer() { tEnd = Date.now() + SECS * 1000; clearInterval(tInt); tick(); tInt = setInterval(tick, 200); }

    /* ---------- سير التحدي ---------- */
    var curCat = '', CATS = [], mode = 'intro', cur = null, correctText = '', selected = -1, firstQ = true, justNamed = false;

    function startQuestion() {
        var cat = CATS[S.ci % CATS.length], idx = (S.qi[cat.id] || 0) % cat.items.length;
        cur = cat.items[idx]; correctText = cur.a; selected = -1; curCat = cat.id;
        curImg = pickImg(cat, cur);
        S.qi[cat.id] = idx + 1; S.ci = (S.ci + 1) % CATS.length; save();
        mode = 'question';
        setMain(cat['label_' + curLang()] || cat.label, bgFor(cat)); mainBtn.classList.add('wait');   /* label_xx اختياري: ترجمة اسم النوع مع الأسئلة */
        stageQuestion(cur);
        setOpts(shuffle([cur.a].concat(cur.w)), true);
        warmImg(cat);
        if (firstQ) {
            firstQ = false;
            if (justNamed) { justNamed = false; say('joy', fmt(T('cc_nice'), { n: userName() }) + phrase('ready')); }
            else { speak('ready', 'smile'); }
        }
        else if (Math.random() < 0.15) { say('calm', '…'); }          /* لحظة صمت طبيعية */
        else { speak('question', 'curiosity'); }
        startTimer();
    }
    /* الضغط على جواب يلوّن الزر المختار فقط؛ النتيجة تظهر عند انتهاء الوقت */
    function answer(i) {
        if (mode !== 'question') return;
        selected = i;
        optBtns.forEach(function (b, k) { b.classList.toggle('c-sel', k === i); });
        vibrate(20);
    }
    function endQuestion() {
        var ok = selected >= 0 && optBtns[selected].textContent === correctText, before = S.points, m = mult(), prev = S.streak;
        if (ok) { S.points += WIN * m; S.streak++; } else { S.points = Math.max(0, S.points - LOSS); S.streak = 0; }
        track(ok);
        save(); showPoints(S.points - before); checkMilestone(S.points - before);
        optBtns.forEach(function (b, k) {
            b.disabled = true; b.classList.remove('c-sel');
            if (b.textContent === correctText) b.classList.add('c-ok');
            else if (k === selected) b.classList.add('c-bad');
        });
        if (ok) {
            stageResult(S.streak === 10 ? T('cc_champ_head') : T('cc_right_head'), cur); confetti(); avatarSparkles(S.streak === 10 ? 12 : 6);
            if (S.streak === 10) speak('champion', 'laugh', T('cc_x2_on'));
            else if (S.streak > 10) speak('multiplier', 'confidence');
            else if (S.streak >= 5) speak('streak5', 'admiration');
            else if (S.streak >= 3) speak('streak3', 'laugh');
            else speak('correct', 'joy');
            vibrate(S.streak === 10 ? [30, 40, 30, 40, 60] : 30);
        } else if (selected < 0) {
            stageResult(fmt(T('cc_time_head'), { a: correctText }), cur);
            speak('timeout', 'surprise'); vibrate([40, 40, 40]);
        } else {
            stageResult(fmt(T('cc_wrong_head'), { a: correctText }), cur);
            speak(prev >= 3 ? 'afterStreak' : 'wrong', 'empathy'); vibrate([40, 40, 40]);
        }
        mode = 'review';
        setMain(T('cc_next'), 'dark'); mainBtn.classList.remove('wait');
    }

    /* ---------- مرحلة الاسم الشخصي (مرة واحدة فقط) ---------- */
    function moderated(n) {
        try { var M = window.RobatyModeration; if (M && typeof M.isBlocked === 'function') return !!M.isBlocked(n); } catch (e) {}
        return false;
    }
    function nameError(n) {
        if (n.length < 2) return T('cc_err_short');
        if (n.length > 20) return T('cc_err_long');
        if (!/^[\p{L}\p{M}][\p{L}\p{M} '’\-]*$/u.test(n)) return T('cc_err_chars');
        if (moderated(n)) return T('cc_err_blocked');
        return '';
    }
    function stageName() {
        stageClear();
        stage.appendChild(el('p', 'c-hint', T('cc_name_label')));
        var inp = el('input', 'c-name'); inp.type = 'text'; inp.id = 'cName'; inp.maxLength = 20;
        inp.autocomplete = 'given-name'; inp.setAttribute('enterkeyhint', 'done'); inp.setAttribute('aria-label', T('cc_name_label'));
        var err = el('p', 'c-name-err'); err.id = 'cNameErr'; err.setAttribute('role', 'alert');
        var go = el('button', 's-btn c-enter', T('cc_enter')); go.type = 'button';
        function submit() {
            var n = inp.value.replace(/\s+/g, ' ').trim(), e = nameError(n);
            if (e) { err.textContent = e; vibrate([40, 40, 40]); return; }
            saveName(n);
            justNamed = true; mode = 'intro'; startQuestion();
        }
        go.addEventListener('click', submit);
        inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); submit(); } });
        inp.addEventListener('input', function () { err.textContent = ''; });
        stage.appendChild(inp); stage.appendChild(go); stage.appendChild(err);
    }
    function startNameStep() {
        mode = 'name'; setMain(T('cc_step_last'), 'dark'); mainBtn.classList.add('wait');
        stageName();
        say('warmth', T('cc_name_say'), true);
    }

    /* ---------- التشغيل ---------- */
    $('cBack').addEventListener('click', function () { if (history.length > 1) history.back(); else location.href = 'index.html'; });
    optBtns.forEach(function (b, i) { b.addEventListener('click', function () { answer(i); }); });
    mainBtn.addEventListener('click', function () {
        if (mode === 'intro') { if (userName()) startQuestion(); else startNameStep(); }
        else if (mode === 'review') startQuestion();
    });

    setMain(T('cc_ready_btn'), 'dark');
    document.addEventListener('DOMContentLoaded', function () { document.title = 'Robaty - ' + T('cc_title'); });
    showPoints(0); $('cTimeN').textContent = SECS;
    paintRank();
    setOpts(null, false); stageIdle(); playIntro();
    var nm = userName();
    say('', nm ? fmt(T('cc_welcome_named'), { n: nm }) : T('cc_welcome'), true);

    fetch('questions.json').then(function (r) { return r.json(); }).then(function (d) {
        CATS = d.cats; mainBtn.disabled = false;
    }).catch(function () { $('cErr').hidden = false; });
})();
