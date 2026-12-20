import { formatDateParts, formatTime } from "./utils";

/**
 * Invitation templates made from the admin's own HTML / CSS / JS files.
 *
 * The page is stored like an uploaded print design and shown in a sandboxed frame,
 * CARD_W × CARD_H pixels (the 5:7 card), scaled to fit. The site sends the
 * invitation's details into the frame, where a small script fills them in.
 */

export const CARD_W = 500;
export const CARD_H = 700;

/** What a template can show, for the admin's reference: {{key}} or data-field="key". */
export const HTML_FIELDS = [
  ["name1", "First name (bride / host)", "Ayesha"],
  ["name2", "Second name (groom), empty for one-person events", "Ahmed"],
  ["names", "Both names joined with “&”", "Ayesha & Ahmed"],
  ["amp", "“&” only when there are two names", "&"],
  ["title", "Event title", "Walima"],
  ["quote", "Quote / Bismillah", "Bismillah…"],
  ["hostLine", "Host line", "Mr & Mrs Khan request…"],
  ["date", "Full date", "Saturday, 14 March 2027"],
  ["weekday", "Weekday", "Saturday"],
  ["day", "Day number", "14"],
  ["month", "Month", "March"],
  ["year", "Year", "2027"],
  ["time", "Time", "7:30 PM"],
  ["dateTime", "Date and time", "Saturday, 14 March 2027 • 7:30 PM"],
  ["venue", "Venue", "Pearl Continental"],
  ["address", "Address", "Shahrah-e-Quaid-e-Azam, Lahore"],
  ["mapUrl", "Google Maps link (use on <a data-field>)", "https://maps.google.com/…"],
  ["dressCode", "Dress code", "Pastels"],
  ["functions", "All functions, joined with “•”", "Mehndi • Barat • Walima"],
  ["message", "Message", "Your presence…"],
  ["photo", "Photo (use on <img data-field>)", "image"],
  ["contactName", "Contact name", "Bilal"],
  ["contactPhone", "Contact phone", "0300 1234567"],
];

const s = (v) => (typeof v === "string" ? v : "");

/**
 * Only the details a template may show (never passwords or guest lists).
 * `functionList` is also sent, for templates that draw each function themselves.
 */
export function htmlCardData(d = {}) {
  const dp = formatDateParts(d.date);
  const fns = Array.isArray(d.functions) ? d.functions : [];
  const time = d.time ? formatTime(d.time) : "";
  return {
    name1: s(d.name1),
    name2: s(d.name2),
    names: [d.name1, d.name2].filter(Boolean).join(" & "),
    amp: d.name2 ? "&" : "",
    title: s(d.title),
    quote: s(d.quote),
    hostLine: s(d.hostLine),
    date: d.date ? dp.full : "",
    weekday: d.date ? dp.weekday : "",
    day: d.date ? String(dp.day) : "",
    month: d.date ? dp.month : "",
    year: d.date ? String(dp.year) : "",
    time,
    dateTime: [d.date ? dp.full : "", time].filter(Boolean).join(" • "),
    venue: s(d.venue),
    address: s(d.address),
    mapUrl: s(d.mapUrl),
    dressCode: s(d.dressCode),
    functions: fns.length ? [d.mainFunctionName || d.title, ...fns.map((f) => f.name)].filter(Boolean).join(" • ") : "",
    message: s(d.message),
    photo: s(d.photoUrl),
    contactName: s(d.contactName),
    contactPhone: s(d.contactPhone),
    functionList: fns.map((f) => ({
      name: s(f.name),
      date: f.date ? formatDateParts(f.date).full : "",
      time: f.time ? formatTime(f.time) : "",
      venue: s(f.venue),
      address: s(f.address),
    })),
  };
}

/** A stored reference to the uploaded page: { id, name }. */
export function cleanHtmlRef(v) {
  if (!v || typeof v !== "object" || !/^m[0-9a-z]{10}$/.test(v.id)) return undefined;
  return { id: v.id, name: typeof v.name === "string" ? v.name.slice(0, 120) : "design.html" };
}

/**
 * Runs inside the template's frame (added when it is served for a card). It waits for the
 * details, then fills {{key}} in text and attributes, data-field="key" elements, hides
 * data-show-if="key" elements when that detail is empty, sets window.dastak and fires a
 * "dastak" event for the template's own scripts. It runs again whenever the details change.
 */
export const CARD_RUNTIME = `<script>(function(){
var root=document.documentElement,RE=/\\{\\{\\s*([a-zA-Z0-9]+)\\s*\\}\\}/g,texts=null,attrs=null;
var st=document.createElement('style');st.textContent='html.dastak-wait body{visibility:hidden}';
(document.head||root).appendChild(st);root.classList.add('dastak-wait');
setTimeout(function(){root.classList.remove('dastak-wait')},2500);
function has(s){RE.lastIndex=0;return RE.test(s)}
function scan(){texts=[];attrs=[];
var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n;
while((n=w.nextNode()))if(has(n.nodeValue))texts.push([n,n.nodeValue]);
var all=document.body.getElementsByTagName('*');
for(var i=0;i<all.length;i++)for(var j=0;j<all[i].attributes.length;j++){var a=all[i].attributes[j];if(has(a.value))attrs.push([all[i],a.name,a.value]);}}
function fill(d){d=d||{};if(!texts)scan();
var put=function(t){return t.replace(RE,function(_,k){return d[k]==null?'':String(d[k])})};
texts.forEach(function(x){x[0].nodeValue=put(x[1])});
attrs.forEach(function(x){x[0].setAttribute(x[1],put(x[2]))});
var f=document.querySelectorAll('[data-field]');
for(var i=0;i<f.length;i++){var el=f[i],k=el.getAttribute('data-field'),v=d[k]==null?'':String(d[k]);
if(el.tagName==='IMG'){if(v)el.src=v}else if(el.tagName==='A'&&/^https?:/.test(v)){el.href=v}else el.textContent=v}
var h=document.querySelectorAll('[data-show-if]');
for(var i=0;i<h.length;i++){var k2=h[i].getAttribute('data-show-if');h[i].style.display=d[k2]?'':'none'}
window.dastak=d;root.classList.remove('dastak-wait');
try{document.dispatchEvent(new CustomEvent('dastak',{detail:d}))}catch(e){}}
addEventListener('message',function(e){var m=e.data;if(e.source!==parent||!m||m.type!=='dastak:data')return;
if(document.body)fill(m.data);else document.addEventListener('DOMContentLoaded',function(){fill(m.data)})});
function ready(){parent.postMessage({type:'dastak:ready'},'*')}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();</script>`;

/** Puts the runtime at the start of the page's <head>, so the template's own scripts can use it. */
export function withCardRuntime(html) {
  if (/<head\b[^>]*>/i.test(html)) return html.replace(/<head\b[^>]*>/i, (m) => `${m}${CARD_RUNTIME}`);
  if (/<html\b[^>]*>/i.test(html)) return html.replace(/<html\b[^>]*>/i, (m) => `${m}<head>${CARD_RUNTIME}</head>`);
  return CARD_RUNTIME + html;
}

/** A ready-made example the admin can download, edit and upload. */
export const STARTER_HTML = `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>My invitation template</title>
  <!-- The card is 500 × 700 px. Put .css and .js in their own files if you like and upload them together. -->
  <style>
    html, body { margin: 0; width: 500px; height: 700px; overflow: hidden; }
    body {
      font-family: Georgia, serif; color: #f6e7c1; text-align: center;
      background: radial-gradient(circle at 50% 20%, #5b1a2b, #2a0a14 70%);
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
    }
    .frame { position: absolute; inset: 18px; border: 2px solid #d4af37; border-radius: 12px; pointer-events: none; }
    .quote { font-size: 15px; opacity: .85; }
    .names { font-size: 46px; color: #d4af37; line-height: 1.1; animation: rise 1.4s ease both; }
    .title { letter-spacing: .3em; text-transform: uppercase; font-size: 14px; }
    .date { font-size: 18px; border-top: 1px solid #d4af3780; border-bottom: 1px solid #d4af3780; padding: 8px 18px; }
    .venue { font-size: 16px; } .address { font-size: 13px; opacity: .75; max-width: 360px; }
    img.photo { width: 110px; height: 110px; border-radius: 50%; object-fit: cover; border: 3px solid #d4af37; }
    @keyframes rise { from { opacity: 0; transform: translateY(16px); } }
  </style>
</head>
<body>
  <div class="frame"></div>
  <img class="photo" data-field="photo" data-show-if="photo" alt="">
  <div class="quote" data-show-if="quote">{{quote}}</div>
  <div class="title">{{title}}</div>
  <div class="names">{{name1}} <span data-show-if="name2">&amp; {{name2}}</span></div>
  <div class="date">{{date}} <span data-show-if="time">• {{time}}</span></div>
  <div class="venue">{{venue}}</div>
  <div class="address" data-show-if="address">{{address}}</div>

  <script>
    // Optional: your own JavaScript gets every detail here, each time it changes.
    document.addEventListener("dastak", function (e) {
      // e.detail.name1, e.detail.date, e.detail.functionList ...
    });
  </script>
</body>
</html>
`;
