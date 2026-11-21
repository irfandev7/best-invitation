import { PALETTES } from "./seed";
import type { HeadingFont, Palette, TemplateStyle } from "./types";

export interface Greeting {
  id: string;
  title: string;
  urdu: string;
  message: string;
  style: TemplateStyle;
  palette: Palette;
  font: HeadingFont;
}

const g = (id: string, title: string, urdu: string, message: string, style: TemplateStyle, pal: keyof typeof PALETTES, font: HeadingFont = "script"): Greeting => ({
  id,
  title,
  urdu,
  message,
  style,
  palette: PALETTES[pal],
  font,
});

export const GREETINGS: Greeting[] = [
  g("eid", "Eid Mubarak", "عید مبارک", "May this Eid fill your home with peace, your heart with joy and your life with endless blessings.", "mandala", "royalBlue"),
  g("ramadan", "Ramadan Mubarak", "رمضان مبارک", "May this blessed month bring you closer to Allah and fill your days with barakah and sukoon.", "celestial", "midnight", "classic"),
  g("jumma", "Jumma Mubarak", "جمعہ مبارک", "May Allah accept your duas and shower His mercy upon you and your family this Friday.", "arch", "emeraldGold", "classic"),
  g("azadi", "Happy Independence Day", "یومِ آزادی مبارک", "Pakistan Zindabad! Celebrating the freedom, the people and the dreams of our beloved homeland.", "garland", "forestGold", "classic"),
  g("birthday", "Happy Birthday", "سالگرہ مبارک", "Wishing you a year full of laughter, good health and every happiness you deserve.", "playful", "candy", "round"),
  g("anniversary", "Happy Anniversary", "شادی کی سالگرہ مبارک", "May your love keep growing stronger with every passing year. Ameen!", "floral", "roseGold"),
  g("shaadi", "Shaadi Mubarak", "شادی مبارک", "May Allah bless this beautiful union with love, understanding and a lifetime of happiness.", "royal", "maroonGold"),
  g("baby", "Welcome Little One", "نئے مہمان کی مبارکباد", "Congratulations on your precious bundle of joy! May the baby be a source of endless blessings.", "watercolor", "babyBlue", "round"),
  g("congrats", "Congratulations", "مبارکباد", "So proud of you! May this success be the first of many more to come.", "deco", "onyxGold", "classic"),
  g("getwell", "Get Well Soon", "جلد صحتیابی", "Praying for your speedy recovery. May Allah grant you complete shifa. Ameen.", "botanical", "sageGreen"),
  g("thanks", "Thank You", "شکریہ", "Thank you from the bottom of our hearts for your love, presence and duas.", "minimal", "champagne"),
  g("condolence", "Inna Lillahi wa Inna Ilayhi Raji'un", "تعزیت", "Our deepest condolences. May Allah grant the departed soul the highest place in Jannah and give the family sabr.", "minimal", "dustyBlue", "classic"),
];
