import { PALETTES } from "./palettes";
import type { HeadingFont, Palette, TemplateStyle } from "./types";

/**
 * Free greeting cards (download as image / share on WhatsApp).
 * The catalogue is generated from occasions × fitting designs, so ids stay stable:
 * each occasion gets 10 cards with different looks and rotating messages.
 */

export interface Greeting {
  id: string;
  occasion: string;
  group: GreetingGroup;
  title: string;
  urdu: string;
  message: string;
  style: TemplateStyle;
  palette: Palette;
  font: HeadingFont;
}

export type GreetingGroup = "islamic" | "national" | "family" | "wishes" | "festivals";

export const GROUP_LABEL: Record<GreetingGroup, [string, string]> = {
  islamic: ["Islamic", "اسلامی"],
  national: ["Pakistan", "پاکستان"],
  family: ["Family & life", "خاندان اور زندگی"],
  wishes: ["Everyday wishes", "روزمرہ پیغامات"],
  festivals: ["Festivals", "تہوار"],
};

type Look = [TemplateStyle, string, HeadingFont];

const LOOKS: Record<string, Look[]> = {
  islamic: [
    ["mandala", "royalBlue", "script"], ["arch", "emeraldGold", "classic"], ["jaali", "jadeGold", "classic"], ["celestial", "midnight", "script"],
    ["jaali", "midnightGold", "classic"], ["arch", "ivory", "classic"], ["mandala", "forestGold", "script"], ["celestial", "navyGold", "classic"],
    ["minimal", "champagne", "script"], ["deco", "onyxGold", "classic"], ["pressed", "emeraldFoil", "script"], ["goldrose", "creamGold", "classic"],
    ["jaali", "indigoSilver", "classic"], ["arch", "copperTeal", "script"], ["mandala", "oliveGold", "classic"],
  ],
  national: [
    ["fireworks", "pakGreen", "classic"], ["bunting", "pakGreen", "round"], ["jaali", "pakGreen", "classic"], ["royal", "forestGold", "classic"],
    ["garland", "forestGold", "classic"], ["modern", "pakGreen", "sans"], ["celestial", "pakGreen", "classic"], ["minimal", "mintCream", "classic"],
    ["arch", "emeraldGold", "classic"], ["deco", "jadeGold", "sans"], ["botanical", "sageGreen", "elegant"],
  ],
  love: [
    ["floral", "roseGold", "script"], ["royal", "maroonGold", "script"], ["hydrangea", "blushHydrangea", "script"], ["goldrose", "creamGold", "script"],
    ["pressed", "plumFoil", "script"], ["watercolor", "peony", "script"], ["deco", "wineGold", "elegant"], ["celestial", "valentine", "script"],
    ["mandala", "maroonGold", "script"], ["floral", "pearlBlush", "script"], ["hydrangea", "lilacHydrangea", "script"], ["jaali", "ruby", "classic"],
  ],
  baby: [
    ["watercolor", "babyBlue", "round"], ["hydrangea", "hydrangeaBlue", "round"], ["bunting", "skyPink", "round"], ["celestial", "babyBlue", "round"],
    ["floral", "pearlBlush", "script"], ["playful", "mintPink", "round"], ["watercolor", "blushHydrangea", "script"], ["botanical", "mintCream", "round"],
  ],
  party: [
    ["playful", "candy", "round"], ["bunting", "festive", "round"], ["fireworks", "festive", "sans"], ["bunting", "lemonade", "round"],
    ["watercolor", "coral", "round"], ["playful", "skyPink", "round"], ["celestial", "duskPurple", "round"], ["fireworks", "midnightGold", "sans"],
    ["bunting", "skyPink", "round"], ["floral", "berry", "script"], ["garland", "candy", "script"],
  ],
  success: [
    ["deco", "onyxGold", "classic"], ["modern", "navyGold", "sans"], ["fireworks", "royalBlue", "sans"], ["royal", "navyGold", "classic"],
    ["minimal", "ivory", "classic"], ["celestial", "midnightGold", "sans"], ["deco", "midnightGold", "classic"], ["modern", "slateCopper", "sans"],
    ["bunting", "navyGold", "sans"], ["goldrose", "creamGold", "classic"],
  ],
  calm: [
    ["botanical", "sageGreen", "elegant"], ["minimal", "champagne", "elegant"], ["watercolor", "dustyBlue", "script"], ["hydrangea", "hydrangeaBlue", "elegant"],
    ["goldrose", "sageGold", "script"], ["floral", "lilacSilver", "script"], ["minimal", "frost", "classic"], ["botanical", "mossCream", "script"],
    ["watercolor", "seafoam", "script"], ["floral", "apricot", "script"],
  ],
  sombre: [
    ["minimal", "softWhite", "classic"], ["arch", "softWhite", "classic"], ["minimal", "dustyBlue", "classic"], ["botanical", "softWhite", "elegant"],
    ["jaali", "softWhite", "classic"], ["minimal", "frost", "classic"], ["arch", "frost", "classic"], ["botanical", "sageGreen", "elegant"],
  ],
  christmas: [
    ["winter", "christmasRed", "script"], ["winter", "evergreen", "classic"], ["winter", "snow", "script"], ["bunting", "christmasRed", "round"],
    ["celestial", "evergreen", "classic"], ["botanical", "christmasRed", "script"], ["winter", "frost", "script"], ["royal", "wineGold", "classic"],
  ],
  night: [
    ["fireworks", "newYear", "sans"], ["fireworks", "midnightGold", "classic"], ["deco", "onyxGold", "classic"], ["celestial", "duskPurple", "sans"],
    ["fireworks", "festive", "round"], ["deco", "midnightGold", "sans"], ["winter", "indigoSilver", "classic"], ["celestial", "newYear", "classic"],
  ],
  diya: [
    ["mandala", "diyaGlow", "script"], ["garland", "diyaGlow", "script"], ["fireworks", "diyaGlow", "classic"], ["mandala", "marigold", "classic"],
    ["arch", "royalGold", "classic"], ["jaali", "henna", "script"], ["garland", "marigold", "script"], ["royal", "maroonGold", "classic"],
  ],
  colour: [
    ["watercolor", "holiColors", "round"], ["playful", "holiColors", "round"], ["bunting", "lemonade", "round"], ["floral", "holiColors", "script"],
    ["fireworks", "festive", "round"], ["watercolor", "coral", "round"], ["playful", "kiteSky", "round"], ["bunting", "kiteSky", "round"],
  ],
  spring: [
    ["floral", "pastelEgg", "script"], ["botanical", "pastelEgg", "elegant"], ["watercolor", "lilacSilver", "script"], ["hydrangea", "lilacHydrangea", "script"],
    ["floral", "sunflower", "round"], ["bunting", "pastelEgg", "round"], ["botanical", "pistachio", "script"], ["floral", "cherryBlossom", "script"],
  ],
};

/** [id, group, look set, title, Urdu title, messages…] */
type Occ = [string, GreetingGroup, keyof typeof LOOKS, string, string, string[]];

const OCCASIONS: Occ[] = [
  // ---- Islamic ----
  ["eid", "islamic", "islamic", "Eid Mubarak", "عید مبارک", ["May this Eid fill your home with peace, your heart with joy and your life with endless blessings.", "Wishing you and your family a joyful Eid full of love, laughter and barakah.", "Eid ki dher saari khushiyan aap aur aap ke ghar walon ko mubarak ho!"]],
  ["eid-adha", "islamic", "islamic", "Eid ul Adha Mubarak", "عید الاضحیٰ مبارک", ["May Allah accept your sacrifice and bless your home with peace and plenty.", "On this blessed Eid ul Adha, may your faith grow stronger and your heart lighter.", "Bari Eid mubarak! Allah aap ki qurbani qabool farmaye. Ameen."]],
  ["ramadan", "islamic", "islamic", "Ramadan Mubarak", "رمضان مبارک", ["May this blessed month bring you closer to Allah and fill your days with barakah and sukoon.", "Wishing you a Ramadan of patience, prayer and peace.", "Ramazan ul Mubarak! Allah hamare rozay aur ibadat qabool farmaye."]],
  ["jumma", "islamic", "islamic", "Jumma Mubarak", "جمعہ مبارک", ["May Allah accept your duas and shower His mercy upon you and your family this Friday.", "A blessed Friday to you. Remember us in your duas.", "Jumma Mubarak! Allah aap ko har pal khush rakhay."]],
  ["chand-raat", "islamic", "islamic", "Chand Raat Mubarak", "چاند رات مبارک", ["The moon is here! Wishing you a sparkling Chand Raat full of mehndi, bangles and joy.", "May the new moon bring new happiness to your home.", "Chand Raat Mubarak! Choorian, mehndi aur dher saari khushiyan."]],
  ["shab-e-barat", "islamic", "islamic", "Shab-e-Barat Mubarak", "شبِ برات مبارک", ["May Allah forgive our sins and write the best for us this blessed night.", "On this night of forgiveness, may your duas be answered.", "Shab-e-Barat ki mubarak raat mein humein apni duaon mein yaad rakhiye."]],
  ["laylatul-qadr", "islamic", "islamic", "Laylatul Qadr", "لیلۃ القدر", ["May this Night of Power bring you mercy, forgiveness and endless blessings.", "Better than a thousand months — may your prayers tonight be accepted.", "Allah is raat ki barkat se hum sab ko nawazay. Ameen."]],
  ["milad", "islamic", "islamic", "Eid Milad-un-Nabi Mubarak", "عید میلاد النبی ﷺ مبارک", ["Celebrating the birth of the Prophet ﷺ, a mercy to all the worlds.", "May the love of the Prophet ﷺ light up your heart and home.", "Jashn-e-Eid Milad-un-Nabi ﷺ aap sab ko mubarak ho."]],
  ["islamic-new-year", "islamic", "islamic", "Islamic New Year Mubarak", "نیا اسلامی سال مبارک", ["May this new Hijri year bring you peace, health and closeness to Allah.", "Wishing you a blessed new year filled with iman and barakah.", "Naya Islami saal aap ke liye rehmaton bhara ho."]],
  ["hajj", "islamic", "islamic", "Hajj Mubarak", "حج مبارک", ["May Allah accept your Hajj and welcome you home with a pure heart.", "Labbaik Allahumma Labbaik! Congratulations on your blessed journey.", "Hajj Mubarak! Humein apni duaon mein yaad rakhiye ga."]],
  ["umrah", "islamic", "islamic", "Umrah Mubarak", "عمرہ مبارک", ["May your Umrah be accepted and your duas answered.", "Welcome back from the House of Allah. Umrah Mubarak!", "Allah aap ka Umrah qabool farmaye. Ameen."]],
  ["ameen", "islamic", "islamic", "Ameen Mubarak", "آمین مبارک", ["Congratulations on completing the Holy Quran! May it light your path forever.", "MashaAllah! A proud moment for the whole family.", "Quran Pak mukammal karne par dheron mubarakbad!"]],
  // ---- Pakistan ----
  ["azadi", "national", "national", "Happy Independence Day", "یومِ آزادی مبارک", ["Pakistan Zindabad! Celebrating the freedom, the people and the dreams of our beloved homeland.", "Jashn-e-Azadi Mubarak! May our green flag always fly high.", "Is parcham ke saaye talay hum ek hain. 14 August mubarak!"]],
  ["pakistan-day", "national", "national", "Pakistan Day Mubarak", "یومِ پاکستان مبارک", ["Remembering 23 March and the resolution that gave us a homeland.", "Proud to be Pakistani. Happy Pakistan Day!", "23 March — Qarardad-e-Pakistan ka din mubarak ho."]],
  ["quaid-day", "national", "national", "Quaid-e-Azam Day", "یومِ قائد", ["Unity, Faith, Discipline — remembering our great leader on 25 December.", "Thank you, Quaid, for the gift of Pakistan.", "Quaid-e-Azam Muhammad Ali Jinnah ko salam."]],
  ["iqbal-day", "national", "national", "Iqbal Day", "یومِ اقبال", ["Celebrating the poet of the East who dreamt of Pakistan.", "Khudi ko kar buland itna… Remembering Allama Iqbal.", "Shair-e-Mashriq Allama Iqbal ko khiraj-e-aqeedat."]],
  ["defence-day", "national", "national", "Defence Day", "یومِ دفاع", ["Saluting the brave defenders of our homeland on 6 September.", "Pakistan's heroes, we remember you with pride.", "Youm-e-Difa par apne shuhada ko salam."]],
  ["kashmir-day", "national", "national", "Kashmir Solidarity Day", "یومِ یکجہتی کشمیر", ["Standing with our Kashmiri brothers and sisters, today and always.", "In solidarity with Kashmir on 5 February.", "Kashmir ke saath yakjehti ka izhar."]],
  // ---- Family & life ----
  ["birthday", "family", "party", "Happy Birthday", "سالگرہ مبارک", ["Wishing you a year full of laughter, good health and every happiness you deserve.", "Another year older, wiser and more wonderful. Happy Birthday!", "Saalgirah mubarak! Allah aap ko lambi umar aur dher saari khushiyan de."]],
  ["birthday-kids", "family", "party", "Happy Birthday, Little Star", "ننھے ستارے کی سالگرہ", ["Cake, balloons and lots of fun — have the best birthday ever!", "You make every day brighter. Happy Birthday, champ!", "Pyare bachay ko saalgirah bohat bohat mubarak!"]],
  ["anniversary", "family", "love", "Happy Anniversary", "شادی کی سالگرہ مبارک", ["May your love keep growing stronger with every passing year. Ameen!", "Here's to many more years of love, laughter and togetherness.", "Shaadi ki saalgirah mubarak! Allah aap ki jodi salamat rakhay."]],
  ["shaadi", "family", "love", "Shaadi Mubarak", "شادی مبارک", ["May Allah bless this beautiful union with love, understanding and a lifetime of happiness.", "Congratulations to the lovely couple on the start of forever.", "Shaadi bohat bohat mubarak ho! Allah naya safar aasaan kare."]],
  ["nikah", "family", "love", "Nikah Mubarak", "نکاح مبارک", ["Barakallahu lakuma — may Allah bless you both and unite you in goodness.", "Congratulations on your Nikah. May your home be full of sukoon.", "Nikah mubarak! Allah dono ko hamesha khush rakhay."]],
  ["engagement", "family", "love", "Mangni Mubarak", "منگنی مبارک", ["Congratulations on your engagement! Wishing you a beautiful journey ahead.", "Two hearts, one promise. So happy for you both!", "Mangni bohat mubarak ho! Ab shaadi ka intezar hai."]],
  ["baby-boy", "family", "baby", "It's a Boy!", "بیٹا مبارک", ["Congratulations on your baby boy! May he grow up to be your pride and joy.", "Welcome to the world, little prince.", "Bete ki pedaish par dheron mubarakbad!"]],
  ["baby-girl", "family", "baby", "It's a Girl!", "رحمت کی آمد مبارک", ["Congratulations on your baby girl — a blessing and a rehmat in your home.", "Welcome to the world, little princess.", "Beti Allah ki rehmat hai. Bohat mubarak ho!"]],
  ["new-baby", "family", "baby", "Welcome Little One", "ننھے مہمان کی مبارکباد", ["Congratulations on your precious bundle of joy! May the baby be a source of endless blessings.", "Tiny hands, tiny feet, endless love.", "Nanhay mehmaan ki aamad mubarak ho!"]],
  ["new-home", "family", "calm", "New Home Mubarak", "نیا گھر مبارک", ["May your new home be filled with love, laughter and barakah.", "Congratulations on your new home! Here's to new memories.", "Naya ghar bohat mubarak ho. Allah isay khushiyon se bhar de."]],
  ["mothers-day", "family", "love", "Happy Mother's Day", "ماں کا دن مبارک", ["For all your love, duas and sacrifices — thank you, Ammi.", "Jannat is under your feet. Happy Mother's Day!", "Ammi jaan, aap duniya ki sab se pyari maa hain."]],
  ["fathers-day", "family", "success", "Happy Father's Day", "والد کا دن مبارک", ["Thank you, Abbu, for being our strength and our shade.", "To the hero of our family — Happy Father's Day!", "Abbu jaan, aap ki mohabbat ka koi badal nahi."]],
  ["graduation", "family", "success", "Congratulations, Graduate!", "کامیابی مبارک", ["So proud of you! The tassel was worth the hassle.", "Your hard work paid off. The future is yours!", "Degree mukammal karne par dheron mubarakbad!"]],
  ["results", "family", "success", "Congratulations on Your Result", "نتیجہ مبارک", ["Top marks for a top student! Well done.", "Your hard work shows. Keep shining!", "Shandar nataij par bohat bohat mubarak ho!"]],
  ["new-job", "family", "success", "New Job Mubarak", "نئی نوکری مبارک", ["Congratulations on your new job! They're lucky to have you.", "New beginnings, new success. Best of luck!", "Nayi naukri mubarak ho! Allah barkat de."]],
  ["promotion", "family", "success", "Promotion Mubarak", "ترقی مبارک", ["Well deserved! Congratulations on your promotion.", "Onwards and upwards — so proud of you.", "Taraqqi bohat mubarak ho!"]],
  ["retirement", "family", "calm", "Happy Retirement", "ریٹائرمنٹ مبارک", ["Congratulations on a wonderful career. Enjoy the next chapter!", "Time to relax, travel and enjoy every moment.", "Ab aaram karein aur zindagi ka lutf uthayein!"]],
  // ---- Everyday wishes ----
  ["congrats", "wishes", "success", "Congratulations", "مبارکباد", ["So proud of you! May this success be the first of many more to come.", "You did it! Congratulations from all of us.", "Dheron mubarakbad! Allah mazeed kamyabiyan de."]],
  ["good-luck", "wishes", "success", "Best of Luck", "نیک خواہشات", ["Wishing you all the best — you've got this!", "May success follow you in everything you do.", "Allah aap ko kamyab kare. Best of luck!"]],
  ["getwell", "wishes", "calm", "Get Well Soon", "جلد صحتیابی", ["Praying for your speedy recovery. May Allah grant you complete shifa. Ameen.", "Sending healing thoughts and warm wishes your way.", "Allah aap ko jald sehat-e-kamila ata farmaye."]],
  ["thanks", "wishes", "calm", "Thank You", "شکریہ", ["Thank you from the bottom of our hearts for your love, presence and duas.", "Your kindness means the world to us.", "Aap ka bohat bohat shukriya!"]],
  ["sorry", "wishes", "calm", "I'm Sorry", "معذرت", ["I'm truly sorry. You mean a lot to me.", "Let's start again — I'm sorry.", "Mujhe maaf kar dein, please."]],
  ["miss-you", "wishes", "love", "Miss You", "یاد آ رہی ہے", ["Every day feels a little emptier without you.", "Distance means nothing when someone means so much.", "Aap ki bohat yaad aa rahi hai."]],
  ["friendship", "wishes", "party", "Happy Friendship Day", "دوستی کا دن مبارک", ["Thanks for being the best friend anyone could ask for.", "Friends like you are family we choose.", "Yaari zindabad! Happy Friendship Day."]],
  ["teachers", "wishes", "success", "Thank You, Teacher", "یومِ اساتذہ مبارک", ["Thank you for teaching, guiding and believing in us.", "A good teacher lights the way. Thank you!", "Ustad ka shukriya ada karna mumkin nahi."]],
  ["love", "wishes", "love", "With Love", "محبت کے ساتھ", ["You are my favourite person in the whole world.", "Every moment with you is a gift.", "Aap meri zindagi ki sab se bari khushi hain."]],
  ["good-morning", "wishes", "calm", "Good Morning", "صبح بخیر", ["Rise and shine! May your day be as beautiful as your smile.", "A fresh new day, a fresh new start. Good morning!", "Subha bakhair! Allah aap ka din acha guzaray."]],
  ["good-night", "wishes", "night", "Good Night", "شب بخیر", ["Sweet dreams and a peaceful night.", "May Allah keep you safe tonight. Good night!", "Shab bakhair! Achi neend aaye."]],
  ["welcome-home", "wishes", "calm", "Welcome Home", "خوش آمدید", ["Welcome home! We missed you so much.", "Home is brighter with you back.", "Ghar wapsi mubarak! Bohat yaad kiya aap ko."]],
  ["safe-travels", "wishes", "calm", "Safe Travels", "سفر بخیر", ["Wishing you a safe journey and lots of happy memories.", "Bon voyage! Come back soon.", "Allah aap ka safar asaan aur mehfooz kare."]],
  ["womens-day", "wishes", "love", "Happy Women's Day", "خواتین کا دن مبارک", ["Celebrating the strong, kind and brilliant women in our lives.", "Here's to women who lift each other up.", "Aurat ki azmat ko salam!"]],
  ["condolence", "wishes", "sombre", "Inna Lillahi wa Inna Ilayhi Raji'un", "تعزیت", ["Our deepest condolences. May Allah grant the departed soul the highest place in Jannah and give the family sabr.", "Our thoughts and duas are with you and your family.", "Allah marhoom ki maghfirat farmaye aur ghar walon ko sabr de."]],
  // ---- Festivals ----
  ["christmas", "festivals", "christmas", "Merry Christmas", "کرسمس مبارک", ["Wishing you a Christmas full of peace, love and joy.", "May the warmth of the season fill your home.", "Christmas ki dher saari khushiyan mubarak!"]],
  ["new-year", "festivals", "night", "Happy New Year", "نیا سال مبارک", ["Cheers to a new year full of health, happiness and success!", "New year, new dreams, new blessings.", "Naya saal aap ke liye dher saari khushiyan laye."]],
  ["diwali", "festivals", "diya", "Happy Diwali", "دیوالی مبارک", ["May the festival of lights brighten your life with joy and prosperity.", "Wishing you a sparkling Diwali with your loved ones.", "Diwali ki roshniyan aap ki zindagi roshan karein."]],
  ["holi", "festivals", "colour", "Happy Holi", "ہولی مبارک", ["May your life be as colourful as Holi!", "Splash, smile and celebrate — Happy Holi!", "Rangon bhari Holi mubarak!"]],
  ["easter", "festivals", "spring", "Happy Easter", "ایسٹر مبارک", ["Wishing you hope, joy and new beginnings this Easter.", "May the blessings of Easter fill your heart.", "Easter ki khushiyan mubarak ho!"]],
  ["basant", "festivals", "colour", "Basant Mubarak", "بسنت مبارک", ["Kites, colours and spring — Basant Mubarak!", "Bo Kata! Wishing you a sunny, joyful Basant.", "Peeli basant aur patangon ka mela mubarak!"]],
];

/** Each occasion gets this many designs. */
const PER_OCCASION = 10;

export const GREETINGS: Greeting[] = OCCASIONS.flatMap(([id, group, lookKey, title, urdu, messages], o) => {
  const looks = LOOKS[lookKey];
  return Array.from({ length: PER_OCCASION }).map((_, i) => {
    const [style, pal, font] = looks[(i + o * 3) % looks.length];
    return {
      id: i === 0 ? id : `${id}-${i + 1}`,
      occasion: id,
      group,
      title,
      urdu,
      message: messages[i % messages.length],
      style,
      palette: PALETTES[pal] ?? PALETTES.royalGold,
      font,
    };
  });
});

/** Occasions in catalogue order, for the filter chips. */
export const GREETING_OCCASIONS = OCCASIONS.map(([id, group, , title, urdu]) => ({ id, group, title, urdu }));
