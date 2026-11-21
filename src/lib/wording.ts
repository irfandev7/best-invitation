/**
 * Ready-made card wording ("card matter") in English, Urdu and Roman Urdu.
 * Each entry can be applied to an invitation in one tap (quote, host line, message).
 */
export type WordingLang = "en" | "ur" | "roman";

export interface Wording {
  id: string;
  categoryIds: string[];
  lang: WordingLang;
  label: string;
  quote: string;
  hostLine: string;
  message: string;
}

export const LANG_LABEL: Record<WordingLang, string> = { en: "English", ur: "اردو", roman: "Roman Urdu" };

const BISMILLAH = "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْم";
const WEDDING = ["wedding", "full-wedding", "nikah", "barat", "walima"];

let n = 0;
const w = (categoryIds: string[], lang: WordingLang, label: string, quote: string, hostLine: string, message: string): Wording => ({
  id: `w${++n}`,
  categoryIds,
  lang,
  label,
  quote,
  hostLine,
  message,
});

export const WORDINGS: Wording[] = [
  // ---------- Wedding / Full wedding ----------
  w(WEDDING, "en", "Classic & formal", BISMILLAH, "Mr. & Mrs. Tariq Mehmood request the honour of your presence",
    "at the wedding celebrations of their beloved daughter. Your presence and prayers will make our happiness complete."),
  w(WEDDING, "en", "Warm & family", BISMILLAH, "Together with their families",
    "Two hearts, two families, one beautiful beginning. Please join us as we celebrate this blessed union."),
  w(WEDDING, "ur", "رسمی دعوت", BISMILLAH, "جناب طارق محمود صاحب و بیگم",
    "اپنی صاحبزادی کی تقریبِ شادی میں آپ کی شرکت کو اپنے لیے باعثِ مسرت و افتخار سمجھیں گے۔ آپ کی آمد ہماری خوشیوں کو دوبالا کر دے گی۔"),
  w(WEDDING, "ur", "خاندانی", BISMILLAH, "ہم بصد مسرت آپ کو مدعو کرتے ہیں",
    "اللہ تعالیٰ کے فضل و کرم سے ہمارے گھر خوشیوں کا موقع آیا ہے۔ آپ سے گزارش ہے کہ تشریف لا کر دعاؤں سے نوازیں۔"),
  w(WEDDING, "roman", "Roman — rasmi", "Bismillah-ir-Rahman-ir-Raheem", "Janab Tariq Mehmood Sahab aur Begum",
    "apni beti ki shaadi ki taqreeb mein aap ki shirkat ko apne liye baais-e-masarrat samjhenge. Aap ki aamad hamari khushiyon ko dobala kar degi."),
  w(WEDDING, "roman", "Roman — apnaiyat", "Bismillah", "Ghar mein khushiyan aayi hain!",
    "Allah ke fazl se hamare ghar shaadi ka mauqa aaya hai. Aap sab se guzarish hai ke zaroor tashreef laayen aur duaon se nawazain."),

  // ---------- Nikah ----------
  w(["nikah"], "en", "Sacred Nikah", BISMILLAH, "With the blessings of Allah",
    "we invite you to witness the Nikah of our children and to bless the couple with your duas."),
  w(["nikah"], "ur", "نکاح", BISMILLAH, "اللہ تعالیٰ کی رحمت سے",
    "ہمارے بچوں کا نکاح مسنونہ طے پایا ہے۔ آپ سے التماس ہے کہ تقریبِ نکاح میں شرکت فرما کر دعاؤں سے نوازیں۔"),
  w(["nikah"], "roman", "Roman — Nikah", "Bismillah", "Allah ki rehmat se",
    "hamare bachon ka Nikah-e-masnoona tay paya hai. Aap se iltimas hai ke taqreeb mein shirkat farma kar duaon se nawazain."),

  // ---------- Mehndi & Mayun ----------
  w(["mehndi"], "en", "Fun Mehndi", "Dholki, Rang & Mehndi", "Get your dancing shoes ready!",
    "Join us for an evening of mehndi, music, dholki and endless masti. Yellow, green and orange outfits encouraged!"),
  w(["mehndi"], "ur", "مہندی کی رات", "رنگ، خوشبو اور مہندی", "ڈھولک کی تھاپ پر آپ کا انتظار ہے",
    "مہندی کی رسم میں شرکت فرما کر ہماری خوشیوں میں رنگ بھریں۔ گیت، ڈھولک اور ڈھیر ساری رونق آپ کی منتظر ہے۔"),
  w(["mehndi"], "roman", "Roman — Mehndi", "Mehndi Hai Rachne Wali", "Dholki ki thaap par aap ka intezar hai",
    "Mehndi ki rasm mein shirkat farma kar hamari khushiyon mein rang bharain. Geet, dholki aur dher saari ronaq aap ki muntazir hai."),
  w(["mehndi"], "roman", "Roman — Mayun", "Mayun Ki Rasam", "Ubtan, haldi aur pyaar",
    "Dulhan ki Mayun ki rasm mein zaroor shamil hon. Peela jora pehen kar aayen aur khushiyan baantain!"),

  // ---------- Barat ----------
  w(["barat"], "en", "Barat arrival", BISMILLAH, "The Barat will arrive with great joy",
    "Please join us to welcome the groom and his family. Dinner will be served after the Rukhsati."),
  w(["barat"], "ur", "بارات", BISMILLAH, "بارات کی آمد پر آپ مدعو ہیں",
    "دولہا اور اس کے اہلِ خانہ کے استقبال میں ہمارے ساتھ شامل ہوں۔ رخصتی کے بعد طعام کا انتظام ہے۔"),
  w(["barat"], "roman", "Roman — Barat", "Bismillah", "Barat ki aamad par aap madu hain",
    "Dulha aur un ke ghar walon ke istiqbal mein hamare saath shamil hon. Rukhsati ke baad khaane ka intezam hai."),

  // ---------- Walima ----------
  w(["walima"], "en", "Walima reception", BISMILLAH, "Following the Sunnah, we invite you to the Walima",
    "of our son and his bride. Your presence will be our honour."),
  w(["walima"], "ur", "دعوتِ ولیمہ", BISMILLAH, "سنتِ نبوی ﷺ کی پیروی میں",
    "ہمارے صاحبزادے کی دعوتِ ولیمہ میں آپ کی شرکت ہمارے لیے باعثِ عزت ہو گی۔"),
  w(["walima"], "roman", "Roman — Walima", "Bismillah", "Sunnat-e-Nabvi ﷺ ki pairvi mein",
    "hamare bete ki Dawat-e-Walima mein aap ki shirkat hamare liye baais-e-izzat hogi."),

  // ---------- Engagement ----------
  w(["engagement"], "en", "Engagement", "Save the Date", "Our families are delighted to announce",
    "the engagement of our children. Please join us to celebrate this beautiful promise."),
  w(["engagement"], "ur", "منگنی", "خوشخبری", "ہمیں یہ بتاتے ہوئے خوشی ہو رہی ہے",
    "کہ ہمارے بچوں کی منگنی طے پائی ہے۔ اس خوشی کے موقع پر آپ کی شرکت ہمارے لیے باعثِ مسرت ہو گی۔"),
  w(["engagement"], "roman", "Roman — Mangni", "Khushkhabri!", "Hamein yeh batate hue khushi ho rahi hai",
    "ke hamare bachon ki mangni tay payi hai. Is khushi ke mauqe par aap ki shirkat hamare liye baais-e-masarrat hogi."),

  // ---------- Aqiqah ----------
  w(["aqiqah"], "en", "Aqiqah", BISMILLAH, "Alhamdulillah! Allah has blessed us with a baby",
    "Please join us for the Aqiqah of our little one and bless the baby with your duas."),
  w(["aqiqah"], "ur", "عقیقہ", BISMILLAH, "الحمدللہ! اللہ تعالیٰ نے ہمیں رحمت سے نوازا ہے",
    "ہمارے ننھے مہمان کے عقیقہ کی تقریب میں تشریف لا کر دعاؤں سے نوازیں۔"),
  w(["aqiqah"], "roman", "Roman — Aqiqa", "Bismillah", "Alhamdulillah! Allah ne hamein rehmat se nawaza hai",
    "Hamare nannhe mehman ki Aqiqa ki taqreeb mein tashreef la kar duaon se nawazain."),

  // ---------- Bismillah & Ameen ----------
  w(["bismillah-ameen"], "en", "Ameen", BISMILLAH, "With hearts full of gratitude",
    "we celebrate the completion of the Holy Quran by our child. Please join us for the Ameen and dua."),
  w(["bismillah-ameen"], "ur", "آمین", BISMILLAH, "اللہ کے فضل و کرم سے",
    "ہمارے بچے نے قرآنِ پاک مکمل کر لیا ہے۔ تقریبِ آمین میں شرکت فرما کر دعاؤں سے نوازیں۔"),
  w(["bismillah-ameen"], "roman", "Roman — Ameen", "Bismillah", "Allah ke fazl-o-karam se",
    "hamare bachay ne Quran-e-Pak mukammal kar liya hai. Taqreeb-e-Ameen mein shirkat farma kar duaon se nawazain."),

  // ---------- Quran Khwani / Milad ----------
  w(["quran-khwani"], "en", "Quran Khwani", BISMILLAH, "You are humbly invited",
    "to join us for Quran Khwani and dua, followed by a simple meal."),
  w(["quran-khwani"], "ur", "قرآن خوانی", BISMILLAH, "آپ سے گزارش ہے",
    "کہ قرآن خوانی اور دعا میں شرکت فرمائیں۔ بعد ازاں طعام کا اہتمام ہے۔"),
  w(["quran-khwani"], "roman", "Roman — Quran Khwani", "Bismillah", "Aap se guzarish hai",
    "ke Quran Khwani aur dua mein shirkat farmayen. Baad mein khaane ka ehtimam hai."),
  w(["milad"], "en", "Milad", "صَلَّى اللّٰهُ عَلَيْهِ وَآلِهِ وَسَلَّم", "You are cordially invited",
    "to an evening of Milad, Naat and Salaam, followed by dua and niyaz."),
  w(["milad"], "ur", "محفلِ میلاد", "صَلَّى اللّٰهُ عَلَيْهِ وَآلِهِ وَسَلَّم", "محفلِ میلاد میں آپ مدعو ہیں",
    "نعت، سلام اور دعا کے بعد نیاز کا اہتمام ہے۔ آپ کی شرکت باعثِ برکت ہو گی۔"),
  w(["milad"], "roman", "Roman — Milad", "Sallallahu Alaihi Wa Aalihi Wasallam", "Mehfil-e-Milad mein aap madu hain",
    "Naat, Salaam aur dua ke baad niyaz ka ehtimam hai. Aap ki shirkat baais-e-barakat hogi."),

  // ---------- Birthday ----------
  w(["birthday"], "en", "Kids party", "Let's Party!", "You're invited to celebrate",
    "Cake, balloons, games and lots of fun — come make this birthday extra special!"),
  w(["birthday"], "ur", "سالگرہ", "سالگرہ مبارک", "آپ کو سالگرہ کی تقریب میں مدعو کیا جاتا ہے",
    "کیک، غبارے، کھیل اور ڈھیر ساری خوشیاں — آئیے اس دن کو یادگار بنائیں۔"),
  w(["birthday"], "roman", "Roman — Salgirah", "Salgirah Mubarak!", "Aap ko salgirah ki party mein bulaya jata hai",
    "Cake, ghubbaray, games aur dher saari khushiyan — aayiye is din ko yaadgar banayen!"),

  // ---------- Baby shower / Godh bharai ----------
  w(["baby-shower"], "en", "Baby shower", "Oh Baby!", "Please join us for a baby shower honouring",
    "the parents-to-be. Come with your love, blessings and best baby advice!"),
  w(["baby-shower"], "ur", "گود بھرائی", "ننھا مہمان آنے والا ہے", "گود بھرائی کی رسم میں آپ مدعو ہیں",
    "ہونے والی ماں کو دعاؤں اور محبتوں سے نوازنے کے لیے ضرور تشریف لائیں۔"),
  w(["baby-shower"], "roman", "Roman — Godh Bharai", "Nannha Mehman Aane Wala Hai", "Godh Bharai ki rasm mein aap madu hain",
    "Hone wali maa ko duaon aur mohabbaton se nawazne ke liye zaroor tashreef laayen."),

  // ---------- Bridal shower ----------
  w(["bridal-shower"], "en", "Bridal shower", "Here Comes the Bride", "Calling all the girls!",
    "Join us for chai, games and giggles as we shower the bride-to-be with love."),
  w(["bridal-shower"], "roman", "Roman — Bridal shower", "Dulhan Aa Rahi Hai", "Saari saheliyan dhyaan dein!",
    "Chai, games aur hansi mazaq ke saath dulhan ko pyaar se nawazne ke liye zaroor aayen."),

  // ---------- Anniversary ----------
  w(["anniversary"], "en", "Anniversary", "Forever & Always", "Celebrating years of love",
    "Join us as we celebrate a journey of love, patience and togetherness."),
  w(["anniversary"], "ur", "شادی کی سالگرہ", "ہمیشہ ساتھ", "محبت بھرے سالوں کا جشن",
    "اس خوبصورت سفر کی خوشی میں ہمارے ساتھ شامل ہوں۔"),
  w(["anniversary"], "roman", "Roman — Anniversary", "Hamesha Saath", "Mohabbat bhare saalon ka jashan",
    "Is khoobsurat safar ki khushi mein hamare saath shamil hon."),

  // ---------- Eid / Iftar ----------
  w(["eid-party"], "en", "Eid Milan", "Eid Mubarak", "Hosted with love by",
    "Celebrate Eid with us — sheer khurma, mehndi, eidi and lots of hugs await!"),
  w(["eid-party"], "en", "Iftar", "Ramadan Kareem", "Please join us for Iftar",
    "Break your fast with us this Ramadan, followed by Maghrib prayer and dinner."),
  w(["eid-party"], "ur", "عید ملن", "عید مبارک", "عید ملن پارٹی میں آپ مدعو ہیں",
    "شیر خورمہ، عیدی اور ڈھیر ساری خوشیاں آپ کی منتظر ہیں۔"),
  w(["eid-party"], "ur", "افطار", "رمضان کریم", "دعوتِ افطار",
    "رمضان المبارک کی بابرکت ساعتوں میں ہمارے ساتھ روزہ افطار کریں۔"),
  w(["eid-party"], "roman", "Roman — Eid Milan", "Eid Mubarak", "Eid Milan party mein aap madu hain",
    "Sheer khurma, eidi aur dher saari khushiyan aap ki muntazir hain!"),
  w(["eid-party"], "roman", "Roman — Iftar", "Ramadan Kareem", "Dawat-e-Iftar",
    "Ramazan ki babarakat saaton mein hamare saath roza iftar karein."),

  // ---------- Hajj & Umrah ----------
  w(["hajj-umrah"], "en", "Hajj Mubarak", "Labbaik Allahumma Labbaik", "Alhamdulillah! Please join us to welcome home",
    "Share the blessings of this sacred journey with us over dinner and dua."),
  w(["hajj-umrah"], "ur", "حج مبارک", "لَبَّيْكَ اللّٰهُمَّ لَبَّيْك", "الحمدللہ! حجاجِ کرام کی واپسی پر",
    "اس مقدس سفر کی برکتیں بانٹنے کے لیے دعوتِ طعام اور دعا میں ضرور شرکت فرمائیں۔"),
  w(["hajj-umrah"], "roman", "Roman — Hajj Mubarak", "Labbaik Allahumma Labbaik", "Alhamdulillah! Hujjaj-e-karaam ki wapsi par",
    "Is muqaddas safar ki barkatein baantne ke liye dawat aur dua mein zaroor shirkat farmayen."),

  // ---------- Housewarming / Dinner ----------
  w(["housewarming"], "en", "New home", "Home Sweet Home", "We've moved!",
    "Come bless our new home with your presence and duas. Dinner will be served."),
  w(["housewarming"], "ur", "نیا گھر", "نیا گھر مبارک", "ہم نئے گھر میں منتقل ہو گئے ہیں",
    "اپنی آمد اور دعاؤں سے ہمارے نئے گھر کو برکت دیں۔ کھانے کا انتظام ہے۔"),
  w(["housewarming"], "roman", "Roman — Naya Ghar", "Naya Ghar Mubarak", "Hum naye ghar mein shift ho gaye hain!",
    "Apni aamad aur duaon se hamare naye ghar ko barkat dein. Khaane ka intezam hai."),
  w(["dinner-dawat"], "en", "Dinner", "Dinner is Served", "You are warmly invited to dinner",
    "Good food, great company and lots of gup-shup. We'd love to see you!"),
  w(["dinner-dawat"], "ur", "دعوتِ طعام", "دعوتِ طعام", "آپ کو کھانے پر مدعو کیا جاتا ہے",
    "مزیدار کھانے اور اچھی محفل کے ساتھ آپ کا انتظار رہے گا۔"),
  w(["dinner-dawat"], "roman", "Roman — Dawat", "Dawat-e-Taam", "Aap ko khaane par bulaya jata hai",
    "Mazedar khaane aur achi mehfil ke saath aap ka intezar rahega!"),

  // ---------- Corporate / Graduation ----------
  w(["corporate"], "en", "Corporate gala", "Exclusive Invitation", "You are cordially invited by",
    "to an evening of networking, recognition and celebration. Formal attire requested."),
  w(["graduation"], "en", "Graduation", "Class of 2026", "Please join us to celebrate",
    "this proud milestone. The tassel was worth the hassle!"),
  w(["graduation"], "roman", "Roman — Convocation", "Mubarak Ho!", "Degree mukammal hone ki khushi mein",
    "hamare saath jashan manayen. Aap ki duaon ka shukriya!"),
];

export function wordingsFor(categoryId: string) {
  const list = WORDINGS.filter((x) => x.categoryIds.includes(categoryId));
  return list.length ? list : WORDINGS.filter((x) => x.categoryIds.includes("wedding"));
}
