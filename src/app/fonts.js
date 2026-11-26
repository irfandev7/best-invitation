import {
  Abril_Fatface, Alex_Brush, Allura, Bodoni_Moda, Cinzel_Decorative, Comfortaa, Cormorant_SC, DM_Serif_Display, Dancing_Script, Forum, Gilda_Display, Herr_Von_Muellerhoff, Italiana, Italianno, Josefin_Sans, Kaushan_Script, Libre_Baskerville, Lobster, Marcellus, Monsieur_La_Doulaise, Montserrat, Mr_De_Haviland, Pacifico, Parisienne, Petit_Formal_Script, Philosopher, Pinyon_Script, Poiret_One, Prata, Quicksand, Raleway, Rouge_Script, Rozha_One, Sacramento, Satisfy, Tangerine, Tenor_Sans, Yeseva_One,
} from "next/font/google";

/*
 * Extra heading fonts for "Design your own card" (see src/lib/fonts.js). They are not preloaded:
 * a browser only downloads one when a card actually uses it.
 */

const f_pinyon = Pinyon_Script({ subsets: ["latin"], variable: "--font-pinyon", display: "swap", preload: false, weight: "400" });
const f_parisienne = Parisienne({ subsets: ["latin"], variable: "--font-parisienne", display: "swap", preload: false, weight: "400" });
const f_alexbrush = Alex_Brush({ subsets: ["latin"], variable: "--font-alexbrush", display: "swap", preload: false, weight: "400" });
const f_allura = Allura({ subsets: ["latin"], variable: "--font-allura", display: "swap", preload: false, weight: "400" });
const f_tangerine = Tangerine({ subsets: ["latin"], variable: "--font-tangerine", display: "swap", preload: false, weight: ["400", "700"] });
const f_dancing = Dancing_Script({ subsets: ["latin"], variable: "--font-dancing", display: "swap", preload: false });
const f_sacramento = Sacramento({ subsets: ["latin"], variable: "--font-sacramento", display: "swap", preload: false, weight: "400" });
const f_rouge = Rouge_Script({ subsets: ["latin"], variable: "--font-rouge", display: "swap", preload: false, weight: "400" });
const f_italianno = Italianno({ subsets: ["latin"], variable: "--font-italianno", display: "swap", preload: false, weight: "400" });
const f_satisfy = Satisfy({ subsets: ["latin"], variable: "--font-satisfy", display: "swap", preload: false, weight: "400" });
const f_kaushan = Kaushan_Script({ subsets: ["latin"], variable: "--font-kaushan", display: "swap", preload: false, weight: "400" });
const f_mrdehaviland = Mr_De_Haviland({ subsets: ["latin"], variable: "--font-mrdehaviland", display: "swap", preload: false, weight: "400" });
const f_monsieur = Monsieur_La_Doulaise({ subsets: ["latin"], variable: "--font-monsieur", display: "swap", preload: false, weight: "400" });
const f_petitformal = Petit_Formal_Script({ subsets: ["latin"], variable: "--font-petitformal", display: "swap", preload: false, weight: "400" });
const f_herrvon = Herr_Von_Muellerhoff({ subsets: ["latin"], variable: "--font-herrvon", display: "swap", preload: false, weight: "400" });
const f_lobster = Lobster({ subsets: ["latin"], variable: "--font-lobster", display: "swap", preload: false, weight: "400" });
const f_pacifico = Pacifico({ subsets: ["latin"], variable: "--font-pacifico", display: "swap", preload: false, weight: "400" });
const f_cinzeldeco = Cinzel_Decorative({ subsets: ["latin"], variable: "--font-cinzeldeco", display: "swap", preload: false, weight: ["400", "700"] });
const f_marcellus = Marcellus({ subsets: ["latin"], variable: "--font-marcellus", display: "swap", preload: false, weight: "400" });
const f_cormorantsc = Cormorant_SC({ subsets: ["latin"], variable: "--font-cormorantsc", display: "swap", preload: false, weight: ["400", "600"] });
const f_forum = Forum({ subsets: ["latin"], variable: "--font-forum", display: "swap", preload: false, weight: "400" });
const f_italiana = Italiana({ subsets: ["latin"], variable: "--font-italiana", display: "swap", preload: false, weight: "400" });
const f_gilda = Gilda_Display({ subsets: ["latin"], variable: "--font-gilda", display: "swap", preload: false, weight: "400" });
const f_prata = Prata({ subsets: ["latin"], variable: "--font-prata", display: "swap", preload: false, weight: "400" });
const f_yeseva = Yeseva_One({ subsets: ["latin"], variable: "--font-yeseva", display: "swap", preload: false, weight: "400" });
const f_abril = Abril_Fatface({ subsets: ["latin"], variable: "--font-abril", display: "swap", preload: false, weight: "400" });
const f_bodoni = Bodoni_Moda({ subsets: ["latin"], variable: "--font-bodoni", display: "swap", preload: false });
const f_dmserif = DM_Serif_Display({ subsets: ["latin"], variable: "--font-dmserif", display: "swap", preload: false, weight: "400" });
const f_baskerville = Libre_Baskerville({ subsets: ["latin"], variable: "--font-baskerville", display: "swap", preload: false, weight: ["400", "700"] });
const f_rozha = Rozha_One({ subsets: ["latin"], variable: "--font-rozha", display: "swap", preload: false, weight: "400" });
const f_montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap", preload: false });
const f_josefin = Josefin_Sans({ subsets: ["latin"], variable: "--font-josefin", display: "swap", preload: false });
const f_raleway = Raleway({ subsets: ["latin"], variable: "--font-raleway", display: "swap", preload: false });
const f_tenor = Tenor_Sans({ subsets: ["latin"], variable: "--font-tenor", display: "swap", preload: false, weight: "400" });
const f_poiret = Poiret_One({ subsets: ["latin"], variable: "--font-poiret", display: "swap", preload: false, weight: "400" });
const f_philosopher = Philosopher({ subsets: ["latin"], variable: "--font-philosopher", display: "swap", preload: false, weight: ["400", "700"] });
const f_quicksand = Quicksand({ subsets: ["latin"], variable: "--font-quicksand", display: "swap", preload: false });
const f_comfortaa = Comfortaa({ subsets: ["latin"], variable: "--font-comfortaa", display: "swap", preload: false });

export const extraFontVars = [f_pinyon, f_parisienne, f_alexbrush, f_allura, f_tangerine, f_dancing, f_sacramento, f_rouge, f_italianno, f_satisfy, f_kaushan, f_mrdehaviland, f_monsieur, f_petitformal, f_herrvon, f_lobster, f_pacifico, f_cinzeldeco, f_marcellus, f_cormorantsc, f_forum, f_italiana, f_gilda, f_prata, f_yeseva, f_abril, f_bodoni, f_dmserif, f_baskerville, f_rozha, f_montserrat, f_josefin, f_raleway, f_tenor, f_poiret, f_philosopher, f_quicksand, f_comfortaa].map((f) => f.variable).join(" ");
