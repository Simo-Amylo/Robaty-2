/* Robaty — فيديو Reel داخل Moments (تجربة) */
(function () {
    // لإضافة فيديو جديد: سطر هنا. after = المنشور اللي كيجي الفيديو موراه فالتمرير
    var VIDEOS = [
        { after: 'post-day02-pm', src: 'reel-tanger.mp4', poster: 'day02-tangier-morning.jpg', title: 'طنجة 🌊' }
    ];

    var feed = document.getElementById('momentsFeed');
    if (!feed) return;

    var style = document.createElement('style');
    style.textContent =
        '.reel-card{position:relative;height:var(--post-h,100%);overflow:hidden;background:#000;scroll-snap-align:start;scroll-snap-stop:always}' +
        '.reel-card video{width:100%;height:100%;object-fit:cover;display:block}' +
        '.reel-title{position:absolute;bottom:18px;right:14px;color:#fff;font-weight:700;text-shadow:0 1px 4px #000;pointer-events:none}' +
        '.reel-sound{position:absolute;bottom:14px;left:14px;width:42px;height:42px;border-radius:50%;border:1px solid #e5b35c;background:rgba(0,0,0,.55);color:#fff;font-size:18px}';
    document.head.appendChild(style);

    var soundOn = false;

    VIDEOS.forEach(function (v) {
        var anchor = document.getElementById(v.after);
        if (!anchor) return;

        var card = document.createElement('section');
        card.className = 'reel-card';
        card.innerHTML =
            '<video muted loop playsinline preload="none"></video>' +
            '<span class="reel-title"></span>' +
            '<button type="button" class="reel-sound" aria-label="الصوت">🔇</button>';

        var video = card.querySelector('video');
        var btn = card.querySelector('.reel-sound');
        video.muted = true;
        video.poster = v.poster;
        video.src = v.src;
        card.querySelector('.reel-title').textContent = v.title;
        anchor.parentNode.insertBefore(card, anchor.nextSibling);

        function play() {
            video.muted = !soundOn;
            var p = video.play();
            if (p) p.catch(function () {});
        }

        video.addEventListener('click', function () {
            if (video.paused) play(); else video.pause();
        });

        btn.addEventListener('click', function () {
            soundOn = !soundOn;
            btn.textContent = soundOn ? '🔊' : '🔇';
            // نوقفو موسيقى Moments باش ما يتخلطوش الأصوات
            var music = document.querySelector('.moments-music-btn[aria-pressed="true"]');
            if (soundOn && music) music.click();
            play();
        });

        // الملف ما كاينش: كنحيدو الشاشة باش ما تبانش خاوية
        video.addEventListener('error', function () { card.remove(); });

        if (window.IntersectionObserver) {
            new IntersectionObserver(function (entries) {
                if (entries[0].intersectionRatio >= 0.6) play(); else video.pause();
            }, { root: feed, threshold: [0, 0.6] }).observe(card);
        }

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) video.pause();
        });
    });
})();
