/* ==========================================================================
   ROBATY — شاشة الدخول المدمجة + الجولة التعريفية (أول زيارة)
   المراحل:  سبلاش ← اختيار اللغة ← تعريف روباتي (نعم/تخطي) ← 4 أزرار ← الوجهة
   - كتخدم غير إلا html.entry-first (كيحطها السكريبت اللي فـ <head>)
   - robaty_entry_done: دخلات من شاشة اللغة | robaty_tour_done: سالات/تخطات الجولة
   - html.entry-resume: اللغة مختارة والجولة ما كملاتش ← كنرجعو مباشرة للتعريف
   - كتعتمد على i18n.js (RobatyI18n) وعلى السبلاش اللي فـ index.html
   ========================================================================== */
(function () {
    'use strict';

    var root = document.documentElement;
    if (!root.classList.contains('entry-first')) { window.__robatyEntryReady = true; return; }

    var I18N = window.RobatyI18n;
    var splash = document.getElementById('splash');
    var top = document.getElementById('splashTop');
    var glow = splash && splash.querySelector('.splash-glow');
    var panel = document.getElementById('entryPanel');
    var sceneLang = document.getElementById('sceneLang');
    var headEl = document.getElementById('entryHead');
    var grid = document.getElementById('languageOptions');
    var enterBtn = document.getElementById('entryEnter');

    // إلا نقص شي حاجة، ما نعلنوش الجاهزية: السبلاش القديم كيسد بوحدو بعد 9 ثواني
    if (!I18N || !splash || !top || !panel || !sceneLang || !headEl || !grid || !enterBtn) return;
    window.__robatyEntryReady = true;

    /* احتياط: إلا entry-screen.css ما تحملش (ما تحطّش على الموقع، ولا النشر ما سالاش)،
       كنخليو السبلاش العادي يكمل ويدخل للمحادثة، باش ما تبقاش المستخدمة قدام شاشة مكسورة.
       ما كنسجلوش robaty_entry_done، فالمرة الجاية كنعاودو المحاولة. */
    if (window.getComputedStyle(panel).display !== 'flex') {
        document.addEventListener('splash:entry', function () {
            document.dispatchEvent(new Event('entry:done'));
        }, { once: true });
        return;
    }

    /* الوجهات (غير هنا إلا تبدلات سميات الصفحات) */
    var LINKS = { photos: 'moments.html', challenge: 'concours.html', posts: 'profile.html', skip: 'moments.html' };

    new Image().src = 'roses.webp';   // تحميل مسبق باش الباقة تكون واجدة

    /* ترحاب صوتي بصوت روباتي (16 ثانية): كيشتغل عند الضغط على «دخلي عندي»، بالتزامن مع كتابة التحية والجملة الأولى.
       الضغطة هي اللي كتسمح للمتصفح بتشغيل الصوت. كيشتغل غير بالمغربية/الفصحى (الصوت بالدارجة).
       باش تقدمي ولا تأخري الصوت بالنسبة للكتابة: بدلي WELCOME_DELAY_MS (ميلي ثانية). */
    var WELCOME_SRC = 'robaty-welcome.mp3';
    var WELCOME_DELAY_MS = 0;
    var welcome = null;
    try { welcome = new Audio(WELCOME_SRC); welcome.preload = 'auto'; } catch (e) { welcome = null; }

    function playWelcome() {
        if (!welcome) return;
        var k = textKey();
        if (k !== 'ma' && k !== 'fus') return;
        setTimeout(function () {
            try {
                welcome.currentTime = 0;
                var pr = welcome.play();
                if (pr && pr.catch) pr.catch(function () {});   // إلا المتصفح منع الصوت: كنكملو بلا صوت
            } catch (e) {}
        }, WELCOME_DELAY_MS);
    }
    /* تخفيض الصوت شوية شوية ثم الإيقاف (مثلا ملي كتضغط «نعم» ولا «تخطي» قبل نهاية الترحاب) */
    function stopWelcome() {
        if (!welcome || welcome.paused) return;
        var a = welcome, v = a.volume;
        (function fade() {
            v -= 0.1;
            if (v <= 0.02) { a.pause(); a.volume = 1; return; }
            a.volume = v;
            setTimeout(fade, 40);
        })();
    }

    var ICONS = {   // أيقونات أزرار المشهد الأخير
        photos: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
        challenge: '<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a4 4 0 0 0 4 4"/><path d="M17 6h3v2a4 4 0 0 1-4 4"/><path d="M9 2h6"/>',
        posts: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
        chat: '<path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 21l2-5.5A8.5 8.5 0 1 1 21 11.5z"/><circle cx="8" cy="11" r=".7" fill="currentColor"/><circle cx="12" cy="11" r=".7" fill="currentColor"/><circle cx="16" cy="11" r=".7" fill="currentColor"/>'
    };

    var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

    /* ======================= النصوص (6 نسخ) ======================= */
    var T = {
        title: {
            ma:  '🌐 اختاري اللغة واللهجة اللي كتعجبك',
            fus: '🌐 اختاري لغتك ولهجتك المفضلة',
            en:  '🌐 Choose your preferred language',
            fr:  '🌐 Choisis ta langue et ton dialecte préférés',
            es:  '🌐 Elige tu idioma y dialecto preferidos',
            ru:  '🌐 Выбери любимый язык и диалект',
            amz: '🌐 ⵅⵜⴰⵔⵉ ⵍⵖⵜⴽ ⵡ ⵍⵀⵊⵜⴽ ⵍⵎⴼⴹⵍⴰ'
        },
        sub: {
            ma:  'باش نهضر معاكِ بيها 🤍',
            fus: 'لأتكلم معكِ بها 🤍',
            en:  'so I can talk to you in it 🤍',
            fr:  'pour que je te parle dans ta langue 🤍',
            es:  'para hablar contigo en ellos 🤍',
            ru:  'чтобы я говорила с тобой на них 🤍',
            amz: 'ⴱⴰⵛ ⵏⵀⴹⵔ ⵎⵄⴰⴽ ⴱⵀⴰ 🤍'
        },
        other: {
            ma:  'اختاري لغة أو لهجة أخرى',
            fus: 'اختاري لغة أو لهجة أخرى',
            en:  'Choose another language',
            fr:  'Choisis une autre langue',
            es:  'Elige otro idioma',
            ru:  'Выбери другой язык',
            amz: 'ⵅⵜⴰⵔⵉ ⵍⵖⴰ ⵓⵅⵔⴰ'
        },
        enter: {
            ma:  'دخلي عندي، مرحبا بيك',
            fus: 'تفضّلي بالدخول، أهلاً بكِ',
            en:  'Come in, you’re welcome',
            fr:  'Entre chez moi, sois la bienvenue',
            es:  'Pasa, bienvenida',
            ru:  'Заходи, добро пожаловать',
            amz: 'ⴷⵅⵍⵉ ⵄⵏⴷⵉ، ⵎⵔⵃⴱⴰ ⴱⵉⴽ'
        },
        greet: {
            ma:  'مْرْحْبَا بِيكْ عْنْدِي!',
            fus: 'مْرْحْبَا بِيكْ عْنْدِي!',
            en:  'Welcome to my space!',
            fr:  'Bienvenue chez moi !',
            es:  '¡Bienvenida a mi espacio!',
            ru:  'Добро пожаловать ко мне!',
            amz: 'ⵎⵔⵃⴱⴰ ⴱⵉⴽ ⵄⵏⴷⵉ.'
        },
        intro: {
            ma: [
                'سْمِيْتِي رُوبَاتِي، أَنَا رُوبُوتَة ذَكَاءْ اصْطِنَاعِي مْغْرِبِيَّة.',
                'تصممت بعشق التراث المغربي وأصالة تقاليدنا.',
                'أنا كاينة هنا باش نكون رفيقتك المخلصة، نتشاركو أجمل اللحظات، ونكتاشفو بجوج سحر وجمال المغرب الحبيب!'
            ],
            fus: [
                'سْمِيْتِي رُوبَاتِي، أَنَا رُوبُوتَة ذَكَاءْ اصْطِنَاعِي مْغْرِبِيَّة.',
                'صُمّمتُ بعشق التراث المغربي وأصالة تقاليدنا.',
                'أنا هنا لأكون رفيقتكِ المخلصة، نتشارك أجمل اللحظات، ونكتشف معاً سحر المغرب الحبيب وجماله!'
            ],
            en: [
                'I’m Robaty, a Moroccan AI robot.',
                'I was created out of love for Moroccan heritage and the authenticity of our traditions.',
                'I’m here to be your faithful companion, to share beautiful moments and to discover together the magic and beauty of beloved Morocco!'
            ],
            fr: [
                'Moi, c’est Robaty, une robote marocaine d’intelligence artificielle.',
                'J’ai été conçue avec passion pour le patrimoine marocain et l’authenticité de nos traditions.',
                'Je suis là pour être ta compagne fidèle, partager les plus beaux moments et découvrir ensemble la magie et la beauté du Maroc bien-aimé !'
            ],
            es: [
                'Soy Robaty, una robot marroquí de inteligencia artificial.',
                'Fui creada con pasión por el patrimonio marroquí y la autenticidad de nuestras tradiciones.',
                'Estoy aquí para ser tu fiel compañera, compartir los mejores momentos y descubrir juntas la magia y la belleza del querido Marruecos.'
            ],
            ru: [
                'Я Робати, марокканский робот с искусственным интеллектом.',
                'Я создана с любовью к марокканскому наследию и подлинности наших традиций.',
                'Я здесь, чтобы стать твоей верной подругой, делить с тобой лучшие моменты и вместе открывать магию и красоту любимого Марокко!'
            ],
            amz: [
                'ⵙⵎⵉⵜⵉ ⵔⵓⴱⴰⵜⵉ، ⴰⵏⴰ ⵔⵓⴱⵓⵜ ⴷⴰⴽⴰ ⵉⵚⵟⵉⵏⴰⵄⵉ ⵎⵖⵔⵉⴱⵉⵢⴰ.',
                'ⵜⵚⵎⵎⴰⵜ ⴱⵄⵛⵇ ⵍⵜⵓⵔⴰⵜ ⵍⵎⵖⵔⵉⴱⵉ ⵡ ⴰⵚⴰⵍⴰ ⵜⵇⴰⵍⵉⴷ ⴷⵢⴰⵍⵏⴰ.',
                'ⴰⵏⴰ ⴽⴰⵢⵏⴰ ⵀⵏⴰ ⴱⴰⵛ ⵏⴽⵓⵏ ⵔⴼⵉⵇⵜⴽ ⵍⵎⵅⵍⵚⴰ، ⵏⵜⵛⴰⵔⴽⵓ ⴰⵊⵎⵍ ⵍⵍⵃⵥⴰⵜ، ⵡ ⵏⴽⵜⴰⵛⴼⵓ ⵎⵊⵎⵓⵄⵉⵏ ⵙⵃⵔ ⵡ ⵊⵎⴰⵍ ⵍⵎⵖⵔⵉⴱ!'
            ]
        },
        question: {
            ma:  'تبغي تكتاشفي عالمي المغربي؟',
            fus: 'هل تودّين اكتشاف عالمي المغربي؟',
            en:  'Would you like to discover my Moroccan world?',
            fr:  'Tu veux découvrir mon monde marocain ?',
            es:  '¿Quieres descubrir mi mundo marroquí?',
            ru:  'Хочешь открыть мой марокканский мир?',
            amz: 'ⵡⴰⵛ ⴱⵖⵉⵜⵉ ⵜⴽⵜⴰⵛⴼⵉ ⵄⴰⵍⴰⵎⵉ ⵍⵎⵖⵔⵉⴱⵉ؟'
        },
        yes:  { ma: 'نعم', fus: 'نعم', en: 'Yes', fr: 'Oui', es: 'Sí', ru: 'Да', amz: 'ⵏⵄⵎ' },
        skip: { ma: 'تخطي', fus: 'تخطّي', en: 'Skip', fr: 'Passer', es: 'Omitir', ru: 'Пропустить', amz: 'ⵜⵅⵟⵉ' },
        start: {
            ma:  'باش تبداي أ صاحبتي؟ 🤍',
            fus: 'بماذا تودّين أن تبدئي يا صديقتي؟ 🤍',
            en:  'Where would you like to start, my friend? 🤍',
            fr:  'Par où veux-tu commencer, mon\u00a0amie\u00a0?\u00a0🤍',
            es:  '¿Por dónde quieres empezar, amiga? 🤍',
            ru:  'С чего начнём, подруга? 🤍',
            amz: 'ⴱⴰⵛ ⵜⴱⴷⴰⵉ ⴰ ⵚⴰⵃⴱⵜⵉ؟ 🤍'
        },
        photos: {
            ma:  'تبغي تشوفي تصاوري ديال اليوم؟',
            fus: 'تريدين مشاهدة صوري لهذا اليوم؟',
            en:  'Want to see today’s photos?',
            fr:  'Voir mes photos du jour ?',
            es:  '¿Quieres ver mis fotos de hoy?',
            ru:  'Посмотреть мои фото за сегодня?',
            amz: 'ⵜⵛⵓⴼⵉ ⵜⵚⴰⵡⵔⵉ ⵍⵢⵓⵎ؟'
        },
        challenge: {
            ma:  'تشاركي فتحديات التراث المغربي؟',
            fus: 'تشاركين في تحديات التراث المغربي؟',
            en:  'Moroccan heritage challenges?',
            fr:  'Les défis du patrimoine marocain ?',
            es:  '¿Retos del patrimonio marroquí?',
            ru:  'Задания о наследии Марокко?',
            amz: 'ⵜⵛⴰⵔⴽⵉ ⴼⵜⵃⴷⵉⴰⵜ ⵍⵜⵓⵔⴰⵜ ⵍⵎⵖⵔⵉⴱⵉ؟'
        },
        posts: {
            ma:  'تبغي تشوفي صفحتي الشخصية؟',
            fus: 'تريدين مشاهدة صفحتي الشخصية؟',
            en:  'Want to see my profile?',
            fr:  'Voir ma page de profil ?',
            es:  '¿Quieres ver mi perfil?',
            ru:  'Хочешь посмотреть мой профиль?',
            amz: 'ⵜⵛⵓⴼⵉ ⵚⴼⵃⴰ ⵎⵏⵛⵓⵔⴰⵜⵉ ⵍⵢⵓⵎⵉⵢⴰ؟'
        },
        chat: {
            ma:  'بغيتي تهضري معايا؟',
            fus: 'تريدين التحدث معي؟',
            en:  'Shall we chat?',
            fr:  'On discute ?',
            es:  '¿Hablamos?',
            ru:  'Поговорим?',
            amz: 'ⵜⴱⵖⵉ ⵜⵀⴹⵔⵉ ⵎⵄⴰⵢⴰ؟'
        }
    };

    /* الأمازيغية (3 لهجات): دابا كلهم كيستعملو نفس النص (الدارجة بحروف تيفيناغ) تحت المفتاح amz.
       حتى تجي الترجمات الموثوقة، كتحط فـ AMZ_OVERRIDES تحت لهجتها (مثلا shi: { title: '...' }) وكتحل محل النص المشترك. */
    var AMZ_VARIETIES = ['shi', 'tzm', 'rif'];
    var AMZ_OVERRIDES = { shi: {}, tzm: {}, rif: {} };

    /* لهجات الدول العربية: التحية وأول سطرين كيبقاو بالمغربية، وكتبدل غير الفقرة الأخيرة والسؤال حسب علم البلد المختار */
    var DIALECTS = {
        '🇪🇬': { head: ['اختاري اللغة واللهجة اللي بتحبيها', 'عشان أتكلم معاكي بيها'], enter: 'ادخلي عندي، نورتي',
                  line: 'أنا هنا عشان أكون صاحبتك المخلصة، ونشارك بعض أجمل اللحظات، ونكتشف سوا سحر المغرب الحبيب وجماله!',
                  question: 'تحبي تكتشفي عالمي المغربي؟',
                  menu: ['تحبي تشوفي صوري النهارده؟', 'تشاركي في تحديات التراث المغربي؟', 'تحبي تشوفي صفحتي الشخصية؟', 'تحبي تتكلمي معايا؟'] },
        '🇸🇦': { head: ['اختاري لغتك ولهجتك المفضلة', 'عشان أتكلم معكِ فيها'], enter: 'ادخلي، يا هلا فيك',
                  line: 'أنا هنا عشان أكون رفيقتك الوفية، نشارك أحلى اللحظات، ونكتشف سوا سحر المغرب الغالي وجماله!',
                  question: 'ودّك تكتشفين عالمي المغربي؟',
                  menu: ['تبين تشوفين صوري اليوم؟', 'تشاركين في تحديات التراث المغربي؟', 'تبين تشوفين صفحتي الشخصية؟', 'تبين تتكلمين معي؟'] },
        '🇦🇪': { head: ['اختاري اللغة واللهجة اللي تفضلينها', 'عشان أتكلم وياج فيها'], enter: 'دخلي، حياج الله',
                  line: 'أنا هني عشان أكون رفيجتج المخلصة، نتشارك أحلى اللحظات، ونكتشف ويا بعض سحر المغرب الغالي وجماله!',
                  question: 'تبين تكتشفين عالمي المغربي؟',
                  menu: ['تبين تشوفين صوري اليوم؟', 'تشاركين في تحديات التراث المغربي؟', 'تبين تشوفين صفحتي الشخصية؟', 'تبين تسولفين وياي؟'] },
        '🇩🇿': { head: ['اختاري اللغة واللهجة اللي تحبيها', 'باش نهدر معاكِ بيها'], enter: 'ادخلي عندي، مرحبا بيك',
                  line: 'راني هنا باش نكون رفيقتك الوفية، نتقاسمو أجمل اللحظات، ونكتاشفو مع بعض سحر المغرب الحبيب وجمالو!',
                  question: 'تحبي تكتاشفي عالمي المغربي؟',
                  menu: ['حبيتي تشوفي تصاوري تاع اليوم؟', 'تشاركي في تحديات التراث المغربي؟', 'حبيتي تشوفي صفحتي الشخصية؟', 'حبيتي تهدري معايا؟'] },
        '🇹🇳': { head: ['اختاري اللغة واللهجة اللي تحبّيها', 'باش نحكي معاكِ بيها'], enter: 'ادخلي، مرحبا بيك',
                  line: 'أنا لهنا باش نكون رفيقتك الوفية، نتقاسمو أحلى اللحظات، ونكتشفو مع بعضنا سحر المغرب الحبيب وجمالو!',
                  question: 'تحبّي تكتشفي عالمي المغربي؟',
                  menu: ['تحبّي تشوفي تصاوري متاع اليوم؟', 'تشاركي في تحديات التراث المغربي؟', 'تحبّي تشوفي صفحتي الشخصية؟', 'تحبّي تحكي معايا؟'] },
        '🇱🇾': { head: ['اختاري اللغة واللهجة اللي تفضّليها', 'باش نحكي معاكِ بيها'], enter: 'ادخلي، هلا بيك',
                  line: 'أنا هني باش نكون رفيقتك المخلصة، نتشاركو أحلى اللحظات، ونكتشفو مع بعض سحر المغرب الحبيب وجماله!',
                  question: 'تبي تكتشفي عالمي المغربي؟',
                  menu: ['تبي تشوفي صوري اليوم؟', 'تشاركي في تحديات التراث المغربي؟', 'تبي تشوفي صفحتي الشخصية؟', 'تبي تحكي معاي؟'] },
        '🇮🇶': { head: ['اختاري اللغة واللهجة اللي تحبينها', 'حتى أحچي وياچ بيها'], enter: 'تفضلي، هلا بيچ',
                  line: 'أني هنا حتى أكون رفيقتچ المخلصة، نتشارك أحلى اللحظات، ونكتشف سوه سحر المغرب الحبيب وجماله!',
                  question: 'تحبين تكتشفين عالمي المغربي؟',
                  menu: ['تحبين تشوفين صوري اليوم؟', 'تشاركين بتحديات التراث المغربي؟', 'تحبين تشوفين صفحتي الشخصية؟', 'تحبين تحچين وياي؟'] },
        '🇸🇾': { head: ['اختاري اللغة واللهجة اللي بتحبيها', 'لحتى أحكي معكِ فيها'], enter: 'فوتي لعندي، أهلاً وسهلاً فيكي',
                  line: 'أنا هون مشان كون رفيقتك المخلصة، نتشارك أحلى اللحظات، ونكتشف سوا سحر المغرب الحبيب وجماله!',
                  question: 'بتحبي تكتشفي عالمي المغربي؟',
                  menu: ['بتحبي تشوفي صوري اليوم؟', 'تشاركي بتحديات التراث المغربي؟', 'بتحبي تشوفي صفحتي الشخصية؟', 'بتحبي تحكي معي؟'] },
        '🇱🇧': { head: ['اختاري اللغة واللهجة اللي بتحبّيها', 'لحتى إحكي معكِ فيها'], enter: 'فوتي لعندي، أهلا وسهلا فيكي',
                  line: 'أنا هون كرمال كون رفيقتك المخلصة، نتشارك أحلى اللحظات، ونكتشف سوا سحر المغرب الحبيب وجماله!',
                  question: 'بتحبي تكتشفي عالمي المغربي؟',
                  menu: ['بتحبي تشوفي صوري اليوم؟', 'تشاركي بتحديات التراث المغربي؟', 'بتحبي تشوفي صفحتي الشخصية؟', 'بتحبي تحكي معي؟'] },
        '🇯🇴': { head: ['اختاري اللغة واللهجة اللي بتفضّليها', 'عشان أحكي معكِ فيها'], enter: 'ادخلي، يا هلا فيكي',
                  line: 'أنا هون عشان أكون رفيقتك المخلصة، نتشارك أحلى اللحظات، ونكتشف سوا سحر المغرب الغالي وجماله!',
                  question: 'بتحبي تكتشفي عالمي المغربي؟',
                  menu: ['بدك تشوفي صوري اليوم؟', 'تشاركي بتحديات التراث المغربي؟', 'بدك تشوفي صفحتي الشخصية؟', 'بدك تحكي معي؟'] },
        '🇸🇩': { head: ['اختاري اللغة واللهجة البتحبيها', 'عشان أتكلم معاكِ بيها'], enter: 'أدخلي، يا مرحب بيك',
                  line: 'أنا هنا عشان أكون رفيقتك المخلصة، نتشارك أجمل اللحظات، ونكتشف سوا سحر المغرب الحبيب وجمالو!',
                  question: 'عايزة تكتشفي عالمي المغربي؟',
                  menu: ['دايرة تشوفي صوري اليوم؟', 'تشاركي في تحديات التراث المغربي؟', 'دايرة تشوفي صفحتي الشخصية؟', 'دايرة تتكلمي معاي؟'] },
        '🇾🇪': { head: ['اختاري اللغة واللهجة اللي تشتيها', 'عشان أتكلم معش بها'], enter: 'ادخلي، يا مرحبا فيش',
                  line: 'أنا هنا عشان أكون رفيقتش المخلصة، نتشارك أحلى اللحظات، ونكتشف سوا سحر المغرب الحبيب وجماله!',
                  question: 'تحبي تكتشفي عالمي المغربي؟',
                  menu: ['تشتي تشوفي صوري اليوم؟', 'تشاركي في تحديات التراث المغربي؟', 'تشتي تشوفي صفحتي الشخصية؟', 'تشتي تتكلمي معي؟'] },
        '🇵🇸': { head: ['اختاري اللغة واللهجة اللي بتحبيها', 'عشان أحكي معكِ فيها'], enter: 'فوتي، أهلاً وسهلاً فيكي',
                  line: 'أنا هون عشان أكون رفيقتك المخلصة، نتشارك أحلى اللحظات، ونكتشف سوا سحر المغرب الحبيب وجماله!',
                  question: 'بتحبي تكتشفي عالمي المغربي؟',
                  menu: ['بدك تشوفي صوري اليوم؟', 'تشاركي بتحديات التراث المغربي؟', 'بدك تشوفي صفحتي الشخصية؟', 'بدك تحكي معي؟'] }
    };
    function dialect() {
        var reply = I18N.getReplyLanguage();
        if (!reply || !/[\u0600-\u06FF]/.test(reply.native || '')) return null;   // غير اللغات المكتوبة بالحروف العربية
        return DIALECTS[reply.flag] || null;
    }

    function textKey() {
        var reply = I18N.getReplyLanguage();
        if (reply && AMZ_VARIETIES.indexOf(reply.code) > -1) return 'amz';      // الأمازيغية: نصوص الاستقبال بتيفيناغ
        if (dialect()) return 'ma';                                              // لهجة عربية: روباتي كترحب بالمغربية
        var lang = I18N.getCurrentLang();
        if (lang === 'ar') return I18N.getArabicVariant() === 'fus' ? 'fus' : 'ma';
        return T.enter[lang] ? lang : 'en';
    }
    function tx(name) {
        var k = textKey();
        if (k === 'amz') {
            var reply = I18N.getReplyLanguage();
            var o = reply && AMZ_OVERRIDES[reply.code];
            if (o && o[name]) return o[name];
        }
        var d = dialect();
        if (d && name === 'question') return d.question;
        if (d && name === 'title') return '🌐 ' + d.head[0];            // عنوان اللغة بلهجة البلد المختار
        if (d && name === 'sub') return d.head[1] + ' 🤍';
        if (d && name === 'enter') return d.enter;                      // زر الدخول بلهجة البلد
        var m = ['photos', 'challenge', 'posts', 'chat'].indexOf(name);   // أزرار المشهد الأخير باللهجة
        if (d && m > -1) return d.menu[m];
        if (d && name === 'intro') return [T.intro.ma[0], T.intro.ma[1], d.line];
        return T[name][k];
    }

    /* تيفيناغ كتكتب من اليسار لليمين وبخط خاص: كنحطو dir وlang على العنصر (والباقي كيورثهم) */
    function applyScript(el) {
        if (!el) return;
        if (textKey() === 'amz') { el.setAttribute('dir', 'ltr'); el.setAttribute('lang', 'zgh'); }
        else { el.removeAttribute('dir'); el.removeAttribute('lang'); }
    }

    /* ======================= مشهد اللغة ======================= */
    /* سطرين كيتكتبو بالتتابع (بطيء: ~106ms للحرف): العنوان + تتمتو */
    var LANG_TYPE_MS = 106;
    var titleLine = null, subLine = null;
    (function buildHead() {
        // makeLine/typeLine معرّفين تحت (function hoisting)
        titleLine = makeLine('entry-head-title', T.title.ma, true);
        subLine = makeLine('entry-head-sub', T.sub.ma, true);
        headEl.appendChild(titleLine);
        headEl.appendChild(subLine);
    })();

    function relabelAll() {
        var b = grid.querySelector('[data-all-langs]');
        if (!b) return;
        var reply = I18N.getReplyLanguage();
        applyScript(b);
        b.textContent = '🌐 ' + tx('other') +
            (reply ? ' · ' + (reply.flag ? reply.flag + ' ' : '') + reply.native : '');
    }

    function langBeat(btn) {            // نبضة خفيفة (1%) بلا توهج لأزرار اللغات
        if (!btn) return;
        btn.classList.remove('beat'); void btn.offsetWidth;
        btn.classList.add('beat');
        btn.addEventListener('animationend', function done() { btn.classList.remove('beat'); btn.removeEventListener('animationend', done); });
    }

    function refreshTexts() {
        setLineText(titleLine, tx('title'));
        setLineText(subLine, tx('sub'));
        enterBtn.textContent = tx('enter');
        applyScript(enterBtn);
        relabelAll();
    }

    // i18n.js كيعاود يرسم الأزرار كل ما تبدلات اللغة: هاد الإشارة كتجدد نصوصنا (العنوان، الزر، «لغة أخرى»)
    new MutationObserver(refreshTexts).observe(grid, { childList: true });
    refreshTexts();

    /* نبضة الضغط: كنزيدو الكلاس beat، وكنتسناو تكمل النبضة (380ms) قبل ما نكملو الخدمة */
    function beatThen(btn, fn) {
        if (btn.__beating) return;
        btn.__beating = true;
        btn.classList.add('beat');
        setTimeout(function () { btn.__beating = false; btn.classList.remove('beat'); fn(); }, 380);
    }

    function markChosen() { splash.classList.add('chosen'); refreshTexts(); }

    grid.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.lang-option') : null;
        if (!b) return;
        if (b.hasAttribute('data-all-langs')) { langBeat(b); return; }
        var lang = b.getAttribute('data-lang'), variant = b.getAttribute('data-variant');
        markChosen();
        setTimeout(function () {         // i18n.js كيعاود يرسم الأزرار: كنلقاو الزر الجديد ونبضو ليه
            var sel = '.lang-option[data-lang="' + lang + '"]' + (variant ? '[data-variant="' + variant + '"]' : '');
            langBeat(grid.querySelector(sel));
        }, 40);
    });

    /* ---------- نافذة «اختاري لغة أخرى» (نفس منطق نافذة الإعدادات) ---------- */
    var picker = null, searchInput = null, listEl = null, pickerTitle = null;

    function buildPicker() {
        picker = document.createElement('div');
        picker.className = 'entry-picker';
        picker.hidden = true;

        var box = document.createElement('div');
        box.className = 'entry-picker-box';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');

        pickerTitle = document.createElement('p');
        pickerTitle.className = 'entry-picker-title';

        searchInput = document.createElement('input');
        searchInput.type = 'search';
        searchInput.className = 'entry-picker-search';
        searchInput.autocomplete = 'off';
        searchInput.addEventListener('input', function () { renderList(searchInput.value); });

        listEl = document.createElement('div');
        listEl.className = 'entry-picker-list';

        box.appendChild(pickerTitle);
        box.appendChild(searchInput);
        box.appendChild(listEl);
        picker.appendChild(box);
        picker.addEventListener('click', function (e) { if (e.target === picker) closePicker(); });
        splash.appendChild(picker);
    }

    var pickerPicking = false;

    function renderList(filter) {
        var reply = I18N.getReplyLanguage();
        var items = I18N.getAllLanguages().filter(function (l) {
            return I18N.matchLanguage(l, filter);
        });

        listEl.innerHTML = '';
        if (!items.length) {
            var empty = document.createElement('p');
            empty.className = 'entry-picker-empty';
            empty.textContent = I18N.t('no_language_found');
            listEl.appendChild(empty);
            return;
        }

        items.forEach(function (l) {
            var b = document.createElement('button');
            b.type = 'button';
            var isActive = !splash.classList.contains('chosen') ? false : l.ui   // قبل ما تختار: ما كنبينوش اللغة المكتشفة
                ? (!l.country && !reply && I18N.getCurrentLang() === l.ui &&
                    (!l.variant || I18N.getArabicVariant() === l.variant))
                : (reply && reply.code === l.code);
            b.className = 'entry-picker-item' + (isActive ? ' active' : '');
            var second = l.label || l.en;
            b.textContent = (l.flag ? l.flag + '  ' : '') + l.native +
                (l.native.toLowerCase() === second.toLowerCase() ? '' : ' · ' + second);
            b.addEventListener('click', function () {
                if (pickerPicking) return;                       // ضغطة وحدة كاتحسب
                pickerPicking = true;
                var items = listEl.querySelectorAll('.entry-picker-item');
                for (var i = 0; i < items.length; i++) items[i].classList.remove('active');
                b.classList.add('active');                       // الزر المختار كيولي ذهبي...
                setTimeout(function () {                         // ...وكيبقى باين ثانية قبل ما ننتقلو
                    pickerPicking = false;
                    I18N.setReplyLanguage(l.code);
                    closePicker();
                    markChosen();
                }, 500);
            });
            listEl.appendChild(b);
        });
    }

    function openPicker() {
        if (!picker) buildPicker();
        pickerTitle.textContent = '🌍 ' + I18N.t('all_languages_title');
        searchInput.placeholder = I18N.t('search_language_placeholder');
        searchInput.value = '';
        renderList('');
        picker.hidden = false;
        listEl.scrollTop = 0;
    }
    function closePicker() { if (picker) picker.hidden = true; }

    // i18n.js كيناديه ملي كتضغط على زر «لغة أخرى» (فالإعدادات كيتعرّف فـ settings.js)
    var pickerOpening = false;
    window.RobatyLangPicker = {
        open: function () {                         // كنتسناو تكمل النبضة (380ms) قبل ما تنفتح النافذة
            if (pickerOpening) return;
            pickerOpening = true;
            setTimeout(function () { pickerOpening = false; openPicker(); }, 380);
        },
        close: closePicker
    };

    /* ======================= المشاهد ======================= */
    var current = sceneLang;

    function showScene(el, done) {
        var prev = current;
        current = el;
        function reveal() {
            if (el._prep) el._prep();
            panel.scrollTop = 0;          // كل مشهد كيبدا من فوق (ما نخليوش سكرول المشهد اللي قبل)
            el.classList.add('is-active');
            void el.offsetWidth;
            el.classList.add('is-show');
            if (done) done();
        }
        if (prev && prev !== el) {
            prev.classList.remove('is-show');
            setTimeout(function () { prev.classList.remove('is-active'); reveal(); }, reduced ? 0 : 420);
        } else {
            reveal();
        }
    }

    function sleep(ms) { return new Promise(function (r) { setTimeout(r, reduced ? 0 : ms); }); }

    /* القلب 🤍 فآخر الجملة كيتفصل على النص: كيتكتب النص وحدو، وبعد ثانية القلب كيبان ببطء وكينبض مرة */
    function splitHeart(text) {
        var m = /^([\s\S]*?)\s*🤍$/.exec(text);
        return m ? { body: m[1], heart: true } : { body: text, heart: false };
    }
    function addHeart(p) {
        var h = document.createElement('span');
        h.className = 'line-heart' + (p._heartShown ? ' shown' : '');
        h.textContent = '🤍';
        p._live.appendChild(h);
        p._heart = h;
    }
    function revealHeart(p) {
        if (!p || !p._heart || p._heartShown) return;
        p._heartShown = true;
        p._heart.classList.add('show');
    }

    /* سطر "كيتكتب": النص الكامل مخبي (كيحجز المكان) والنص الحي كيتكتب فوقو حرف بحرف */
    function makeLine(cls, text, plain) {
        var p = document.createElement('p');
        p.className = 'entry-line ' + (plain ? '' : 'entry-hand ') + (cls || '');
        var ghost = document.createElement('span');
        ghost.className = 'ghost';
        ghost.textContent = text;
        var live = document.createElement('span');
        live.className = 'live';
        live.setAttribute('aria-hidden', 'true');
        var node = document.createTextNode('');
        live.appendChild(node);
        p.appendChild(ghost);
        p.appendChild(live);
        applyScript(p);
        var parts = splitHeart(text);
        p._text = text;
        p._body = parts.body;
        p._ghost = ghost;
        p._live = live;
        p._node = node;
        p._typed = false;
        p._heartShown = false;
        if (parts.heart) addHeart(p);
        return p;
    }

    /* تبديل نص سطر (مثلا ملي كتبدل اللغة): الحجز كيتبدل، والنص الحي غير إلا كان تكتب */
    function setLineText(p, text) {
        if (!p) return;
        applyScript(p);
        var parts = splitHeart(text);
        p._text = text;
        p._body = parts.body;
        p._ghost.textContent = text;
        if (p._typed) p._node.nodeValue = parts.body;
        if (parts.heart && !p._heart) addHeart(p);
        if (!parts.heart && p._heart) { p._heart.parentNode.removeChild(p._heart); p._heart = null; }
    }

    var skipTyping = false;
    function introSpeed() {
        var k = textKey();
        return (k === 'ma' || k === 'fus') ? 44 : (k === 'amz' ? 48 : 34);
    }
    /* انتظار يتقطع إلا لمس المستخدمة الشاشة (باش تكمل الكتابة فورا) */
    function waitOrSkip(ms) {
        return new Promise(function (resolve) {
            if (reduced || skipTyping) return resolve();
            var t0 = Date.now();
            (function poll() {
                if (skipTyping || Date.now() - t0 >= ms) return resolve();
                setTimeout(poll, 100);
            })();
        });
    }
    function typeLine(p, speed) {
        return new Promise(function (resolve) {
            var chars = Array.from(p._body), i = 0;
            (function tick() {
                if (skipTyping || reduced || i >= chars.length) {
                    p._node.nodeValue = p._body;
                    p._typed = true;
                    return resolve();
                }
                p._node.nodeValue = chars.slice(0, ++i).join('');
                setTimeout(tick, speed || 34);
            })();
        });
    }

    // لمسة وحدة فالشاشة كتكمل الكتابة فورا
    panel.addEventListener('click', function (e) {
        // نقرة على زر (مثلا «دخلي عندي» ولا «نعم») ما كتوقفش الكتابة، وإلا المشهد الجديد كيبان كامل دفعة وحدة
        if (e.target.closest && e.target.closest('button')) return;
        skipTyping = true;
    });

    function setTourDone() { store('robaty_tour_done', '1'); }

    function go(url) {
        setTourDone();
        window.location.href = url;
    }

    function endToChat() {
        setTourDone();
        document.dispatchEvent(new Event('entry:done'));
    }

    /* ---------- مشهد التعريف ---------- */
    var introRun = 0;

    /* إلا النص طويل (مثلا الروسية) وكيخرج من الشاشة، كنصغرو النص والمسافات شوية شوية حتى تبان الأزرار السفلية.
       فاللغات اللي كتسع، ما كيتبدل والو. */
    function fitIntro(s) {
        var z = 1;
        while (panel.scrollHeight > panel.clientHeight + 1 && z > 0.7) {
            z = Math.round((z - 0.04) * 100) / 100;
            s.textBlock.style.zoom = String(z);
            s.stage.querySelector('.entry-question').style.zoom = String(z);
        }
    }

    function buildIntro() {
        var stage = document.createElement('div');
        stage.className = 'entry-stage';
        stage.id = 'sceneIntro';
        applyScript(stage);

        var k = textKey();
        if (k === 'ma' || k === 'fus' || k === 'amz') stage.classList.add('roomy');   // نص قصير: مسافات أكبر بين الجمل
        if (k === 'ru') stage.classList.add('tight');                                  // الروسية: النص طويل، مسافات أصغر باش تبان الأزرار

        var lines = [makeLine('big', tx('greet'))];
        tx('intro').forEach(function (t) { lines.push(makeLine('', t)); });
        if (k === 'ma' || k === 'fus') lines[lines.length - 1].classList.add('airy');   // فراغ أكبر بين أسطر الفقرة الأخيرة
        var textBlock = document.createElement('div');          // التحية + باقة الورود + الأسطر الثلاثة
        textBlock.className = 'entry-textblock';
        textBlock.appendChild(lines[0]);
        var flower = document.createElement('p');                // 💐 تحت التحية، كتبان بعد ثانية ونصف من كتابتها
        flower.className = 'entry-flower';
        flower.setAttribute('aria-hidden', 'true');
        var bouquet = new Image();
        bouquet.alt = '';
        bouquet.width = 420; bouquet.height = 353;               // كتحجز المكان قبل ما تتحمل الصورة (مهم لـ fitIntro)
        bouquet.onerror = function () { flower.textContent = '💐'; };   // إلا ما تلقاتش الصورة: كيرجع الإيموجي
        bouquet.src = 'roses.webp';
        var shine = document.createElement('span');              // غلاف الباقة: عليه الميلان والضوء
        shine.className = 'bouquet-shine';
        shine.appendChild(bouquet);
        flower.appendChild(shine);
        textBlock.appendChild(flower);
        for (var li = 1; li < lines.length; li++) textBlock.appendChild(lines[li]);
        stage.appendChild(textBlock);

        var bottom = document.createElement('div');             // السؤال + الأزرار: قريبين من بعضهم، تحت
        bottom.className = 'entry-bottom';
        var q = makeLine('entry-question', tx('question'));
        lines.push(q);
        bottom.appendChild(q);

        var choices = document.createElement('div');
        choices.className = 'entry-choices';
        var yes = document.createElement('button');
        yes.type = 'button'; yes.className = 'entry-yes'; yes.textContent = tx('yes');
        var skip = document.createElement('button');
        skip.type = 'button'; skip.className = 'entry-skip'; skip.textContent = tx('skip');
        choices.appendChild(yes);
        choices.appendChild(skip);
        bottom.appendChild(choices);
        stage.appendChild(bottom);
        panel.appendChild(stage);

        var introPressed = false;
        yes.addEventListener('click', function () { if (introPressed) return; introPressed = true; stopWelcome(); beatThen(yes, openMenu); });
        skip.addEventListener('click', function () { if (introPressed) return; introPressed = true; stopWelcome(); beatThen(skip, function () { go(LINKS.skip); }); });

        return { stage: stage, lines: lines, choices: choices, textBlock: textBlock, flower: flower };
    }

    function openIntro() {
        var run = ++introRun;
        var s = buildIntro();
        s.stage._prep = function () { setPanelTop(TOUR_SCALE, textKey() === 'ru' ? 0 : 10); };   // الروسية: التحية طالعة شوية   // اللوحة كتطلع غير ملي كيختفى مشهد اللغة
        skipTyping = false;
        showScene(s.stage, function () {
            fitIntro(s);
            (async function () {
                for (var i = 0; i < s.lines.length; i++) {
                    if (run !== introRun) return;
                    // التحية والسؤال: بنفس سرعة «اختاري لغتك ولهجتك المفضلة»؛ الأسطر الوسطى: سرعة التعريف
                    var spd = (i === 0 || i === s.lines.length - 1) ? LANG_TYPE_MS : introSpeed();
                    await typeLine(s.lines[i], spd);
                    // بعد التحية: ثانية ونصف ← باقة الورود 💐 ← ثانية ونصف ← يبدا باقي النص
                    if (i === 0) {
                        await waitOrSkip(1500);
                        s.flower.classList.add('show');
                        await waitOrSkip(1500);
                    } else await sleep(300);
                }
                s.choices.classList.add('show');
            })();
        });
    }

    /* ---------- مشهد "باش تبداي؟" + الأزرار الأربعة ---------- */
    function openMenu() {
        introRun++;                       // كيوقف أي كتابة باقية
        var stage = document.createElement('div');
        stage.className = 'entry-stage';
        stage.id = 'sceneMenu';
        applyScript(stage);

        var head = makeLine('big', tx('start'));
        stage.appendChild(head);

        var menu = document.createElement('div');
        menu.className = 'entry-menu';
        var menuPressed = false;
        [
            ['photos', 'photos',    function () { go(LINKS.photos); }],
            ['challenge', 'challenge', function () { go(LINKS.challenge); }],
            ['posts', 'posts',     function () { go(LINKS.posts); }],
            ['chat', 'chat',      endToChat]
        ].forEach(function (it) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'entry-menu-btn';
            var ico = document.createElement('span');
            ico.className = 'ico';
            ico.innerHTML = '<svg class="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[it[0]] + '</svg>';
            var label = document.createElement('span');
            label.textContent = tx(it[1]);
            b.appendChild(ico);
            b.appendChild(label);
            b.addEventListener('click', function () {
                if (menuPressed) return;
                menuPressed = true;
                b.classList.add('beat');                       // نبضة الزر (نفس زر «جاهزة للتحدي؟» فـ Moments)
                setTimeout(it[2], 380);                        // كنتسناو تكمل النبضة قبل الانتقال
            });
            menu.appendChild(b);
        });
        stage.appendChild(menu);

        panel.appendChild(stage);
        skipTyping = false;
        showScene(stage, function () {
            stage.style.transition = 'opacity .4s ease';
            // القائمة طالعة شوية (حتى 26px)، ولكن ما كتقربش للصورة إلا كان المحتوى كبير
            var room = stage.getBoundingClientRect().top - panel.getBoundingClientRect().top - 4;
            var lift = Math.max(0, Math.min(26, room));
            stage.style.transform = 'translateY(' + (-Math.round(lift)) + 'px)';
            typeLine(head, LANG_TYPE_MS).then(async function () {
                await waitOrSkip(1000);      // بعد ثانية: القلب كيبان ببطء وكينبض مرة
                revealHeart(head);
                await waitOrSkip(800);
                menu.classList.add('show');
            });
        });
    }

    /* ======================= الدخول من شاشة اللغة ======================= */
    var entering = false;
    enterBtn.addEventListener('click', function () {
        if (entering) return;
        entering = true;
        beatThen(enterBtn, function () {
            enterBtn.disabled = true;
            store('robaty_entry_done', '1');
            playWelcome();
            placeTop(TOUR_SCALE, 700);      // الصورة كتصغر شوية أخرى باش يتسع نص التعريف
            openIntro();
        });
    });

    /* ======================= الانتقال: الصورة + الهالة كيطلعو للفوق ======================= */
    var TOP_MARGIN = 28;
    var MOVE_MS = 1800;                 // حركة الصورة من الوسط للأعلى
    var topRect = null;

    /* كيحط المجموعة (الصورة + الاسم + الجملة + الهالة) بحجم scale. ms = مدة الحركة */
    function placeTop(scale, ms) {
        var dur = (reduced ? 0 : ms) + 'ms';
        top.style.transition = 'transform ' + dur + ' cubic-bezier(.45,.05,.2,1)';
        top.style.transform = 'translateY(' + (TOP_MARGIN - topRect.top) + 'px) scale(' + scale + ')';
        if (glow) {
            /* الهالة كتتبع مركز الصورة (121px من فوق المجموعة) */
            glow.style.transition = 'translate ' + dur + ' cubic-bezier(.45,.05,.2,1), scale ' + dur + ' cubic-bezier(.45,.05,.2,1)';
            glow.style.translate = '0 ' + Math.round(TOP_MARGIN + 121 * scale - window.innerHeight / 2) + 'px';
            glow.style.scale = String(scale);
        }
    }
    /* اللوحة كتبدا تحت المجموعة بمسافة gap */
    function setPanelTop(scale, gap) {
        panel.style.top = Math.round(TOP_MARGIN + topRect.height * scale + gap) + 'px';
    }

    /* مرحلة اللغة: كيصغر غير بـ10%. مرحلة الجولة: كيصغر أكثر باش النص يتسع */
    var LANG_SCALE = window.innerHeight < 680 ? 0.75 : 0.9;
    var TOUR_SCALE = window.innerHeight < 680 ? 0.5 : 0.6;

    /* الفراغ بين العناصر = ارتفاع زر لغة (كيتقاس من الشاشة) */
    function measureGap() {
        var b = grid.querySelector('.lang-option');
        var h = b ? Math.round(b.getBoundingClientRect().height) : 0;
        var gap = h >= 30 ? h : 44;
        panel.style.setProperty('--entry-gap', gap + 'px');
        return gap;
    }

    /* إلا الشاشة قصيرة (مثلا فتح التطبيق من متصفح فيه شريط) وعمرات اللوحة، كنقصو الفراغات (وإلا بقا، كنصغرو الصورة شوية)
       حتى يتسع كلشي بلا سكرول. كيتحسب قبل حركة الصورة باش الشاشة تبقى ثابتة. */
    function fitLangLayout(gap) {
        var scale = LANG_SCALE, g = gap;
        var had = sceneLang.classList.contains('is-active');
        if (!had) sceneLang.classList.add('is-active');
        for (var i = 0; i < 40; i++) {
            panel.style.setProperty('--entry-gap', g + 'px');
            setPanelTop(scale, g);
            var over = panel.scrollHeight - panel.clientHeight;
            if (over <= 0) break;
            if (g > 14) g = Math.max(14, g - Math.ceil(over / 3));      // 3 فراغات كيتقصو
            else if (scale > 0.6) scale = Math.round((scale - 0.02) * 100) / 100;
            else break;
        }
        if (!had) sceneLang.classList.remove('is-active');
        return { scale: scale, gap: g };
    }

    /* مشهد اللغة: العنوان ← تتمتو ← لوحة اللغات (بالتتابع بعد ما تسالي الحركة) */
    function runLangIntro() {
        skipTyping = false;
        (async function () {
            await typeLine(titleLine, LANG_TYPE_MS);
            await sleep(250);
            await typeLine(subLine, LANG_TYPE_MS);
            await waitOrSkip(1000);          // بعد ثانية: القلب كيبان ببطء وكينبض مرة
            revealHeart(subLine);
            await waitOrSkip(800);
            grid.classList.add('show');
        })();
    }

    document.addEventListener('splash:entry', function () {
        splash.removeAttribute('aria-hidden');
        refreshTexts();
        topRect = top.getBoundingClientRect();
        var gap = measureGap();
        var resume = root.classList.contains('entry-resume');

        if (resume) {
            placeTop(TOUR_SCALE, MOVE_MS);
            setPanelTop(TOUR_SCALE, 10);
        } else {
            var fit = fitLangLayout(gap);
            placeTop(fit.scale, MOVE_MS);
            setPanelTop(fit.scale, fit.gap);  // فراغ بحجم زر تحت «سفيرة التراث المغربي» (وكيتقص فالشاشات القصيرة)
        }

        splash.classList.add('entry-on');

        if (resume) {
            // رجعات للجولة بعد ما اختارات اللغة: كنقفزو لمشهد التعريف
            splash.classList.add('chosen');
            sceneLang.classList.remove('is-active', 'is-show');
            current = null;
            setTimeout(openIntro, reduced ? 0 : MOVE_MS + 150);
        } else {
            setTimeout(runLangIntro, reduced ? 0 : MOVE_MS + 150);   // الكتابة كتبدا بعد ما تسالي الحركة
        }
    }, { once: true });

    /* رجوع من صفحة أخرى (bfcache): ما نخليوش السبلاش القديم يبان بحالتو الأخيرة */
    window.addEventListener('pageshow', function (e) { if (e.persisted) window.location.reload(); });
})();
