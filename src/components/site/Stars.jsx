"use client";

/** Star rating. Read-only unless `onChange` is given. */
export function Stars({ value, onChange, size = "text-base" }) {
  return (
    <div className={`flex gap-0.5 ${size}`} dir="ltr" role={onChange ? "radiogroup" : "img"} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onClick={() => onChange(n)}
            className={`leading-none transition hover:scale-110 ${n <= value ? "text-gold" : "text-white/20"}`}
          >
            ★
          </button>
        ) : (
          <span key={n} className={`leading-none ${n <= value ? "text-gold" : "text-white/20"}`}>★</span>
        ),
      )}
    </div>
  );
}
