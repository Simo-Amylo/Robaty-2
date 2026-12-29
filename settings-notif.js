// زر «التنبيهات والرسائل» فصفحة الإعدادات
(function () {
    var VAPID = 'BFWC1FjzNAVeLwyfltn5iSD8cC6jd6PcKU7RLetNlvdtWgBHqM5IHTBWSgMl75x4zmgj7tjqfBhm3vcPrnSw7zM';
    var btn = document.getElementById('notifToggle');
    if (!btn) return;

    var T = {
        ar: ['✓ تم تفعيل الإشعارات', 'تم إيقاف الإشعارات', 'الإشعارات ممنوعة. فعّليها من إعدادات الهاتف أو المتصفح ← robaty.app ← الإشعارات', 'هذا الجهاز لا يدعم الإشعارات. في iPhone ثبّتي التطبيق على الشاشة الرئيسية أولاً', 'تعذرت العملية، حاولي مرة أخرى'],
        en: ['✓ Notifications on', 'Notifications off', 'Notifications are blocked. Allow them in your phone or browser settings → robaty.app → Notifications', 'This device does not support notifications. On iPhone, add the app to your home screen first', 'Something went wrong, try again'],
        fr: ['✓ Notifications activées', 'Notifications désactivées', 'Notifications bloquées. Autorise-les dans les réglages du téléphone ou du navigateur → robaty.app → Notifications', 'Cet appareil ne prend pas en charge les notifications. Sur iPhone, ajoute d’abord l’app à l’écran d’accueil', 'Échec, réessaie'],
        es: ['✓ Notificaciones activadas', 'Notificaciones desactivadas', 'Están bloqueadas. Actívalas en los ajustes del teléfono o navegador → robaty.app → Notificaciones', 'Este dispositivo no admite notificaciones. En iPhone, añade primero la app a la pantalla de inicio', 'Algo falló, inténtalo de nuevo'],
        ru: ['✓ Уведомления включены', 'Уведомления выключены', 'Уведомления запрещены. Разрешите их в настройках телефона или браузера → robaty.app → Уведомления', 'Устройство не поддерживает уведомления. На iPhone сначала добавьте приложение на главный экран', 'Не получилось, попробуйте ещё раз']
    };
    function lang() {
        var l = window.RobatyI18n ? window.RobatyI18n.getCurrentLang() : 'ar';
        return T[l] ? l : 'ar';
    }
    var timer = null;
    function toast(i) {
        var t = document.getElementById('toast');
        if (!t) return alert(T[lang()][i]);
        t.textContent = T[lang()][i];
        t.classList.add('show');
        clearTimeout(timer);
        timer = setTimeout(function () { t.classList.remove('show'); }, 4500);
    }

    var supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window &&
        window.firebase && firebase.messaging && (!firebase.messaging.isSupported || firebase.messaging.isSupported());

    function saved() { try { return localStorage.getItem('robaty_push'); } catch (e) { return null; } }
    function paint() {
        var on = supported && Notification.permission === 'granted' && !!saved();
        btn.setAttribute('aria-checked', on ? 'true' : 'false');
    }
    function getToken() {
        return navigator.serviceWorker.ready.then(function (reg) {
            return firebase.messaging().getToken({ vapidKey: VAPID, serviceWorkerRegistration: reg });
        });
    }
    function doc(token) { return firebase.firestore().collection('pushTokens').doc(token); }

    function turnOn() {
        return Notification.requestPermission().then(function (p) {
            if (p !== 'granted') { toast(2); return; }
            return getToken().then(function (token) {
                return doc(token).set({
                    token: token,
                    lang: lang(),
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                }).then(function () {
                    localStorage.setItem('robaty_push', token);
                    toast(0);
                });
            });
        });
    }

    function turnOff() {
        var old = saved();
        // getToken أولاً باش deleteToken تعرف الـ service worker ديالنا
        return getToken().then(function () {
            return doc(old).delete();
        }).then(function () {
            return firebase.messaging().deleteToken();
        }).then(function () {
            localStorage.removeItem('robaty_push');
            toast(1);
        });
    }

    btn.addEventListener('click', function () {
        if (!supported) { toast(3); return; }
        var on = btn.getAttribute('aria-checked') === 'true';
        btn.disabled = true;
        (on ? turnOff() : turnOn()).catch(function (e) {
            console.warn('notif', e);
            toast(4);
        }).then(function () {
            btn.disabled = false;
            paint();
        });
    });
    document.addEventListener('visibilitychange', paint);
    paint();
})();
