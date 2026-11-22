import { pick } from "@/lib/content";

/** FAQ accordion; items come from Admin → FAQs. */
export function FaqList({ faqs, lang }) {
  return (
    <div className="space-y-3">
      {faqs.map((f) => (
        <details key={f.id} className="glass group rounded-2xl p-5 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-white">
            {pick(lang, f.question, f.questionUr)}
            <span className="text-xl text-gold transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-white/60">{pick(lang, f.answer, f.answerUr)}</p>
        </details>
      ))}
    </div>
  );
}
