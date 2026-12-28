/* Robaty — فيديوهات Reel داخل Moments */
(function () {
    // نص الفيديو: ستة أسطر بصوت Robaty
    var TANGIER = {
        ar: 'طنجة يا زينة المدن، فين كيتعانق البحر المتوسط مع المحيط الأطلسي 🌊\nديورها البيضا وزناقي القصبة كيخليوني نمشي بلا ما نحس بالوقت.\nمن كاب سبارتيل حتى لمغارة هرقل، كل ركن فيها عندو حكاية ✨\nومعلومة غادي تعجبكم: المفوضية الأمريكية فطنجة هداها السلطان مولاي سليمان لأمريكا سنة 1821.\nوهي أول ملكية عمومية امتلكتها الولايات المتحدة خارج أرضها، ودابا متحف 🏛️\nقولو ليا البنات: شنو أكثر حاجة كتعجبكم فطنجة؟ 💙',
        en: 'Tangier, the beauty of cities, where the Mediterranean embraces the Atlantic 🌊\nIts white houses and Kasbah lanes make me lose track of time.\nFrom Cape Spartel to the Caves of Hercules, every corner has a story ✨\nA fun fact: Sultan Moulay Slimane gave the Tangier American Legation to the United States in 1821.\nIt was the first public property America owned abroad, and today it is a museum 🏛️\nTell me, girls: what do you love most about Tangier? 💙',
        fr: 'Tanger, la belle, là où la Méditerranée embrasse l’Atlantique 🌊\nSes maisons blanches et les ruelles de la Kasbah me font oublier l’heure.\nDu cap Spartel aux grottes d’Hercule, chaque recoin a son histoire ✨\nLe saviez-vous ? Le sultan Moulay Slimane a offert la Légation américaine de Tanger aux États-Unis en 1821.\nCe fut la première propriété publique américaine à l’étranger, aujourd’hui un musée 🏛️\nDites-moi, les filles : qu’aimez-vous le plus à Tanger ? 💙',
        es: 'Tánger, la bella, donde el Mediterráneo abraza al Atlántico 🌊\nSus casas blancas y las callejuelas de la Kasbah me hacen perder la noción del tiempo.\nDel cabo Espartel a las cuevas de Hércules, cada rincón tiene su historia ✨\nUn dato curioso: el sultán Mulay Solimán regaló la Legación Americana de Tánger a Estados Unidos en 1821.\nFue la primera propiedad pública estadounidense en el extranjero, y hoy es un museo 🏛️\nDíganme, chicas: ¿qué es lo que más les gusta de Tánger? 💙',
        ru: 'Танжер — красавец-город, где Средиземное море обнимает Атлантику 🌊\nЕго белые дома и улочки Касбы заставляют забыть о времени.\nОт мыса Спартель до пещер Геракла у каждого уголка своя история ✨\nИнтересный факт: в 1821 году султан Мулай Слиман подарил США здание Американской миссии в Танжере.\nЭто была первая государственная собственность США за границей, сейчас там музей 🏛️\nРасскажите, девушки: что вам больше всего нравится в Танжере? 💙'
    };

    var MARRAKECH = {
        ar: 'حديقة ماجوريل، جنة زرقا فقلب مراكش الحمرا 💙🌵\nبداها الرسام الفرنسي جاك ماجوريل فالعشرينيات، ومنو جا سميت «أزرق ماجوريل».\nوفسنة 1980 شراوها إيف سان لوران وبيير بيرجي وحماوها من الضياع.\nومراكش أسسها المرابطون حوالي 1070. شنو عجبكم فيها البنات؟ 🌴',
        en: 'Majorelle Garden, a blue paradise in the heart of red Marrakech 💙🌵\nFrench painter Jacques Majorelle began it in the 1920s and gave his name to “Majorelle blue”.\nIn 1980 Yves Saint Laurent and Pierre Bergé bought it and saved it.\nMarrakech was founded by the Almoravids around 1070. What do you love here, girls? 🌴',
        fr: 'Le jardin Majorelle, un paradis bleu au cœur de Marrakech la rouge 💙🌵\nLe peintre français Jacques Majorelle l’a créé dès les années 1920 et a donné son nom au « bleu Majorelle ».\nEn 1980, Yves Saint Laurent et Pierre Bergé l’ont racheté et sauvé.\nMarrakech fut fondée par les Almoravides vers 1070. Qu’aimez-vous ici, les filles ? 🌴',
        es: 'El Jardín Majorelle, un paraíso azul en el corazón de la Marrakech roja 💙🌵\nEl pintor francés Jacques Majorelle lo comenzó en los años 1920 y dio nombre al «azul Majorelle».\nEn 1980 Yves Saint Laurent y Pierre Bergé lo compraron y lo salvaron.\nLos almorávides fundaron Marrakech hacia 1070. ¿Qué les gusta de aquí, chicas? 🌴',
        ru: 'Сад Мажорель — синий рай в сердце красного Марракеша 💙🌵\nФранцузский художник Жак Мажорель заложил его в 1920-х и дал имя цвету «синий Мажорель».\nВ 1980 году Ив Сен-Лоран и Пьер Берже купили и спасли сад.\nМарракеш основали Альморавиды около 1070 года. Что вам здесь нравится, девушки? 🌴'
    };

    var SAFI = {
        ar: 'آسفي، مدينة البحر والطين 🌊🏺\nمن أقدم مراسي المغرب على المحيط الأطلسي.\nالبرتغاليين حكموها فبداية القرن 16 وخلاو فيها «قصر البحر».\nوفتل الفخار المعلمين كيورثو الصنعة جيل على جيل. شكون عندها شي طاجين من آسفي؟ 💙',
        en: 'Safi, city of the sea and clay 🌊🏺\nIt is one of Morocco’s old ports on the Atlantic.\nThe Portuguese held it in the early 16th century and left the “Sea Castle”.\nOn the Potters’ Hill the craft passes down the generations. Who has a tagine from Safi? 💙',
        fr: 'Safi, la ville de la mer et de l’argile 🌊🏺\nC’est l’un des anciens ports du Maroc sur l’Atlantique.\nLes Portugais l’ont occupée au début du XVIe siècle et ont laissé le « Château de la Mer ».\nSur la colline des potiers, le métier se transmet de génération en génération. Qui a un tajine de Safi ? 💙',
        es: 'Safí, la ciudad del mar y del barro 🌊🏺\nEs uno de los antiguos puertos de Marruecos en el Atlántico.\nLos portugueses la ocuparon a comienzos del siglo XVI y dejaron el «Castillo del Mar».\nEn la colina de los alfareros el oficio pasa de generación en generación. ¿Quién tiene un tajín de Safí? 💙',
        ru: 'Сафи — город моря и глины 🌊🏺\nОдин из старинных портов Марокко на Атлантике.\nПортугальцы владели им в начале XVI века и оставили «Морской замок».\nНа холме гончаров ремесло передаётся из поколения в поколение. У кого есть тажин из Сафи? 💙'
    };

    var ESSAOUIRA = {
        ar: 'الصويرة، مدينة الريح والنوارس 🌬️💙\nكانت معروفة بسمية «موكادور»، ومن جزرها كان كيخرج الصباغ الأرجواني فالقديم.\nالسلطان سيدي محمد بن عبد الله بنى المدينة الحالية فستينيات القرن 18.\nوالمدينة العتيقة مصنفة تراث عالمي فاليونسكو من 2001. شكون زارتها؟ ⚓',
        en: 'Essaouira, city of wind and seagulls 🌬️💙\nOnce known as Mogador, its islands supplied purple dye in ancient times.\nSultan Sidi Mohammed ben Abdallah built the present city in the 1760s.\nIts medina has been a UNESCO World Heritage site since 2001. Who has visited? ⚓',
        fr: 'Essaouira, la ville du vent et des mouettes 🌬️💙\nJadis appelée Mogador, ses îles fournissaient la pourpre dans l’Antiquité.\nLe sultan Sidi Mohammed ben Abdallah a bâti la ville actuelle dans les années 1760.\nSa médina est inscrite au patrimoine mondial de l’UNESCO depuis 2001. Qui l’a visitée ? ⚓',
        es: 'Esauira, la ciudad del viento y las gaviotas 🌬️💙\nAntes llamada Mogador, sus islas daban tinte púrpura en la Antigüedad.\nEl sultán Sidi Mohammed ben Abdalá construyó la ciudad actual en la década de 1760.\nSu medina es Patrimonio Mundial de la UNESCO desde 2001. ¿Quién la ha visitado? ⚓',
        ru: 'Эс-Сувейра — город ветра и чаек 🌬️💙\nКогда-то её называли Могадор, а на её островах в древности добывали пурпур.\nСултан Сиди Мухаммед бен Абдалла построил нынешний город в 1760-х годах.\nМедина внесена в список Всемирного наследия ЮНЕСКО в 2001 году. Кто здесь бывал? ⚓'
    };

    // لإضافة فيديو جديد: سطر هنا. after = المنشور اللي كيجي الفيديو موراه فالتمرير
    var VIDEOS = [
        { id: 'post-day02-reel', after: 'post-day02-pm', src: 'reel-tanger.mp4', caption: TANGIER },
        { id: 'post-day07-reel', after: 'post-day07-pm', src: 'reel-marrakech.mp4', caption: MARRAKECH },
        { id: 'post-day09-reel', after: 'post-day09-pm', src: 'reel-essaouira.mp4', caption: ESSAOUIRA },
        { id: 'post-day13-reel', after: 'post-day13-pm', src: 'reel-safi.mp4', caption: SAFI }
    ];

    var feed = document.getElementById('momentsFeed');
    if (!feed) return;

    var RM = window.RobatyMoments;
    var style = document.createElement('style');
    style.textContent =
        ".reel-card{position:relative;overflow:hidden;background:#000}" +
        ".reel-card .post-image-container{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto}" +
        ".reel-card video{width:100%;height:100%;object-fit:cover;display:block}" +
        ".reel-card::after{content:'';position:absolute;left:0;right:0;bottom:0;height:45%;background:linear-gradient(transparent,rgba(0,0,0,.75));pointer-events:none;z-index:1}" +
        ".reel-card .reel-bottom{position:absolute;bottom:8px;inset-inline-start:0;inset-inline-end:62px;z-index:2;text-shadow:0 1px 4px #000}" +
        ".reel-card .post-header{padding:6px 14px;justify-content:flex-start;gap:6px}" +
        ".reel-card .post-time{color:#eee}" +
        ".reel-card .post-caption-section{padding:0 14px 6px}" +
        ".reel-card .six-line-caption{-webkit-line-clamp:2;line-clamp:2}" +
        ".reel-card .post-actions-bar{position:absolute;bottom:100px;inset-inline-end:8px;z-index:2;flex-direction:column;gap:18px;padding:0;filter:drop-shadow(0 1px 3px #000)}" +
        ".reel-card .left-actions{flex-direction:column;gap:18px}" +
        ".reel-card .action-item{flex-direction:column;gap:3px}" +
        ".reel-card .moments-music-btn{top:12px;bottom:auto;left:auto;right:auto;inset-inline-end:12px;z-index:3}" +
        ".reel-card .app-download-banner{position:absolute;top:14px;inset-inline-start:12px;z-index:3;margin:0;background-color:rgba(0,0,0,.55)}";
    document.head.appendChild(style);

    function action(name, icon, stat) {
        return '<button class="action-item" data-action="' + name + '" aria-label="' + name + '">' +
            '<i class="' + (icon === 'fa-retweet' ? 'fa-solid ' : 'fa-regular ') + icon + '"></i>' +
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
                '<p class="six-line-caption"></p>' +
                '<button class="caption-more-btn" data-i18n="caption_more">... المزيد</button>' +
            '</div>';

        // البروفايل والنص كيتجمعو لتحت، فوق الفيديو
        var bottom = document.createElement('div');
        bottom.className = 'reel-bottom';
        bottom.appendChild(card.querySelector('.post-header'));
        bottom.appendChild(card.querySelector('.post-caption-section'));
        card.appendChild(bottom);
        card.appendChild(card.querySelector('.app-download-banner'));

        card.querySelector('.reel-place').textContent = place;
        var lang = window.RobatyI18n ? window.RobatyI18n.getCurrentLang() : 'ar';
        card.querySelector('.six-line-caption').innerHTML = (v.caption[lang] || v.caption.ar).replace(/\n/g, '<br>');

        var video = card.querySelector('video');
        video.muted = true;   // الصوت ديال الفيديو مطفي: موسيقى Moments هي اللي كتخدم
        video.src = v.src;
        anchor.parentNode.insertBefore(card, anchor.nextSibling);

        // نحملو الفيديو مسبقاً ملي المستخدمة تقرب ليه، باش يبدا بلا انتظار
        if (window.IntersectionObserver) {
            var preloader = new IntersectionObserver(function (entries) {
                if (!entries[0].isIntersecting) return;
                preloader.disconnect();
                video.preload = 'auto';
                video.load();
            }, { root: feed, rootMargin: '200% 0px' });
            preloader.observe(card);
        } else {
            video.preload = 'auto';
        }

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
