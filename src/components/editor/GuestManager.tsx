"use client";

import { useMemo, useState } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { WhatsIcon } from "@/components/site/WhatsIcon";
import { longDate, word, type Lang } from "@/lib/i18n";
import type { EventFunction, Guest, InvitationData, Rsvp } from "@/lib/types";
import { allFunctions, whatsappShareUrl } from "@/lib/utils";

type Props = {
  slug: string;
  token: string;
  siteUrl: string;
  data: InvitationData;
  guests: Guest[];
  rsvps: Rsvp[];
  onGuests: (g: Guest[]) => void;
};

async function call(slug: string, method: string, body: object) {
  const res = await fetch(`/api/invitations/${slug}/guests`, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Failed");
  return json.guests as Guest[];
}

const toIntl = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  return d.startsWith("0") ? "92" + d.slice(1) : d;
};

export function GuestManager({ slug, token, siteUrl, data, guests, rsvps, onGuests }: Props) {
  const { lang, t } = useLang();
  const fns = allFunctions(data);
  const fnName = (f: EventFunction) => word(lang, f.name);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [picked, setPicked] = useState<string[]>(fns.map((f) => f.id));
  const [maxPeople, setMaxPeople] = useState(0);
  const [bulk, setBulk] = useState("");
  const [showBulk, setShowBulk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState<"all" | "replied" | "pending" | "unopened">("all");
  const [editing, setEditing] = useState<string | null>(null);

  const rsvpByGuest = useMemo(() => Object.fromEntries(rsvps.filter((r) => r.guestId).map((r) => [r.guestId!, r])), [rsvps]);
  const headcount = useMemo(() => {
    const totals: Record<string, { people: number; families: number }> = {};
    fns.forEach((f) => (totals[f.id] = { people: 0, families: 0 }));
    rsvps.forEach((r) => {
      const per = r.perFunction ?? { main: r.attending ? r.guests : 0 };
      Object.entries(per).forEach(([id, n]) => {
        if (!totals[id] || !n) return;
        totals[id].people += n;
        totals[id].families += 1;
      });
    });
    return totals;
  }, [fns, rsvps]);

  const link = (g: Guest) => `${siteUrl}/i/${slug}?g=${g.code}`;
  // Messages follow the invitation page language chosen by the host.
  const msgLang: Lang = data.uiLang;
  const inviteText = (g: Guest) => {
    const names = [data.name1, data.name2].filter(Boolean).join(" & ");
    const list = fns
      .filter((f) => g.functionIds.includes(f.id))
      .map((f) => `• ${word(msgLang, f.name)} — ${longDate(f.date, msgLang)}`)
      .join("\n");
    return msgLang === "ur"
      ? `السلام علیکم ${g.name}! 💌\n\nآپ کو ${names ? `${names} کی ` : ""}${data.title} میں دل کی گہرائیوں سے مدعو کیا جاتا ہے۔\n\n${list}\n\nبراہ کرم اپنا ذاتی دعوت نامہ کھولیں اور جواب دیں 👇\n${link(g)}`
      : `Assalam o Alaikum ${g.name}! 💌\n\nYou are warmly invited to ${data.title}${names ? ` of ${names}` : ""}.\n\n${list}\n\nPlease open your personal invitation and RSVP 👇\n${link(g)}`;
  };
  const reminderText = (g: Guest) =>
    msgLang === "ur"
      ? `السلام علیکم ${g.name}! ${data.title} کے لیے جواب دینے کی یاد دہانی 🙏\nآپ کا دعوت نامہ: ${link(g)}`
      : `Assalam o Alaikum ${g.name}! Gentle reminder to RSVP for ${data.title} 🙏\nYour invitation: ${link(g)}`;

  async function run(fn: () => Promise<Guest[]>) {
    setBusy(true);
    setErr("");
    try {
      onGuests(await fn());
      return true;
    } catch (e) {
      setErr((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function addOne(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    if (await run(() => call(slug, "POST", { token, guest: { name, phone, functionIds: picked, maxPeople } }))) {
      setName("");
      setPhone("");
    }
  }

  async function addBulk() {
    const list = bulk
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => {
        const [n, p] = l.split(/[,\t]/);
        return { name: n.trim(), phone: (p ?? "").trim(), functionIds: picked, maxPeople };
      });
    if (!list.length) return;
    if (await run(() => call(slug, "POST", { token, guests: list }))) {
      setBulk("");
      setShowBulk(false);
    }
  }

  function exportCsv() {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const header = ["Guest", "Phone", "Invited to", "Opened", "Replied", ...fns.map((f) => `${f.name} (people)`), "Message", "Personal link"];
    const rows = guests.map((g) => {
      const r = rsvpByGuest[g.id];
      return [
        g.name,
        g.phone,
        fns.filter((f) => g.functionIds.includes(f.id)).map((f) => f.name).join(" / "),
        g.openedAt ? "Yes" : "No",
        r ? "Yes" : "No",
        ...fns.map((f) => (r?.perFunction?.[f.id] ?? "")),
        r?.message ?? "",
        link(g),
      ];
    });
    // Responses from the open link (not tied to a personal guest).
    rsvps
      .filter((r) => !r.guestId)
      .forEach((r) => rows.push([r.name, "", "Open link", "", "Yes", ...fns.map((f) => r.perFunction?.[f.id] ?? (f.id === "main" ? r.guests : "")), r.message, ""]));
    const csv = [header, ...rows].map((row) => row.map(esc).join(",")).join("\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `guest-list-${slug}.csv`;
    a.click();
  }

  const shown = guests.filter((g) => {
    if (filter === "replied") return !!rsvpByGuest[g.id];
    if (filter === "pending") return !rsvpByGuest[g.id];
    if (filter === "unopened") return !g.openedAt;
    return true;
  });
  const openRsvps = rsvps.filter((r) => !r.guestId);

  return (
    <div className="space-y-5">
      {/* headcount */}
      <div className="glass rounded-2xl p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="font-semibold text-white">{t("Headcount per function", "ہر فنکشن کی گنتی")}</div>
          <span className="text-xs text-white/50">{t(`${rsvps.length} families replied`, `${rsvps.length} خاندانوں نے جواب دیا`)}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {fns.map((f) => (
            <div key={f.id} className="rounded-xl bg-white/5 p-3">
              <div className="truncate text-xs uppercase tracking-wider text-white/50">{fnName(f)}</div>
              <div className="mt-1 text-2xl font-semibold text-gold">{headcount[f.id]?.people ?? 0}</div>
              <div className="text-[11px] text-white/45">{t("guests", "مہمان")} • {headcount[f.id]?.families ?? 0} {t("families", "خاندان")}</div>
            </div>
          ))}
        </div>
      </div>

      {/* add guest */}
      <form onSubmit={addOne} className="glass space-y-3 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <div className="font-semibold text-white">{t("Add guests", "مہمان شامل کریں")}</div>
          <button type="button" onClick={() => setShowBulk((s) => !s)} className="text-xs text-gold underline">
            {showBulk ? t("Add one by one", "ایک ایک کر کے شامل کریں") : t("Paste many at once", "ایک ساتھ کئی پیسٹ کریں")}
          </button>
        </div>
        {showBulk ? (
          <textarea
            className="input min-h-32 font-mono text-sm"
            placeholder={t("One per line: Name, phone\nKhalid Sahab & Family, 03001234567\nPhupho Nasreen & Family, 03211234567", "ہر سطر میں: نام، فون\nخالد صاحب و فیملی، 03001234567\nپھپھو نسرین و فیملی، 03211234567")}
            value={bulk}
            onChange={(e) => setBulk(e.target.value)}
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-[1fr_180px_110px]">
            <input className="input" placeholder={t('e.g. "Khalid Sahab & Family"', "مثلاً ”خالد صاحب و فیملی“")} value={name} onChange={(e) => setName(e.target.value)} />
            <input className="input" placeholder={t("WhatsApp 03xx…", "واٹس ایپ 03xx…")} value={phone} onChange={(e) => setPhone(e.target.value)} />
            <input className="input" type="number" min={0} max={50} title={t("Max people (0 = no limit)", "زیادہ سے زیادہ افراد (0 = کوئی حد نہیں)")} placeholder={t("Max", "حد")} value={maxPeople || ""} onChange={(e) => setMaxPeople(Number(e.target.value))} />
          </div>
        )}
        <div>
          <div className="label">{t("Invited to", "مدعو برائے")}</div>
          <FunctionChips fns={fns} picked={picked} onChange={setPicked} label={fnName} />
        </div>
        {err ? <p className="text-sm text-red-300">{err}</p> : null}
        <button
          type={showBulk ? "button" : "submit"}
          onClick={showBulk ? addBulk : undefined}
          disabled={busy || picked.length === 0}
          className="btn-gold rounded-xl px-5 py-2.5 text-sm disabled:opacity-50"
        >
          {busy ? t("Saving…", "محفوظ ہو رہا ہے…") : showBulk ? t("Add all guests", "سب مہمان شامل کریں") : t("Add guest", "مہمان شامل کریں")}
        </button>
      </form>

      {/* guest list */}
      <div className="glass rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="font-semibold text-white">{t("Guest list", "مہمانوں کی فہرست")} ({guests.length})</div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1 rounded-xl bg-white/5 p-1 text-xs">
              {(["all", "replied", "pending", "unopened"] as const).map((f) => (
                <button key={f} type="button" onClick={() => setFilter(f)} className={`rounded-lg px-2.5 py-1 capitalize ${filter === f ? "bg-gold text-ink" : "text-white/70"}`}>
                  {f === "pending" ? t("No reply", "جواب نہیں") : f === "unopened" ? t("Not opened", "نہیں کھولا") : f === "all" ? t("All", "سب") : t("Replied", "جواب دیا")}
                </button>
              ))}
            </div>
            <button type="button" onClick={exportCsv} className="btn-ghost rounded-lg px-3 py-1.5 text-xs text-white">⬇ {t("Download CSV", "CSV ڈاؤن لوڈ")}</button>
          </div>
        </div>

        {guests.length === 0 ? (
          <p className="text-sm text-white/50">
            {t(
              "Add families above to give each one a personal link. They'll see their own name and only the functions you invite them to.",
              "اوپر خاندان شامل کریں تاکہ ہر ایک کو ذاتی لنک ملے۔ انہیں اپنا نام اور صرف وہی فنکشن نظر آئیں گے جن میں آپ نے بلایا ہے۔",
            )}
          </p>
        ) : (
          <div className="space-y-2">
            {shown.map((g) => {
              const r = rsvpByGuest[g.id];
              return (
                <div key={g.id} className="rounded-xl bg-white/5 p-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium text-white">{g.name}</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {fns.filter((f) => g.functionIds.includes(f.id)).map((f) => (
                          <span key={f.id} className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/70">
                            {fnName(f)}
                            {r ? `: ${r.perFunction?.[f.id] ?? 0}` : ""}
                          </span>
                        ))}
                      </div>
                      <div className="mt-1 text-[11px] text-white/45">
                        {g.phone || t("No phone", "فون نہیں")} • {g.openedAt ? t("👀 Opened", "👀 کھول لیا") : t("Not opened yet", "ابھی نہیں کھولا")} •{" "}
                        {r ? (
                          <span className={r.attending ? "text-emerald-300" : "text-red-300"}>{r.attending ? t("✔ Replied", "✔ جواب دیا") : t("✖ Can't come", "✖ نہیں آ سکتے")}</span>
                        ) : (
                          t("No reply yet", "ابھی جواب نہیں")
                        )}
                        {g.maxPeople ? ` • ${t("max", "حد")} ${g.maxPeople}` : ""}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <a
                        href={whatsappShareUrl(r ? inviteText(g) : g.openedAt ? reminderText(g) : inviteText(g), g.phone ? toIntl(g.phone) : undefined)}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 rounded-lg bg-[#25D366] px-2.5 py-1.5 text-xs font-semibold text-white"
                      >
                        <WhatsIcon className="h-3.5 w-3.5" /> {r || !g.openedAt ? t("Send", "بھیجیں") : t("Remind", "یاد دلائیں")}
                      </a>
                      <button type="button" onClick={() => navigator.clipboard.writeText(link(g))} className="rounded-lg bg-white/5 px-2.5 py-1.5 text-xs text-white/80">{t("Copy link", "لنک کاپی")}</button>
                      <button type="button" onClick={() => setEditing(editing === g.id ? null : g.id)} className="rounded-lg bg-white/5 px-2.5 py-1.5 text-xs text-white/80">{t("Edit", "ترمیم")}</button>
                      <button
                        type="button"
                        onClick={() => confirm(t(`Remove ${g.name}? Their personal link will stop working.`, `${g.name} کو ہٹائیں؟ ان کا ذاتی لنک کام کرنا بند کر دے گا۔`)) && run(() => call(slug, "DELETE", { token, id: g.id }))}
                        className="rounded-lg bg-red-500/10 px-2.5 py-1.5 text-xs text-red-300"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                  {editing === g.id ? (
                    <GuestEdit
                      guest={g}
                      fns={fns}
                      label={fnName}
                      onSave={(patch) => run(() => call(slug, "PUT", { token, guest: { ...g, ...patch } })).then((ok) => ok && setEditing(null))}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {openRsvps.length ? (
        <div className="glass rounded-2xl p-5">
          <div className="mb-3 font-semibold text-white">{t("Replies from the open link", "عام لنک سے آنے والے جوابات")} ({openRsvps.length})</div>
          <div className="scrollbar-thin max-h-72 space-y-2 overflow-y-auto pr-1">
            {[...openRsvps].reverse().map((r) => (
              <div key={r.id} className="flex items-start justify-between gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm">
                <div>
                  <div className="font-medium text-white">{r.name}</div>
                  {r.message ? <div className="text-white/55">“{r.message}”</div> : null}
                </div>
                <div className={`shrink-0 text-right text-xs ${r.attending ? "text-emerald-300" : "text-red-300"}`}>
                  {r.attending
                    ? fns.filter((f) => (r.perFunction?.[f.id] ?? (f.id === "main" ? r.guests : 0)) > 0).map((f) => `${fnName(f)}: ${r.perFunction?.[f.id] ?? r.guests}`).join(" • ")
                    : t("Can't come", "نہیں آ سکتے")}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function FunctionChips({ fns, picked, onChange, label }: { fns: EventFunction[]; picked: string[]; onChange: (ids: string[]) => void; label: (f: EventFunction) => string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {fns.map((f) => {
        const on = picked.includes(f.id);
        return (
          <button
            key={f.id}
            type="button"
            onClick={() => onChange(on ? picked.filter((x) => x !== f.id) : [...picked, f.id])}
            className={`rounded-full px-3 py-1.5 text-xs ${on ? "bg-gold text-ink" : "bg-white/5 text-white/60"}`}
          >
            {on ? "✓ " : ""}
            {label(f)}
          </button>
        );
      })}
    </div>
  );
}

function GuestEdit({ guest, fns, onSave, label }: { guest: Guest; fns: EventFunction[]; onSave: (p: Partial<Guest>) => void; label: (f: EventFunction) => string }) {
  const { t } = useLang();
  const [name, setName] = useState(guest.name);
  const [phone, setPhone] = useState(guest.phone);
  const [ids, setIds] = useState(guest.functionIds);
  const [max, setMax] = useState(guest.maxPeople);
  return (
    <div className="mt-3 space-y-3 border-t border-white/10 pt-3">
      <div className="grid gap-2 sm:grid-cols-[1fr_160px_90px]">
        <input className="input !py-2 text-sm" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="input !py-2 text-sm" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t("Phone", "فون")} />
        <input className="input !py-2 text-sm" type="number" min={0} value={max || ""} onChange={(e) => setMax(Number(e.target.value))} placeholder={t("Max", "حد")} />
      </div>
      <FunctionChips fns={fns} picked={ids} onChange={setIds} label={label} />
      <button type="button" disabled={!ids.length} onClick={() => onSave({ name, phone, functionIds: ids, maxPeople: max })} className="btn-gold rounded-lg px-4 py-2 text-xs disabled:opacity-50">
        {t("Save guest", "محفوظ کریں")}
      </button>
    </div>
  );
}
