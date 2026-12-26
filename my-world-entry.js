/* ==========================================================================
   Robaty — زر الدخول إلى «عالمي المغربي» من Moments
   كيرجع HTML ديال رابط صغير (صورة المستخدمة أو الحرف الأول من اسمها) كيتحط فـ header ديال كل منشور.
   الصورة كتجي من robaty_photo (كتتسجل فـ localStorage أول ما المستخدمة تكون مسجلة الدخول).
   ========================================================================== */
(function () {
    'use strict';
    var T = { ar: 'عالمي المغربي', en: 'My Moroccan World', fr: 'Mon monde marocain', es: 'Mi mundo marroquí', ru: 'Мой марокканский мир' };

    function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lang() {
        try { if (window.RobatyI18n && window.RobatyI18n.getCurrentLang) return window.RobatyI18n.getCurrentLang(); } catch (e) {}
        return document.documentElement.lang || 'ar';
    }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function userName() {
        var v = ls('robaty_user_name');
        if (v && v.trim()) return v.trim();
        try { var f = JSON.parse(ls('robaty_profile_facts') || '{}'); if (f && typeof f.name === 'string') return f.name.trim(); } catch (e) {}
        return '';
    }
    function inner() {
        var p = ls('robaty_photo');
        if (p && /^https:\/\//.test(p)) return '<img src="' + esc(p) + '" alt="" referrerpolicy="no-referrer">';
        var n = userName();
        return n ? esc(Array.from(n)[0].toUpperCase()) : '✦';
    }
    function label() { return T[lang()] || T.ar; }

    window.robatyMyWorldLink = function () {
        var t = esc(label());
        return '<a class="my-world-link" href="my-world.html" aria-label="' + t + '" title="' + t + '"><span class="mw-ava">' + inner() + '</span></a>';
    };

    function refresh() {
        var els = document.querySelectorAll('.my-world-link .mw-ava');
        for (var i = 0; i < els.length; i++) els[i].innerHTML = inner();
    }

    /* كنسجلو صورة حساب Google لما Firebase يكون جاهز (فـ Moments كيتحمل فآخر الصفحة) */
    window.addEventListener('load', function () {
        try {
            if (window.firebase && firebase.apps && firebase.apps.length && firebase.auth) {
                firebase.auth().onAuthStateChanged(function (u) {
                    try {
                        if (u && u.photoURL) localStorage.setItem('robaty_photo', u.photoURL);
                        else localStorage.removeItem('robaty_photo');
                    } catch (e) {}
                    refresh();
                });
            }
        } catch (e) {}
        refresh();
    });
    window.addEventListener('pageshow', function (ev) { if (ev.persisted) refresh(); });
})();
