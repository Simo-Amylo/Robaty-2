// الإشعارات: زر الاشتراك فـ Moments + حفظ token فـ Firestore (pushTokens)
(function () {
    var VAPID = 'BFWC1FjzNAVeLwyfltn5iSD8cC6jd6PcKU7RLetNlvdtWgBHqM5IHTBWSgMl75x4zmgj7tjqfBhm3vcPrnSw7zM';
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return;
    if (!window.firebase || !firebase.messaging || (firebase.messaging.isSupported && !firebase.messaging.isSupported())) return;
    var banner = document.querySelector('.ad-banner');
    if (!banner || Notification.permission === 'denied') return;

    var lang = window.RobatyI18n ? window.RobatyI18n.getCurrentLang() : 'ar';
    var T = {
        ar: ['🔔 فكريني منين تنشري', '⏳ لحظة...', 'تعذر التفعيل، حاولي مرة أخرى'],
        en: ['🔔 Notify me when you post', '⏳ One moment...', 'Could not turn on, try again'],
        fr: ['🔔 Préviens-moi de tes publications', '⏳ Un instant...', 'Activation impossible, réessaie'],
        es: ['🔔 Avísame cuando publiques', '⏳ Un momento...', 'No se pudo activar, inténtalo de nuevo'],
        ru: ['🔔 Сообщай о новых постах', '⏳ Секунду...', 'Не удалось включить, попробуйте снова']
    }[lang] || ['🔔', '⏳', '!'];

    function subscribe() {
        return navigator.serviceWorker.ready.then(function (reg) {
            return firebase.messaging().getToken({ vapidKey: VAPID, serviceWorkerRegistration: reg });
        }).then(function (token) {
            if (!token) throw new Error('no-token');
            return firebase.firestore().collection('pushTokens').doc(token).set({
                token: token,
                lang: lang,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }).then(function () {
                try { localStorage.setItem('robaty_push', token); } catch (e) {}
            });
        });
    }

    var saved = null;
    try { saved = localStorage.getItem('robaty_push'); } catch (e) {}

    // مشتركة من قبل: كنجددو الـ token فصمت
    if (Notification.permission === 'granted' && saved) {
        subscribe().catch(function (e) { console.warn('push', e); });
        return;
    }

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = T[0];
    btn.style.cssText = 'display:block;margin:8px auto 0;padding:7px 18px;border-radius:18px;border:1px solid #e5b35c;background:transparent;color:#e5b35c;font:600 12px Cairo,Roboto,sans-serif;cursor:pointer';
    btn.addEventListener('click', function () {
        btn.disabled = true;
        btn.textContent = T[1];
        Notification.requestPermission().then(function (p) {
            if (p !== 'granted') { btn.remove(); return; }
            return subscribe().then(function () { btn.remove(); });
        }).catch(function (e) {
            console.warn('push', e);
            btn.disabled = false;
            btn.textContent = T[0];
            alert(T[2] + '\n' + (e.code || e.message || ''));
        });
    });
    banner.appendChild(btn);
})();
