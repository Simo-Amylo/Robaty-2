// رقم الإشعارات اللي مازال ما تحلات على زر «شوفي تصاوري»
(function () {
    if (!('serviceWorker' in navigator) || !('Notification' in window)) return;
    var onMoments = /moments\.html$/.test(location.pathname);
    var btn = document.querySelector('a.gold-pill-btn[href="moments.html"]');
    var dot = null;

    function show(n) {
        if (!btn) return;
        if (!n) { if (dot) { dot.remove(); dot = null; } return; }
        if (!dot) {
            dot = document.createElement('span');
            dot.style.cssText = 'position:absolute;top:1px;right:5px;pointer-events:none;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:#f56a0f;color:#fff;font:400 11px/16px Roboto,sans-serif;';
            btn.style.position = 'relative';
            btn.appendChild(dot);
        }
        dot.textContent = n > 9 ? '9+' : n;
    }

    function list() {
        return navigator.serviceWorker.ready.then(function (reg) {
            return reg.getNotifications ? reg.getNotifications() : [];
        });
    }

    // مسح الإشعارات = كيمشي الرقم حتى من أيقونة التطبيق
    function clear() {
        show(0);
        if (navigator.clearAppBadge) navigator.clearAppBadge().catch(function () {});
        list().then(function (all) { all.forEach(function (n) { n.close(); }); }).catch(function () {});
    }

    function refresh() {
        if (document.visibilityState !== 'visible') return;
        if (onMoments) { clear(); return; }
        list().then(function (all) { show(all.length); }).catch(function () {});
    }

    if (btn) btn.addEventListener('click', clear);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pageshow', refresh);
    setInterval(refresh, 20000);
    refresh();
})();
