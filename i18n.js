/* ==========================================================================
Robaty — محرك اللغات الموحّد (i18n)
كشف تلقائي + تبديل يدوي + حفظ فـ localStorage
خاصو يتحط فـ <head> أو قبل app.js فكل صفحة (index/moments/profile)
========================================================================== */

// الترتيب = ترتيب الأزرار فالإعدادات (العربية فالزر الكبير الأخير)
const SUPPORTED_LANGS = ['ru', 'en', 'fr', 'es', 'ar'];
const RTL_LANGS = ['ar'];
const LANG_STORAGE = 'robaty_lang';
/* العربية فيها نسختين: 'ma' = الدارجة المغربية (الأصل)، 'fus' = العربية الفصحى.
   كلاهما كيستعملو نفس كود اللغة 'ar' (باش ما نكسرو باقي الصفحات)، والفرق فـ:
   - القاموس: translations.ar (مغربية) / translations.ar_fus (فصحى)
   - تعليمة الذكاء الاصطناعي (app.js) */
const ARABIC_VARIANT_STORAGE = 'robaty_ar_variant';

/* لغة جواب الذكاء الاصطناعي إلا اختارتها المستخدمة من "جميع اللغات":
   الواجهة كتبقى بالإنجليزية (لأن ما عندناش ترجمة)، و Robaty كتجاوب بهاد اللغة. */
const REPLY_LANG_STORAGE = 'robaty_reply_lang';

/* كاش ترجمة الواجهة بالذكاء الاصطناعي (لكل لغة) */
const UI_TRANSLATION_PREFIX = 'robaty_ui_tr_';

/* الترجمة كتدوز عبر الـ Worker (/translate): كل لغة كتترجم مرة وحدة وكتتحفظ فالسيرفر وكتتوزع على الكل.
   ما كاينش مفتاح فالتطبيق. نفس عنوان الـ Worker ديال robaty-auth.js */
const TRANSLATE_API = 'https://robaty-api.businessdeveloper1999.workers.dev/translate';

/* ترجمة نصوص الواجهة بالذكاء الاصطناعي للغات "جميع اللغات".
   false = الواجهة كتبقى بالإنجليزية، و Robaty كتجاوب باللغة المختارة (القرار الحالي).
   true  = كتفعل الترجمة عبر الـ Worker (/translate)، خاص الـ Worker يكون فيه هاد المسار. */
const UI_AI_TRANSLATION = false;

/* قائمة "جميع اللغات" (اسم اللغة بحروفها + بالإنجليزية للبحث) */
/* الأمازيغية: دايما أول عنصر فالقائمة. label = الاسم اللي كيبان فالقائمة، و en = اسم اللغة اللي كيمشي للذكاء الاصطناعي */
/* الأمازيغية: ثلاث لهجات مغربية. دابا Robaty كتجاوب بالدارجة المغربية مكتوبة بحروف تيفيناغ
   (باش ما نخرجوش جمل أمازيغية فيها أخطاء)، وحتى تكون عندنا ترجمات موثوقة لكل لهجة. */
const AMAZIGH_AI = 'الدارجة المغربية مكتوبة بالكامل بحروف تيفيناغ (ⵜⵉⴼⵉⵏⴰⵖ): نفس كلمات ونبرة الدارجة المغربية، لكن بحروف تيفيناغ فقط، بلا أي حرف عربي أو لاتيني (الإيموجي والأرقام وعلامات الترقيم مسموحة). مثال: «مرحبا بيك عندي» تتكتب «ⵎⵔⵃⴱⴰ ⴱⵉⴽ ⵄⵏⴷⵉ». جدول التحويل: ا/أ/ء/ة=ⴰ، ب=ⴱ، ت/ث=ⵜ، ج=ⵊ، ح=ⵃ، خ=ⵅ، د/ذ=ⴷ، ر=ⵔ، ز=ⵣ، س=ⵙ، ش=ⵛ، ص=ⵚ، ض=ⴹ، ط=ⵟ، ظ=ⵥ، ع=ⵄ، غ=ⵖ، ف=ⴼ، ق=ⵇ، ك=ⴽ، ل=ⵍ، م=ⵎ، ن=ⵏ، ه=ⵀ، و=ⵓ (حرف علة) ولا ⵡ (حرف ساكن)، ي=ⵉ (حرف علة) ولا ⵢ (حرف ساكن). كتفصلي الكلمات بفراغ وكتكتبي من اليسار لليمين.';
const AMAZIGH_COMMON = { flag: '🇲🇦', uiArabic: true, ai: AMAZIGH_AI, ar: 'الأمازيغية', aliases: 'Amazigh Berber Imazighen بربر أمازيغ' };
const AMAZIGH_LANGUAGES = [
    Object.assign({ code: 'shi', native: 'ⵜⴰⵛⵍⵃⵉⵜ', en: 'Tashelhit (Souss, High Atlas)', label: 'تاشلحيت' }, AMAZIGH_COMMON,
        { aliases: AMAZIGH_COMMON.aliases + ' Tachelhit Shilha Souss Agadir Taroudant Tiznit تاشلحيت الشلحة سوس أكادير تارودانت تيزنيت الأطلس الكبير' }),
    Object.assign({ code: 'tzm', native: 'ⵜⴰⵎⴰⵣⵉⵖⵜ', en: 'Tamazight (Central Atlas)', label: 'تمازيغت' }, AMAZIGH_COMMON,
        { aliases: AMAZIGH_COMMON.aliases + ' Central Atlas Middle Atlas Khenifra Azilal Midelt Beni Mellal تمازيغت الأطلس المتوسط خنيفرة أزيلال ميدلت بني ملال' }),
    Object.assign({ code: 'rif', native: 'ⵜⴰⵔⵉⴼⵉⵜ', en: 'Tarifit (Rif)', label: 'تاريفيت' }, AMAZIGH_COMMON,
        { aliases: AMAZIGH_COMMON.aliases + ' Riffian Rif Nador Al Hoceima Berkane تاريفيت الريف الريفية الناظور الحسيمة بركان' })
];

/* اللهجات العربية: الواجهة كتبقى بالفصحى، و Robaty كتجاوب بلهجة البلد من أول رد.
   الحقل ai هو التعليمة اللي كتمشي للذكاء الاصطناعي (app.js). */
const ARABIC_DIALECTS = [
    { code: 'ar-EG', native: 'اللهجة المصرية', en: 'Egyptian Arabic', flag: '🇪🇬', dialect: true,
      ai: 'اللهجة المصرية (Egyptian Arabic): تكلمي بلهجة بنات هاد البلد بشكل طبيعي وعفوي ومن أول رد، مكتوبة بالحروف العربية، بلا فصحى متكلفة' },
    { code: 'ar-SA', native: 'اللهجة السعودية', en: 'Saudi Arabic', flag: '🇸🇦', dialect: true,
      ai: 'اللهجة السعودية الخليجية (Saudi/Gulf Arabic): تكلمي بلهجة بنات هاد البلد بشكل طبيعي وعفوي ومن أول رد، مكتوبة بالحروف العربية، بلا فصحى متكلفة' },
    { code: 'ar-AE', native: 'اللهجة الإماراتية', en: 'Emirati Arabic', flag: '🇦🇪', dialect: true,
      ai: 'اللهجة الإماراتية الخليجية (Emirati/Gulf Arabic): تكلمي بلهجة بنات هاد البلد بشكل طبيعي وعفوي ومن أول رد، مكتوبة بالحروف العربية، بلا فصحى متكلفة' },
    { code: 'ar-DZ', native: 'اللهجة الجزائرية', en: 'Algerian Arabic', flag: '🇩🇿', dialect: true,
      ai: 'اللهجة الجزائرية (Algerian Arabic / Darja): تكلمي بلهجة بنات هاد البلد بشكل طبيعي وعفوي ومن أول رد، مكتوبة بالحروف العربية، بلا فصحى متكلفة' },
    { code: 'ar-TN', native: 'اللهجة التونسية', en: 'Tunisian Arabic', flag: '🇹🇳', dialect: true,
      ai: 'اللهجة التونسية (Tunisian Arabic / Derja): تكلمي بلهجة بنات هاد البلد بشكل طبيعي وعفوي ومن أول رد، مكتوبة بالحروف العربية، بلا فصحى متكلفة' },
    { code: 'ar-LY', native: 'اللهجة الليبية', en: 'Libyan Arabic', flag: '🇱🇾', dialect: true,
      ai: 'اللهجة الليبية (Libyan Arabic): تكلمي بلهجة بنات هاد البلد بشكل طبيعي وعفوي ومن أول رد، مكتوبة بالحروف العربية، بلا فصحى متكلفة' },
    { code: 'ar-IQ', native: 'اللهجة العراقية', en: 'Iraqi Arabic', flag: '🇮🇶', dialect: true,
      ai: 'اللهجة العراقية (Iraqi Arabic): تكلمي بلهجة بنات هاد البلد بشكل طبيعي وعفوي ومن أول رد، مكتوبة بالحروف العربية، بلا فصحى متكلفة' },
    { code: 'ar-SY', native: 'اللهجة السورية', en: 'Syrian Arabic', flag: '🇸🇾', dialect: true,
      ai: 'اللهجة السورية الشامية (Syrian/Levantine Arabic): تكلمي بلهجة بنات هاد البلد بشكل طبيعي وعفوي ومن أول رد، مكتوبة بالحروف العربية، بلا فصحى متكلفة' },
    { code: 'ar-LB', native: 'اللهجة اللبنانية', en: 'Lebanese Arabic', flag: '🇱🇧', dialect: true,
      ai: 'اللهجة اللبنانية (Lebanese Arabic): تكلمي بلهجة بنات هاد البلد بشكل طبيعي وعفوي ومن أول رد، مكتوبة بالحروف العربية، بلا فصحى متكلفة' },
    { code: 'ar-JO', native: 'اللهجة الأردنية', en: 'Jordanian Arabic', flag: '🇯🇴', dialect: true,
      ai: 'اللهجة الأردنية (Jordanian Arabic): تكلمي بلهجة بنات هاد البلد بشكل طبيعي وعفوي ومن أول رد، مكتوبة بالحروف العربية، بلا فصحى متكلفة' },
    { code: 'ar-SD', native: 'اللهجة السودانية', en: 'Sudanese Arabic', flag: '🇸🇩', dialect: true,
      ai: 'اللهجة السودانية (Sudanese Arabic): تكلمي بلهجة بنات هاد البلد بشكل طبيعي وعفوي ومن أول رد، مكتوبة بالحروف العربية، بلا فصحى متكلفة' },
    { code: 'ar-YE', native: 'اللهجة اليمنية', en: 'Yemeni Arabic', flag: '🇾🇪', dialect: true,
      ai: 'اللهجة اليمنية (Yemeni Arabic): تكلمي بلهجة بنات هاد البلد بشكل طبيعي وعفوي ومن أول رد، مكتوبة بالحروف العربية، بلا فصحى متكلفة' },
    { code: 'ar-PS', native: 'اللهجة الفلسطينية', en: 'Palestinian Arabic', flag: '🇵🇸', dialect: true,
      ai: 'اللهجة الفلسطينية الشامية (Palestinian/Levantine Arabic): تكلمي بلهجة بنات هاد البلد بشكل طبيعي وعفوي ومن أول رد، مكتوبة بالحروف العربية، بلا فصحى متكلفة' }
];

const ALL_LANGUAGES = [
    { code: 'af', native: 'Afrikaans', en: 'Afrikaans', flag: '🇿🇦' },
    { code: 'sq', native: 'Shqip', en: 'Albanian', flag: '🇦🇱' },
    { code: 'am', native: 'አማርኛ', en: 'Amharic', flag: '🇪🇹' },
    { code: 'hy', native: 'Հայերեն', en: 'Armenian', flag: '🇦🇲' },
    { code: 'az', native: 'Azərbaycanca', en: 'Azerbaijani', flag: '🇦🇿' },
    { code: 'eu', native: 'Euskara', en: 'Basque', flag: '🇪🇸' },
    { code: 'be', native: 'Беларуская', en: 'Belarusian', flag: '🇧🇾' },
    { code: 'bn', native: 'বাংলা', en: 'Bengali', flag: '🇧🇩' },
    { code: 'bs', native: 'Bosanski', en: 'Bosnian', flag: '🇧🇦' },
    { code: 'bg', native: 'Български', en: 'Bulgarian', flag: '🇧🇬' },
    { code: 'my', native: 'မြန်မာ', en: 'Burmese', flag: '🇲🇲' },
    { code: 'ca', native: 'Català', en: 'Catalan', flag: '🇪🇸' },
    { code: 'zh-CN', native: '中文（简体）', en: 'Chinese (Simplified)', flag: '🇨🇳' },
    { code: 'zh-TW', native: '中文（繁體）', en: 'Chinese (Traditional)', flag: '🇹🇼' },
    { code: 'hr', native: 'Hrvatski', en: 'Croatian', flag: '🇭🇷' },
    { code: 'cs', native: 'Čeština', en: 'Czech', flag: '🇨🇿' },
    { code: 'da', native: 'Dansk', en: 'Danish', flag: '🇩🇰' },
    { code: 'nl', native: 'Nederlands', en: 'Dutch', flag: '🇳🇱' },
    { code: 'et', native: 'Eesti', en: 'Estonian', flag: '🇪🇪' },
    { code: 'fil', native: 'Filipino', en: 'Filipino', flag: '🇵🇭' },
    { code: 'fi', native: 'Suomi', en: 'Finnish', flag: '🇫🇮' },
    { code: 'gl', native: 'Galego', en: 'Galician', flag: '🇪🇸' },
    { code: 'ka', native: 'ქართული', en: 'Georgian', flag: '🇬🇪' },
    { code: 'de', native: 'Deutsch', en: 'German', flag: '🇩🇪' },
    { code: 'el', native: 'Ελληνικά', en: 'Greek', flag: '🇬🇷' },
    { code: 'gu', native: 'ગુજરાતી', en: 'Gujarati', flag: '🇮🇳' },
    { code: 'ha', native: 'Hausa', en: 'Hausa', flag: '🇳🇬' },
    { code: 'he', native: 'עברית', en: 'Hebrew', flag: '🇮🇱', rtl: true, ar: 'العبرية إسرائيل', aliases: 'Israel ישראל' },
    { code: 'hi', native: 'हिन्दी', en: 'Hindi', flag: '🇮🇳' },
    { code: 'hu', native: 'Magyar', en: 'Hungarian', flag: '🇭🇺' },
    { code: 'is', native: 'Íslenska', en: 'Icelandic', flag: '🇮🇸' },
    { code: 'id', native: 'Bahasa Indonesia', en: 'Indonesian', flag: '🇮🇩' },
    { code: 'it', native: 'Italiano', en: 'Italian', flag: '🇮🇹' },
    { code: 'ja', native: '日本語', en: 'Japanese', flag: '🇯🇵' },
    { code: 'kn', native: 'ಕನ್ನಡ', en: 'Kannada', flag: '🇮🇳' },
    { code: 'kk', native: 'Қазақша', en: 'Kazakh', flag: '🇰🇿' },
    { code: 'km', native: 'ខ្មែរ', en: 'Khmer', flag: '🇰🇭' },
    { code: 'ko', native: '한국어', en: 'Korean', flag: '🇰🇷' },
    { code: 'ku', native: 'Kurdî', en: 'Kurdish', flag: '🌍' },
    { code: 'ky', native: 'Кыргызча', en: 'Kyrgyz', flag: '🇰🇬' },
    { code: 'lo', native: 'ລາວ', en: 'Lao', flag: '🇱🇦' },
    { code: 'lv', native: 'Latviešu', en: 'Latvian', flag: '🇱🇻' },
    { code: 'lt', native: 'Lietuvių', en: 'Lithuanian', flag: '🇱🇹' },
    { code: 'mk', native: 'Македонски', en: 'Macedonian', flag: '🇲🇰' },
    { code: 'ms', native: 'Bahasa Melayu', en: 'Malay', flag: '🇲🇾' },
    { code: 'ml', native: 'മലയാളം', en: 'Malayalam', flag: '🇮🇳' },
    { code: 'mr', native: 'मराठी', en: 'Marathi', flag: '🇮🇳' },
    { code: 'mn', native: 'Монгол', en: 'Mongolian', flag: '🇲🇳' },
    { code: 'ne', native: 'नेपाली', en: 'Nepali', flag: '🇳🇵' },
    { code: 'no', native: 'Norsk', en: 'Norwegian', flag: '🇳🇴' },
    { code: 'ps', native: 'پښتو', en: 'Pashto', flag: '🇦🇫', rtl: true },
    { code: 'fa', native: 'فارسی', en: 'Persian', flag: '🇮🇷', rtl: true },
    { code: 'pl', native: 'Polski', en: 'Polish', flag: '🇵🇱' },
    { code: 'pt', native: 'Português', en: 'Portuguese', flag: '🇵🇹' },
    { code: 'pa', native: 'ਪੰਜਾਬੀ', en: 'Punjabi', flag: '🇮🇳' },
    { code: 'ro', native: 'Română', en: 'Romanian', flag: '🇷🇴' },
    { code: 'sr', native: 'Српски', en: 'Serbian', flag: '🇷🇸' },
    { code: 'si', native: 'සිංහල', en: 'Sinhala', flag: '🇱🇰' },
    { code: 'sk', native: 'Slovenčina', en: 'Slovak', flag: '🇸🇰' },
    { code: 'sl', native: 'Slovenščina', en: 'Slovenian', flag: '🇸🇮' },
    { code: 'so', native: 'Soomaali', en: 'Somali', flag: '🇸🇴' },
    { code: 'sw', native: 'Kiswahili', en: 'Swahili', flag: '🇰🇪' },
    { code: 'sv', native: 'Svenska', en: 'Swedish', flag: '🇸🇪' },
    { code: 'ta', native: 'தமிழ்', en: 'Tamil', flag: '🇮🇳' },
    { code: 'te', native: 'తెలుగు', en: 'Telugu', flag: '🇮🇳' },
    { code: 'th', native: 'ไทย', en: 'Thai', flag: '🇹🇭' },
    { code: 'tr', native: 'Türkçe', en: 'Turkish', flag: '🇹🇷' },
    { code: 'uk', native: 'Українська', en: 'Ukrainian', flag: '🇺🇦' },
    { code: 'ur', native: 'اردو', en: 'Urdu', flag: '🇵🇰', rtl: true },
    { code: 'uz', native: 'Oʻzbekcha', en: 'Uzbek', flag: '🇺🇿' },
    { code: 'vi', native: 'Tiếng Việt', en: 'Vietnamese', flag: '🇻🇳' },
    { code: 'cy', native: 'Cymraeg', en: 'Welsh', flag: '🏴󠁧󠁢󠁷󠁬󠁳󠁿' },
    { code: 'yo', native: 'Yorùbá', en: 'Yoruba', flag: '🇳🇬' },
    { code: 'zu', native: 'isiZulu', en: 'Zulu', flag: '🇿🇦' }
];

/* القائمة الكاملة كما كتبان للمستخدمة: الأمازيغية، ثم اللهجات العربية، ثم باقي اللغات */
/* ===== الدول =====
   كل دولة كتبان فالقائمة بعلمها، واختيارها كيبدل لغة التطبيق ولغة Robaty فالمحادثات
   لـ ui (الفرنسية ولا الروسية). الحقل ar = الاسم بالعربية (للبحث). */
function isoFlag(iso) {
    return String.fromCodePoint.apply(null, iso.toUpperCase().split('').map(c => 127397 + c.charCodeAt(0)));
}

/* [ISO, الاسم المحلي، بالإنجليزية، بالعربية] */
const COUNTRIES_FR = [
    ['BE', 'Belgique', 'Belgium', 'بلجيكا'],
    ['CH', 'Suisse', 'Switzerland', 'سويسرا'],
    ['LU', 'Luxembourg', 'Luxembourg', 'لوكسمبورغ'],
    ['MC', 'Monaco', 'Monaco', 'موناكو'],
    ['SN', 'Sénégal', 'Senegal', 'السنغال'],
    ['CI', 'Côte d’Ivoire', 'Ivory Coast', 'ساحل العاج'],
    ['ML', 'Mali', 'Mali', 'مالي'],
    ['BF', 'Burkina Faso', 'Burkina Faso', 'بوركينا فاسو'],
    ['NE', 'Niger', 'Niger', 'النيجر'],
    ['GN', 'Guinée', 'Guinea', 'غينيا'],
    ['BJ', 'Bénin', 'Benin', 'بنين'],
    ['TG', 'Togo', 'Togo', 'توغو'],
    ['CM', 'Cameroun', 'Cameroon', 'الكاميرون'],
    ['GA', 'Gabon', 'Gabon', 'الغابون'],
    ['CG', 'République du Congo', 'Republic of the Congo', 'جمهورية الكونغو'],
    ['CD', 'RD Congo', 'DR Congo', 'جمهورية الكونغو الديمقراطية'],
    ['CF', 'République centrafricaine', 'Central African Republic', 'جمهورية أفريقيا الوسطى'],
    ['TD', 'Tchad', 'Chad', 'تشاد'],
    ['GQ', 'Guinée équatoriale', 'Equatorial Guinea', 'غينيا الاستوائية'],
    ['MG', 'Madagascar', 'Madagascar', 'مدغشقر'],
    ['RW', 'Rwanda', 'Rwanda', 'رواندا'],
    ['BI', 'Burundi', 'Burundi', 'بوروندي'],
    ['DJ', 'Djibouti', 'Djibouti', 'جيبوتي'],
    ['KM', 'Comores', 'Comoros', 'جزر القمر'],
    ['SC', 'Seychelles', 'Seychelles', 'سيشيل'],
    ['CA', 'Canada', 'Canada', 'كندا'],
    ['HT', 'Haïti', 'Haiti', 'هايتي'],
    ['VU', 'Vanuatu', 'Vanuatu', 'فانواتو']
];

const COUNTRIES_RU = [
    ['BY', 'Беларусь', 'Belarus', 'بيلاروسيا'],
    ['KZ', 'Казахстан', 'Kazakhstan', 'كازاخستان'],
    ['KG', 'Кыргызстан', 'Kyrgyzstan', 'قيرغيزستان'],
    ['TJ', 'Таджикистан', 'Tajikistan', 'طاجيكستان'],
    ['UZ', 'Узбекистан', 'Uzbekistan', 'أوزبكستان'],
    ['LV', 'Латвия', 'Latvia', 'لاتفيا'],
    ['EE', 'Эстония', 'Estonia', 'إستونيا'],
    ['LT', 'Литва', 'Lithuania', 'ليتوانيا'],
    ['UA', 'Украина', 'Ukraine', 'أوكرانيا'],
    ['MD', 'Молдова', 'Moldova', 'مولدوفا'],
    ['AZ', 'Азербайджан', 'Azerbaijan', 'أذربيجان'],
    ['AM', 'Армения', 'Armenia', 'أرمينيا'],
    ['GE', 'Грузия', 'Georgia', 'جورجيا'],
    ['TM', 'Туркменистан', 'Turkmenistan', 'تركمانستان']
];

const COUNTRIES_ES = [
    ['MX', 'México', 'Mexico', 'المكسيك'],
    ['GT', 'Guatemala', 'Guatemala', 'غواتيمالا'],
    ['HN', 'Honduras', 'Honduras', 'هندوراس'],
    ['SV', 'El Salvador', 'El Salvador', 'السلفادور'],
    ['NI', 'Nicaragua', 'Nicaragua', 'نيكاراغوا'],
    ['CR', 'Costa Rica', 'Costa Rica', 'كوستاريكا'],
    ['PA', 'Panamá', 'Panama', 'بنما'],
    ['CU', 'Cuba', 'Cuba', 'كوبا'],
    ['DO', 'República Dominicana', 'Dominican Republic', 'جمهورية الدومينيكان'],
    ['CO', 'Colombia', 'Colombia', 'كولومبيا'],
    ['VE', 'Venezuela', 'Venezuela', 'فنزويلا'],
    ['EC', 'Ecuador', 'Ecuador', 'الإكوادور'],
    ['PE', 'Perú', 'Peru', 'بيرو'],
    ['BO', 'Bolivia', 'Bolivia', 'بوليفيا'],
    ['CL', 'Chile', 'Chile', 'تشيلي'],
    ['AR', 'Argentina', 'Argentina', 'الأرجنتين'],
    ['UY', 'Uruguay', 'Uruguay', 'أوروغواي الأوروغواي الأورغواي'],
    ['ES', 'España', 'Spain', 'إسبانيا اسبانيا'],
    ['PR', 'Puerto Rico', 'Puerto Rico', 'بورتوريكو'],
    ['PY', 'Paraguay', 'Paraguay', 'باراغواي']
];

function buildCountryEntries(rows, ui) {
    return rows.map(r => ({
        code: 'country-' + r[0], native: r[1], en: r[2], ar: r[3],
        flag: isoFlag(r[0]), ui: ui, country: true
    }));
}

/* اللغات الستة ديال التطبيق: خاصهم يبانو فالقائمة حتى هوما (للي ما ضغطاتش على الأزرار الستة).
   aliases = أسماء دول كتهضر هاد اللغة (للبحث بإسم الدولة) */
const UI_LANGUAGES = [
    { code: 'ui-ru', native: 'Русский', en: 'Russian', ar: 'الروسية', flag: '🇷🇺', ui: 'ru',
      aliases: 'Russia Россия روسيا' },
    { code: 'ui-en', native: 'English', en: 'English', ar: 'الإنجليزية', flag: '🇬🇧', ui: 'en',
      aliases: 'United Kingdom UK Britain England USA United States America Ireland Australia New Zealand بريطانيا انجلترا المملكة المتحدة الولايات المتحدة أمريكا ايرلندا أيرلندا أستراليا نيوزيلندا' },
    { code: 'ui-fr', native: 'Français', en: 'French', ar: 'الفرنسية', flag: '🇫🇷', ui: 'fr',
      aliases: 'France فرنسا' },
    { code: 'ui-es', native: 'Español', en: 'Spanish', ar: 'الإسبانية', flag: '🇪🇸', ui: 'es'},
    { code: 'ui-ma', native: 'المغربية', en: 'Moroccan Arabic (Darija)', ar: 'الدارجة المغربية', flag: '🇲🇦', ui: 'ar', variant: 'ma',
      aliases: 'Morocco Maroc Darija Moroccan المغرب' },
    { code: 'ui-ar', native: 'العربية', en: 'Arabic (Modern Standard)', ar: 'العربية الفصحى', flag: '🌍', ui: 'ar', variant: 'fus',
      aliases: 'Arabic Arabe Fusha MSA' }
];

/* لغات الدول الروسية: ما كتبانش بوحدها (باش ما تتكررش الدولة فالقائمة)، لأن الدولة كتفتح الروسية.
   اسم اللغة كيتزاد لكلمات البحث ديال الدولة: «Українська» ولا «Ukrainian» كيلقاو «Украина». */
const LANG_MERGED_INTO_COUNTRY = {
    be: 'BY', kk: 'KZ', ky: 'KG', uz: 'UZ', lv: 'LV', et: 'EE',
    lt: 'LT', uk: 'UA', az: 'AZ', hy: 'AM', ka: 'GE'
};

const COUNTRY_ENTRIES = []
    .concat(buildCountryEntries(COUNTRIES_FR, 'fr'), buildCountryEntries(COUNTRIES_RU, 'ru'),
            buildCountryEntries(COUNTRIES_ES, 'es'));

ALL_LANGUAGES.forEach(l => {
    const iso = LANG_MERGED_INTO_COUNTRY[l.code];
    const country = iso && COUNTRY_ENTRIES.find(c => c.code === 'country-' + iso);
    if (country) country.aliases = ((country.aliases || '') + ' ' + l.native + ' ' + l.en).trim();
});

/* باقي اللغات + الدول: مرتبين بالأبجدية الإنجليزية */
/* الترتيب فالقائمة: العربية، المغربية، الأمازيغية الثلاثة، اللهجات العربية كاملة،
   ثم باقي اللغات والدول (بما فيهم الروسية والإنجليزية والفرنسية والإسبانية) بالترتيب الأبجدي */
const UI_FIRST = ['ui-ar', 'ui-ma'].map(code => UI_LANGUAGES.find(l => l.code === code));
const UI_OTHERS = UI_LANGUAGES.filter(l => l.code !== 'ui-ar' && l.code !== 'ui-ma');

const OTHER_ENTRIES = ALL_LANGUAGES
    .filter(l => !LANG_MERGED_INTO_COUNTRY[l.code])
    .concat(COUNTRY_ENTRIES, UI_OTHERS)
    .sort((a, b) => a.en.localeCompare(b.en));

const LANGUAGE_LIST = UI_FIRST.concat(AMAZIGH_LANGUAGES, ARABIC_DIALECTS, OTHER_ENTRIES);

/* البحث: كيتجاهل الحروف الكبيرة والتشكيل والهمزات واللهجات اللاتينية (é = e)، وكيقلب فكل الأسماء */
function normalizeSearch(text) {
    return String(text || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f\u064B-\u065F\u0670]/g, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/[’'`\-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function matchLanguage(item, query) {
    const q = normalizeSearch(query);
    if (!q) return true;
    const hay = normalizeSearch([item.native, item.en, item.label, item.ar, item.aliases, item.code].join(' '));
    return q.split(' ').every(token => hay.indexOf(token) > -1);
}


/* الاسم ديال كل لغة بلغتها هي (ما كيتترجمش) */
const LANG_NATIVE_NAMES = {
    ar: 'المغربية',
    ar_fus: 'العربية',
    en: 'English',
    fr: 'Français',
    es: 'Español',
    ru: 'Русский'
};

/* الترجمات — كل صفحة كتزاد المفاتيح ديالها هنا مستقبلاً */
const translations = {

    ar: {
        page_title: 'Robaty - Moroccan Luxury UI',
        back_button_aria: 'رجوع',
        reset_memory_aria: 'مسح الذاكرة (مؤقت، للاختبار)',
        settings_aria: 'الإعدادات',
        tagline: '🇲🇦 مغربية و أفتخر',
        view_moments_btn: 'شوفي تصاوري ليوم',
        selected_image_alt: 'الصورة المختارة',
        remove_image_aria: 'حذف الصورة',
        message_placeholder: 'اكتبي رسالتك لـ Robaty هنا...',
        send_btn: 'إرسال',
        record_btn: 'تسجيل صوتي',
        recording_label: 'جاري التسجيل...',
        send_image_btn: 'إرسال الصور',
        settings_title: '⚙️ الإعدادات',
        language_section_title: '🌐 اللغة',
        api_key_title: '🔑 مفتاح API',
        api_key_desc: 'باش تخدمي Robaty، خاصك تدخلي مفتاح API ديالك.',
        api_key_placeholder: 'الصقي المفتاح هنا...',
        save_btn: 'حفظ',

        /* رسائل ديناميكية (app.js) */
        greeting_morning: "صباح الخير والأنوار! 🤍 كيف دايرة اليوم؟ راني هنا نسمع ليك ونرافقك فنهارك.",
        greeting_noon: "مسا الخير! 🤍 كيف داير نهارك لحد دابا؟ راني هنا نسمع ليك.",
        greeting_evening: "مسا النور! 🤍 كيف كانت جورناتك؟ راني هنا نسمع ليك ونرافقك.",
        greeting_night: "مساء الخير 🤍 مازال صاحية؟ راني هنا معاك إيلا بغيتي تهضري على شي حاجة.",
        err_overload: "راه عندها ضغط بزاف دابا، عاودي المحاولة من بعد شوية 🙏",
        err_quota: "وصلتي للحد اليومي المجاني ديال المفتاح.",
        err_request: "خطأ فالطلب",
        login_title: '🔐 سجلي الدخول باش نهضرو',
        login_desc: 'باش تهضري مع Robaty، سجلي الدخول بحساب Google ديالك. كل نهار عندك رسائل مجانية.',
        login_btn: 'المتابعة بـ Google',
        login_cancel: 'مشي دابا',
        login_error: 'ما قدرناش نسجلو الدخول. عاودي المحاولة.',
        quota_tip: 'الرسائل المجانية ديال اليوم: {n} / {total}',
        err_limit_welcome: 'سالاو ليك الرسائل المجانية ديال اليوم. غدا كتتجدد 🤍',
        err_limit_daily: 'سالاو ليك الرسائل المجانية ديال اليوم. غدا كتتجدد 🤍',
        err_capacity: 'الخدمة وصلات للحد اليومي ديالها. عاودي غدا 🙏',
        err_auth: 'خاصك تسجلي الدخول بـ Google باش نكملو.',
        err_network: 'ما كاينش الإنترنت. تأكدي من الاتصال وعاودي.',
        err_too_large: 'الملف كبير بزاف. جربي بصورة ولا تسجيل أصغر.',
        err_unknown: "مشكل غير معروف، جربي مرة أخرى.",
        err_mic: "ماقدرتش نوصل للميكروفون ديالك. تأكدي من صلاحية الميكروفون فإعدادات المتصفح وعاودي المحاولة.",
        reply_fallback: "سمحيلي، مافهمتش مزيان.. عاودي قوليها ليا بطريقة أخرى 🤍",
        confirm_reset: "واش متأكدة؟ غادي تتمسح المحادثة، الحقائق المحفوظة عليك، والذاكرة السردية، وهاد الشي ماغاديش يترجع.",
        sent_image_alt: "الصورة المرسلة",

        /* نصوص إضافية: Moments / الإعدادات / التثبيت / المشاركة */
        caption_more: "... المزيد",
        download_now_btn: "📲 حمّلي التطبيق الآن",
        color_mood_title: "🎨 أجواء الألوان",
        color_default_label: "🟤 بني/ذهبي",
        color_vivid_label: "🔵 أزرق/بنفسجي",
        color_emerald_label: "🟢 أخضر ملكي",
        color_cream_label: "🤍 كريمي فاتح",
        color_sky_label: "🩵 أزرق سماوي",
        color_blush_label: "💖 وردي أثيري",
        splash_tagline: "سفيرة التراث المغربي",
        install_title: "📲 تثبيت التطبيق",
        install_step1: "ضغطي <b style=\"color:#e5b35c;\">⋮</b> (ثلاث نقط) فوق فشريط Chrome",
        install_step2: "اختاري <b style=\"color:#e5b35c;\">\"Install app\"</b> أو <b style=\"color:#e5b35c;\">\"Add to Home screen\"</b>",
        install_step3: "أكدي التثبيت",
        share_intro: "مرحبا بيك عند روباتي شوفي تصاوري ليوم",
        share_intro_repost: "شوفو هاد اللحظة ديال Robaty 👇",
        share_whatsapp: "واتساب",
        share_copy_link: "نسخ الرابط",
        share_copied: "تم النسخ ✓",
        coming_soon: "قريبا... 🚧",

        /* التعليقات (comments.js) */
        comments_title: "💬 التعليقات",
        comments_loading: "كنحملو التعليقات...",
        comments_anonymous: "مستخدمة",
        comments_signout: "خروج",
        comments_placeholder: "اكتبي تعليق...",
        comments_signin: "سجلي الدخول بـ Google باش تكتبي تعليق",
        comments_empty: "مازال ماكاين تعليقات — كوني الأولى ✨",
        comments_load_error: "تعذر تحميل التعليقات",
        comments_banned: "التعليق فيه كلمة ممنوعة، عافاك بدليه",
        comments_too_long: "التعليق طويل بزاف (500 حرف الحد الأقصى)",
        comments_send_error: "تعذر إرسال التعليق",
        comments_no_phone: "ممنوع وضع أرقام الهواتف فالتعليقات.",
        comments_no_links: "ممنوع وضع الروابط فالتعليقات.",
        comments_no_handles: "ممنوع وضع حسابات التواصل فالتعليقات.",

        /* Moments */
        back_to_chat_aria: 'رجوع للشات',
        ad_tag: 'إعلان',
        more_aria: 'المزيد',
        like_aria: 'إعجاب',
        comment_aria: 'تعليق',
        repost_aria: 'إعادة نشر',
        share_aria: 'مشاركة',
        save_post_aria: 'حفظ',

        /* Story */
        open_story_aria: 'فتح Story ديال Robaty',
        close_story_aria: 'إغلاق',
        prev_story_aria: 'الستوري السابقة',
        next_story_aria: 'الستوري التالية',

        /* Profile */
        back_aria: 'رجوع',
        profile_tagline: '🇲🇦 أول رفيقة ذكاء اصطناعي مغربية',
        chat_with_me_btn: 'دردشي معايا',
        follow_btn: 'متابعة',
        stat_moments: 'لحظة',
        stat_followers: 'متابع',
        stat_engagement: 'تفاعل',
        profile_bio: '✨ تجمع بين أصالة التراث المغربي وتكنولوجيا المستقبل.<br>☕ محبة للثقافة، الموضة، والدردشة الدافئة.<br>📍 مراكش / المغرب 🇲🇦',
        story_kicker: 'سمعيني\nمزيان',
        story_kicker_friend: 'أ صاحبتي',
        moments_empty: 'قريبا... أول لحظة ديال Robaty 🌙',
        challenge_label: 'يوميات روباتي 👑',
        contest_invite_btn: 'جاهزة للتحدي؟ 🏆',
        moments_tab: 'اللحظات',

        /* اللغات (قائمة جميع اللغات) */
        all_languages_btn: 'جميع اللغات',
        all_languages_title: 'اختاري لغتك',
        search_language_placeholder: 'قلبي على لغة...',
        no_language_found: 'ما لقيت حتى لغة',

        /* صفحة الإعدادات */
        st_share: 'شاركي التطبيق',
        st_lang_title: '🌐 اختاري لغتك المفضلة',
        st_color_title: '🎨 اختاري لون الشاشة لي كتعجبك',
        st_c_default: '🟤 بني/ذهبي',
        st_c_emerald: '🟢 أخضر/ذهبي',
        st_c_vivid: '🔵 أزرق/ذهبي',
        st_c_blush: '💖 وردي/فاتح',
        st_c_cream: '🤍 كريمي/فاتح',
        st_c_sky: '🩵 أزرق/فاتح',
        st_c_black: '⚫ أسود/ذهبي',
        st_c_whatsapp: '💬 أبيض/كريمي',
        st_font_title: '🔠 حجم الخط',
        st_f_small: 'صغير',
        st_f_medium: 'متوسط',
        st_f_large: 'كبير',
        st_f_preview: 'هادا مثال على حجم الخط فالمحادثة ✨',
        st_notif: '🔔 التنبيهات والرسائل',
        st_soon: 'قريباً',
        st_vibration: '📳 الاهتزاز',
        st_trust: 'الشفافية والمصداقية',
        st_contact: '✉️ اتصلي بنا',
        st_contact_body: 'رأيك كيهمنا: ملاحظة، اقتراح، ولا مشكل؟ كتبي لينا وغادي نقراو رسالتك.',
        st_contact_btn: 'فتح البريد',
        st_privacy: '🔒 سياسة الخصوصية',
        st_privacy_1: 'المحادثات وما كتتذكرو روباتي عليك كيتحفظو فجهازك.',
        st_privacy_2: 'الرسائل لي كتصيفطي كتدوز عبر الخادم ديال Robaty لخدمة ذكاء اصطناعي من Google باش تولد الجواب. الخادم ما كيحفظ حتى نص من المحادثات.',
        st_privacy_3: 'تقدري تمسحي الذاكرة ديالك فأي وقت من قسم «حذف الذاكرة».',
        st_privacy_4: 'تسجيل الدخول بـ Google ضروري باش تهضري مع Robaty، وكيستعمل حتى للتعليقات والإعجاب والمتابعة. باش نطبقو الرسائل المجانية ديال كل نهار، الخادم كيحفظ غير بصمة مشفرة ديال الحساب مع عدادات اليوم، بلا اسم وبلا إيميل. التعليقات كتبان للجميع بالاسم والصورة ديال حساب Google، وكتتحيد كاملة ملي كتحذفي الحساب.',
        st_terms: '📜 شروط الاستخدام',
        st_terms_1: 'روباتي للتعارف والترفيه والثقافة، وأجوبتها من الذكاء الاصطناعي وممكن يكون فيها غلط.',
        st_terms_2: 'ما كتعوضش رأي مختص فالصحة ولا القانون ولا الفلوس.',
        st_terms_3: 'من فضلك ما تدخليش معلومات حساسة بزاف فالمحادثة.',
        st_terms_4: 'ملي كتستعملي التطبيق معناها موافقة على هاد الشروط.',
        st_about: '✨ حول روباتي',
        st_about_1: 'روباتي سفيرة رقمية ديال التراث المغربي: الأزياء والأماكن والمطبخ والثقافة.',
        st_about_2: 'هي ذكاء اصطناعي ماشي إنسانة، وممكن تغلط، تأكدي من المعلومات المهمة.',
        st_about_3: 'الصور والموسيقى ف روباتي مصنوعة بالذكاء الاصطناعي.',
        st_mem: '🗑️ حذف الذاكرة',
        st_mem_body: 'كيمسح المحادثات وكلشي لي كتعرف روباتي عليك فهاد الجهاز، وكتبدا من جديد. ما كاينش رجوع.',
        st_mem_btn: 'حذف الذاكرة',
        st_mem_confirm: 'ضغطي مرة أخرى باش تأكدي',
        st_mem_done: 'تمسحات الذاكرة ✓',
        st_account: '👤 حساب Google وتسجيل الخروج',
        st_account_body: 'الحساب كيخدم غير باش تعلقي وتديري إعجاب وتتابعي. المحادثات والذاكرة ديالك كيبقاو فجهازك، ماشي فالسحابة.',
        st_delacc: '❌ حذف حسابي وبياناتي',
        st_delacc_body: 'حذف التطبيق من الهاتف: ضغطي بزاف على الأيقونة ديالو وختاري «إزالة» ولا «إلغاء التثبيت».',
        st_acc_signin: 'تسجيل الدخول بـ Google',
        st_acc_signout: 'تسجيل الخروج',
        st_acc_signed_out: 'خرجتي من الحساب ✓',
        st_acc_fail: 'ما قدرناش نتصلو، عاودي المحاولة.',
        st_acc_offline: 'خدمة الحساب ما متاحاش دابا، تأكدي من الإنترنت.',
        st_delacc_body_in: 'غادي نحيدو التعليقات والإعجابات ديالك، والحساب ديالك، وكلشي لي فهاد الجهاز (الذاكرة والإعدادات). ما كاينش رجوع.',
        st_delacc_body_out: 'غادي نمسحو كلشي لي فهاد الجهاز: الذاكرة والإعدادات والمتابعة. ما كاينش رجوع.',
        st_delacc_btn: 'حذف حسابي وبياناتي',
        st_delacc_confirm_text: 'واش متأكدة؟ هاد العملية نهائية.',
        st_delacc_confirm_btn: 'نعم، احذفي نهائياً',
        st_delacc_cancel: 'إلغاء',
        st_delacc_working: 'كنحذفو...',
        st_delacc_done: 'تحذفات البيانات ✓',
        st_delacc_fail: 'ما تحذفاتش كلشي، عاودي المحاولة.',
        st_delacc_reauth_fail: 'ما تأكدش الدخول بـ Google، وما تحذف والو.',
        st_copied: 'تنسخ الرابط ✓',
        st_share_text: 'اكتشفي روباتي، سفيرة التراث المغربي ✨',
        ui_translating: 'كنترجمو الواجهة...',
        ui_translated: 'تترجمات الواجهة ✓',
        ui_translate_failed: 'ما قدرناش نترجمو الواجهة، بقات بالإنجليزية.',
        /* زر تحدي سفيرة التراث (Moments) */
        contest_badge: 'تحدي جديد',
        contest_aria: 'تحدي سفيرة التراث المغربي: ادخلي إلى شاشة التحديات',
        contest_s1: 'تحدي سفيرة التراث المغربي',
        contest_s2: 'الفوز بالبطاقة الذهبية',
        contest_s3: 'تحدي الطبخ المغربي',
        contest_s4: 'تحدي الأمثال المغربية',
        contest_s5: 'الثقافة الشعبية المغربية',
        contest_s6: 'سفيرة التراث المغربي',
        contest_s7: 'واش عارفا المغرب مزيان؟',
        contest_s8: 'مرحبا بك في المغرب',
        contest_s9: 'شاركي و فوزي',
        contest_s10: 'فوزي بالبطاقة الذهبية',
        contest_s11: 'المعالم والحضارة المغربية',
        contest_s12: 'وصفات طبيعية مغربية',
        contest_s13: 'التراث و عادات المغاربة',
        contest_s14: 'تحديات التمغربيت',
        contest_s15: 'المنتجات الطبيعية المغربية',
        contest_s16: 'سيدات مغربيات ناجحات',
        /* تحدي سفيرة التراث (concours.js) */
        cc_title: "تحدي سفيرة التراث",
        cc_back: "رجوع",
        cc_pts: "نقاطي",
        cc_time: "الوقت",
        cc_music: "تشغيل الموسيقى",
        cc_ready_btn: "نعم جاهزة لأبدأ",
        cc_err: "تعذّر تحميل الأسئلة. تحققي من الاتصال وأعيدي المحاولة.",
        cc_hint: "اضغطي على الزر للبدء",
        cc_next: "المرور إلى السؤال التالي",
        cc_ms1: "مبتدئة",
        cc_ms2: "مكتشفة",
        cc_ms3: "خبيرة",
        cc_ms4: "سفيرة صاعدة",
        cc_ms5: "البطاقة الذهبية",
        cc_ms_title: "محطة جديدة! 🎉",
        cc_ms_pts: "{p} نقطة",
        cc_ms_say: "مبروك! وصلتي لمحطة «{r}» 🎉 فخورة بيك!",
        cc_ms_next: "المحطة القادمة: {r} ({p} نقطة)",
        cc_step_last: "خطوة أخيرة قبل الانطلاق ✨",
        cc_name_say: "شرفيني باسمك يا صاحبتي 🤍",
        cc_name_label: "اسمك الشخصي",
        cc_enter: "الدخول إلى التحدي",
        cc_err_short: "اكتبي اسمك (حرفان على الأقل)",
        cc_err_long: "الاسم طويل شوية (20 حرفاً كحد أقصى)",
        cc_err_chars: "استعملي الحروف فقط من فضلك",
        cc_err_blocked: "هاد الاسم ما يمكنش نستعملوه، جربي اسم آخر",
        cc_welcome: "مرحبا بك في «تحدي سفيرة التراث». واش جاهزة تفوزي ببطاقة سفيرة التراث المغربي؟",
        cc_welcome_named: "مرحبا بك {n} في «تحدي سفيرة التراث». واش جاهزة تفوزي ببطاقة سفيرة التراث المغربي؟",
        cc_nice: "تشرفنا يا {n}! ",
        cc_sep: "، ",
        cc_champ_head: "🏆 أسطورة التحدي!",
        cc_right_head: "✅ الجواب صحيح!",
        cc_time_head: "⏰ انتهى الوقت · الجواب: {a}",
        cc_wrong_head: "❌ الجواب الصحيح: {a}",
        cc_x2_on: " ×2 مفعّل 🔥",
        cd_ready: ["يلا نشوفو شكون غادي تكون بطلة اليوم! 😍", "ركزي معايا مزيان، بعض الأسئلة فيها مفاجآت!", "واجدة؟ خدي نفس عميق وانطلقي بثقة!", "ما تخافيش من الغلط، المهم تتعلمي معلومة جديدة!", "ورّيني شنو عندك! التحدي بينك وبين الأسئلة!", "استعدي، كل سؤال عندو مفاجأتو! 🔥", "يلا بينا! خلي الذكاء ديالك يهضر! 👑", "أنا متحمسة بزاف، ها هو السؤال الأول! 😉"],
        cd_question: ["ها هو السؤال! شنو رأيك؟ 😉", "ركزي مزيان، الجواب يمكن يكون أقرب مما كتتصوري!", "سؤال جديد! واش عندك الجواب؟", "فكري مزيان قبل ما تختاري!", "هنا غادي نشوفو قوة الملاحظة ديالك! 🧐", "واش هادي معلومة عارفاها من قبل؟", "انتبهي للتفاصيل، فيها مفتاح الجواب!", "سؤال آخر، ورّيني شطارتك!", "هاد المرة بغيت نشوف واش غادي تفاجئيني! 😄", "ركزي معايا، ما بغيناش نضيعو نقطة سهلة! 🎯"],
        cd_correct: ["واااو! جواب صحيح! كنت عارفة أنك قدّها! 😍", "برافووو عليك! هادي نقطة مستحقة! 👏", "واعر عليك! باين المعلومات حاضرة عندك!", "جواب فالمستوى! فخورة بصاحبتي! 👑", "هي هادي! جواب صحيح وبكل ثقة! 🔥", "كتفاجئيني سؤال من بعد سؤال! 😍", "ممتاز! ذكاء وتركيز، تركيبة رابحة! 😉", "صحّ! هاد السؤال ما فلتش منك!", "أحسنتِ! النقاط كيتجمعو والحماس كيزيد!", "واش هاد المستوى غادي يبقى حتى للنهاية؟ أنا معجبة! 😄"],
        cd_streak3: ["ثلاثة صحيحة متتابعة! واعر عليك! 🔥", "هادي هي البداية اللي بغيت نشوف! 👏", "ثلاثة على التوالي! باين عليك مركزة اليوم!", "مستوى زوين بزاف! كملي بنفس الثقة!", "ثلاث مرات والجواب صحيح! راكي داخلة بقوة! 😍", "عجبني التركيز ديالك اليوم! ❤️"],
        cd_streak5: ["خمسة أجوبة صحيحة! هادشي مستوى عالي! 👑", "واااو! اليوم راكي متألقة بصح!", "خمسة على التوالي! شكون يقدر يوقفك؟ 😍", "بديت كنشك أنك حافظة الأسئلة! 😂", "تستاهلي تصفيقة كبيرة! 👏", "كملي! بغيت نشوف واش غادي توصلي للقمة! 🔥"],
        cd_champion: ["عشرة أجوبة صحيحة متتالية! أنتِ أسطورة بصح! 👑", "ما لقيتش ما نقول ليك! مستوى فوق الممتاز! 😍", "عشرة على عشرة! واش نتي خبيرة متنكرة ولا شنو؟ 😂", "دابا نتي ملكة التحدي بلا منازع!", "كنعلنها رسمياً: عندنا بطلة حقيقية هنا! 🏆", "كل هاد الأسئلة وجاوبتي عليهم؟ فخورة بيك! ❤️", "تستاهلي لقب سفيرة التراث بجدارة!", "ارفعي راسك وافتخري بنفسك! 👏👑"],
        cd_multiplier: ["×2 مازال شغال! كملي يا بطلة! 🔥", "كل جواب صحيح دابا عندو قيمة مضاعفة! 😉", "حتى النقاط ولات كتجري معاك! 😂", "مستوى استثنائي! حافظي على هاد التركيز!", "برافو! التحدي ولى أكثر إثارة! 👑"],
        cd_wrong: ["ماشي مشكل صاحبتي، المرة الجاية نجيبوها! ❤️", "أوووه! هادي فاتتك، ولكن باقي التحدي! 😉", "ما تستسلميش، السؤال الجاي فرصتك!", "المهم نتعلمو معلومة جديدة! ❤️", "ولا يهمك! باقي عندك فرص باش تورّيني شطارتك!", "هاد المرة ربحتي معلومة جديدة! 😍", "ما جاتش هادي، ولكن واثقة أنك تقدري تعوضيها!", "أوووه! هاد السؤال كان فيه شوية ديال المكر! 😂", "ابتسمي صاحبتي، المسابقة للمتعة والتعلم!", "عادي جداً! كل سؤال فرصة باش نتعلمو شي حاجة جديدة!"],
        cd_afterStreak: ["حتى الأبطال كيوقعو ليهم أخطاء! كملي بثقة! ❤️", "السلسلة وقفات، ولكن مستواك باقي زوين!", "ماشي مشكل! عجبني التركيز اللي وصلتي ليه!", "غلطة وحدة ما كتمحيش النجاح اللي حققتي!", "نعاودو نركزو ونبداو سلسلة جديدة! 😉", "ما تخليش سؤال واحد ينقص من حماسك!", "باقي عندك الفرصة ترجعي بقوة!", "أنا معاك، والطريق باقي مفتوح! ❤️"],
        cd_timeout: ["أوووه! الوقت سالى بسرعة! السؤال الجاي فرصتك!", "ما لحقتيش هاد المرة! واجدة للسؤال الجاي؟ 😉", "خاصنا شوية ديال السرعة مع التركيز!", "حتى الوقت دار لينا مفاجأة! 😂", "ماشي مشكل، التحدي مازال مستمر!", "السؤال الجاي نعطيوه حقو!", "السرعة مهمة، ولكن الأهم هو الاستمتاع!", "يلا نكملو! عندنا أسئلة زوينة!"],
    },

    /* العربية الفصحى — نفس المفاتيح ديال القاموس المغربي (ar) بالضبط */
    ar_fus: {
        page_title: 'Robaty - Moroccan Luxury UI',
        back_button_aria: 'رجوع',
        reset_memory_aria: 'مسح الذاكرة (مؤقت، للاختبار)',
        settings_aria: 'الإعدادات',
        tagline: '🇲🇦 مغربية وأفتخر',
        view_moments_btn: 'شاهدي صوري لهذا اليوم',
        selected_image_alt: 'الصورة المختارة',
        remove_image_aria: 'حذف الصورة',
        message_placeholder: 'اكتبي رسالتك إلى Robaty هنا...',
        send_btn: 'إرسال',
        record_btn: 'تسجيل صوتي',
        recording_label: 'جارٍ التسجيل...',
        send_image_btn: 'إرسال الصور',
        settings_title: '⚙️ الإعدادات',
        language_section_title: '🌐 اللغة',
        api_key_title: '🔑 مفتاح API',
        api_key_desc: 'لكي تعمل Robaty، عليكِ إدخال مفتاح API الخاص بكِ.',
        api_key_placeholder: 'الصقي المفتاح هنا...',
        save_btn: 'حفظ',

        /* رسائل ديناميكية (app.js) */
        greeting_morning: "صباح الخير والنور! 🤍 كيف حالكِ اليوم؟ أنا هنا لأستمع إليكِ وأرافقكِ طوال يومكِ.",
        greeting_noon: "طاب يومكِ! 🤍 كيف مرّ نهاركِ حتى الآن؟ أنا هنا لأستمع إليكِ.",
        greeting_evening: "مساء النور! 🤍 كيف كان يومكِ؟ أنا هنا لأستمع إليكِ وأرافقكِ.",
        greeting_night: "مساء الخير 🤍 هل ما زلتِ مستيقظة؟ أنا هنا معكِ إن أردتِ أن تتحدثي عن أي شيء.",
        err_overload: "لديها ضغط كبير الآن، أعيدي المحاولة بعد قليل 🙏",
        err_quota: "لقد بلغتِ الحد اليومي المجاني للمفتاح.",
        err_request: "خطأ في الطلب",
        login_title: '🔐 سجّلي الدخول لنتحدث',
        login_desc: 'للتحدث مع Robaty، سجّلي الدخول بحساب Google الخاص بكِ. تحصلين على رسائل مجانية كل يوم.',
        login_btn: 'المتابعة بـ Google',
        login_cancel: 'ليس الآن',
        login_error: 'تعذّر تسجيل الدخول. حاولي مرة أخرى.',
        quota_tip: 'الرسائل المجانية لليوم: {n} / {total}',
        err_limit_welcome: 'انتهت رسائلكِ المجانية لهذا اليوم. ستتجدد غداً 🤍',
        err_limit_daily: 'انتهت رسائلكِ المجانية لهذا اليوم. ستتجدد غداً 🤍',
        err_capacity: 'بلغت الخدمة حدها اليومي. أعيدي المحاولة غداً 🙏',
        err_auth: 'يجب تسجيل الدخول بحساب Google للمتابعة.',
        err_network: 'لا يوجد اتصال بالإنترنت. تأكدي من الاتصال وأعيدي المحاولة.',
        err_too_large: 'الملف كبير جداً. جرّبي صورة أو تسجيلاً أصغر.',
        err_unknown: "مشكلة غير معروفة، حاولي مرة أخرى.",
        err_mic: "لم أستطع الوصول إلى الميكروفون. تأكدي من صلاحية الميكروفون في إعدادات المتصفح ثم أعيدي المحاولة.",
        reply_fallback: "عذراً، لم أفهم جيداً.. أعيدي قولها لي بطريقة أخرى 🤍",
        confirm_reset: "هل أنتِ متأكدة؟ ستُمسح المحادثة والحقائق المحفوظة عنكِ والذاكرة السردية، ولا يمكن التراجع عن ذلك.",
        sent_image_alt: "الصورة المرسلة",

        /* نصوص إضافية: Moments / الإعدادات / التثبيت / المشاركة */
        caption_more: "... المزيد",
        download_now_btn: "📲 حمّلي التطبيق الآن",
        color_mood_title: "🎨 أجواء الألوان",
        color_default_label: "🟤 بني/ذهبي",
        color_vivid_label: "🔵 أزرق/بنفسجي",
        color_emerald_label: "🟢 أخضر ملكي",
        color_cream_label: "🤍 كريمي فاتح",
        color_sky_label: "🩵 أزرق سماوي",
        color_blush_label: "💖 وردي أثيري",
        splash_tagline: "سفيرة التراث المغربي",
        install_title: "📲 تثبيت التطبيق",
        install_step1: "اضغطي على <b style=\"color:#e5b35c;\">⋮</b> (النقاط الثلاث) أعلى شريط Chrome",
        install_step2: "اختاري <b style=\"color:#e5b35c;\">\"Install app\"</b> أو <b style=\"color:#e5b35c;\">\"Add to Home screen\"</b>",
        install_step3: "أكّدي التثبيت",
        share_intro: "مرحباً بكِ عند روباتي، شاهدي صوري لهذا اليوم",
        share_intro_repost: "شاهدوا هذه اللحظة من Robaty 👇",
        share_whatsapp: "واتساب",
        share_copy_link: "نسخ الرابط",
        share_copied: "تم النسخ ✓",
        coming_soon: "قريباً... 🚧",

        /* التعليقات (comments.js) */
        comments_title: "💬 التعليقات",
        comments_loading: "جارٍ تحميل التعليقات...",
        comments_anonymous: "مستخدمة",
        comments_signout: "خروج",
        comments_placeholder: "اكتبي تعليقاً...",
        comments_signin: "سجّلي الدخول عبر Google لتكتبي تعليقاً",
        comments_empty: "لا توجد تعليقات بعد — كوني الأولى ✨",
        comments_load_error: "تعذّر تحميل التعليقات",
        comments_banned: "التعليق يحتوي على كلمة ممنوعة، من فضلك عدّليه",
        comments_too_long: "التعليق طويل جداً (الحد الأقصى 500 حرف)",
        comments_send_error: "تعذّر إرسال التعليق",
        comments_no_phone: "يُمنع وضع أرقام الهواتف في التعليقات.",
        comments_no_links: "يُمنع وضع الروابط في التعليقات.",
        comments_no_handles: "يُمنع وضع حسابات التواصل في التعليقات.",

        /* Moments */
        back_to_chat_aria: 'العودة إلى المحادثة',
        ad_tag: 'إعلان',
        more_aria: 'المزيد',
        like_aria: 'إعجاب',
        comment_aria: 'تعليق',
        repost_aria: 'إعادة نشر',
        share_aria: 'مشاركة',
        save_post_aria: 'حفظ',

        /* Story */
        open_story_aria: 'فتح Story الخاصة بـ Robaty',
        close_story_aria: 'إغلاق',
        prev_story_aria: 'القصة السابقة',
        next_story_aria: 'القصة التالية',

        /* Profile */
        back_aria: 'رجوع',
        profile_tagline: '🇲🇦 أول رفيقة ذكاء اصطناعي مغربية',
        chat_with_me_btn: 'تحدّثي معي',
        follow_btn: 'متابعة',
        stat_moments: 'لحظة',
        stat_followers: 'متابع',
        stat_engagement: 'تفاعل',
        profile_bio: '✨ تجمع بين أصالة التراث المغربي وتكنولوجيا المستقبل.<br>☕ محبّة للثقافة والموضة والدردشة الدافئة.<br>📍 مراكش / المغرب 🇲🇦',
        story_kicker: 'أصغي إليّ\nجيداً',
        story_kicker_friend: 'يا صديقتي',
        moments_empty: 'قريباً... أول لحظة من Robaty 🌙',
        challenge_label: 'يوميات روباتي 👑',
        contest_invite_btn: 'هل أنتِ جاهزة للتحدي؟ 🏆',
        moments_tab: 'اللحظات',

        /* اللغات (قائمة جميع اللغات) */
        all_languages_btn: 'جميع اللغات',
        all_languages_title: 'اختاري لغتك',
        search_language_placeholder: 'ابحثي عن لغة...',
        no_language_found: 'لم أجد أي لغة',

        /* صفحة الإعدادات */
        st_share: 'مشاركة التطبيق',
        st_lang_title: '🌐 اختاري لغتك المفضلة',
        st_color_title: '🎨 اختاري لون الشاشة المفضّل لديكِ',
        st_c_default: '🟤 بني/ذهبي',
        st_c_emerald: '🟢 أخضر/ذهبي',
        st_c_vivid: '🔵 أزرق/ذهبي',
        st_c_blush: '💖 وردي/فاتح',
        st_c_cream: '🤍 كريمي/فاتح',
        st_c_sky: '🩵 أزرق/فاتح',
        st_c_black: '⚫ أسود/ذهبي',
        st_c_whatsapp: '💬 أبيض/كريمي',
        st_font_title: '🔠 حجم الخط',
        st_f_small: 'صغير',
        st_f_medium: 'متوسط',
        st_f_large: 'كبير',
        st_f_preview: 'هذا مثال على حجم الخط في المحادثة ✨',
        st_notif: '🔔 التنبيهات والرسائل',
        st_soon: 'قريباً',
        st_vibration: '📳 الاهتزاز',
        st_trust: 'الشفافية والمصداقية',
        st_contact: '✉️ اتصلي بنا',
        st_contact_body: 'رأيكِ يهمّنا: ملاحظة، اقتراح، أو مشكلة؟ راسلينا وسنقرأ رسالتكِ.',
        st_contact_btn: 'فتح البريد',
        st_privacy: '🔒 سياسة الخصوصية',
        st_privacy_1: 'محادثاتكِ وما تتذكره روباتي عنكِ يُحفظ على جهازكِ.',
        st_privacy_2: 'تمرّ الرسائل التي ترسلينها عبر خادم Robaty إلى خدمة ذكاء اصطناعي من Google لتوليد الرد. لا يحفظ الخادم أي نص من المحادثات.',
        st_privacy_3: 'يمكنكِ مسح ذاكرتكِ في أي وقت من قسم «حذف الذاكرة».',
        st_privacy_4: 'تسجيل الدخول بـ Google ضروري للتحدث مع Robaty، ويُستخدم أيضاً للتعليق والإعجاب والمتابعة. لتطبيق الرسائل المجانية اليومية، يحفظ الخادم فقط بصمة مشفّرة للحساب مع عدّادات اليوم، دون اسم ودون بريد إلكتروني. تظهر التعليقات للجميع باسمك وصورتك من حساب Google، وتُحذف كلها عند حذف الحساب.',
        st_terms: '📜 شروط الاستخدام',
        st_terms_1: 'روباتي للتعارف والترفيه والثقافة، وردودها من الذكاء الاصطناعي وقد تحتوي أخطاء.',
        st_terms_2: 'لا تغني عن رأي مختص في الصحة أو القانون أو المال.',
        st_terms_3: 'يرجى عدم إدخال معلومات شديدة الحساسية في المحادثة.',
        st_terms_4: 'باستعمالكِ التطبيق فأنتِ توافقين على هذه الشروط.',
        st_about: '✨ حول روباتي',
        st_about_1: 'روباتي سفيرة رقمية للتراث المغربي: الأزياء والأماكن والمطبخ والثقافة.',
        st_about_2: 'هي ذكاء اصطناعي وليست إنساناً، وقد تخطئ، فتحققي من المعلومات المهمة.',
        st_about_3: 'الصور والموسيقى في روباتي مولَّدة بالذكاء الاصطناعي.',
        st_mem: '🗑️ حذف الذاكرة',
        st_mem_body: 'يمسح المحادثات وكل ما تعرفه روباتي عنكِ على هذا الجهاز، وتبدأ من جديد. لا يمكن التراجع.',
        st_mem_btn: 'حذف الذاكرة',
        st_mem_confirm: 'اضغطي مرة أخرى للتأكيد',
        st_mem_done: 'تم حذف الذاكرة ✓',
        st_account: '👤 حساب Google وتسجيل الخروج',
        st_account_body: 'يُستخدم الحساب فقط للتعليق والإعجاب والمتابعة. تبقى محادثاتك وذاكرتك على جهازك وليس في السحابة.',
        st_delacc: '❌ حذف حسابي وبياناتي',
        st_delacc_body: 'لحذف التطبيق من هاتفك: اضغطي مطولاً على أيقونته ثم اختاري «إزالة» أو «إلغاء التثبيت».',
        st_acc_signin: 'تسجيل الدخول بـ Google',
        st_acc_signout: 'تسجيل الخروج',
        st_acc_signed_out: 'تم تسجيل الخروج ✓',
        st_acc_fail: 'تعذّر الاتصال، أعيدي المحاولة.',
        st_acc_offline: 'خدمة الحساب غير متاحة الآن، تحققي من الإنترنت.',
        st_delacc_body_in: 'سنحذف تعليقاتك وإعجاباتك وحسابك وكل ما على هذا الجهاز (الذاكرة والإعدادات). لا يمكن التراجع.',
        st_delacc_body_out: 'سنمسح كل ما على هذا الجهاز: الذاكرة والإعدادات والمتابعة. لا يمكن التراجع.',
        st_delacc_btn: 'حذف حسابي وبياناتي',
        st_delacc_confirm_text: 'هل أنتِ متأكدة؟ هذه العملية نهائية.',
        st_delacc_confirm_btn: 'نعم، احذفي نهائياً',
        st_delacc_cancel: 'إلغاء',
        st_delacc_working: 'جارٍ الحذف...',
        st_delacc_done: 'تم حذف البيانات ✓',
        st_delacc_fail: 'لم يُحذف كل شيء، أعيدي المحاولة.',
        st_delacc_reauth_fail: 'لم يتم تأكيد الدخول بـ Google، ولم يُحذف شيء.',
        st_copied: 'تم نسخ الرابط ✓',
        st_share_text: 'اكتشفي روباتي، سفيرة التراث المغربي ✨',
        ui_translating: 'جارٍ ترجمة الواجهة...',
        ui_translated: 'تمت الترجمة ✓',
        ui_translate_failed: 'تعذّرت ترجمة الواجهة، وبقيت بالإنجليزية.',
        /* زر تحدي سفيرة التراث (Moments) */
        contest_badge: 'تحدٍّ جديد',
        contest_aria: 'تحدي سفيرة التراث المغربي: ادخلي إلى شاشة التحديات',
        contest_s1: 'تحدي سفيرة التراث المغربي',
        contest_s2: 'الفوز بالبطاقة الذهبية',
        contest_s3: 'تحدي الطبخ المغربي',
        contest_s4: 'تحدي الأمثال المغربية',
        contest_s5: 'الثقافة الشعبية المغربية',
        contest_s6: 'سفيرة التراث المغربي',
        contest_s7: 'هل تعرفين المغرب جيدا؟',
        contest_s8: 'مرحبا بك في المغرب',
        contest_s9: 'شاركي و فوزي',
        contest_s10: 'فوزي بالبطاقة الذهبية',
        contest_s11: 'المعالم والحضارة المغربية',
        contest_s12: 'وصفات طبيعية مغربية',
        contest_s13: 'التراث و عادات المغاربة',
        contest_s14: 'تحديات التمغربيت',
        contest_s15: 'المنتجات الطبيعية المغربية',
        contest_s16: 'سيدات مغربيات ناجحات',
    },

    en: {
        page_title: 'Robaty - Moroccan Luxury UI',
        back_button_aria: 'Back',
        reset_memory_aria: 'Clear memory (temporary, for testing)',
        settings_aria: 'Settings',
        tagline: '🇲🇦 Proudly Moroccan',
        view_moments_btn: "See today's photos",
        selected_image_alt: 'Selected image',
        remove_image_aria: 'Remove image',
        message_placeholder: 'Write your message to Robaty here...',
        send_btn: 'Send',
        record_btn: 'Voice message',
        recording_label: 'Recording...',
        send_image_btn: 'Send photo',
        settings_title: '⚙️ Settings',
        language_section_title: '🌐 Language',
        api_key_title: '🔑 API Key',
        api_key_desc: 'To use Robaty, you need to enter your API key.',
        api_key_placeholder: 'Paste your key here...',
        save_btn: 'Save',

        /* رسائل ديناميكية (app.js) */
        greeting_morning: "Good morning, and welcome! 🤍 How's your day going? I'm here to listen and keep you company today.",
        greeting_noon: "Good afternoon! 🤍 How has your day been so far? I'm here to listen.",
        greeting_evening: "Good evening! 🤍 How was your day? I'm here to listen and keep you company.",
        greeting_night: "Good evening 🤍 Still awake? I'm here if you feel like talking about anything.",
        err_overload: "I'm a bit overloaded right now. Please try again in a moment 🙏",
        err_quota: "You've reached the daily free limit for this key.",
        err_request: "Request error",
        login_title: '🔐 Sign in to chat',
        login_desc: 'To chat with Robaty, sign in with your Google account. You get free messages every day.',
        login_btn: 'Continue with Google',
        login_cancel: 'Not now',
        login_error: 'Sign-in failed. Please try again.',
        quota_tip: 'Free messages today: {n} / {total}',
        err_limit_welcome: 'You’ve used your free messages for today. They refresh tomorrow 🤍',
        err_limit_daily: 'You’ve used your free messages for today. They refresh tomorrow 🤍',
        err_capacity: 'The service has reached its daily capacity. Please try again tomorrow 🙏',
        err_auth: 'Please sign in with Google to continue.',
        err_network: 'No internet connection. Check your connection and try again.',
        err_too_large: 'The file is too large. Try a smaller image or recording.',
        err_unknown: "Unknown problem, please try again.",
        err_mic: "I couldn't access your microphone. Please check the microphone permission in your browser settings and try again.",
        reply_fallback: "Sorry, I didn't quite get that.. could you say it another way? 🤍",
        confirm_reset: "Are you sure? This will erase the conversation, the saved facts about you and the narrative memory. This can't be undone.",
        sent_image_alt: "Sent image",

        /* نصوص إضافية: Moments / الإعدادات / التثبيت / المشاركة */
        caption_more: "... More",
        download_now_btn: "📲 Download the app now",
        color_mood_title: "🎨 Color mood",
        color_default_label: "🟤 Brown/gold",
        color_vivid_label: "🔵 Blue/Purple",
        color_emerald_label: "🟢 Royal green",
        color_cream_label: "🤍 Light cream",
        color_sky_label: "🩵 Sky blue",
        color_blush_label: "💖 Ethereal pink",
        splash_tagline: "Ambassador of Moroccan heritage",
        install_title: "📲 Install the app",
        install_step1: "Tap <b style=\"color:#e5b35c;\">⋮</b> (three dots) at the top of Chrome",
        install_step2: "Choose <b style=\"color:#e5b35c;\">\"Install app\"</b> or <b style=\"color:#e5b35c;\">\"Add to Home screen\"</b>",
        install_step3: "Confirm the installation",
        share_intro: "Welcome to Robaty, come see today's photos",
        share_intro_repost: "Check out this Robaty moment 👇",
        share_whatsapp: "WhatsApp",
        share_copy_link: "Copy link",
        share_copied: "Copied ✓",
        coming_soon: "Coming soon... 🚧",

        /* التعليقات (comments.js) */
        comments_title: "💬 Comments",
        comments_loading: "Loading comments...",
        comments_anonymous: "User",
        comments_signout: "Sign out",
        comments_placeholder: "Write a comment...",
        comments_signin: "Sign in with Google to write a comment",
        comments_empty: "No comments yet — be the first ✨",
        comments_load_error: "Could not load comments",
        comments_banned: "Your comment contains a banned word, please edit it",
        comments_too_long: "Comment too long (500 characters max)",
        comments_send_error: "Could not send the comment",
        comments_no_phone: "Phone numbers are not allowed in comments.",
        comments_no_links: "Links are not allowed in comments.",
        comments_no_handles: "Social media handles are not allowed in comments.",

        /* Moments */
        back_to_chat_aria: 'Back to chat',
        ad_tag: 'Ad',
        more_aria: 'More',
        like_aria: 'Like',
        comment_aria: 'Comment',
        repost_aria: 'Repost',
        share_aria: 'Share',
        save_post_aria: 'Save',

        /* Story */
        open_story_aria: 'Open Robaty\u2019s Story',
        close_story_aria: 'Close',
        prev_story_aria: 'Previous Story',
        next_story_aria: 'Next Story',

        /* Profile */
        back_aria: 'Back',
        profile_tagline: '🇲🇦 The first Moroccan AI companion',
        chat_with_me_btn: 'Chat with me',
        follow_btn: 'Follow',
        stat_moments: 'Moments',
        stat_followers: 'Followers',
        stat_engagement: 'Engagement',
        profile_bio: '✨ Blending the authenticity of Moroccan heritage with future technology.<br>☕ Loves culture, fashion, and warm conversation.<br>📍 Marrakech / Morocco 🇲🇦',
        story_kicker: 'Hear me\nout',
        story_kicker_friend: 'my friend',
        moments_empty: 'Coming soon… Robaty\u2019s first moment 🌙',
        challenge_label: 'Robaty\u2019s Diaries 👑',
        contest_invite_btn: 'Ready for the challenge? 🏆',
        moments_tab: 'Moments',

        /* اللغات (قائمة جميع اللغات) */
        all_languages_btn: 'All languages',
        all_languages_title: 'Choose your language',
        search_language_placeholder: 'Search a language...',
        no_language_found: 'No language found',

        /* صفحة الإعدادات */
        st_share: 'Share the app',
        st_lang_title: '🌐 Choose your preferred language',
        st_color_title: '🎨 Choose your favorite screen color',
        st_c_default: '🟤 Brown/Gold',
        st_c_emerald: '🟢 Green/Gold',
        st_c_vivid: '🔵 Blue/Gold',
        st_c_blush: '💖 Pink/Light',
        st_c_cream: '🤍 Cream/Light',
        st_c_sky: '🩵 Blue/Light',
        st_c_black: '⚫ Black/Gold',
        st_c_whatsapp: '💬 White/Cream',
        st_font_title: '🔠 Font size',
        st_f_small: 'Small',
        st_f_medium: 'Medium',
        st_f_large: 'Large',
        st_f_preview: 'This is a preview of the text size in the chat ✨',
        st_notif: '🔔 Notifications & messages',
        st_soon: 'Soon',
        st_vibration: '📳 Vibration',
        st_trust: 'Transparency & trust',
        st_contact: '✉️ Contact us',
        st_contact_body: 'Your opinion matters: a comment, a suggestion, or a problem? Write to us and we will read your message.',
        st_contact_btn: 'Open email',
        st_privacy: '🔒 Privacy policy',
        st_privacy_1: 'Your conversations and what Robaty remembers about you are stored on your device.',
        st_privacy_2: 'The messages you send go through Robaty’s server to an AI service from Google to generate the reply. The server does not store any of your conversation text.',
        st_privacy_3: 'You can clear your memory at any time from the “Delete memory” section.',
        st_privacy_4: 'Google sign-in is required to chat with Robaty, and is also used for comments, likes and following. To apply the daily free messages, the server only keeps an encrypted fingerprint of your account plus today’s counters, with no name and no email. Comments are public with the name and photo from your Google account, and are all deleted when you delete your account.',
        st_terms: '📜 Terms of use',
        st_terms_1: 'Robaty is for companionship, entertainment and culture. Her replies come from AI and may contain mistakes.',
        st_terms_2: 'She does not replace the advice of a professional in health, law or finance.',
        st_terms_3: 'Please do not share highly sensitive information in the chat.',
        st_terms_4: 'By using the app, you agree to these terms.',
        st_about: '✨ About Robaty',
        st_about_1: 'Robaty is a digital ambassador of Moroccan heritage: fashion, places, cuisine and culture.',
        st_about_2: 'She is an AI, not a human, and she can make mistakes, so please double-check important information.',
        st_about_3: 'The images and music in Robaty are generated with artificial intelligence.',
        st_mem: '🗑️ Delete memory',
        st_mem_body: 'This erases the chats and everything Robaty knows about you on this device, and she starts fresh. This cannot be undone.',
        st_mem_btn: 'Delete memory',
        st_mem_confirm: 'Tap again to confirm',
        st_mem_done: 'Memory deleted ✓',
        st_account: '👤 Google account & sign out',
        st_account_body: 'Your account is only used to comment, like and follow. Your chats and memory stay on your device, not in the cloud.',
        st_delacc: '❌ Delete my account and data',
        st_delacc_body: 'To remove the app from your phone: long-press its icon, then choose “Remove” or “Uninstall”.',
        st_acc_signin: 'Sign in with Google',
        st_acc_signout: 'Sign out',
        st_acc_signed_out: 'Signed out ✓',
        st_acc_fail: 'Connection failed, please try again.',
        st_acc_offline: 'Account service unavailable right now, check your connection.',
        st_delacc_body_in: 'This will delete your comments, likes, your account and everything on this device (memory and settings). This cannot be undone.',
        st_delacc_body_out: 'This will erase everything on this device: memory, settings and follow status. This cannot be undone.',
        st_delacc_btn: 'Delete my account and data',
        st_delacc_confirm_text: 'Are you sure? This is permanent.',
        st_delacc_confirm_btn: 'Yes, delete permanently',
        st_delacc_cancel: 'Cancel',
        st_delacc_working: 'Deleting...',
        st_delacc_done: 'Data deleted ✓',
        st_delacc_fail: 'Not everything was deleted, please try again.',
        st_delacc_reauth_fail: 'Google sign-in was not confirmed, nothing was deleted.',
        st_copied: 'Link copied ✓',
        st_share_text: 'Discover Robaty, ambassador of Moroccan heritage ✨',
        ui_translating: 'Translating the app…',
        ui_translated: 'Translation ready ✓',
        ui_translate_failed: 'Could not translate the app; it stays in English.',
        /* زر تحدي سفيرة التراث (Moments) */
        contest_badge: 'New challenge',
        contest_aria: 'Heritage Ambassador Challenge: open the challenges screen',
        contest_s1: 'Heritage Ambassador Challenge',
        contest_s2: 'Winning the Golden Card',
        contest_s3: 'Moroccan Cooking Challenge',
        contest_s4: 'Moroccan Proverbs Challenge',
        contest_s5: 'Moroccan Folk Culture',
        contest_s6: 'Moroccan Heritage Ambassador',
        contest_s7: 'How well do you know Morocco?',
        contest_s8: 'Welcome to Morocco',
        contest_s9: 'Join in and win',
        contest_s10: 'Win the Golden Card',
        contest_s11: 'Moroccan Landmarks & Civilization',
        contest_s12: 'Moroccan Natural Recipes',
        contest_s13: 'Heritage & Moroccan Customs',
        contest_s14: 'Moroccan Identity Challenges',
        contest_s15: 'Moroccan Natural Products',
        contest_s16: 'Successful Moroccan Women',
        /* تحدي سفيرة التراث (concours.js) */
        cc_title: "The Heritage Challenge",
        cc_back: "Back",
        cc_pts: "My points",
        cc_time: "Time",
        cc_music: "Play music",
        cc_ready_btn: "Yes, I'm ready to start",
        cc_err: "Couldn't load the questions. Check your connection and try again.",
        cc_hint: "Tap the button to start",
        cc_next: "Next question",
        cc_ms1: "Beginner",
        cc_ms2: "Explorer",
        cc_ms3: "Expert",
        cc_ms4: "Rising Ambassador",
        cc_ms5: "Golden Card",
        cc_ms_title: "New milestone! 🎉",
        cc_ms_pts: "{p} points",
        cc_ms_say: "Congrats! You reached “{r}” 🎉 So proud of you!",
        cc_ms_next: "Next milestone: {r} ({p} points)",
        cc_step_last: "One last step before we start ✨",
        cc_name_say: "Honor me with your name, my friend 🤍",
        cc_name_label: "Your first name",
        cc_enter: "Enter the challenge",
        cc_err_short: "Enter your name (at least 2 letters)",
        cc_err_long: "That name is a bit long (20 characters max)",
        cc_err_chars: "Please use letters only",
        cc_err_blocked: "We can't use this name, please try another",
        cc_welcome: "Welcome to “The Heritage Challenge”. Are you ready to win the Moroccan Heritage Ambassador card?",
        cc_welcome_named: "Welcome {n}, to “The Heritage Challenge”. Are you ready to win the Moroccan Heritage Ambassador card?",
        cc_nice: "Nice to meet you, {n}! ",
        cc_sep: ", ",
        cc_champ_head: "🏆 Challenge legend!",
        cc_right_head: "✅ Correct answer!",
        cc_time_head: "⏰ Time is up · Answer: {a}",
        cc_wrong_head: "❌ The correct answer: {a}",
        cc_x2_on: " ×2 activated 🔥",
        cd_ready: ["Let's see who the champion of the day will be! 😍", "Stay focused, some questions hold surprises!", "Ready? Take a deep breath and go for it with confidence!", "Don't fear mistakes — the point is to learn something new!", "Show me what you've got! It's you against the questions!", "Get ready, every question has its own surprise! 🔥", "Let's go! Let that brain of yours do the talking! 👑", "I'm so excited, here comes the first question! 😉"],
        cd_question: ["Here's the question! What do you think? 😉", "Focus — the answer might be closer than you think!", "New question! Do you know the answer?", "Think carefully before you choose!", "Let's see how sharp your eye is! 🧐", "Is this something you already knew?", "Watch the details, they hold the key to the answer!", "Another one, show me your skills!", "This time I want to see if you'll surprise me! 😄", "Stay with me, let's not waste an easy point! 🎯"],
        cd_correct: ["Woooow! Correct! I knew you could do it! 😍", "Bravo! That's a well-earned point! 👏", "Amazing! Your knowledge is clearly on point!", "Right on level! I'm proud of my friend! 👑", "That's it! Correct and with confidence! 🔥", "You keep surprising me, question after question! 😍", "Excellent! Smart and focused, a winning combo! 😉", "Yes! This one didn't get past you!", "Well done! The points keep adding up and so does the excitement!", "Will this level last until the end? I'm impressed! 😄"],
        cd_streak3: ["Three correct in a row! Amazing! 🔥", "This is the start I wanted to see! 👏", "Three in a row! You're clearly focused today!", "Such a great level! Keep going with the same confidence!", "Three times, three right answers! You're coming in strong! 😍", "I love your focus today! ❤️"],
        cd_streak5: ["Five correct answers! That's a high level! 👑", "Wow! You're really shining today!", "Five in a row! Who can stop you? 😍", "I'm starting to suspect you memorized the questions! 😂", "You deserve a big round of applause! 👏", "Keep going! I want to see if you'll reach the top! 🔥"],
        cd_champion: ["Ten correct answers in a row! You're a true legend! 👑", "I'm out of words! Beyond excellent! 😍", "Ten out of ten! Are you an expert in disguise? 😂", "Now you're the undisputed queen of the challenge!", "I officially announce: we have a real champion here! 🏆", "All these questions and you answered them all? I'm proud of you! ❤️", "You truly deserve the title of Heritage Ambassador!", "Hold your head high and be proud of yourself! 👏👑"],
        cd_multiplier: ["×2 is still on! Keep going, champion! 🔥", "Every correct answer is now worth double! 😉", "Even the points are running with you! 😂", "Exceptional level! Keep this focus!", "Bravo! The challenge just got more exciting! 👑"],
        cd_wrong: ["No worries, my friend, we'll get the next one! ❤️", "Oops! That one slipped by, but the challenge goes on! 😉", "Don't give up, the next question is your chance!", "The main thing is we learn something new! ❤️", "Never mind! You still have chances to show me your skills!", "This time you gained a new piece of knowledge! 😍", "Not this one, but I'm sure you can make up for it!", "Oops! That question had a bit of a trick! 😂", "Smile, my friend, the challenge is for fun and learning!", "Totally fine! Every question is a chance to learn something new!"],
        cd_afterStreak: ["Even champions make mistakes! Keep going with confidence! ❤️", "The streak stopped, but your level is still great!", "No problem! I loved the focus you reached!", "One mistake doesn't erase the success you achieved!", "Let's refocus and start a new streak! 😉", "Don't let one question dampen your enthusiasm!", "You still have the chance to come back strong!", "I'm with you, and the road is still open! ❤️"],
        cd_timeout: ["Oops! Time ran out fast! The next question is your chance!", "You didn't make it this time! Ready for the next one? 😉", "We need a bit of speed along with focus!", "Even time played a trick on us! 😂", "No worries, the challenge is still going!", "We'll give the next question its due!", "Speed matters, but enjoying it matters more!", "Let's keep going! We have some lovely questions!"],
    },

    fr: {
        page_title: 'Robaty - Luxe marocain',
        back_button_aria: 'Retour',
        reset_memory_aria: 'Effacer la mémoire (temporaire, pour test)',
        settings_aria: 'Paramètres',
        tagline: '🇲🇦 Fière d\u2019être marocaine',
        view_moments_btn: 'Voir mes photos du jour',
        selected_image_alt: 'Image sélectionnée',
        remove_image_aria: "Supprimer l'image",
        message_placeholder: 'Écris ton message à Robaty ici...',
        send_btn: 'Envoyer',
        record_btn: 'Message vocal',
        recording_label: 'Enregistrement...',
        send_image_btn: 'Envoyer une photo',
        settings_title: '⚙️ Paramètres',
        language_section_title: '🌐 Langue',
        api_key_title: '🔑 Clé API',
        api_key_desc: 'Pour utiliser Robaty, tu dois entrer ta clé API.',
        api_key_placeholder: 'Colle ta clé ici...',
        save_btn: 'Enregistrer',

        /* رسائل ديناميكية (app.js) */
        greeting_morning: "Bonjour et bienvenue ! 🤍 Comment se passe ta journée ? Je suis là pour t'écouter et t'accompagner.",
        greeting_noon: "Bon après-midi ! 🤍 Comment se passe ta journée jusqu'ici ? Je suis là pour t'écouter.",
        greeting_evening: "Bonsoir ! 🤍 Comment s'est passée ta journée ? Je suis là pour t'écouter et t'accompagner.",
        greeting_night: "Bonsoir 🤍 Tu ne dors pas encore ? Je suis là si tu as envie de parler.",
        err_overload: "Je suis un peu débordée en ce moment. Réessaie dans un petit moment 🙏",
        err_quota: "Tu as atteint la limite gratuite quotidienne de cette clé.",
        err_request: "Erreur de requête",
        login_title: '🔐 Connecte-toi pour discuter',
        login_desc: 'Pour discuter avec Robaty, connecte-toi avec ton compte Google. Tu as des messages gratuits chaque jour.',
        login_btn: 'Continuer avec Google',
        login_cancel: 'Pas maintenant',
        login_error: 'La connexion a échoué. Réessaie.',
        quota_tip: 'Messages gratuits aujourd’hui : {n} / {total}',
        err_limit_welcome: 'Tu as utilisé tes messages gratuits du jour. Ils se renouvellent demain 🤍',
        err_limit_daily: 'Tu as utilisé tes messages gratuits du jour. Ils se renouvellent demain 🤍',
        err_capacity: 'Le service a atteint sa capacité du jour. Réessaie demain 🙏',
        err_auth: 'Connecte-toi avec Google pour continuer.',
        err_network: 'Pas de connexion internet. Vérifie ta connexion et réessaie.',
        err_too_large: 'Le fichier est trop volumineux. Essaie avec une image ou un enregistrement plus petit.',
        err_unknown: "Problème inconnu, réessaie.",
        err_mic: "Je n'arrive pas à accéder à ton micro. Vérifie l'autorisation du micro dans les paramètres du navigateur et réessaie.",
        reply_fallback: "Désolée, je n'ai pas bien compris.. peux-tu me le redire autrement ? 🤍",
        confirm_reset: "Tu es sûre ? La conversation, les informations enregistrées sur toi et la mémoire narrative seront effacées. Cette action est irréversible.",
        sent_image_alt: "Image envoyée",

        /* نصوص إضافية: Moments / الإعدادات / التثبيت / المشاركة */
        caption_more: "... Plus",
        download_now_btn: "📲 Télécharge l'appli maintenant",
        color_mood_title: "🎨 Ambiance des couleurs",
        color_default_label: "🟤 Brun/doré",
        color_vivid_label: "🔵 Bleu/Violet",
        color_emerald_label: "🟢 Vert royal",
        color_cream_label: "🤍 Crème clair",
        color_sky_label: "🩵 Bleu ciel",
        color_blush_label: "💖 Rose éthéré",
        splash_tagline: "Ambassadrice du patrimoine marocain",
        install_title: "📲 Installer l'application",
        install_step1: "Appuie sur <b style=\"color:#e5b35c;\">⋮</b> (trois points) en haut de Chrome",
        install_step2: "Choisis <b style=\"color:#e5b35c;\">« Installer l'application »</b> ou <b style=\"color:#e5b35c;\">« Ajouter à l'écran d'accueil »</b>",
        install_step3: "Confirme l'installation",
        share_intro: "Bienvenue chez Robaty, viens voir ses photos du jour",
        share_intro_repost: "Regarde ce moment de Robaty 👇",
        share_whatsapp: "WhatsApp",
        share_copy_link: "Copier le lien",
        share_copied: "Copié ✓",
        coming_soon: "Bientôt disponible... 🚧",

        /* التعليقات (comments.js) */
        comments_title: "💬 Commentaires",
        comments_loading: "Chargement des commentaires...",
        comments_anonymous: "Utilisatrice",
        comments_signout: "Déconnexion",
        comments_placeholder: "Écris un commentaire...",
        comments_signin: "Connecte-toi avec Google pour écrire un commentaire",
        comments_empty: "Pas encore de commentaires — sois la première ✨",
        comments_load_error: "Impossible de charger les commentaires",
        comments_banned: "Ton commentaire contient un mot interdit, modifie-le",
        comments_too_long: "Commentaire trop long (500 caractères maximum)",
        comments_send_error: "Impossible d'envoyer le commentaire",
        comments_no_phone: "Les numéros de téléphone ne sont pas autorisés dans les commentaires.",
        comments_no_links: "Les liens ne sont pas autorisés dans les commentaires.",
        comments_no_handles: "Les identifiants de réseaux sociaux ne sont pas autorisés dans les commentaires.",

        /* Moments */
        back_to_chat_aria: 'Retour au chat',
        ad_tag: 'Pub',
        more_aria: 'Plus',
        like_aria: "J'aime",
        comment_aria: 'Commenter',
        repost_aria: 'Repartager',
        share_aria: 'Partager',
        save_post_aria: 'Enregistrer',

        /* Story */
        open_story_aria: 'Ouvrir la Story de Robaty',
        close_story_aria: 'Fermer',
        prev_story_aria: 'Story précédente',
        next_story_aria: 'Story suivante',

        /* Profile */
        back_aria: 'Retour',
        profile_tagline: '🇲🇦 La première compagne IA marocaine',
        chat_with_me_btn: 'Discute avec moi',
        follow_btn: 'Suivre',
        stat_moments: 'Moments',
        stat_followers: 'Abonnés',
        stat_engagement: 'Interactions',
        profile_bio: '✨ Un mélange entre l\u2019authenticité du patrimoine marocain et la technologie du futur.<br>☕ Passionnée de culture, de mode et de conversations chaleureuses.<br>📍 Marrakech / Maroc 🇲🇦',
        story_kicker: 'Écoute-moi\nbien',
        story_kicker_friend: 'mon amie',
        moments_empty: 'Bientôt… le premier moment de Robaty 🌙',
        challenge_label: 'Le journal de Robaty 👑',
        contest_invite_btn: 'Prête pour le défi ? 🏆',
        moments_tab: 'Moments',

        /* اللغات (قائمة جميع اللغات) */
        all_languages_btn: 'Toutes les langues',
        all_languages_title: 'Choisis ta langue',
        search_language_placeholder: 'Rechercher une langue...',
        no_language_found: 'Aucune langue trouvée',

        /* صفحة الإعدادات */
        st_share: 'Partager l\'app',
        st_lang_title: '🌐 Choisis ta langue préférée',
        st_color_title: '🎨 Choisis la couleur d\'écran que tu préfères',
        st_c_default: '🟤 Brun/Or',
        st_c_emerald: '🟢 Vert/Or',
        st_c_vivid: '🔵 Bleu/Or',
        st_c_blush: '💖 Rose/Clair',
        st_c_cream: '🤍 Crème/Clair',
        st_c_sky: '🩵 Bleu/Clair',
        st_c_black: '⚫ Noir/Or',
        st_c_whatsapp: '💬 Blanc/Crème',
        st_font_title: '🔠 Taille du texte',
        st_f_small: 'Petit',
        st_f_medium: 'Moyen',
        st_f_large: 'Grand',
        st_f_preview: 'Voici un aperçu de la taille du texte dans le chat ✨',
        st_notif: '🔔 Notifications et messages',
        st_soon: 'Bientôt',
        st_vibration: '📳 Vibrations',
        st_trust: 'Transparence et confiance',
        st_contact: '✉️ Nous contacter',
        st_contact_body: 'Ton avis compte : une remarque, une suggestion ou un souci ? Écris-nous, nous lirons ton message.',
        st_contact_btn: 'Ouvrir l\'e-mail',
        st_privacy: '🔒 Politique de confidentialité',
        st_privacy_1: 'Tes conversations et ce que Robaty retient de toi sont enregistrés sur ton appareil.',
        st_privacy_2: 'Les messages que tu envoies transitent par le serveur de Robaty vers un service d’IA de Google pour générer la réponse. Le serveur ne conserve aucun texte de tes conversations.',
        st_privacy_3: 'Tu peux effacer ta mémoire à tout moment dans la section « Effacer la mémoire ».',
        st_privacy_4: 'La connexion Google est nécessaire pour discuter avec Robaty, et sert aussi aux commentaires, aux j’aime et à l’abonnement. Pour appliquer les messages gratuits quotidiens, le serveur conserve uniquement une empreinte chiffrée de ton compte et les compteurs du jour, sans nom ni e-mail. Les commentaires sont publics avec le nom et la photo de ton compte Google, et tous supprimés avec ton compte.',
        st_terms: '📜 Conditions d\'utilisation',
        st_terms_1: 'Robaty est là pour la compagnie, le divertissement et la culture. Ses réponses viennent d\'une IA et peuvent contenir des erreurs.',
        st_terms_2: 'Elle ne remplace pas l\'avis d\'un professionnel de la santé, du droit ou de la finance.',
        st_terms_3: 'Merci de ne pas partager d\'informations très sensibles dans la conversation.',
        st_terms_4: 'En utilisant l\'application, tu acceptes ces conditions.',
        st_about: '✨ À propos de Robaty',
        st_about_1: 'Robaty est une ambassadrice numérique du patrimoine marocain : mode, lieux, cuisine et culture.',
        st_about_2: 'C\'est une IA, pas une humaine, et elle peut se tromper : vérifie les informations importantes.',
        st_about_3: 'Les images et la musique de Robaty sont générées par intelligence artificielle.',
        st_mem: '🗑️ Effacer la mémoire',
        st_mem_body: 'Cela efface les conversations et tout ce que Robaty sait de toi sur cet appareil, et elle repart de zéro. Action irréversible.',
        st_mem_btn: 'Effacer la mémoire',
        st_mem_confirm: 'Appuie encore pour confirmer',
        st_mem_done: 'Mémoire effacée ✓',
        st_account: '👤 Compte Google et déconnexion',
        st_account_body: 'Le compte sert uniquement à commenter, aimer et suivre. Tes conversations et ta mémoire restent sur ton appareil, pas dans le cloud.',
        st_delacc: '❌ Supprimer mon compte et mes données',
        st_delacc_body: 'Pour retirer l’app de ton téléphone : appuie longuement sur son icône puis choisis « Supprimer » ou « Désinstaller ».',
        st_acc_signin: 'Se connecter avec Google',
        st_acc_signout: 'Se déconnecter',
        st_acc_signed_out: 'Déconnexion effectuée ✓',
        st_acc_fail: 'Connexion impossible, réessaie.',
        st_acc_offline: 'Service de compte indisponible, vérifie ta connexion.',
        st_delacc_body_in: 'Cela supprimera tes commentaires, tes j’aime, ton compte et tout ce qui est sur cet appareil (mémoire et réglages). Irréversible.',
        st_delacc_body_out: 'Cela effacera tout ce qui est sur cet appareil : mémoire, réglages et abonnement. Irréversible.',
        st_delacc_btn: 'Supprimer mon compte et mes données',
        st_delacc_confirm_text: 'Tu confirmes ? C’est définitif.',
        st_delacc_confirm_btn: 'Oui, supprimer définitivement',
        st_delacc_cancel: 'Annuler',
        st_delacc_working: 'Suppression…',
        st_delacc_done: 'Données supprimées ✓',
        st_delacc_fail: 'Tout n’a pas été supprimé, réessaie.',
        st_delacc_reauth_fail: 'La connexion Google n’a pas été confirmée, rien n’a été supprimé.',
        st_copied: 'Lien copié ✓',
        st_share_text: 'Découvre Robaty, ambassadrice du patrimoine marocain ✨',
        ui_translating: 'Traduction de l\'app en cours…',
        ui_translated: 'Traduction terminée ✓',
        ui_translate_failed: 'Impossible de traduire l\'app ; elle reste en anglais.',
        /* زر تحدي سفيرة التراث (Moments) */
        contest_badge: 'Nouveau défi',
        contest_aria: 'Défi Ambassadrice du Patrimoine : ouvre l’écran des défis',
        contest_s1: 'Défi Ambassadrice du Patrimoine',
        contest_s2: 'Remporter la carte dorée',
        contest_s3: 'Défi cuisine marocaine',
        contest_s4: 'Défi proverbes marocains',
        contest_s5: 'Culture populaire marocaine',
        contest_s6: 'Ambassadrice du patrimoine',
        contest_s7: 'Tu connais bien le Maroc ?',
        contest_s8: 'Bienvenue au Maroc',
        contest_s9: 'Participe et gagne',
        contest_s10: 'Gagne la carte dorée',
        contest_s11: 'Monuments et civilisation du Maroc',
        contest_s12: 'Recettes naturelles marocaines',
        contest_s13: 'Patrimoine et coutumes marocaines',
        contest_s14: 'Défis de la marocanité',
        contest_s15: 'Produits naturels marocains',
        contest_s16: 'Marocaines qui réussissent',
        /* تحدي سفيرة التراث (concours.js) */
        cc_title: "Le défi du patrimoine",
        cc_back: "Retour",
        cc_pts: "Mes points",
        cc_time: "Temps",
        cc_music: "Lancer la musique",
        cc_ready_btn: "Oui, je suis prête à commencer",
        cc_err: "Impossible de charger les questions. Vérifie ta connexion et réessaie.",
        cc_hint: "Appuie sur le bouton pour commencer",
        cc_next: "Passer à la question suivante",
        cc_ms1: "Débutante",
        cc_ms2: "Exploratrice",
        cc_ms3: "Experte",
        cc_ms4: "Ambassadrice montante",
        cc_ms5: "Carte dorée",
        cc_ms_title: "Nouvelle étape ! 🎉",
        cc_ms_pts: "{p} points",
        cc_ms_say: "Bravo ! Tu as atteint « {r} » 🎉 Je suis fière de toi !",
        cc_ms_next: "Prochaine étape : {r} ({p} points)",
        cc_step_last: "Dernière étape avant le départ ✨",
        cc_name_say: "Fais-moi l’honneur de me dire ton prénom, mon amie 🤍",
        cc_name_label: "Ton prénom",
        cc_enter: "Entrer dans le défi",
        cc_err_short: "Écris ton prénom (2 lettres minimum)",
        cc_err_long: "Ce prénom est un peu long (20 caractères maximum)",
        cc_err_chars: "Utilise uniquement des lettres, s’il te plaît",
        cc_err_blocked: "Ce prénom ne peut pas être utilisé, essaie-en un autre",
        cc_welcome: "Bienvenue dans « Le défi du patrimoine ». Es-tu prête à gagner la carte d’Ambassadrice du Patrimoine marocain ?",
        cc_welcome_named: "Bienvenue {n} dans « Le défi du patrimoine ». Es-tu prête à gagner la carte d’Ambassadrice du Patrimoine marocain ?",
        cc_nice: "Enchantée, {n} ! ",
        cc_sep: ", ",
        cc_champ_head: "🏆 Légende du défi !",
        cc_right_head: "✅ Bonne réponse !",
        cc_time_head: "⏰ Temps écoulé · Réponse : {a}",
        cc_wrong_head: "❌ La bonne réponse : {a}",
        cc_x2_on: " ×2 activé 🔥",
        cd_ready: ["Voyons qui sera la championne du jour ! 😍", "Reste bien concentrée avec moi, certaines questions réservent des surprises !", "Prête ? Respire un grand coup et fonce en toute confiance !", "N’aie pas peur de te tromper, l’essentiel c’est d’apprendre quelque chose de nouveau !", "Montre-moi ce que tu as ! C’est toi contre les questions !", "Prépare-toi, chaque question a sa propre surprise ! 🔥", "Allez, c’est parti ! Laisse parler ton intelligence ! 👑", "Je suis super enthousiaste, voici la première question ! 😉"],
        cd_question: ["Voici la question ! Qu’en penses-tu ? 😉", "Concentre-toi bien, la réponse est peut-être plus proche que tu ne le crois !", "Nouvelle question ! As-tu la réponse ?", "Réfléchis bien avant de choisir !", "Voyons si tu as l’œil ! 🧐", "Est-ce une information que tu connaissais déjà ?", "Fais attention aux détails, ils cachent la clé de la réponse !", "Encore une, montre-moi ta vivacité !", "Cette fois, je veux voir si tu vas me surprendre ! 😄", "Reste avec moi, on ne va pas laisser filer un point facile ! 🎯"],
        cd_correct: ["Waouh ! Bonne réponse ! Je savais que tu en étais capable ! 😍", "Bravo à toi ! Voilà un point bien mérité ! 👏", "Génial ! On voit que tu maîtrises le sujet !", "À la hauteur ! Je suis fière de mon amie ! 👑", "Voilà ! Bonne réponse et en toute confiance ! 🔥", "Tu me surprends, question après question ! 😍", "Excellent ! Intelligence et concentration, une recette gagnante ! 😉", "Oui ! Celle-là ne t’a pas échappé !", "Bravo ! Les points s’accumulent et l’enthousiasme aussi !", "Ce niveau va-t-il durer jusqu’au bout ? Je suis impressionnée ! 😄"],
        cd_streak3: ["Trois bonnes réponses d’affilée ! Génial ! 🔥", "Voilà le début que je voulais voir ! 👏", "Trois à la suite ! On sent que tu es concentrée aujourd’hui !", "Très beau niveau ! Continue avec la même confiance !", "Trois fois, trois bonnes réponses ! Tu entres dans la partie avec force ! 😍", "J’adore ta concentration aujourd’hui ! ❤️"],
        cd_streak5: ["Cinq bonnes réponses ! Quel niveau ! 👑", "Waouh ! Aujourd’hui tu brilles vraiment !", "Cinq de suite ! Qui peut t’arrêter ? 😍", "Je commence à soupçonner que tu connais les questions par cœur ! 😂", "Tu mérites de gros applaudissements ! 👏", "Continue ! Je veux voir si tu vas atteindre le sommet ! 🔥"],
        cd_champion: ["Dix bonnes réponses d’affilée ! Tu es une vraie légende ! 👑", "Je n’ai plus de mots ! Bien au-delà de l’excellent ! 😍", "Dix sur dix ! Tu es une experte déguisée ou quoi ? 😂", "Maintenant, tu es la reine incontestée du défi !", "Je l’annonce officiellement : nous avons une vraie championne ici ! 🏆", "Toutes ces questions et tu as tout trouvé ? Je suis fière de toi ! ❤️", "Tu mérites vraiment le titre d’Ambassadrice du Patrimoine !", "Relève la tête et sois fière de toi ! 👏👑"],
        cd_multiplier: ["Le ×2 est toujours actif ! Continue, championne ! 🔥", "Chaque bonne réponse vaut maintenant le double ! 😉", "Même les points courent avec toi ! 😂", "Niveau exceptionnel ! Garde cette concentration !", "Bravo ! Le défi devient encore plus palpitant ! 👑"],
        cd_wrong: ["Pas grave, mon amie, on aura la prochaine ! ❤️", "Oups ! Celle-là t’a échappé, mais le défi continue ! 😉", "Ne baisse pas les bras, la prochaine question est ta chance !", "L’essentiel, c’est d’apprendre quelque chose de nouveau ! ❤️", "Ne t’inquiète pas ! Il te reste des occasions de me montrer ce que tu vaux !", "Cette fois, tu as gagné une nouvelle information ! 😍", "Pas celle-ci, mais je suis sûre que tu peux te rattraper !", "Oups ! Cette question avait un petit piège ! 😂", "Souris, mon amie, le défi est fait pour le plaisir et l’apprentissage !", "Tout à fait normal ! Chaque question est une occasion d’apprendre quelque chose !"],
        cd_afterStreak: ["Même les championnes se trompent ! Continue en toute confiance ! ❤️", "La série s’est arrêtée, mais ton niveau reste excellent !", "Pas grave ! J’ai adoré la concentration que tu as atteinte !", "Une seule erreur n’efface pas la réussite que tu as obtenue !", "On se reconcentre et on lance une nouvelle série ! 😉", "Ne laisse pas une seule question freiner ton enthousiasme !", "Tu as encore la possibilité de revenir en force !", "Je suis avec toi, et la route est toujours ouverte ! ❤️"],
        cd_timeout: ["Oups ! Le temps a filé ! La prochaine question est ta chance !", "Tu n’as pas eu le temps cette fois ! Prête pour la suivante ? 😉", "Il nous faut un peu de rapidité en plus de la concentration !", "Même le temps nous a fait une surprise ! 😂", "Pas grave, le défi continue !", "On rendra à la prochaine question ce qui lui est dû !", "La rapidité compte, mais le plus important est de s’amuser !", "Allez, on continue ! Nous avons de belles questions !"],
    },

    es: {
        page_title: 'Robaty - Lujo marroquí',
        back_button_aria: 'Atrás',
        reset_memory_aria: 'Borrar memoria (temporal, para pruebas)',
        settings_aria: 'Ajustes',
        tagline: '🇲🇦 Orgullosamente marroquí',
        view_moments_btn: 'Ver mis fotos de hoy',
        selected_image_alt: 'Imagen seleccionada',
        remove_image_aria: 'Eliminar imagen',
        message_placeholder: 'Escribe tu mensaje a Robaty aquí...',
        send_btn: 'Enviar',
        record_btn: 'Mensaje de voz',
        recording_label: 'Grabando...',
        send_image_btn: 'Enviar foto',
        settings_title: '⚙️ Ajustes',
        language_section_title: '🌐 Idioma',
        api_key_title: '🔑 Clave API',
        api_key_desc: 'Para usar Robaty, necesitas introducir tu clave API.',
        api_key_placeholder: 'Pega tu clave aquí...',
        save_btn: 'Guardar',

        /* رسائل ديناميكية (app.js) */
        greeting_morning: "¡Buenos días y bienvenida! 🤍 ¿Cómo va tu día? Estoy aquí para escucharte y acompañarte.",
        greeting_noon: "¡Hola! 🤍 ¿Cómo va tu día hasta ahora? Estoy aquí para escucharte.",
        greeting_evening: "¡Buenas tardes! 🤍 ¿Cómo fue tu día? Estoy aquí para escucharte y acompañarte.",
        greeting_night: "Buenas noches 🤍 ¿Todavía despierta? Estoy aquí por si quieres charlar.",
        err_overload: "Ahora mismo estoy un poco saturada. Inténtalo de nuevo en un momento 🙏",
        err_quota: "Has alcanzado el límite gratuito diario de esta clave.",
        err_request: "Error en la solicitud",
        login_title: '🔐 Inicia sesión para chatear',
        login_desc: 'Para chatear con Robaty, inicia sesión con tu cuenta de Google. Tienes mensajes gratis cada día.',
        login_btn: 'Continuar con Google',
        login_cancel: 'Ahora no',
        login_error: 'No se pudo iniciar sesión. Inténtalo de nuevo.',
        quota_tip: 'Mensajes gratis de hoy: {n} / {total}',
        err_limit_welcome: 'Has usado tus mensajes gratis de hoy. Se renuevan mañana 🤍',
        err_limit_daily: 'Has usado tus mensajes gratis de hoy. Se renuevan mañana 🤍',
        err_capacity: 'El servicio ha alcanzado su capacidad diaria. Inténtalo mañana 🙏',
        err_auth: 'Inicia sesión con Google para continuar.',
        err_network: 'Sin conexión a internet. Revisa tu conexión e inténtalo de nuevo.',
        err_too_large: 'El archivo es demasiado grande. Prueba con una imagen o grabación más pequeña.',
        err_unknown: "Problema desconocido, inténtalo de nuevo.",
        err_mic: "No pude acceder a tu micrófono. Revisa el permiso del micrófono en los ajustes del navegador e inténtalo de nuevo.",
        reply_fallback: "Perdona, no te entendí bien.. ¿puedes decírmelo de otra forma? 🤍",
        confirm_reset: "¿Estás segura? Se borrarán la conversación, los datos guardados sobre ti y la memoria narrativa. No se puede deshacer.",
        sent_image_alt: "Imagen enviada",

        /* نصوص إضافية: Moments / الإعدادات / التثبيت / المشاركة */
        caption_more: "... Más",
        download_now_btn: "📲 Descarga la app ahora",
        color_mood_title: "🎨 Ambiente de color",
        color_default_label: "🟤 Marrón/dorado",
        color_vivid_label: "🔵 Azul/Morado",
        color_emerald_label: "🟢 Verde real",
        color_cream_label: "🤍 Crema claro",
        color_sky_label: "🩵 Azul cielo",
        color_blush_label: "💖 Rosa etéreo",
        splash_tagline: "Embajadora del patrimonio marroquí",
        install_title: "📲 Instalar la aplicación",
        install_step1: "Toca <b style=\"color:#e5b35c;\">⋮</b> (tres puntos) en la parte superior de Chrome",
        install_step2: "Elige <b style=\"color:#e5b35c;\">«Instalar aplicación»</b> o <b style=\"color:#e5b35c;\">«Añadir a la pantalla de inicio»</b>",
        install_step3: "Confirma la instalación",
        share_intro: "Bienvenida a Robaty, mira sus fotos de hoy",
        share_intro_repost: "Mira este momento de Robaty 👇",
        share_whatsapp: "WhatsApp",
        share_copy_link: "Copiar enlace",
        share_copied: "Copiado ✓",
        coming_soon: "Próximamente... 🚧",

        /* التعليقات (comments.js) */
        comments_title: "💬 Comentarios",
        comments_loading: "Cargando comentarios...",
        comments_anonymous: "Usuaria",
        comments_signout: "Salir",
        comments_placeholder: "Escribe un comentario...",
        comments_signin: "Inicia sesión con Google para escribir un comentario",
        comments_empty: "Aún no hay comentarios — sé la primera ✨",
        comments_load_error: "No se pudieron cargar los comentarios",
        comments_banned: "Tu comentario contiene una palabra prohibida, por favor cámbialo",
        comments_too_long: "Comentario demasiado largo (máximo 500 caracteres)",
        comments_send_error: "No se pudo enviar el comentario",
        comments_no_phone: "No se permiten números de teléfono en los comentarios.",
        comments_no_links: "No se permiten enlaces en los comentarios.",
        comments_no_handles: "No se permiten cuentas de redes sociales en los comentarios.",

        /* Moments */
        back_to_chat_aria: 'Volver al chat',
        ad_tag: 'Anuncio',
        more_aria: 'Más',
        like_aria: 'Me gusta',
        comment_aria: 'Comentar',
        repost_aria: 'Republicar',
        share_aria: 'Compartir',
        save_post_aria: 'Guardar',

        /* Story */
        open_story_aria: 'Abrir la Story de Robaty',
        close_story_aria: 'Cerrar',
        prev_story_aria: 'Story anterior',
        next_story_aria: 'Story siguiente',

        /* Profile */
        back_aria: 'Atrás',
        profile_tagline: '🇲🇦 La primera compañera de IA marroquí',
        chat_with_me_btn: 'Chatea conmigo',
        follow_btn: 'Seguir',
        stat_moments: 'Momentos',
        stat_followers: 'Seguidores',
        stat_engagement: 'Interacción',
        profile_bio: '✨ Une la autenticidad del patrimonio marroquí con la tecnología del futuro.<br>☕ Amante de la cultura, la moda y las charlas cálidas.<br>📍 Marrakech / Marruecos 🇲🇦',
        story_kicker: 'Escúchame\nbien',
        story_kicker_friend: 'amiga mía',
        moments_empty: 'Pronto… el primer momento de Robaty 🌙',
        challenge_label: 'El diario de Robaty 👑',
        contest_invite_btn: '¿Lista para el reto? 🏆',
        moments_tab: 'Momentos',

        /* اللغات (قائمة جميع اللغات) */
        all_languages_btn: 'Todos los idiomas',
        all_languages_title: 'Elige tu idioma',
        search_language_placeholder: 'Buscar un idioma...',
        no_language_found: 'No se encontró ningún idioma',

        /* صفحة الإعدادات */
        st_share: 'Compartir la app',
        st_lang_title: '🌐 Elige tu idioma preferido',
        st_color_title: '🎨 Elige el color de pantalla que más te guste',
        st_c_default: '🟤 Marrón/Dorado',
        st_c_emerald: '🟢 Verde/Dorado',
        st_c_vivid: '🔵 Azul/Dorado',
        st_c_blush: '💖 Rosa/Claro',
        st_c_cream: '🤍 Crema/Claro',
        st_c_sky: '🩵 Azul/Claro',
        st_c_black: '⚫ Negro/Dorado',
        st_c_whatsapp: '💬 Blanco/Crema',
        st_font_title: '🔠 Tamaño de letra',
        st_f_small: 'Pequeño',
        st_f_medium: 'Mediano',
        st_f_large: 'Grande',
        st_f_preview: 'Esta es una vista previa del tamaño de letra en el chat ✨',
        st_notif: '🔔 Notificaciones y mensajes',
        st_soon: 'Pronto',
        st_vibration: '📳 Vibración',
        st_trust: 'Transparencia y confianza',
        st_contact: '✉️ Contáctanos',
        st_contact_body: 'Tu opinión nos importa: ¿un comentario, una sugerencia o un problema? Escríbenos y leeremos tu mensaje.',
        st_contact_btn: 'Abrir correo',
        st_privacy: '🔒 Política de privacidad',
        st_privacy_1: 'Tus conversaciones y lo que Robaty recuerda de ti se guardan en tu dispositivo.',
        st_privacy_2: 'Los mensajes que envías pasan por el servidor de Robaty hacia un servicio de IA de Google para generar la respuesta. El servidor no guarda ningún texto de tus conversaciones.',
        st_privacy_3: 'Puedes borrar tu memoria en cualquier momento desde la sección «Borrar memoria».',
        st_privacy_4: 'El inicio de sesión con Google es necesario para chatear con Robaty, y también sirve para comentarios, me gusta y seguimiento. Para aplicar los mensajes gratis diarios, el servidor solo guarda una huella cifrada de tu cuenta y los contadores del día, sin nombre ni correo. Los comentarios son públicos con el nombre y la foto de tu cuenta de Google, y se borran todos al eliminar tu cuenta.',
        st_terms: '📜 Términos de uso',
        st_terms_1: 'Robaty es para compañía, entretenimiento y cultura. Sus respuestas provienen de una IA y pueden contener errores.',
        st_terms_2: 'No sustituye el consejo de un profesional de la salud, el derecho o las finanzas.',
        st_terms_3: 'Por favor, no compartas información muy sensible en el chat.',
        st_terms_4: 'Al usar la aplicación, aceptas estos términos.',
        st_about: '✨ Acerca de Robaty',
        st_about_1: 'Robaty es una embajadora digital del patrimonio marroquí: moda, lugares, cocina y cultura.',
        st_about_2: 'Es una IA, no una persona, y puede equivocarse: verifica la información importante.',
        st_about_3: 'Las imágenes y la música de Robaty están generadas con inteligencia artificial.',
        st_mem: '🗑️ Borrar memoria',
        st_mem_body: 'Esto borra los chats y todo lo que Robaty sabe de ti en este dispositivo, y empieza de cero. No se puede deshacer.',
        st_mem_btn: 'Borrar memoria',
        st_mem_confirm: 'Toca de nuevo para confirmar',
        st_mem_done: 'Memoria borrada ✓',
        st_account: '👤 Cuenta de Google y cerrar sesión',
        st_account_body: 'La cuenta solo sirve para comentar, dar me gusta y seguir. Tus conversaciones y tu memoria se quedan en tu dispositivo, no en la nube.',
        st_delacc: '❌ Eliminar mi cuenta y mis datos',
        st_delacc_body: 'Para quitar la app del teléfono: mantén pulsado su icono y elige «Quitar» o «Desinstalar».',
        st_acc_signin: 'Iniciar sesión con Google',
        st_acc_signout: 'Cerrar sesión',
        st_acc_signed_out: 'Sesión cerrada ✓',
        st_acc_fail: 'Sin conexión, inténtalo de nuevo.',
        st_acc_offline: 'El servicio de cuenta no está disponible ahora, revisa tu conexión.',
        st_delacc_body_in: 'Se borrarán tus comentarios, tus me gusta, tu cuenta y todo lo de este dispositivo (memoria y ajustes). No se puede deshacer.',
        st_delacc_body_out: 'Se borrará todo lo de este dispositivo: memoria, ajustes y seguimiento. No se puede deshacer.',
        st_delacc_btn: 'Eliminar mi cuenta y mis datos',
        st_delacc_confirm_text: '¿Seguro? Es definitivo.',
        st_delacc_confirm_btn: 'Sí, eliminar para siempre',
        st_delacc_cancel: 'Cancelar',
        st_delacc_working: 'Eliminando…',
        st_delacc_done: 'Datos eliminados ✓',
        st_delacc_fail: 'No se borró todo, inténtalo de nuevo.',
        st_delacc_reauth_fail: 'No se confirmó el acceso con Google, no se borró nada.',
        st_copied: 'Enlace copiado ✓',
        st_share_text: 'Descubre a Robaty, embajadora del patrimonio marroquí ✨',
        ui_translating: 'Traduciendo la app…',
        ui_translated: 'Traducción lista ✓',
        ui_translate_failed: 'No se pudo traducir la app; se queda en inglés.',
        /* زر تحدي سفيرة التراث (Moments) */
        contest_badge: 'Nuevo reto',
        contest_aria: 'Reto Embajadora del Patrimonio: abre la pantalla de retos',
        contest_s1: 'Reto Embajadora del Patrimonio',
        contest_s2: 'Ganar la tarjeta dorada',
        contest_s3: 'Reto de cocina marroquí',
        contest_s4: 'Reto de refranes marroquíes',
        contest_s5: 'Cultura popular marroquí',
        contest_s6: 'Embajadora del patrimonio',
        contest_s7: '¿Conoces bien Marruecos?',
        contest_s8: 'Bienvenida a Marruecos',
        contest_s9: 'Participa y gana',
        contest_s10: 'Gana la tarjeta dorada',
        contest_s11: 'Monumentos y civilización de Marruecos',
        contest_s12: 'Recetas naturales marroquíes',
        contest_s13: 'Patrimonio y costumbres marroquíes',
        contest_s14: 'Retos de la marroquinidad',
        contest_s15: 'Productos naturales marroquíes',
        contest_s16: 'Mujeres marroquíes de éxito',
        /* تحدي سفيرة التراث (concours.js) */
        cc_title: "El reto del patrimonio",
        cc_back: "Atrás",
        cc_pts: "Mis puntos",
        cc_time: "Tiempo",
        cc_music: "Activar la música",
        cc_ready_btn: "Sí, estoy lista para empezar",
        cc_err: "No se pudieron cargar las preguntas. Revisa tu conexión e inténtalo de nuevo.",
        cc_hint: "Pulsa el botón para empezar",
        cc_next: "Pasar a la siguiente pregunta",
        cc_ms1: "Principiante",
        cc_ms2: "Exploradora",
        cc_ms3: "Experta",
        cc_ms4: "Embajadora en ascenso",
        cc_ms5: "Tarjeta dorada",
        cc_ms_title: "¡Nueva meta! 🎉",
        cc_ms_pts: "{p} puntos",
        cc_ms_say: "¡Felicidades! Has llegado a «{r}» 🎉 ¡Estoy orgullosa de ti!",
        cc_ms_next: "Próxima meta: {r} ({p} puntos)",
        cc_step_last: "Último paso antes de empezar ✨",
        cc_name_say: "Hónrame con tu nombre, amiga 🤍",
        cc_name_label: "Tu nombre",
        cc_enter: "Entrar al reto",
        cc_err_short: "Escribe tu nombre (mínimo 2 letras)",
        cc_err_long: "El nombre es un poco largo (máximo 20 caracteres)",
        cc_err_chars: "Usa solo letras, por favor",
        cc_err_blocked: "No podemos usar este nombre, prueba con otro",
        cc_welcome: "Bienvenida a «El reto del patrimonio». ¿Estás lista para ganar la tarjeta de Embajadora del Patrimonio Marroquí?",
        cc_welcome_named: "Bienvenida, {n}, a «El reto del patrimonio». ¿Estás lista para ganar la tarjeta de Embajadora del Patrimonio Marroquí?",
        cc_nice: "¡Encantada, {n}! ",
        cc_sep: ", ",
        cc_champ_head: "🏆 ¡Leyenda del reto!",
        cc_right_head: "✅ ¡Respuesta correcta!",
        cc_time_head: "⏰ Se acabó el tiempo · Respuesta: {a}",
        cc_wrong_head: "❌ La respuesta correcta: {a}",
        cc_x2_on: " ×2 activado 🔥",
        cd_ready: ["¡Vamos a ver quién será la campeona de hoy! 😍", "Concéntrate conmigo, ¡algunas preguntas tienen sorpresas!", "¿Lista? ¡Respira hondo y lánzate con confianza!", "No temas equivocarte, ¡lo importante es aprender algo nuevo!", "¡Enséñame lo que tienes! ¡Eres tú contra las preguntas!", "Prepárate, ¡cada pregunta tiene su sorpresa! 🔥", "¡Vamos! ¡Deja que tu inteligencia hable! 👑", "Estoy emocionadísima, ¡aquí viene la primera pregunta! 😉"],
        cd_question: ["¡Aquí está la pregunta! ¿Qué opinas? 😉", "Concéntrate bien, ¡la respuesta puede estar más cerca de lo que crees!", "¡Nueva pregunta! ¿Tienes la respuesta?", "¡Piénsalo bien antes de elegir!", "¡Veamos qué tal es tu ojo para los detalles! 🧐", "¿Es algo que ya sabías?", "Fíjate en los detalles, ¡ahí está la clave de la respuesta!", "Otra más, ¡demuéstrame tu agudeza!", "¡Esta vez quiero ver si me sorprendes! 😄", "Quédate conmigo, ¡no vamos a desperdiciar un punto fácil! 🎯"],
        cd_correct: ["¡Guau! ¡Respuesta correcta! ¡Sabía que podías! 😍", "¡Bravo por ti! ¡Un punto bien merecido! 👏", "¡Genial! ¡Se nota que dominas el tema!", "¡A la altura! ¡Qué orgullosa estoy de mi amiga! 👑", "¡Eso es! ¡Correcta y con total seguridad! 🔥", "¡Me sorprendes pregunta tras pregunta! 😍", "¡Excelente! Inteligencia y concentración, ¡una combinación ganadora! 😉", "¡Sí! ¡Esta no se te escapó!", "¡Muy bien! ¡Los puntos se acumulan y la emoción también!", "¿Aguantará este nivel hasta el final? ¡Estoy impresionada! 😄"],
        cd_streak3: ["¡Tres aciertos seguidos! ¡Genial! 🔥", "¡Este es el comienzo que quería ver! 👏", "¡Tres seguidas! ¡Se nota que hoy estás concentrada!", "¡Qué buen nivel! ¡Sigue con la misma confianza!", "¡Tres veces, tres respuestas correctas! ¡Entras con fuerza! 😍", "¡Me encanta tu concentración de hoy! ❤️"],
        cd_streak5: ["¡Cinco respuestas correctas! ¡Qué nivelazo! 👑", "¡Guau! ¡Hoy estás brillando de verdad!", "¡Cinco seguidas! ¿Quién puede detenerte? 😍", "¡Empiezo a sospechar que te sabes las preguntas de memoria! 😂", "¡Te mereces un gran aplauso! 👏", "¡Sigue! ¡Quiero ver si llegas a la cima! 🔥"],
        cd_champion: ["¡Diez respuestas correctas seguidas! ¡Eres una auténtica leyenda! 👑", "¡No tengo palabras! ¡Más que excelente! 😍", "¡Diez de diez! ¿Eres una experta disfrazada o qué? 😂", "¡Ahora eres la reina indiscutible del reto!", "Lo anuncio oficialmente: ¡tenemos una campeona de verdad! 🏆", "¿Todas esas preguntas y las respondiste todas? ¡Estoy orgullosa de ti! ❤️", "¡Mereces de verdad el título de Embajadora del Patrimonio!", "¡Levanta la cabeza y siéntete orgullosa de ti misma! 👏👑"],
        cd_multiplier: ["¡El ×2 sigue activo! ¡Sigue así, campeona! 🔥", "¡Cada respuesta correcta vale ahora el doble! 😉", "¡Hasta los puntos corren contigo! 😂", "¡Nivel excepcional! ¡Mantén esa concentración!", "¡Bravo! ¡El reto se ha vuelto aún más emocionante! 👑"],
        cd_wrong: ["No pasa nada, amiga, ¡la próxima la sacamos! ❤️", "¡Ups! Esta se te escapó, ¡pero el reto continúa! 😉", "No te rindas, ¡la próxima pregunta es tu oportunidad!", "¡Lo importante es aprender algo nuevo! ❤️", "¡No te preocupes! ¡Aún tienes oportunidades de demostrarme lo que vales!", "¡Esta vez has ganado un dato nuevo! 😍", "Esta no salió, ¡pero seguro que puedes recuperarte!", "¡Ups! ¡Esta pregunta tenía su trampita! 😂", "Sonríe, amiga, ¡el reto es para divertirse y aprender!", "¡Totalmente normal! ¡Cada pregunta es una oportunidad para aprender algo nuevo!"],
        cd_afterStreak: ["¡Hasta las campeonas se equivocan! ¡Sigue con confianza! ❤️", "La racha se detuvo, ¡pero tu nivel sigue siendo genial!", "¡No pasa nada! ¡Me encantó la concentración que lograste!", "¡Un solo error no borra el éxito que conseguiste!", "¡Volvamos a concentrarnos y empecemos una nueva racha! 😉", "¡No dejes que una sola pregunta apague tu entusiasmo!", "¡Todavía tienes la oportunidad de volver con fuerza!", "¡Estoy contigo y el camino sigue abierto! ❤️"],
        cd_timeout: ["¡Ups! ¡El tiempo voló! ¡La próxima pregunta es tu oportunidad!", "¡Esta vez no llegaste! ¿Lista para la siguiente? 😉", "¡Nos hace falta un poco de rapidez además de concentración!", "¡Hasta el tiempo nos ha gastado una broma! 😂", "No pasa nada, ¡el reto continúa!", "¡A la próxima pregunta le daremos su merecido!", "La rapidez importa, ¡pero lo más importante es disfrutar!", "¡Sigamos! ¡Tenemos preguntas preciosas!"],
    },

    ru: {
        page_title: 'Robaty - Марокканская роскошь',
        back_button_aria: 'Назад',
        reset_memory_aria: 'Очистить память (временно, для теста)',
        settings_aria: 'Настройки',
        tagline: '🇲🇦 Горжусь тем, что марокканка',
        view_moments_btn: 'Смотреть мои фото за сегодня',
        selected_image_alt: 'Выбранное изображение',
        remove_image_aria: 'Удалить изображение',
        message_placeholder: 'Напиши своё сообщение для Robaty здесь...',
        send_btn: 'Отправить',
        record_btn: 'Голосовое сообщение',
        recording_label: 'Идёт запись...',
        send_image_btn: 'Отправить фото',
        settings_title: '⚙️ Настройки',
        language_section_title: '🌐 Язык',
        api_key_title: '🔑 API-ключ',
        api_key_desc: 'Чтобы пользоваться Robaty, нужно ввести API-ключ.',
        api_key_placeholder: 'Вставь ключ здесь...',
        save_btn: 'Сохранить',

        /* رسائل ديناميكية (app.js) */
        greeting_morning: "Доброе утро и добро пожаловать! 🤍 Как проходит твой день? Я рядом, чтобы выслушать и поддержать.",
        greeting_noon: "Добрый день! 🤍 Как проходит твой день? Я рядом, чтобы выслушать тебя.",
        greeting_evening: "Добрый вечер! 🤍 Как прошёл твой день? Я рядом, чтобы выслушать и поддержать.",
        greeting_night: "Доброй ночи 🤍 Ты ещё не спишь? Я рядом, если захочешь поговорить.",
        err_overload: "Сейчас у меня большая нагрузка. Попробуй ещё раз чуть позже 🙏",
        err_quota: "Ты достигла дневного бесплатного лимита для этого ключа.",
        err_request: "Ошибка запроса",
        login_title: '🔐 Войди, чтобы поговорить',
        login_desc: 'Чтобы общаться с Robaty, войди через аккаунт Google. Каждый день тебе доступны бесплатные сообщения.',
        login_btn: 'Продолжить с Google',
        login_cancel: 'Не сейчас',
        login_error: 'Не удалось войти. Попробуй ещё раз.',
        quota_tip: 'Бесплатные сообщения сегодня: {n} / {total}',
        err_limit_welcome: 'Бесплатные сообщения на сегодня закончились. Завтра они обновятся 🤍',
        err_limit_daily: 'Бесплатные сообщения на сегодня закончились. Завтра они обновятся 🤍',
        err_capacity: 'Сервис достиг дневного лимита. Попробуй завтра 🙏',
        err_auth: 'Войди через Google, чтобы продолжить.',
        err_network: 'Нет подключения к интернету. Проверь соединение и попробуй ещё раз.',
        err_too_large: 'Файл слишком большой. Попробуй изображение или запись поменьше.',
        err_unknown: "Неизвестная проблема, попробуй ещё раз.",
        err_mic: "Не удалось получить доступ к микрофону. Проверь разрешение на микрофон в настройках браузера и попробуй снова.",
        reply_fallback: "Прости, я не совсем поняла.. скажи, пожалуйста, по-другому 🤍",
        confirm_reset: "Ты уверена? Будут удалены переписка, сохранённые факты о тебе и повествовательная память. Это нельзя отменить.",
        sent_image_alt: "Отправленное изображение",

        /* نصوص إضافية: Moments / الإعدادات / التثبيت / المشاركة */
        caption_more: "... Ещё",
        download_now_btn: "📲 Скачай приложение сейчас",
        color_mood_title: "🎨 Цветовое настроение",
        color_default_label: "🟤 Коричневый/золотой",
        color_vivid_label: "🔵 Синий/Фиолетовый",
        color_emerald_label: "🟢 Королевский зелёный",
        color_cream_label: "🤍 Светлый кремовый",
        color_sky_label: "🩵 Небесно-голубой",
        color_blush_label: "💖 Воздушный розовый",
        splash_tagline: "Посол марокканского наследия",
        install_title: "📲 Установка приложения",
        install_step1: "Нажми <b style=\"color:#e5b35c;\">⋮</b> (три точки) в верхней части Chrome",
        install_step2: "Выбери <b style=\"color:#e5b35c;\">«Установить приложение»</b> или <b style=\"color:#e5b35c;\">«Добавить на главный экран»</b>",
        install_step3: "Подтверди установку",
        share_intro: "Добро пожаловать в Robaty, смотри её фото дня",
        share_intro_repost: "Посмотри этот момент Robaty 👇",
        share_whatsapp: "WhatsApp",
        share_copy_link: "Скопировать ссылку",
        share_copied: "Скопировано ✓",
        coming_soon: "Скоро... 🚧",

        /* التعليقات (comments.js) */
        comments_title: "💬 Комментарии",
        comments_loading: "Загрузка комментариев...",
        comments_anonymous: "Гостья",
        comments_signout: "Выйти",
        comments_placeholder: "Напиши комментарий...",
        comments_signin: "Войди через Google, чтобы написать комментарий",
        comments_empty: "Комментариев пока нет — будь первой ✨",
        comments_load_error: "Не удалось загрузить комментарии",
        comments_banned: "В комментарии есть запрещённое слово, пожалуйста, измени его",
        comments_too_long: "Комментарий слишком длинный (максимум 500 символов)",
        comments_send_error: "Не удалось отправить комментарий",
        comments_no_phone: "Номера телефонов в комментариях запрещены.",
        comments_no_links: "Ссылки в комментариях запрещены.",
        comments_no_handles: "Аккаунты соцсетей в комментариях запрещены.",

        /* Moments */
        back_to_chat_aria: 'Назад в чат',
        ad_tag: 'Реклама',
        more_aria: 'Ещё',
        like_aria: 'Нравится',
        comment_aria: 'Комментировать',
        repost_aria: 'Репост',
        share_aria: 'Поделиться',
        save_post_aria: 'Сохранить',

        /* Story */
        open_story_aria: 'Открыть Story Robaty',
        close_story_aria: 'Закрыть',
        prev_story_aria: 'Предыдущая Story',
        next_story_aria: 'Следующая Story',

        /* Profile */
        back_aria: 'Назад',
        profile_tagline: '🇲🇦 Первая марокканская ИИ-подруга',
        chat_with_me_btn: 'Написать мне',
        follow_btn: 'Подписаться',
        stat_moments: 'Моменты',
        stat_followers: 'Подписчики',
        stat_engagement: 'Активность',
        profile_bio: '✨ Соединяет подлинность марокканского наследия с технологиями будущего.<br>☕ Любит культуру, моду и тёплые разговоры.<br>📍 Марракеш / Марокко 🇲🇦',
        story_kicker: 'Слушай\nхорошо',
        story_kicker_friend: 'подруга',
        moments_empty: 'Скоро… первый момент Robaty 🌙',
        challenge_label: 'Дневник Робати 👑',
        contest_invite_btn: 'Готова к вызову? 🏆',
        moments_tab: 'Моменты',

        /* اللغات (قائمة جميع اللغات) */
        all_languages_btn: 'Все языки',
        all_languages_title: 'Выбери свой язык',
        search_language_placeholder: 'Найти язык...',
        no_language_found: 'Язык не найден',

        /* صفحة الإعدادات */
        st_share: 'Поделиться приложением',
        st_lang_title: '🌐 Выбери любимый язык',
        st_color_title: '🎨 Выбери любимый цвет экрана',
        st_c_default: '🟤 Коричневый/золотой',
        st_c_emerald: '🟢 Зелёный/золотой',
        st_c_vivid: '🔵 Синий/золотой',
        st_c_blush: '💖 Розовый/светлый',
        st_c_cream: '🤍 Кремовый/светлый',
        st_c_sky: '🩵 Голубой/светлый',
        st_c_black: '⚫ Чёрный/золотой',
        st_c_whatsapp: '💬 Белый/кремовый',
        st_font_title: '🔠 Размер шрифта',
        st_f_small: 'Маленький',
        st_f_medium: 'Средний',
        st_f_large: 'Большой',
        st_f_preview: 'Так будет выглядеть размер шрифта в чате ✨',
        st_notif: '🔔 Уведомления и сообщения',
        st_soon: 'Скоро',
        st_vibration: '📳 Вибрация',
        st_trust: 'Прозрачность и доверие',
        st_contact: '✉️ Связаться с нами',
        st_contact_body: 'Твоё мнение важно: замечание, предложение или проблема? Напиши нам, и мы прочитаем твоё сообщение.',
        st_contact_btn: 'Открыть почту',
        st_privacy: '🔒 Политика конфиденциальности',
        st_privacy_1: 'Твои разговоры и то, что Robaty помнит о тебе, хранятся на твоём устройстве.',
        st_privacy_2: 'Сообщения, которые ты отправляешь, проходят через сервер Robaty к сервису ИИ от Google для создания ответа. Сервер не хранит текст твоих разговоров.',
        st_privacy_3: 'Ты можешь в любой момент очистить память в разделе «Удалить память».',
        st_privacy_4: 'Вход через Google нужен, чтобы общаться с Robaty, а также для комментариев, лайков и подписки. Чтобы применять ежедневный лимит бесплатных сообщений, сервер хранит только зашифрованный отпечаток аккаунта и счётчики за день, без имени и без e-mail. Комментарии публичны и показываются с именем и фото из твоего аккаунта Google; все удаляются вместе с аккаунтом.',
        st_terms: '📜 Условия использования',
        st_terms_1: 'Robaty создана для общения, развлечения и знакомства с культурой. Её ответы генерирует ИИ, и в них могут быть ошибки.',
        st_terms_2: 'Она не заменяет совет специалиста в области здоровья, права или финансов.',
        st_terms_3: 'Пожалуйста, не делись в чате очень конфиденциальной информацией.',
        st_terms_4: 'Используя приложение, ты соглашаешься с этими условиями.',
        st_about: '✨ О Robaty',
        st_about_1: 'Robaty — цифровой посол марокканского наследия: мода, места, кухня и культура.',
        st_about_2: 'Она — ИИ, а не человек, и может ошибаться, поэтому проверяй важную информацию.',
        st_about_3: 'Изображения и музыка в Robaty созданы с помощью искусственного интеллекта.',
        st_mem: '🗑️ Удалить память',
        st_mem_body: 'Это удалит чаты и всё, что Robaty знает о тебе на этом устройстве, и она начнёт с чистого листа. Действие необратимо.',
        st_mem_btn: 'Удалить память',
        st_mem_confirm: 'Нажми ещё раз для подтверждения',
        st_mem_done: 'Память удалена ✓',
        st_account: '👤 Аккаунт Google и выход',
        st_account_body: 'Аккаунт нужен только для комментариев, лайков и подписки. Твои чаты и память остаются на устройстве, а не в облаке.',
        st_delacc: '❌ Удалить аккаунт и данные',
        st_delacc_body: 'Чтобы удалить приложение с телефона, нажми и удерживай его значок и выбери «Удалить».',
        st_acc_signin: 'Войти через Google',
        st_acc_signout: 'Выйти',
        st_acc_signed_out: 'Выход выполнен ✓',
        st_acc_fail: 'Нет соединения, попробуй ещё раз.',
        st_acc_offline: 'Сервис аккаунта сейчас недоступен, проверь соединение.',
        st_delacc_body_in: 'Будут удалены твои комментарии, лайки, аккаунт и всё на этом устройстве (память и настройки). Это необратимо.',
        st_delacc_body_out: 'Будет удалено всё на этом устройстве: память, настройки и подписка. Это необратимо.',
        st_delacc_btn: 'Удалить аккаунт и данные',
        st_delacc_confirm_text: 'Точно? Это необратимо.',
        st_delacc_confirm_btn: 'Да, удалить навсегда',
        st_delacc_cancel: 'Отмена',
        st_delacc_working: 'Удаление…',
        st_delacc_done: 'Данные удалены ✓',
        st_delacc_fail: 'Удалено не всё, попробуй ещё раз.',
        st_delacc_reauth_fail: 'Вход через Google не подтверждён, ничего не удалено.',
        st_copied: 'Ссылка скопирована ✓',
        st_share_text: 'Знакомься: Robaty, посол марокканского наследия ✨',
        ui_translating: 'Переводим приложение…',
        ui_translated: 'Перевод готов ✓',
        ui_translate_failed: 'Не удалось перевести приложение, оно осталось на английском.',
        /* زر تحدي سفيرة التراث (Moments) */
        contest_badge: 'Новый вызов',
        contest_aria: 'Вызов посла наследия: открыть экран вызовов',
        contest_s1: 'Вызов посла наследия',
        contest_s2: 'Выиграть золотую карту',
        contest_s3: 'Вызов: марокканская кухня',
        contest_s4: 'Вызов: марокканские пословицы',
        contest_s5: 'Марокканская народная культура',
        contest_s6: 'Посол марокканского наследия',
        contest_s7: 'Хорошо ли ты знаешь Марокко?',
        contest_s8: 'Добро пожаловать в Марокко',
        contest_s9: 'Участвуй и выигрывай',
        contest_s10: 'Выиграй золотую карту',
        contest_s11: 'Памятники и цивилизация Марокко',
        contest_s12: 'Натуральные марокканские рецепты',
        contest_s13: 'Наследие и обычаи марокканцев',
        contest_s14: 'Вызовы марокканской идентичности',
        contest_s15: 'Натуральные продукты Марокко',
        contest_s16: 'Успешные марокканки',
        /* تحدي سفيرة التراث (concours.js) */
        cc_title: "Челлендж наследия",
        cc_back: "Назад",
        cc_pts: "Мои очки",
        cc_time: "Время",
        cc_music: "Включить музыку",
        cc_ready_btn: "Да, я готова начать",
        cc_err: "Не удалось загрузить вопросы. Проверь подключение и попробуй ещё раз.",
        cc_hint: "Нажми на кнопку, чтобы начать",
        cc_next: "К следующему вопросу",
        cc_ms1: "Новичок",
        cc_ms2: "Исследовательница",
        cc_ms3: "Эксперт",
        cc_ms4: "Восходящий посол",
        cc_ms5: "Золотая карта",
        cc_ms_title: "Новая отметка! 🎉",
        cc_ms_pts: "{p} очков",
        cc_ms_say: "Поздравляю! Ты достигла отметки «{r}» 🎉 Я так горжусь тобой!",
        cc_ms_next: "Следующая отметка: {r} ({p} очков)",
        cc_step_last: "Последний шаг перед стартом ✨",
        cc_name_say: "Сделай мне честь — назови своё имя, подруга 🤍",
        cc_name_label: "Твоё имя",
        cc_enter: "Войти в челлендж",
        cc_err_short: "Напиши своё имя (минимум 2 буквы)",
        cc_err_long: "Имя слишком длинное (максимум 20 символов)",
        cc_err_chars: "Пожалуйста, используй только буквы",
        cc_err_blocked: "Это имя использовать нельзя, попробуй другое",
        cc_welcome: "Добро пожаловать в «Челлендж наследия»! Готова выиграть карту посла марокканского наследия?",
        cc_welcome_named: "{n}, добро пожаловать в «Челлендж наследия»! Готова выиграть карту посла марокканского наследия?",
        cc_nice: "Очень приятно, {n}! ",
        cc_sep: ", ",
        cc_champ_head: "🏆 Легенда челленджа!",
        cc_right_head: "✅ Верный ответ!",
        cc_time_head: "⏰ Время вышло · Ответ: {a}",
        cc_wrong_head: "❌ Правильный ответ: {a}",
        cc_x2_on: " ×2 активировано 🔥",
        cd_ready: ["Посмотрим, кто сегодня станет героиней дня! 😍", "Сосредоточься, в некоторых вопросах есть сюрпризы!", "Готова? Сделай глубокий вдох и вперёд, уверенно!", "Не бойся ошибок, главное — узнать что-то новое!", "Покажи, на что ты способна! Ты против вопросов!", "Приготовься, у каждого вопроса свой сюрприз! 🔥", "Поехали! Пусть заговорит твой ум! 👑", "Я так воодушевлена, вот и первый вопрос! 😉"],
        cd_question: ["Вот вопрос! Что думаешь? 😉", "Сосредоточься, ответ может быть ближе, чем кажется!", "Новый вопрос! Знаешь ответ?", "Хорошенько подумай, прежде чем выбирать!", "Посмотрим, насколько ты внимательна! 🧐", "Ты уже знала это?", "Следи за деталями, в них ключ к ответу!", "Ещё один, покажи свою сообразительность!", "В этот раз хочу посмотреть, удивишь ли ты меня! 😄", "Будь со мной, не будем терять лёгкое очко! 🎯"],
        cd_correct: ["Вааау! Верно! Я знала, что тебе это по силам! 😍", "Браво тебе! Заслуженное очко! 👏", "Здорово! Видно, что знания при тебе!", "Так держать! Горжусь своей подругой! 👑", "Именно! Верный ответ и с полной уверенностью! 🔥", "Ты удивляешь меня вопрос за вопросом! 😍", "Отлично! Ум и сосредоточенность — выигрышное сочетание! 😉", "Да! Этот вопрос от тебя не ускользнул!", "Молодец! Очки растут, а вместе с ними азарт!", "Неужели такой уровень сохранится до конца? Я восхищена! 😄"],
        cd_streak3: ["Три верных ответа подряд! Здорово! 🔥", "Именно такого начала я и ждала! 👏", "Три подряд! Видно, что ты сегодня сосредоточена!", "Очень достойный уровень! Продолжай так же уверенно!", "Три раза — и все верно! Ты вошла в игру уверенно! 😍", "Мне нравится твоя сосредоточенность сегодня! ❤️"],
        cd_streak5: ["Пять верных ответов! Высокий уровень! 👑", "Вау! Сегодня ты по-настоящему блистаешь!", "Пять подряд! Кто тебя остановит? 😍", "Начинаю подозревать, что ты выучила вопросы наизусть! 😂", "Ты заслуживаешь больших аплодисментов! 👏", "Продолжай! Хочу увидеть, дойдёшь ли ты до вершины! 🔥"],
        cd_champion: ["Десять верных ответов подряд! Ты настоящая легенда! 👑", "У меня нет слов! Это больше чем отлично! 😍", "Десять из десяти! Ты замаскированный эксперт, да? 😂", "Теперь ты безоговорочная королева челленджа!", "Объявляю официально: у нас тут настоящая чемпионка! 🏆", "Столько вопросов — и ты ответила на все? Горжусь тобой! ❤️", "Ты по-настоящему заслуживаешь звания посла наследия!", "Подними голову и гордись собой! 👏👑"],
        cd_multiplier: ["×2 всё ещё действует! Продолжай, чемпионка! 🔥", "Теперь каждый верный ответ стоит вдвое больше! 😉", "Даже очки бегут вместе с тобой! 😂", "Исключительный уровень! Сохрани эту сосредоточенность!", "Браво! Челлендж стал ещё увлекательнее! 👑"],
        cd_wrong: ["Ничего страшного, подруга, в следующий раз получится! ❤️", "Упс! Этот ускользнул, но челлендж продолжается! 😉", "Не сдавайся, следующий вопрос — твой шанс!", "Главное — узнать что-то новое! ❤️", "Не беспокойся! У тебя ещё есть шансы показать, на что ты способна!", "В этот раз ты узнала что-то новое! 😍", "Не вышло, но я уверена, что ты наверстаешь!", "Упс! В этом вопросе был небольшой подвох! 😂", "Улыбнись, подруга, челлендж — для удовольствия и знаний!", "Совершенно нормально! Каждый вопрос — шанс узнать что-то новое!"],
        cd_afterStreak: ["Даже чемпионки ошибаются! Продолжай уверенно! ❤️", "Серия прервалась, но твой уровень по-прежнему отличный!", "Ничего страшного! Мне понравилась твоя сосредоточенность!", "Одна ошибка не перечёркивает твой успех!", "Соберёмся и начнём новую серию! 😉", "Не позволяй одному вопросу остудить твой энтузиазм!", "У тебя ещё есть шанс вернуться с новой силой!", "Я с тобой, и путь по-прежнему открыт! ❤️"],
        cd_timeout: ["Упс! Время вышло слишком быстро! Следующий вопрос — твой шанс!", "В этот раз не успела! Готова к следующему? 😉", "Нам нужно чуть больше скорости вместе с сосредоточенностью!", "Даже время сыграло с нами шутку! 😂", "Ничего страшного, челлендж продолжается!", "Следующему вопросу воздадим должное!", "Скорость важна, но главное — получать удовольствие!", "Продолжаем! У нас есть классные вопросы!"],
    }

};


/* الحصول على اللغة المحفوظة (إلا كانت) */

function getSavedLang() {
    try {
        return localStorage.getItem(LANG_STORAGE);
    } catch (error) {
        return null;
    }
}

function saveLang(lang) {
    try {
        localStorage.setItem(LANG_STORAGE, lang);
    } catch (error) {
        /* غادي تخدم فهاد الجلسة غير، بلا حفظ */
    }
}


/* كشف لغة المتصفح، مع fallback للعربية */

function detectBrowserLang() {

    const browserLangs = navigator.languages || [navigator.language || ''];

    for (const raw of browserLangs) {
        const code = String(raw).slice(0, 2).toLowerCase();
        if (SUPPORTED_LANGS.includes(code)) return code;
    }

    /* لغة الجهاز ماشي من اللغات المدعومة (ألمانية، تركية...): الإنجليزية، حيث هي الأقرب فهما للزائرات الأجنبيات.
       (العربية كتتكشف قبل، وكتبقى مغربية ولا فصحى حسب المنطقة) */
    return 'en';
}


/* اللغة الحالية: محفوظة، وإلا مكشوفة */

function getCurrentLang() {
    const saved = getSavedLang();
    if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
    return detectBrowserLang();
}


/* تطبيق الاتجاه (RTL/LTR) واللغة على <html> */

function applyDirection(lang) {

    let htmlLang = lang;
    let rtl = RTL_LANGS.includes(lang);

    /* لغة مترجمة من "جميع اللغات" (عبرية، فارسية، أردية...) */
    const reply = (lang === 'en') ? getReplyLanguage() : null;
    if (reply && !reply.dialect && !reply.uiArabic && readUiTranslation(reply.code)) {
        htmlLang = reply.code;
        rtl = !!reply.rtl;
    }

    document.documentElement.lang = htmlLang;
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';

}


/* ===== نسخة العربية (مغربية / فصحى) ===== */

function readArabicVariant() {
    try {
        const v = localStorage.getItem(ARABIC_VARIANT_STORAGE);
        return (v === 'ma' || v === 'fus') ? v : null;
    } catch (error) {
        return null;
    }
}

function saveArabicVariant(variant) {
    try {
        localStorage.setItem(ARABIC_VARIANT_STORAGE, variant);
    } catch (error) {}
}

/* المحفوظة، وإلا من لغة الجهاز: ar-MA (أو ar بوحدها) ← مغربية، أي منطقة عربية أخرى ← فصحى */
function getArabicVariant() {

    const saved = readArabicVariant();
    if (saved) return saved;

    const browserLangs = navigator.languages || [navigator.language || ''];

    for (const raw of browserLangs) {
        const parts = String(raw).split('-');
        if (parts[0].toLowerCase() === 'ar') {
            const region = (parts[1] || '').toUpperCase();
            return (region && region !== 'MA') ? 'fus' : 'ma';
        }
    }

    return 'ma';
}

/* المستخدمات القدام اللي عندهم لغة محفوظة بلا نسخة: كيبقاو على المغربية (اللي كانو كيشوفو) */
if (getSavedLang() && !readArabicVariant()) saveArabicVariant('ma');


/* ===== ترجمة الواجهة بالذكاء الاصطناعي (لغات "جميع اللغات") ===== */

let translatingCode = null;

function emitTranslation(status, code) {
    try {
        window.dispatchEvent(new CustomEvent('robaty-ui-translation', { detail: { status: status, code: code } }));
    } catch (error) {}
}

/* كنخليو غير <b> و <br> فالنصوص اللي فيها HTML، ونحيدو أي حدث (onclick...) */
function cleanTranslation(value) {
    return String(value)
        .replace(/<(?!\/?(b|br)\b)[^>]*>/gi, '')
        .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi, '')
        .trim();
}

async function requestUiTranslation(code, source) {

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 90000);

    try {

        const res = await fetch(TRANSLATE_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: code, source: source }),
            signal: controller.signal
        });

        let data = null;
        try { data = await res.json(); } catch (error) {}

        if (!res.ok || !data || !data.dict || typeof data.dict !== 'object') {
            throw new Error('api ' + res.status + ((data && data.error && data.error.code) ? ' ' + data.error.code : ''));
        }

        return data.dict;

    } finally {

        clearTimeout(timer);

    }

}

function refreshUi() {
    const lang = getCurrentLang();
    applyDirection(lang);
    applyTranslations(lang);
    renderLanguageOptions(lang);
}

async function ensureUiTranslation() {

    if (!UI_AI_TRANSLATION) return;

    const reply = getReplyLanguage();
    if (!reply || reply.dialect || reply.uiArabic) return;

    const cached = readUiTranslation(reply.code);
    if (cached && cached.hash === sourceHash()) return;
    if (translatingCode === reply.code) return;

    translatingCode = reply.code;
    emitTranslation('start', reply.code);

    try {

        const en = translations.en;
        const keys = Object.keys(en).filter(k => typeof en[k] === 'string');

        const source = {};
        keys.forEach(k => { source[k] = en[k]; });

        const part = await requestUiTranslation(reply.code, source);

        const dict = {};

        Object.keys(part || {}).forEach(k => {
            if (typeof part[k] === 'string' && typeof en[k] === 'string') dict[k] = cleanTranslation(part[k]);
        });

        if (Object.keys(dict).length < keys.length * 0.6) throw new Error('incomplete');

        saveUiTranslation(reply.code, dict);

        /* إلا بدلات اللغة فالوقت هاد المدة، ما نطبقوش ترجمة قديمة */
        const now = getReplyLanguage();
        if (now && now.code === reply.code) refreshUi();

        emitTranslation('done', reply.code);

    } catch (error) {

        console.log('تعذرت ترجمة الواجهة:', error.message);
        emitTranslation('error', reply.code);

    } finally {

        translatingCode = null;

    }

}


/* ===== لغة جواب الذكاء الاصطناعي (من "جميع اللغات") ===== */

function getReplyLanguage() {
    try {
        const raw = localStorage.getItem(REPLY_LANG_STORAGE);
        if (!raw) return null;
        const obj = JSON.parse(raw);
        return (obj && obj.code && obj.name) ? obj : null;
    } catch (error) {
        return null;
    }
}

function saveReplyLanguage(obj) {
    try {
        if (obj) localStorage.setItem(REPLY_LANG_STORAGE, JSON.stringify(obj));
        else localStorage.removeItem(REPLY_LANG_STORAGE);
    } catch (error) {}
}


/* ===== القاموس الحالي ===== */

let uiTranslationCache = { code: null, entry: null };

function readUiTranslation(code) {
    if (uiTranslationCache.code === code) return uiTranslationCache.entry;
    let entry = null;
    try {
        const raw = localStorage.getItem(UI_TRANSLATION_PREFIX + code);
        const obj = raw ? JSON.parse(raw) : null;
        if (obj && obj.dict) entry = obj;
    } catch (error) {}
    uiTranslationCache = { code: code, entry: entry };
    return entry;
}

function saveUiTranslation(code, dict) {
    try {
        localStorage.setItem(UI_TRANSLATION_PREFIX + code, JSON.stringify({ hash: sourceHash(), dict: dict }));
    } catch (error) {}
    uiTranslationCache = { code: null, entry: null };
}

/* بصمة بسيطة للنصوص الإنجليزية: إلا زدنا/بدلنا نصوص كنعاودو الترجمة */
function sourceHash() {
    const str = JSON.stringify(translations.en);
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
}

function getDictionary(lang) {

    if (lang === 'ar' && getArabicVariant() === 'fus') {
        return Object.assign({}, translations.ar, translations.ar_fus);
    }

    /* لغة من "جميع اللغات": الإنجليزية + الترجمة المحفوظة (إلا كانت) */
    if (lang === 'en') {
        const reply = getReplyLanguage();
        if (UI_AI_TRANSLATION && reply && !reply.dialect && !reply.uiArabic) {
            const entry = readUiTranslation(reply.code);
            if (entry) return Object.assign({}, translations.en, entry.dict);
        }
        return translations.en;
    }

    return translations[lang] || translations.ar;
}

function translate(key) {
    const dict = getDictionary(getCurrentLang());
    if (dict[key] !== undefined) return dict[key];
    if (translations.ar[key] !== undefined) return translations.ar[key];
    return key;
}


/* تطبيق النصوص المترجمة على كل عنصر فيه data-i18n-* */

function applyTranslations(lang) {

    const dict = getDictionary(lang);

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key] !== undefined) el.textContent = dict[key];
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
        const key = el.getAttribute('data-i18n-aria');
        if (dict[key] !== undefined) el.setAttribute('aria-label', dict[key]);
    });

    document.querySelectorAll('[data-i18n-title]').forEach(el => {
        const key = el.getAttribute('data-i18n-title');
        if (dict[key] !== undefined) el.setAttribute('title', dict[key]);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (dict[key] !== undefined) el.setAttribute('placeholder', dict[key]);
    });

    document.querySelectorAll('[data-i18n-alt]').forEach(el => {
        const key = el.getAttribute('data-i18n-alt');
        if (dict[key] !== undefined) el.setAttribute('alt', dict[key]);
    });

    document.querySelectorAll('[data-i18n-html]').forEach(el => {
        const key = el.getAttribute('data-i18n-html');
        if (dict[key] !== undefined) el.innerHTML = dict[key];
    });

    if (dict.page_title) document.title = dict.page_title;

}


/* أزرار اللغات: ru / en / fr / es / المغربية / العربية + "جميع اللغات" */

const LANG_BUTTONS = [
    { lang: 'ru', label: LANG_NATIVE_NAMES.ru },
    { lang: 'en', label: LANG_NATIVE_NAMES.en },
    { lang: 'fr', label: LANG_NATIVE_NAMES.fr },
    { lang: 'es', label: LANG_NATIVE_NAMES.es },
    { lang: 'ar', variant: 'ma', label: LANG_NATIVE_NAMES.ar },
    { lang: 'ar', variant: 'fus', label: LANG_NATIVE_NAMES.ar_fus }
];

/* رسم أزرار اختيار اللغة (إلا كانت الحاوية #languageOptions موجودة فالصفحة) */

function renderLanguageOptions(activeLang) {

    const container = document.getElementById('languageOptions');
    if (!container) return;

    container.innerHTML = '';

    const reply = getReplyLanguage();
    const variant = getArabicVariant();

    LANG_BUTTONS.forEach(item => {

        const btn = document.createElement('button');
        const isActive = !reply && item.lang === activeLang &&
            (!item.variant || item.variant === variant);

        btn.type = 'button';
        btn.className = 'lang-option' + (isActive ? ' active' : '');
        btn.textContent = item.label;
        btn.setAttribute('data-lang', item.lang);
        if (item.variant) btn.setAttribute('data-variant', item.variant);

        btn.addEventListener('click', () => setLanguage(item.lang, { variant: item.variant }));

        container.appendChild(btn);

    });

    const allBtn = document.createElement('button');

    allBtn.type = 'button';
    allBtn.className = 'lang-option lang-option-all' + (reply ? ' active' : '');
    allBtn.setAttribute('data-all-langs', '1');
    allBtn.textContent = '🌍 ' + translate('all_languages_btn') + (reply ? ' · ' + (reply.flag ? reply.flag + ' ' : '') + reply.native : '');

    /* القائمة كتتعرّف فصفحة الإعدادات (settings.js) */
    allBtn.addEventListener('click', () => {
        if (window.RobatyLangPicker) window.RobatyLangPicker.open();
    });

    container.appendChild(allBtn);

}


/* تبديل اللغة: حفظ + اتجاه + ترجمات + أزرار.
   options.variant: 'ma' | 'fus' (للعربية فقط)
   options.keepReply: ما نمسحوش لغة جواب الذكاء الاصطناعي (كتستعمل غير من setReplyLanguage) */

function setLanguage(lang, options) {

    const opts = options || {};

    if (!SUPPORTED_LANGS.includes(lang)) return;

    saveLang(lang);
    if (lang === 'ar' && opts.variant) saveArabicVariant(opts.variant);
    if (!opts.keepReply) saveReplyLanguage(null);

    applyDirection(lang);
    applyTranslations(lang);
    renderLanguageOptions(lang);

}

/* لغة من "جميع اللغات": الواجهة بالإنجليزية، و Robaty كتجاوب بهاد اللغة */

function setReplyLanguage(code) {

    const item = LANGUAGE_LIST.find(l => l.code === code);
    if (!item) return;

    /* لغة من اللغات الستة ولا دولة (الفرنسية/الروسية): الواجهة و Robaty كيتبدلو للغة ديالها مباشرة */
    if (item.ui) {
        setLanguage(item.ui, { variant: item.variant });
        return;
    }

    saveReplyLanguage({
        code: item.code,
        name: item.en,
        native: item.native,
        label: item.label || '',
        flag: item.flag || '',
        rtl: !!item.rtl,
        dialect: !!item.dialect,
        uiArabic: !!item.uiArabic,
        ai: item.ai || null
    });

    if (item.dialect || item.uiArabic) {
        /* لهجة عربية ولا الأمازيغية: الواجهة بالعربية الفصحى، و Robaty كتجاوب بلهجة البلد ولا بالأمازيغية */
        setLanguage('ar', { variant: 'fus', keepReply: true });
    } else {
        /* باقي اللغات: الواجهة بالإنجليزية فورا، ثم كتترجم بالذكاء الاصطناعي */
        setLanguage('en', { keepReply: true });
        ensureUiTranslation();
    }

}


/* API بسيط لباقي الملفات (app.js، story.js، settings.js) */

window.RobatyI18n = {
    t: translate,
    getCurrentLang: getCurrentLang,
    getArabicVariant: getArabicVariant,
    getReplyLanguage: getReplyLanguage,
    getAllLanguages: function () { return LANGUAGE_LIST.slice(); },
    setLanguage: setLanguage,
    setReplyLanguage: setReplyLanguage,
    matchLanguage: matchLanguage
};


/* البداية */

document.addEventListener('DOMContentLoaded', () => {

    const lang = getCurrentLang();

    applyDirection(lang);
    applyTranslations(lang);
    renderLanguageOptions(lang);
    ensureUiTranslation();

    if (!getSavedLang()) {
        saveLang(lang);
        saveArabicVariant(getArabicVariant());
    }

});
