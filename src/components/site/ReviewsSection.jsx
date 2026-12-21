import { Reveal } from "./Reveal";
import { ReviewForm } from "./ReviewForm";
import { Stars } from "./Stars";

/** Approved customer reviews (Admin → Reviews) with a form to write a new one. */
export function ReviewsSection({ reviews, stats, t }) {
  return (
    <section id="reviews" className="relative mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
      <Reveal>
        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{t("Reviews", "رائے")}</div>
          <h2 className="mt-3 font-display text-3xl leading-tight text-white md:text-5xl">{t("What families say", "خاندان کیا کہتے ہیں")}</h2>
          {stats.count ? (
            <div className="mt-4 flex items-center justify-center gap-3 text-white/60">
              <Stars value={Math.round(stats.average)} size="text-xl" />
              <span>
                <span className="font-semibold text-white">{stats.average.toFixed(1)}</span> / 5 · {t(`${stats.count} reviews`, `${stats.count} آراء`)}
              </span>
            </div>
          ) : (
            <p className="mx-auto mt-4 max-w-xl text-white/55">{t("Made an invitation with us? Be the first to share your experience.", "ہمارے ساتھ کارڈ بنایا؟ اپنا تجربہ سب سے پہلے بتائیں۔")}</p>
          )}
        </div>
      </Reveal>

      {reviews.length ? (
        <div className="mt-12 columns-1 gap-5 md:columns-2 lg:columns-3">
          {reviews.map((r, i) => (
            <Reveal key={r.id} delay={(i % 3) * 0.08} className="mb-5 break-inside-avoid">
              <figure className="glass relative rounded-2xl p-6">
                <div className="absolute end-5 top-3 font-display text-6xl leading-none text-white/5">”</div>
                <Stars value={r.rating} />
                <blockquote dir="auto" className="mt-3 whitespace-pre-line text-sm leading-relaxed text-white/75">{r.text}</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold/40 to-gold/10 font-semibold text-gold">
                    {r.name.trim()[0]?.toUpperCase()}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-white">{r.name}</span>
                    <span className="block text-xs text-white/45">{[r.city, r.event].filter(Boolean).join(" • ")}</span>
                  </span>
                </figcaption>
                {r.reply ? (
                  <div className="mt-4 rounded-xl bg-white/5 p-3 text-xs leading-relaxed text-white/60">
                    <span className="font-semibold text-gold">{t("Dastak Dai team:", "دستک دے ٹیم:")}</span> {r.reply}
                  </div>
                ) : null}
              </figure>
            </Reveal>
          ))}
        </div>
      ) : null}

      <div className="mt-10">
        <ReviewForm />
      </div>
    </section>
  );
}

/** Average and count over all approved reviews. */
export function reviewStats(reviews) {
  const count = reviews.length;
  return { count, average: count ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0 };
}
