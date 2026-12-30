/* نبض + توهج ذهبي عند الضغط على أزرار شاشة المحادثة (بحال زر "جاهزة للتحدي")
   زر الإرسال ما داخلش. */
(function () {
    var SELECTOR = '#backButton, #settingsButton, #installButton, .profile-section .gold-pill-btn, #recordButton, #imageButton';
    /* هاد الأزرار كتبدل الصفحة: كنأخروها شوية باش النبضة تبان */
    var NAVIGATES = '#backButton, #settingsButton, .profile-section .gold-pill-btn';
    var DURATION = 380;
    var waiting = false;
    var replaying = false;

    function beat(btn) {
        if (!btn.animate) return;
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        btn.animate([
            { transform: 'scale(1)' },
            { transform: 'scale(1.06)', boxShadow: '0 0 16px rgba(229,179,92,0.85), 0 0 30px rgba(229,179,92,0.45)', offset: 0.4 },
            { transform: 'scale(1)' }
        ], { duration: DURATION, easing: 'ease-out' });
    }

    window.addEventListener('click', function (e) {
        var btn = e.target.closest && e.target.closest(SELECTOR);
        if (!btn || replaying) return;

        if (!btn.matches(NAVIGATES)) {
            beat(btn);
            return;
        }

        e.preventDefault();
        e.stopImmediatePropagation();
        if (waiting) return;
        waiting = true;
        beat(btn);
        setTimeout(function () {
            waiting = false;
            replaying = true;
            try { btn.click(); } finally { replaying = false; }
        }, DURATION);
    }, true);
})();
