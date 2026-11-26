"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

const pick = (lang, en, ur) => (lang === "ur" && ur ? ur : en);
const EASE = [0.22, 1, 0.36, 1];

/**
 * FAQ accordion; items come from Admin → FAQs. Numbered cards that slide in one after another;
 * only one answer is open at a time (opening a question closes the one that was open).
 */
export function FaqList({ faqs, lang }) {
  const [open, setOpen] = useState(null);

  return (
    <div className="space-y-3">
      {faqs.map((f, i) => {
        const isOpen = open === f.id;
        // a fixed id per question (useId can differ between server and browser here)
        const panel = `faq-answer-${f.id}`;
        return (
          <motion.div
            key={f.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, delay: i * 0.07, ease: EASE }}
            className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 ${
              isOpen
                ? "border-gold/40 bg-snow shadow-[0_22px_50px_-28px_rgba(59,74,31,0.55)]"
                : "border-white/10 bg-snow/70 backdrop-blur hover:-translate-y-0.5 hover:border-gold/30 hover:bg-snow hover:shadow-[0_16px_36px_-28px_rgba(59,74,31,0.5)]"
            }`}
          >
            {/* gold bar on the open card */}
            <motion.span
              aria-hidden="true"
              className="absolute inset-y-0 start-0 w-1 origin-top bg-gradient-to-b from-[#c9a227] via-gold to-[#3b4a1f]"
              initial={false}
              animate={{ scaleY: isOpen ? 1 : 0 }}
              transition={{ duration: 0.4, ease: EASE }}
            />

            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : f.id)}
                aria-expanded={isOpen}
                aria-controls={panel}
                className="flex w-full items-center gap-4 p-4 text-start sm:gap-5 sm:p-5"
              >
                <span
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[15px] font-bold tabular-nums tracking-wide transition-all duration-300 ${
                    isOpen ? "bg-gold text-snow shadow-[0_8px_18px_-8px_rgba(59,74,31,0.7)]" : "bg-gold/10 text-gold group-hover:bg-gold/15"
                  }`}
                  aria-hidden="true"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={`flex-1 font-medium transition-colors ${isOpen ? "text-gold" : "text-white"}`}>{pick(lang, f.question, f.questionUr)}</span>
                <motion.span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-colors ${isOpen ? "border-gold bg-gold text-snow" : "border-gold/30 text-gold"}`}
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </motion.span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  id={panel}
                  role="region"
                  key="a"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="overflow-hidden"
                >
                  <motion.p
                    initial={{ y: -8 }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    className="whitespace-pre-line pb-5 pe-5 ps-[4.75rem] text-sm leading-relaxed text-white/65 sm:pe-6 sm:ps-[5.25rem]"
                  >
                    {pick(lang, f.answer, f.answerUr)}
                  </motion.p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
