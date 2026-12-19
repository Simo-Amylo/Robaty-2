/* ==========================================================================
   prefs.js — تفضيلات المستخدمة المشتركة بين كل الصفحات (محادثة، إعدادات...)
   كيتحمّل فـ <head> (بلا defer) باش التطبيق يتطبق قبل ما تبان الصفحة.
   المفاتيح: robaty_font_size | robaty_haptics | robaty_color_mode
   ========================================================================== */
(function () {
    var K = {
        font: 'robaty_font_size',
        vib: 'robaty_haptics',
        color: 'robaty_color_mode',
        motion: 'robaty_reduce_motion',   // 'on' | 'off' (إلا ما كاينش: كنتبعو إعداد الهاتف)
        sound: 'robaty_sound_off'          // '1' = الموسيقى والأصوات مطفية
    };
    var FONTS = ['small', 'medium', 'large'];
    var COLORS = ['default', 'vivid', 'emerald', 'cream', 'sky', 'blush', 'black', 'whatsapp'];
    var root = document.documentElement;

    function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function del(k) { try { localStorage.removeItem(k); } catch (e) {} }
    function pick(list, v, fallback) { return list.indexOf(v) > -1 ? v : fallback; }

    function getFont() { return pick(FONTS, get(K.font), 'medium'); }
    function getColor() { return pick(COLORS, get(K.color), 'default'); }
    function vibrationOn() { return get(K.vib) !== 'off'; }
    function soundOn() { return get(K.sound) !== '1'; }
    function systemReduce() {
        try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
    }
    function reduceMotion() {
        var v = get(K.motion);
        if (v === 'on') return true;
        if (v === 'off') return false;
        return systemReduce();
    }

    function apply() {
        root.setAttribute('data-font-size', getFont());
        if (reduceMotion()) root.setAttribute('data-reduce-motion', 'on');
        else root.removeAttribute('data-reduce-motion');
    }

    /* الاهتزاز: كنلفّو navigator.vibrate، إلا كان مطفي كيرجع false وما كيهتز والو */
    var nativeVibrate = (typeof navigator.vibrate === 'function') ? navigator.vibrate.bind(navigator) : null;
    if (nativeVibrate) {
        navigator.vibrate = function (pattern) {
            return vibrationOn() ? nativeVibrate(pattern) : false;
        };
    }

    apply();

    window.RobatyPrefs = {
        getFont: getFont,
        getColor: getColor,
        vibrationOn: vibrationOn,
        soundOn: soundOn,
        reduceMotion: reduceMotion,
        setSound: function (on) { if (on) del(K.sound); else set(K.sound, '1'); },
        setReduceMotion: function (on) { set(K.motion, on ? 'on' : 'off'); apply(); },
        vibrationSupported: !!nativeVibrate,
        setFont: function (v) { set(K.font, pick(FONTS, v, 'medium')); apply(); },
        setColor: function (v) { set(K.color, pick(COLORS, v, 'default')); this.applyColor(); },
        setVibration: function (on) { set(K.vib, on ? 'on' : 'off'); },
        applyColor: function () {
            if (!document.body) return;
            var c = getColor();
            if (c === 'default') document.body.removeAttribute('data-color-mode');
            else document.body.setAttribute('data-color-mode', c);
        }
    };
})();
