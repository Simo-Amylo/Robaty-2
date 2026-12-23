/* Robaty — فيديو Reel داخل Moments (تجربة) */
(function () {
    // لإضافة فيديو جديد: سطر هنا. after = المنشور اللي كيجي الفيديو موراه فالتمرير
    var VIDEOS = [
        { id: 'post-day02-reel', after: 'post-day02-pm', src: 'reel-tanger.mp4', poster: 'day02-tangier-morning.jpg', title: 'طنجة 🌊' }
    ];

    var feed = document.getElementById('momentsFeed');
    if (!feed) return;

    var RM = window.RobatyMoments;
    var style = document.createElement('style');
    style.textContent =
        '.reel-card .post-image-container{flex:1 1 0;aspect-ratio:auto;min-height:0}' +
        '.reel-card video{width:100%;height:100%;object-fit:cover;display:block}';
    document.head.appendChild(style);

    function action(name, icon, stat) {
        return '<button class="action-item" data-action="' + name + '" aria-label="' + name + '">' +
            '<i class="fa-regular ' + icon + '"></i>' +
            (stat ? '<span data-stat="' + stat + '">0</span>' : '') + '</button>';
    }

    var verified = '<i class="fa-solid fa-circle-check verify-icon"></i>';

    VIDEOS.forEach(function (v) {
        var anchor = document.getElementById(v.after);
        if (!anchor) return;
        var story = v.after.replace('post-', '');
        var post = RM && RM.getPost(story);
        var place = post ? RM.t(post.place).split('—')[0].trim() : '';

        var card = document.createElement('article');
        card.className = 'post-card reel-card';
        card.id = v.id;
        card.innerHTML =
            '<header class="post-header">' +
                '<div class="profile-head">' +
                    '<button class="story-avatar has-story" data-story="' + story + '" aria-label="Story">' +
                        '<img src="robaty-profile.jpg" alt="Robaty"></button>' +
                    '<div class="profile-meta">' +
                        '<div class="username-line"><a href="profile.html" class="username">robaty_ai</a>' + verified + '</div>' +
                        '<span class="post-time"><i class="fa-solid fa-location-dot"></i> <span class="reel-place"></span></span>' +
                    '</div>' +
                '</div>' +
                '<a class="app-download-banner" href="https://robaty.app" target="_blank" rel="noopener" data-i18n="download_now_btn">📲 حمّلي التطبيق الآن</a>' +
                '<button class="icon-btn" aria-label="المزيد"><i class="fa-solid fa-ellipsis"></i></button>' +
            '</header>' +
            '<div class="post-image-container">' +
                '<video muted loop playsinline preload="none"></video>' +
                '<button class="moments-music-btn" type="button" aria-pressed="false"><i class="fa-solid fa-volume-xmark"></i></button>' +
            '</div>' +
            '<div class="post-actions-bar">' +
                '<div class="left-actions">' +
                    action('like', 'fa-heart', 'likes') +
                    action('comments', 'fa-comment', 'comments') +
                    action('repost', 'fa-retweet', 'reposts') +
                    action('share', 'fa-paper-plane', 'shares') +
                '</div>' +
                action('save', 'fa-bookmark') +
            '</div>' +
            '<div class="post-caption-section">' +
                '<div class="caption-username">robaty_ai ' + verified + '</div>' +
                '<p class="six-line-caption"></p>' +
            '</div>';

        card.querySelector('.reel-place').textContent = place;
        card.querySelector('.six-line-caption').textContent = v.title;

        var video = card.querySelector('video');
        video.muted = true;   // الصوت ديال الفيديو مطفي: موسيقى Moments هي اللي كتخدم
        video.poster = v.poster;
        video.src = v.src;
        anchor.parentNode.insertBefore(card, anchor.nextSibling);

        function play() {
            var p = video.play();
            if (p) p.catch(function () {});
        }

        video.addEventListener('click', function () {
            if (video.paused) play(); else video.pause();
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
