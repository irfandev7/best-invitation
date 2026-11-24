/**
 * Terms & Conditions and Privacy Policy text, in English and Urdu.
 * Edit the wording here; /terms and /privacy render it (src/components/site/LegalPage.jsx).
 *
 * Shape of a document: { title, summary, sections: [{ id, title, blocks, contact? }] }
 *  - text is always { en, ur }; `{site}` is replaced with the business name from Settings
 *  - a block is a paragraph ({ en, ur }) or a list ({ list: [items] })
 *  - a list item may start with a bold label ({ label: { en, ur } }) or a code name ({ label: "bi_user" })
 *  - `contact: true` adds the business contact details (Admin → Contact page) under that section
 * Change LEGAL_UPDATED whenever the meaning of either document changes.
 */

export const LEGAL_UPDATED = { iso: "2026-11-23", en: "23 November 2026", ur: "23 نومبر 2026" };

const tx = (en, ur) => ({ en, ur });
const list = (...items) => ({ list: items });
const item = (label, en, ur) => ({ label, en, ur });

/* ---------------------------------- Terms ---------------------------------- */

export const TERMS = {
  title: tx("Terms & Conditions", "شرائط و ضوابط"),
  summary: tx(
    "These terms explain the rules for using {site}: what we provide, what we expect from you and how payment works. We've kept them short and in plain language.",
    "یہ شرائط بتاتی ہیں کہ {site} کیسے استعمال کیا جائے: ہم کیا فراہم کرتے ہیں، آپ سے کیا توقع ہے اور ادائیگی کیسے ہوتی ہے۔ ہم نے انہیں مختصر اور آسان زبان میں رکھا ہے۔",
  ),
  sections: [
    {
      id: "agreement",
      title: tx("Agreeing to these terms", "ان شرائط سے اتفاق"),
      blocks: [
        tx(
          "These Terms & Conditions apply to everyone who uses the {site} website — people who create invitations (“hosts”) and people who open them (“guests”). By creating an account, making an invitation or otherwise using the site, you agree to these terms and to our Privacy Policy. If you don't agree, please don't use the site.",
          "یہ شرائط و ضوابط {site} کی ویب سائٹ استعمال کرنے والے ہر شخص پر لاگو ہوتی ہیں — دعوت نامہ بنانے والے میزبان بھی اور اسے کھولنے والے مہمان بھی۔ اکاؤنٹ بنا کر، دعوت نامہ تیار کر کے یا ویب سائٹ کسی بھی طرح استعمال کر کے آپ ان شرائط اور ہماری پرائیویسی پالیسی سے اتفاق کرتے ہیں۔ اگر آپ متفق نہیں ہیں تو براہِ کرم ویب سائٹ استعمال نہ کریں۔",
        ),
        tx(
          "If you use the site for someone else, such as a family member, you confirm that you have their permission.",
          "اگر آپ کسی اور (مثلاً خاندان کے کسی فرد) کی طرف سے ویب سائٹ استعمال کر رہے ہیں تو آپ تصدیق کرتے ہیں کہ آپ کو ان کی اجازت حاصل ہے۔",
        ),
      ],
    },
    {
      id: "service",
      title: tx("Our service", "ہماری سروس"),
      blocks: [
        tx(
          "{site} lets you design digital invitation cards for weddings and other events, share them as a link (for example on WhatsApp) and manage the replies. Depending on the design and options you choose, you can:",
          "{site} کے ذریعے آپ شادی اور دوسری تقریبات کے لیے ڈیجیٹل دعوت نامے بنا سکتے ہیں، انہیں لنک کی صورت میں (مثلاً واٹس ایپ پر) بھیج سکتے ہیں اور جوابات سنبھال سکتے ہیں۔ منتخب ڈیزائن اور آپشنز کے مطابق آپ:",
        ),
        list(
          tx("Customise a design with your names, dates, venues, photos, music and message.", "کسی ڈیزائن میں اپنے نام، تاریخیں، مقامات، تصاویر، موسیقی اور پیغام شامل کر سکتے ہیں۔"),
          tx("Keep a guest list, send personal links, and collect RSVPs and wishes.", "مہمانوں کی فہرست رکھ سکتے ہیں، ذاتی لنک بھیج سکتے ہیں، اور جوابات (RSVP) اور نیک خواہشات وصول کر سکتے ہیں۔"),
          tx("Edit the invitation at any time — guests always see the latest version.", "کسی بھی وقت دعوت نامہ بدل سکتے ہیں — مہمان ہمیشہ تازہ ترین ورژن دیکھیں گے۔"),
          tx("Ask our team for changes or a custom design from your account.", "اپنے اکاؤنٹ سے ہماری ٹیم سے تبدیلی یا اپنی پسند کا ڈیزائن بنوانے کی درخواست کر سکتے ہیں۔"),
        ),
        tx(
          "Some designs and greeting cards are free. Others are premium and must be paid for before they can be used without a watermark (see “Premium designs and payment”).",
          "کچھ ڈیزائن اور مبارکباد کارڈ مفت ہیں۔ باقی پریمیم ہیں، جنہیں واٹر مارک کے بغیر استعمال کرنے کے لیے ادائیگی ضروری ہے (دیکھیں ”پریمیم ڈیزائن اور ادائیگی“)۔",
        ),
      ],
    },
    {
      id: "accounts",
      title: tx("Your account and edit links", "آپ کا اکاؤنٹ اور ایڈٹ لنک"),
      blocks: [
        tx(
          "You can make an invitation without an account, but an account keeps all your invitations in one place. You can sign up with your email and a password, or with Google.",
          "آپ اکاؤنٹ کے بغیر بھی دعوت نامہ بنا سکتے ہیں، لیکن اکاؤنٹ ہونے سے آپ کے تمام دعوت نامے ایک جگہ رہتے ہیں۔ آپ ای میل اور پاس ورڈ یا گوگل کے ذریعے اکاؤنٹ بنا سکتے ہیں۔",
        ),
        list(
          tx("Give accurate details and keep them up to date.", "درست معلومات دیں اور انہیں تازہ رکھیں۔"),
          tx("Keep your password private. You are responsible for what happens in your account.", "اپنا پاس ورڈ کسی کو نہ بتائیں۔ آپ کے اکاؤنٹ میں ہونے والی سرگرمی کی ذمہ داری آپ کی ہے۔"),
          tx(
            "Every invitation has a private edit link. Anyone who has it can change the invitation and see its guest list, so share it only with people you trust.",
            "ہر دعوت نامے کا ایک نجی ایڈٹ لنک ہوتا ہے۔ جس کے پاس یہ لنک ہو وہ دعوت نامہ بدل سکتا ہے اور مہمانوں کی فہرست دیکھ سکتا ہے، اس لیے اسے صرف قابلِ اعتماد لوگوں کو دیں۔",
          ),
          tx("Tell us straight away if you think someone else is using your account or edit link.", "اگر آپ کو لگے کہ کوئی اور آپ کا اکاؤنٹ یا ایڈٹ لنک استعمال کر رہا ہے تو فوراً ہمیں بتائیں۔"),
        ),
      ],
    },
    {
      id: "acceptable-use",
      title: tx("Acceptable use", "ویب سائٹ کا درست استعمال"),
      blocks: [
        tx(
          "Invitations are shared with family and friends, so please keep them respectful. You must not use {site} to:",
          "دعوت نامے خاندان اور دوستوں کے ساتھ شیئر ہوتے ہیں، اس لیے براہِ کرم انہیں باوقار رکھیں۔ آپ {site} کو ان کاموں کے لیے استعمال نہیں کر سکتے:",
        ),
        list(
          tx(
            "Post anything illegal under the laws of Pakistan, or content that is obscene, hateful, threatening, defamatory or otherwise offensive.",
            "ایسا مواد شائع کرنا جو پاکستان کے قوانین کے تحت غیر قانونی ہو، یا فحش، نفرت انگیز، دھمکی آمیز، توہین آمیز یا کسی اور طرح ناگوار ہو۔",
          ),
          tx(
            "Impersonate another person or family, or make an invitation in someone's name without their permission.",
            "کسی دوسرے شخص یا خاندان کا روپ دھارنا، یا کسی کی اجازت کے بغیر اس کے نام سے دعوت نامہ بنانا۔",
          ),
          tx(
            "Upload photos or other material you don't have the right to use, or private details of people who haven't agreed to share them.",
            "ایسی تصاویر یا مواد اپ لوڈ کرنا جن کے استعمال کا آپ کو حق نہ ہو، یا ایسے لوگوں کی ذاتی معلومات جنہوں نے اس کی اجازت نہ دی ہو۔",
          ),
          tx("Send spam, run scams or fake events, or harvest other people's data.", "اسپام بھیجنا، دھوکہ دہی یا جعلی تقریبات کرنا، یا دوسروں کا ڈیٹا اکٹھا کرنا۔"),
          tx(
            "Try to hack, overload or copy the site, get into other people's invitations or accounts, or remove or hide the watermark on premium designs.",
            "ویب سائٹ کو ہیک کرنے، اس پر غیر ضروری بوجھ ڈالنے یا اس کی نقل کرنے، دوسروں کے دعوت ناموں یا اکاؤنٹس تک رسائی، یا پریمیم ڈیزائن کا واٹر مارک ہٹانے یا چھپانے کی کوشش کرنا۔",
          ),
        ),
        tx(
          "We may remove content or block access if we believe these rules have been broken.",
          "اگر ہمیں لگے کہ ان اصولوں کی خلاف ورزی ہوئی ہے تو ہم مواد ہٹا سکتے ہیں یا رسائی بند کر سکتے ہیں۔",
        ),
      ],
    },
    {
      id: "your-content",
      title: tx("Your content", "آپ کا مواد"),
      blocks: [
        tx(
          "The names, text, photos and other details you add to your invitations are yours, and your guests' replies and wishes belong to you and to them. We don't claim ownership of any of it.",
          "دعوت ناموں میں شامل کیے گئے نام، تحریر، تصاویر اور دیگر تفصیلات آپ کی ہیں، اور مہمانوں کے جوابات اور نیک خواہشات آپ اور ان کی ہیں۔ ہم ان میں سے کسی چیز کی ملکیت کا دعویٰ نہیں کرتے۔",
        ),
        tx(
          "To run the service, you allow us to store, copy, display and share your content — for example, to show your invitation to anyone who opens its link, to create the preview image that appears when the link is shared, and to let our team help with changes you ask for. This permission is only for providing the service and ends when the content is deleted.",
          "سروس چلانے کے لیے آپ ہمیں اپنا مواد محفوظ کرنے، اس کی نقل بنانے، دکھانے اور شیئر کرنے کی اجازت دیتے ہیں — مثلاً لنک کھولنے والے ہر شخص کو آپ کا دعوت نامہ دکھانا، لنک شیئر ہونے پر نظر آنے والی تصویر بنانا، اور آپ کی درخواست پر ہماری ٹیم کا تبدیلیوں میں مدد کرنا۔ یہ اجازت صرف سروس فراہم کرنے کے لیے ہے اور مواد حذف ہونے پر ختم ہو جاتی ہے۔",
        ),
        tx(
          "If you send us a review, you agree that once we approve it we may show it on the website with your name, city, event and rating. We won't use your invitations or photos to promote {site} without asking you first.",
          "اگر آپ ہمیں اپنی رائے (ریویو) بھیجتے ہیں تو آپ اتفاق کرتے ہیں کہ منظوری کے بعد ہم اسے آپ کے نام، شہر، تقریب اور ریٹنگ کے ساتھ ویب سائٹ پر دکھا سکتے ہیں۔ ہم آپ سے پوچھے بغیر آپ کے دعوت نامے یا تصاویر {site} کی تشہیر میں استعمال نہیں کریں گے۔",
        ),
        tx(
          "Our designs, templates, artwork, animations and software remain ours (or our licensors'). You may use them only to create and share your own invitations through the site.",
          "ہمارے ڈیزائن، ٹیمپلیٹس، آرٹ ورک، اینیمیشن اور سافٹ ویئر ہماری (یا ہمارے لائسنس دہندگان کی) ملکیت ہیں۔ آپ انہیں صرف ویب سائٹ کے ذریعے اپنے دعوت نامے بنانے اور شیئر کرنے کے لیے استعمال کر سکتے ہیں۔",
        ),
      ],
    },
    {
      id: "payment",
      title: tx("Premium designs and payment", "پریمیم ڈیزائن اور ادائیگی"),
      blocks: [
        list(
          tx("Prices are shown in Pakistani rupees on each design. Free designs stay free.", "ہر ڈیزائن پر قیمت پاکستانی روپوں میں درج ہے۔ مفت ڈیزائن ہمیشہ مفت رہیں گے۔"),
          tx(
            "You can customise and preview any premium design for free. Until it is paid for, it shows a small watermark.",
            "آپ کسی بھی پریمیم ڈیزائن کو مفت میں تیار کر کے دیکھ سکتے ہیں۔ ادائیگی تک اس پر ایک چھوٹا سا واٹر مارک نظر آتا ہے۔",
          ),
          tx(
            "Payment is arranged with us on WhatsApp and made by the method we agree there (for example JazzCash, Easypaisa or bank transfer). We never ask for card details on this website and don't store any.",
            "ادائیگی واٹس ایپ پر ہم سے طے کی جاتی ہے اور وہیں طے شدہ طریقے (مثلاً جاز کیش، ایزی پیسہ یا بینک ٹرانسفر) سے کی جاتی ہے۔ ہم اس ویب سائٹ پر کبھی کارڈ کی تفصیلات نہیں مانگتے اور نہ ہی محفوظ کرتے ہیں۔",
          ),
          tx(
            "Once we confirm your payment, we mark the invitation as paid and the watermark is removed.",
            "ادائیگی کی تصدیق کے بعد ہم دعوت نامے کو ”ادا شدہ“ کر دیتے ہیں اور واٹر مارک ہٹ جاتا ہے۔",
          ),
          tx(
            "Custom designs made just for you are priced individually; the price is shown on the design in your account.",
            "آپ کے لیے خاص طور پر بنائے گئے ڈیزائن کی قیمت الگ سے طے ہوتی ہے، جو آپ کے اکاؤنٹ میں اس ڈیزائن پر درج ہوتی ہے۔",
          ),
          tx(
            "We may change prices for new invitations at any time. A price change never affects an invitation you have already paid for.",
            "ہم نئے دعوت ناموں کی قیمتیں کسی بھی وقت بدل سکتے ہیں۔ قیمت میں تبدیلی کا اثر پہلے سے ادا شدہ دعوت نامے پر نہیں پڑتا۔",
          ),
        ),
      ],
    },
    {
      id: "refunds",
      title: tx("Refunds", "رقم کی واپسی"),
      blocks: [
        tx(
          "Because every design can be previewed for free before you pay, please check your invitation carefully first. Refunds are handled case by case: if something isn't right, contact us before your invitation is marked as paid or delivered, and we'll do our best to fix the problem or agree a refund with you.",
          "چونکہ ادائیگی سے پہلے ہر ڈیزائن مفت میں دیکھا جا سکتا ہے، اس لیے براہِ کرم پہلے اپنا دعوت نامہ اچھی طرح چیک کر لیں۔ رقم کی واپسی کا فیصلہ ہر معاملے کو دیکھ کر کیا جاتا ہے: اگر کچھ ٹھیک نہ ہو تو دعوت نامہ ”ادا شدہ“ یا ڈیلیور ہونے سے پہلے ہم سے رابطہ کریں، ہم مسئلہ حل کرنے یا آپ کے ساتھ رقم کی واپسی طے کرنے کی پوری کوشش کریں گے۔",
        ),
        tx(
          "After an invitation has been marked as paid and shared with guests, refunds are generally not possible, except where the law requires them.",
          "دعوت نامہ ادا شدہ ہونے اور مہمانوں کو بھیجے جانے کے بعد عموماً رقم واپس نہیں ہوتی، سوائے اس کے کہ قانون اس کا تقاضا کرے۔",
        ),
      ],
    },
    {
      id: "availability",
      title: tx("Availability and no warranty", "سروس کی دستیابی اور ضمانت"),
      blocks: [
        tx(
          "We work hard to keep the site and your invitation links online, but we can't promise the service will always be available, uninterrupted or free of errors. We may need to pause it for maintenance, and we may change, improve or retire designs and features over time.",
          "ہم ویب سائٹ اور آپ کے دعوت ناموں کے لنک ہر وقت چلانے کی پوری کوشش کرتے ہیں، لیکن یہ وعدہ نہیں کر سکتے کہ سروس ہمیشہ بغیر رکاوٹ یا غلطی کے دستیاب رہے گی۔ دیکھ بھال کے لیے اسے عارضی طور پر روکنا پڑ سکتا ہے، اور وقت کے ساتھ ہم ڈیزائن اور فیچرز بدل، بہتر یا ختم کر سکتے ہیں۔",
        ),
        tx(
          "The service is provided “as is”. Getting your link to guests also depends on things outside our control, such as WhatsApp, mobile networks and your guests' phones. Please double-check every event detail before sharing, and keep your own copy of anything important — for example, download your guest list as a CSV file.",
          "سروس ”جیسی ہے“ کی بنیاد پر فراہم کی جاتی ہے۔ لنک کا مہمانوں تک پہنچنا ایسی چیزوں پر بھی منحصر ہے جو ہمارے اختیار میں نہیں، جیسے واٹس ایپ، موبائل نیٹ ورک اور مہمانوں کے فون۔ شیئر کرنے سے پہلے تقریب کی ہر تفصیل دوبارہ دیکھ لیں اور اہم معلومات کی اپنی کاپی رکھیں — مثلاً مہمانوں کی فہرست CSV فائل میں ڈاؤن لوڈ کر لیں۔",
        ),
      ],
    },
    {
      id: "liability",
      title: tx("Limitation of liability", "ذمہ داری کی حد"),
      blocks: [
        tx(
          "To the fullest extent the law allows, {site} is not responsible for indirect or consequential losses — such as event costs, guests who miss the event or lost opportunities — or for problems caused by incorrect details you entered. If we are found responsible for a loss, our total liability is limited to the amount you paid us for the invitation concerned.",
          "قانون کی اجازت کی حد تک، {site} بالواسطہ یا نتیجتاً ہونے والے نقصانات — جیسے تقریب کے اخراجات، مہمانوں کا تقریب میں نہ پہنچ پانا یا کھوئے ہوئے مواقع — یا آپ کی درج کردہ غلط معلومات سے پیدا ہونے والے مسائل کا ذمہ دار نہیں۔ اگر کسی نقصان کی ذمہ داری ہم پر ثابت ہو تو ہماری کل ذمہ داری اس دعوت نامے کے لیے آپ کی ادا کردہ رقم تک محدود ہو گی۔",
        ),
        tx(
          "Nothing in these terms limits any rights you have under the law that cannot be limited.",
          "ان شرائط میں موجود کوئی بات آپ کے ان قانونی حقوق کو محدود نہیں کرتی جنہیں محدود نہیں کیا جا سکتا۔",
        ),
      ],
    },
    {
      id: "termination",
      title: tx("Suspension and termination", "معطلی اور خاتمہ"),
      blocks: [
        tx(
          "You can stop using {site} at any time. To close your account or delete an invitation, contact us and we'll remove it.",
          "آپ کسی بھی وقت {site} کا استعمال بند کر سکتے ہیں۔ اکاؤنٹ بند کرنے یا کوئی دعوت نامہ حذف کرنے کے لیے ہم سے رابطہ کریں، ہم اسے ہٹا دیں گے۔",
        ),
        tx(
          "We may suspend or remove an account, invitation or review that breaks these terms, misuses the service or puts other people at risk. Where it's reasonable, we'll tell you first and explain why.",
          "جو اکاؤنٹ، دعوت نامہ یا ریویو ان شرائط کی خلاف ورزی کرے، سروس کا غلط استعمال کرے یا دوسروں کو خطرے میں ڈالے، ہم اسے معطل یا حذف کر سکتے ہیں۔ جہاں مناسب ہو، ہم پہلے آپ کو بتائیں گے اور وجہ واضح کریں گے۔",
        ),
      ],
    },
    {
      id: "changes",
      title: tx("Changes to these terms", "شرائط میں تبدیلی"),
      blocks: [
        tx(
          "We may update these terms from time to time. The “Last updated” date at the top of this page shows when they last changed. If you keep using {site} after a change, you accept the updated terms.",
          "ہم وقتاً فوقتاً ان شرائط میں تبدیلی کر سکتے ہیں۔ اس صفحے کے اوپر ”آخری بار تازہ کاری“ کی تاریخ بتاتی ہے کہ آخری تبدیلی کب ہوئی۔ تبدیلی کے بعد بھی {site} استعمال کرنے کا مطلب ہے کہ آپ نئی شرائط قبول کرتے ہیں۔",
        ),
      ],
    },
    {
      id: "law",
      title: tx("Governing law", "قابلِ اطلاق قانون"),
      blocks: [
        tx(
          "These terms are governed by the laws of Pakistan, and the courts of Pakistan have jurisdiction over any dispute. Before going to court, please contact us — most problems can be solved with a quick conversation.",
          "یہ شرائط پاکستان کے قوانین کے تابع ہیں اور کسی بھی تنازع میں پاکستان کی عدالتوں کو اختیار حاصل ہو گا۔ عدالت جانے سے پہلے براہِ کرم ہم سے رابطہ کریں — زیادہ تر مسائل بات چیت سے حل ہو جاتے ہیں۔",
        ),
      ],
    },
    {
      id: "contact",
      title: tx("Contact us", "ہم سے رابطہ"),
      contact: true,
      blocks: [tx("Questions about these terms? Get in touch:", "ان شرائط کے بارے میں کوئی سوال ہو تو رابطہ کریں:")],
    },
  ],
};

/* --------------------------------- Privacy --------------------------------- */

export const PRIVACY = {
  title: tx("Privacy Policy", "پرائیویسی پالیسی"),
  summary: tx(
    "This policy explains what information {site} collects when you visit the site, create an invitation or open one as a guest, why we collect it, and the choices you have. In short: we only collect what we need to run your invitations, we never sell it, and you can ask us to delete it.",
    "یہ پالیسی بتاتی ہے کہ ویب سائٹ دیکھنے، دعوت نامہ بنانے یا بطور مہمان اسے کھولنے پر {site} کون سی معلومات جمع کرتا ہے، کیوں کرتا ہے، اور آپ کے پاس کیا اختیارات ہیں۔ مختصراً: ہم صرف وہی معلومات لیتے ہیں جو آپ کے دعوت نامے چلانے کے لیے ضروری ہوں، انہیں کبھی فروخت نہیں کرتے، اور آپ انہیں حذف کروا سکتے ہیں۔",
  ),
  sections: [
    {
      id: "collect",
      title: tx("What we collect", "ہم کون سی معلومات جمع کرتے ہیں"),
      blocks: [
        list(
          item(
            tx("Your account", "آپ کا اکاؤنٹ"),
            "Your name, email address and (optionally) WhatsApp number. Your password is stored only as a secure, scrambled “hash”, so nobody — including us — can read it. If you sign in with Google, Google shares your name, email address and profile photo with us; we never see your Google password.",
            "آپ کا نام، ای میل اور (اختیاری) واٹس ایپ نمبر۔ آپ کا پاس ورڈ صرف ایک محفوظ ”ہیش“ کی شکل میں رکھا جاتا ہے، اس لیے اسے کوئی — ہم بھی — نہیں پڑھ سکتا۔ گوگل سے لاگ ان کرنے پر گوگل ہمیں آپ کا نام، ای میل اور پروفائل تصویر دیتا ہے؛ آپ کا گوگل پاس ورڈ ہم کبھی نہیں دیکھتے۔",
          ),
          item(
            tx("Your invitations", "آپ کے دعوت نامے"),
            "The event details you enter — names, dates, times, venues, addresses, map links, messages and dress codes — any photos you upload, the design and music you choose, your name and WhatsApp number as the host, and an optional invitation password (stored as a hash).",
            "آپ کی درج کردہ تقریب کی تفصیلات — نام، تاریخیں، اوقات، مقامات، پتے، نقشے کے لنک، پیغامات اور ڈریس کوڈ — اپ لوڈ کی گئی تصاویر، منتخب ڈیزائن اور موسیقی، بطور میزبان آپ کا نام اور واٹس ایپ نمبر، اور دعوت نامے کا اختیاری پاس ورڈ (ہیش کی شکل میں)۔",
          ),
          item(
            tx("Guests and replies", "مہمان اور جوابات"),
            "Guest names and phone numbers that hosts add to their guest list, and the replies guests send: RSVPs (name, how many people are coming to each function and an optional message) and wishes (name and message).",
            "میزبان کی فہرست میں شامل مہمانوں کے نام اور فون نمبر، اور مہمانوں کے بھیجے گئے جوابات: RSVP (نام، ہر فنکشن میں آنے والوں کی تعداد اور اختیاری پیغام) اور نیک خواہشات (نام اور پیغام)۔",
          ),
          item(
            tx("Messages to us", "ہمیں بھیجے گئے پیغامات"),
            "What you send through the contact form (name, email or phone, subject and message), change and custom-design requests from your account (including any reference images), and reviews (name, city, event, rating and text).",
            "رابطہ فارم سے بھیجی گئی معلومات (نام، ای میل یا فون، موضوع اور پیغام)، اکاؤنٹ سے بھیجی گئی تبدیلی یا خاص ڈیزائن کی درخواستیں (حوالہ جاتی تصاویر سمیت)، اور ریویو (نام، شہر، تقریب، ریٹنگ اور تحریر)۔",
          ),
          item(
            tx("How you use the site", "ویب سائٹ کا استعمال"),
            "The pages you visit, how long you actively spend on each, your device type, browser and operating system, and where you came from (for example a search engine, social media or a direct visit). See “Visitor analytics” below.",
            "آپ کون سے صفحات دیکھتے ہیں، ہر صفحے پر کتنا وقت گزارتے ہیں، آپ کے آلے کی قسم، براؤزر اور آپریٹنگ سسٹم، اور آپ کہاں سے آئے (مثلاً سرچ انجن، سوشل میڈیا یا براہِ راست)۔ تفصیل نیچے ”وزیٹر اینالیٹکس“ میں ہے۔",
          ),
        ),
        tx(
          "We don't collect card or bank details on this website. Payments are arranged on WhatsApp, so payment messages and receipts stay in that chat.",
          "ہم اس ویب سائٹ پر کارڈ یا بینک کی تفصیلات جمع نہیں کرتے۔ ادائیگی واٹس ایپ پر طے ہوتی ہے، اس لیے ادائیگی کے پیغامات اور رسیدیں اسی چیٹ میں رہتی ہیں۔",
        ),
      ],
    },
    {
      id: "use",
      title: tx("How we use it", "ہم معلومات کیسے استعمال کرتے ہیں"),
      blocks: [
        list(
          tx("To create, host and show your invitations, and to count RSVPs and collect wishes for you.", "آپ کے دعوت نامے بنانے، محفوظ رکھنے اور دکھانے، اور آپ کے لیے جوابات گننے اور نیک خواہشات جمع کرنے کے لیے۔"),
          tx("To run your account, log you in and keep it secure.", "آپ کا اکاؤنٹ چلانے، لاگ ان کرنے اور اسے محفوظ رکھنے کے لیے۔"),
          tx("To answer your messages and requests, and to help you on WhatsApp.", "آپ کے پیغامات اور درخواستوں کا جواب دینے اور واٹس ایپ پر آپ کی مدد کے لیے۔"),
          tx("To activate premium invitations after payment.", "ادائیگی کے بعد پریمیم دعوت نامے فعال کرنے کے لیے۔"),
          tx(
            "To understand how the site is used so we can improve it, and to prevent abuse — for example by limiting repeated failed logins.",
            "یہ سمجھنے کے لیے کہ ویب سائٹ کیسے استعمال ہوتی ہے تاکہ اسے بہتر بنا سکیں، اور غلط استعمال روکنے کے لیے — مثلاً بار بار ناکام لاگ ان کو محدود کر کے۔",
          ),
          tx("To show approved reviews on the website.", "منظور شدہ ریویو ویب سائٹ پر دکھانے کے لیے۔"),
        ),
        tx("We don't sell your information or share it with advertisers.", "ہم آپ کی معلومات فروخت نہیں کرتے اور نہ ہی اشتہاری کمپنیوں کو دیتے ہیں۔"),
      ],
    },
    {
      id: "cookies",
      title: tx("Cookies and local storage", "کوکیز اور لوکل اسٹوریج"),
      blocks: [
        tx(
          "We use a few cookies and browser-storage items. All of them are set by {site} itself — there are no advertising or third-party tracking cookies.",
          "ہم چند کوکیز اور براؤزر اسٹوریج آئٹمز استعمال کرتے ہیں۔ یہ سب {site} خود رکھتا ہے — کوئی اشتہاری یا تھرڈ پارٹی ٹریکنگ کوکی استعمال نہیں ہوتی۔",
        ),
        list(
          item("bi_user", "Cookie that keeps you logged in to your account (30 days).", "کوکی جو آپ کو اکاؤنٹ میں لاگ ان رکھتی ہے (30 دن)۔"),
          item("bi_lang", "Cookie that remembers whether you chose English or Urdu (1 year).", "کوکی جو یاد رکھتی ہے کہ آپ نے انگریزی منتخب کی یا اردو (1 سال)۔"),
          item(
            "bi_oauth_state · bi_oauth_next",
            "Cookies used for 10 minutes during Google login, to protect it from forged requests and bring you back to the right page.",
            "گوگل لاگ ان کے دوران 10 منٹ کے لیے استعمال ہونے والی کوکیز، تاکہ جعلی درخواستوں سے بچاؤ ہو اور آپ درست صفحے پر واپس آئیں۔",
          ),
          item(
            "bi_unlock_…",
            "Cookie that remembers you entered the password of a protected invitation, so you don't have to type it again (60 days).",
            "کوکی جو یاد رکھتی ہے کہ آپ پاس ورڈ والے دعوت نامے کا پاس ورڈ درج کر چکے ہیں تاکہ دوبارہ نہ لکھنا پڑے (60 دن)۔",
          ),
          item("bi_admin", "Cookie that keeps the site owner logged in to the admin panel (7 days). Visitors never get it.", "کوکی جو ویب سائٹ کے مالک کو ایڈمن پینل میں لاگ ان رکھتی ہے (7 دن)۔ عام وزیٹرز کو یہ نہیں ملتی۔"),
          item(
            "bi_vid",
            "Local storage: a random visitor ID for our own analytics. It contains no name or personal details.",
            "لوکل اسٹوریج: ہمارے اپنے اینالیٹکس کے لیے ایک بے ترتیب وزیٹر آئی ڈی۔ اس میں کوئی نام یا ذاتی معلومات نہیں ہوتی۔",
          ),
          item("bi_sid", "Session storage: a random ID for the current visit, deleted when you close the tab.", "سیشن اسٹوریج: موجودہ وزٹ کی ایک بے ترتیب آئی ڈی، جو ٹیب بند کرنے پر ختم ہو جاتی ہے۔"),
          item(
            "bi_my_invites",
            "Local storage: the invitations you made on this device (with their private edit links), so you can find them under “My Invitations”.",
            "لوکل اسٹوریج: اس ڈیوائس پر بنائے گئے دعوت نامے (ان کے نجی ایڈٹ لنک سمیت) تاکہ آپ انہیں ”میرے دعوت نامے“ میں دیکھ سکیں۔",
          ),
          item(
            "bi_rsvp_… · bi_viewed_…",
            "Browser storage that remembers you already replied to an invitation, and counts your visit to it only once.",
            "براؤزر اسٹوریج جو یاد رکھتی ہے کہ آپ کسی دعوت نامے کا جواب دے چکے ہیں، اور اسے دیکھنے کو صرف ایک بار گنتی ہے۔",
          ),
        ),
        tx(
          "You can delete cookies and site data in your browser settings at any time. If you do, you'll be logged out and the site will forget your language and the list of invitations saved on that device. If our Contact page shows an embedded Google Map, Google may set its own cookies when the map loads.",
          "آپ کسی بھی وقت براؤزر کی سیٹنگز سے کوکیز اور سائٹ ڈیٹا حذف کر سکتے ہیں۔ ایسا کرنے پر آپ لاگ آؤٹ ہو جائیں گے اور ویب سائٹ اس ڈیوائس پر آپ کی زبان اور محفوظ دعوت ناموں کی فہرست بھول جائے گی۔ اگر ہمارے رابطہ صفحے پر گوگل میپ دکھایا گیا ہو تو اس کے لوڈ ہونے پر گوگل اپنی کوکیز رکھ سکتا ہے۔",
        ),
      ],
    },
    {
      id: "analytics",
      title: tx("Visitor analytics", "وزیٹر اینالیٹکس"),
      blocks: [
        tx(
          "We use our own simple analytics, built into the site — not Google Analytics or any other outside service. For each visit it records the pages you open, the time you actively spend on them (only while the tab is in view), your device type, browser, operating system and where you came from. It doesn't record your IP address, and automated browsers aren't tracked.",
          "ہم ویب سائٹ میں بنا ہوا اپنا سادہ اینالیٹکس نظام استعمال کرتے ہیں — گوگل اینالیٹکس یا کوئی بیرونی سروس نہیں۔ یہ ہر وزٹ میں کھولے گئے صفحات، ان پر گزارا گیا وقت (صرف جب ٹیب سامنے ہو)، آلے کی قسم، براؤزر، آپریٹنگ سسٹم اور آپ کہاں سے آئے، ریکارڈ کرتا ہے۔ یہ آپ کا IP ایڈریس محفوظ نہیں کرتا، اور خودکار براؤزرز کو ٹریک نہیں کیا جاتا۔",
        ),
        tx(
          "If you create an invitation or log in, we link this visit history to your name and phone number or email, so we can help you better when you contact us. Page-view history is deleted automatically after about 120 days.",
          "اگر آپ دعوت نامہ بناتے ہیں یا لاگ ان کرتے ہیں تو ہم یہ وزٹ ہسٹری آپ کے نام اور فون نمبر یا ای میل سے جوڑ دیتے ہیں تاکہ رابطہ کرنے پر آپ کی بہتر مدد کر سکیں۔ صفحات دیکھنے کی ہسٹری تقریباً 120 دن بعد خودبخود حذف ہو جاتی ہے۔",
        ),
      ],
    },
    {
      id: "sharing",
      title: tx("Who we share it with", "معلومات کس کے ساتھ شیئر ہوتی ہیں"),
      blocks: [
        tx(
          "We never sell or rent your personal information. We share it only when it's needed to run the service:",
          "ہم آپ کی ذاتی معلومات کبھی فروخت یا کرائے پر نہیں دیتے۔ ہم انہیں صرف اس وقت شیئر کرتے ہیں جب سروس چلانے کے لیے ضروری ہو:",
        ),
        list(
          item(
            tx("People with your link", "آپ کے لنک والے لوگ"),
            "Anyone who opens your invitation link can see what you put on the invitation, plus approved wishes. Your guest list, phone numbers, RSVPs and unapproved wishes are visible only to you (through your edit link or account) and to our team.",
            "دعوت نامے کا لنک کھولنے والا ہر شخص وہ سب دیکھ سکتا ہے جو آپ نے دعوت نامے پر لکھا ہے، اور منظور شدہ نیک خواہشات بھی۔ آپ کی مہمانوں کی فہرست، فون نمبر، جوابات اور غیر منظور شدہ نیک خواہشات صرف آپ (ایڈٹ لنک یا اکاؤنٹ کے ذریعے) اور ہماری ٹیم دیکھ سکتی ہے۔",
          ),
          item(
            tx("Google", "گوگل"),
            "If you choose “Continue with Google”, Google confirms who you are and sends us your name, email and profile photo. Google's own privacy policy applies to that.",
            "”گوگل کے ساتھ جاری رکھیں“ منتخب کرنے پر گوگل آپ کی شناخت کی تصدیق کر کے ہمیں آپ کا نام، ای میل اور پروفائل تصویر بھیجتا ہے۔ اس پر گوگل کی اپنی پرائیویسی پالیسی لاگو ہوتی ہے۔",
          ),
          item(
            tx("Our hosting provider", "ہوسٹنگ فراہم کنندہ"),
            "The website and its database run on servers from a hosting company, which stores the data on our behalf and may keep standard server logs (such as IP addresses) for security.",
            "ویب سائٹ اور اس کا ڈیٹا بیس ایک ہوسٹنگ کمپنی کے سرورز پر چلتے ہیں جو ہماری طرف سے ڈیٹا محفوظ رکھتی ہے اور سیکیورٹی کے لیے عام سرور لاگز (جیسے IP ایڈریس) رکھ سکتی ہے۔",
          ),
          item(
            tx("WhatsApp", "واٹس ایپ"),
            "When you share invitations or talk to us on WhatsApp, WhatsApp's own terms and privacy policy apply.",
            "جب آپ واٹس ایپ پر دعوت نامے شیئر کرتے ہیں یا ہم سے بات کرتے ہیں تو واٹس ایپ کی اپنی شرائط اور پرائیویسی پالیسی لاگو ہوتی ہے۔",
          ),
          item(
            tx("When the law requires it", "قانونی تقاضا"),
            "For example, a court order or a lawful request from the authorities in Pakistan.",
            "مثلاً عدالتی حکم یا پاکستان کے متعلقہ اداروں کی قانونی درخواست پر۔",
          ),
        ),
      ],
    },
    {
      id: "guests",
      title: tx("Guest details added by hosts", "میزبان کی طرف سے شامل مہمانوں کی معلومات"),
      blocks: [
        tx(
          "Hosts can add guests' names and phone numbers to send personal links and see who is coming. If you're a host, please add only people who would expect your invitation, and use their details only for your event. We use guest details only to run that invitation.",
          "میزبان ذاتی لنک بھیجنے اور یہ دیکھنے کے لیے کہ کون آ رہا ہے، مہمانوں کے نام اور فون نمبر شامل کر سکتے ہیں۔ اگر آپ میزبان ہیں تو صرف انہی لوگوں کو شامل کریں جنہیں آپ کی دعوت کی توقع ہو، اور ان کی معلومات صرف اپنی تقریب کے لیے استعمال کریں۔ ہم مہمانوں کی معلومات صرف اسی دعوت نامے کو چلانے کے لیے استعمال کرتے ہیں۔",
        ),
        tx(
          "Invitation pages are always hidden from search engines. Hosts can also make an invitation open only through personal links, or protect it with a password. If you're a guest and want your details removed, ask the host or contact us.",
          "دعوت نامے کے صفحات ہمیشہ سرچ انجنوں سے پوشیدہ رہتے ہیں۔ میزبان چاہیں تو دعوت نامہ صرف ذاتی لنک سے کھلنے والا بنا سکتے ہیں یا اس پر پاس ورڈ لگا سکتے ہیں۔ اگر آپ مہمان ہیں اور اپنی معلومات ہٹوانا چاہتے ہیں تو میزبان سے کہیں یا ہم سے رابطہ کریں۔",
        ),
      ],
    },
    {
      id: "retention",
      title: tx("How long we keep it", "معلومات کب تک رکھی جاتی ہیں"),
      blocks: [
        list(
          item(tx("Account details", "اکاؤنٹ کی معلومات"), "For as long as your account is open.", "جب تک آپ کا اکاؤنٹ موجود ہے۔"),
          item(
            tx("Invitations, guest lists and replies", "دعوت نامے، مہمانوں کی فہرستیں اور جوابات"),
            "For as long as the invitation exists, so your link keeps working — until you ask us to delete it or we remove it under our Terms.",
            "جب تک دعوت نامہ موجود ہے تاکہ آپ کا لنک کام کرتا رہے — یہاں تک کہ آپ اسے حذف کرنے کا کہیں یا ہم اپنی شرائط کے تحت اسے ہٹا دیں۔",
          ),
          item(
            tx("Messages, requests and reviews", "پیغامات، درخواستیں اور ریویو"),
            "As long as we need them to help you and keep a record of our conversation.",
            "جب تک آپ کی مدد اور گفتگو کا ریکارڈ رکھنے کے لیے ضرورت ہو۔",
          ),
          item(tx("Analytics", "اینالیٹکس"), "Page-view history for about 120 days.", "صفحات دیکھنے کی ہسٹری تقریباً 120 دن۔"),
        ),
      ],
    },
    {
      id: "security",
      title: tx("Keeping it safe", "معلومات کی حفاظت"),
      blocks: [
        tx(
          "We protect your information with sensible safeguards: passwords are stored only as salted hashes, login sessions are signed and kept in cookies that page scripts can't read, edit links use long random codes, and repeated failed account logins are blocked for a while.",
          "ہم مناسب حفاظتی اقدامات سے آپ کی معلومات محفوظ رکھتے ہیں: پاس ورڈ صرف محفوظ ہیش کی شکل میں رکھے جاتے ہیں، لاگ ان سیشن دستخط شدہ ہوتے ہیں اور ایسی کوکیز میں رکھے جاتے ہیں جنہیں صفحے کی اسکرپٹس نہیں پڑھ سکتیں، ایڈٹ لنک لمبے بے ترتیب کوڈ پر مشتمل ہوتے ہیں، اور بار بار ناکام لاگ ان کو کچھ دیر کے لیے روک دیا جاتا ہے۔",
        ),
        tx(
          "Still, no website can be 100% secure. Please keep your password and edit links private, and tell us straight away if you notice anything unusual.",
          "تاہم کوئی بھی ویب سائٹ سو فیصد محفوظ نہیں ہو سکتی۔ براہِ کرم اپنا پاس ورڈ اور ایڈٹ لنک نجی رکھیں، اور کچھ غیر معمولی محسوس ہو تو فوراً ہمیں بتائیں۔",
        ),
      ],
    },
    {
      id: "rights",
      title: tx("Your choices and rights", "آپ کے اختیارات اور حقوق"),
      blocks: [
        list(
          item(
            tx("See and correct", "دیکھنا اور درست کرنا"),
            "Update your name, phone number and password on your account page, and edit your invitations at any time.",
            "اپنے اکاؤنٹ کے صفحے پر نام، فون نمبر اور پاس ورڈ بدلیں، اور کسی بھی وقت اپنے دعوت نامے بدلیں۔",
          ),
          item(
            tx("Get a copy", "کاپی لینا"),
            "Download your guest list and RSVPs as a CSV file, or ask us for a copy of the information we hold about you.",
            "مہمانوں کی فہرست اور جوابات CSV فائل میں ڈاؤن لوڈ کریں، یا ہم سے اپنی معلومات کی کاپی مانگیں۔",
          ),
          item(
            tx("Delete", "حذف کرنا"),
            "Ask us to delete your account, an invitation, your guest data or your analytics history.",
            "ہم سے اپنا اکاؤنٹ، کوئی دعوت نامہ، مہمانوں کا ڈیٹا یا اپنی اینالیٹکس ہسٹری حذف کرنے کا کہیں۔",
          ),
        ),
        tx(
          "To make a request, contact us using the details below. We may ask you to confirm it from the email or phone number linked to your account or invitation, so we know it's really you.",
          "درخواست کے لیے نیچے دی گئی تفصیلات پر ہم سے رابطہ کریں۔ ہم آپ سے اکاؤنٹ یا دعوت نامے سے منسلک ای میل یا فون نمبر سے تصدیق کا کہہ سکتے ہیں تاکہ یقین ہو کہ درخواست آپ ہی کی ہے۔",
        ),
      ],
    },
    {
      id: "children",
      title: tx("Children", "بچے"),
      blocks: [
        tx(
          "{site} is meant for adults planning events. It isn't intended for children under 13, and anyone under 18 should use it with a parent or guardian. Invitations for children's events, such as a birthday or an Aqiqah, may include a child's name or photo — that is the parent's or guardian's choice. If you think a child has given us personal information, contact us and we'll delete it.",
          "{site} تقریبات کا انتظام کرنے والے بالغ افراد کے لیے ہے۔ یہ 13 سال سے کم عمر بچوں کے لیے نہیں، اور 18 سال سے کم عمر افراد اسے والدین یا سرپرست کے ساتھ استعمال کریں۔ بچوں کی تقریبات (جیسے سالگرہ یا عقیقہ) کے دعوت نامے میں بچے کا نام یا تصویر ہو سکتی ہے — یہ والدین یا سرپرست کا فیصلہ ہے۔ اگر آپ سمجھتے ہیں کہ کسی بچے نے ہمیں ذاتی معلومات دی ہیں تو رابطہ کریں، ہم انہیں حذف کر دیں گے۔",
        ),
      ],
    },
    {
      id: "changes",
      title: tx("Changes to this policy", "پالیسی میں تبدیلی"),
      blocks: [
        tx(
          "We'll update this policy if the site, or the way we handle information, changes. The “Last updated” date at the top shows the current version.",
          "اگر ویب سائٹ یا معلومات سنبھالنے کا طریقہ بدلے تو ہم یہ پالیسی تازہ کر دیں گے۔ اوپر درج ”آخری بار تازہ کاری“ کی تاریخ موجودہ ورژن بتاتی ہے۔",
        ),
      ],
    },
    {
      id: "contact",
      title: tx("Contact us", "ہم سے رابطہ"),
      contact: true,
      blocks: [tx("For any privacy question or request, contact us:", "پرائیویسی سے متعلق کسی سوال یا درخواست کے لیے ہم سے رابطہ کریں:")],
    },
  ],
};
