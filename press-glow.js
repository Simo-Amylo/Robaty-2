/* نبض + توهج ذهبي عند الضغط على أزرار شاشة المحادثة (بحال زر "جاهزة للتحدي")
   زر الإرسال ما داخلش. */
(function () {
    var SELECTOR = '#backButton, #settingsButton, #installButton, .profile-section .gold-pill-btn, #recordButton, #imageButton';
    /* هاد الأزرار كتبدل الصفحة: كنأخروها شوية باش النبضة تبان */
    var NAVIGATES = '#backButton, #settingsButton, .profile-section .gold-pill-btn';
    var DURATION = 500;
    var waiting = false;
    var replaying = false;

    /* توهج ثابت، بنفس قيم زر "جاهزة للتحدي" */
    var style = document.createElement('style');
    style.textContent = SELECTOR.split(', ').map(function (s) { return 'html body ' + s; }).join(', ') +
        '{box-shadow:0 0 11px rgba(229,179,92,0.5),0 0 24px rgba(229,179,92,0.2);-webkit-tap-highlight-color:transparent;}';
    document.head.appendChild(style);

    function beat(btn) {
        if (!btn.animate) return;
        var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        btn.animate([
            { transform: 'scale(1)' },
            { transform: still ? 'scale(1)' : 'scale(1.1)', boxShadow: '0 0 22px rgba(255,196,100,1), 0 0 44px rgba(229,179,92,0.7)', offset: 0.35 },
            { transform: still ? 'scale(1)' : 'scale(0.96)', offset: 0.7 },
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
