/* نبض + توهج ذهبي عند الضغط على أزرار شاشة المحادثة (بحال زر "جاهزة للتحدي")
   زر الإرسال ما داخلش. */
(function () {
    var SELECTOR = '#backButton, #settingsButton, #installButton, .profile-section .gold-pill-btn, #recordButton, #imageButton';
    /* هاد الأزرار كتبدل الصفحة: كنأخروها شوية باش النبضة تبان */
    var NAVIGATES = '#backButton, #settingsButton, .profile-section .gold-pill-btn';
    var DURATION = 500;
    var waiting = false;
    var replaying = false;

    /* توهج ثابت وخفيف */
    var style = document.createElement('style');
    style.textContent = SELECTOR.split(', ').map(function (s) { return 'html body ' + s; }).join(', ') +
        '{box-shadow:0 0 6px rgba(229,179,92,0.25),0 0 12px rgba(229,179,92,0.1);-webkit-tap-highlight-color:transparent;}';
    document.head.appendChild(style);

    function beat(btn) {
        if (!btn.animate) return;
        var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        btn.animate([
            { transform: 'scale(1)' },
            { transform: still ? 'scale(1)' : 'scale(0.95)', boxShadow: '0 0 11px rgba(255,196,100,0.5), 0 0 22px rgba(229,179,92,0.35)', offset: 0.4 },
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
