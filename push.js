// الإشعارات: زر الاشتراك فـ Moments + حفظ token فـ Firestore (pushTokens)
(function () {
    var VAPID = 'BFWC1FjzNAVeLwyfltn5iSD8cC6jd6PcKU7RLetNlvdtWgBHqM5IHTBWSgMl75x4zmgj7tjqfBhm3vcPrnSw7zM';
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return;
    if (!window.firebase || !firebase.messaging || (firebase.messaging.isSupported && !firebase.messaging.isSupported())) return;
    var boxes = document.querySelectorAll('.post-image-container');
    if (!boxes.length || Notification.permission === 'denied') return;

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

    // زر فوق كل صورة (لتحت على اليسار، حيت زر الموسيقى على اليمين)
    var buttons = [];
    function each(fn) { buttons.forEach(fn); }
    function onClick(e) {
        e.stopPropagation();
        each(function (b) { b.disabled = true; b.textContent = T[1]; });
        function removeAll() { each(function (b) { b.remove(); }); }
        Notification.requestPermission().then(function (p) {
            if (p !== 'granted') { removeAll(); return; }
            return subscribe().then(removeAll);
        }).catch(function (err) {
            console.warn('push', err);
            each(function (b) { b.disabled = false; b.textContent = T[0]; });
            alert(T[2] + '\n' + (err.code || err.message || ''));
        });
    }
    [].forEach.call(boxes, function (box) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = T[0];
        btn.style.cssText = 'position:absolute;left:12px;bottom:14px;z-index:5;max-width:calc(100% - 96px);padding:9px 16px;border-radius:22px;border:1px solid #e5b35c;background:rgba(20,16,12,.72);color:#e5b35c;font:600 12px Cairo,Roboto,sans-serif;cursor:pointer';
        btn.addEventListener('click', onClick);
        box.appendChild(btn);
        buttons.push(btn);
    });
})();
