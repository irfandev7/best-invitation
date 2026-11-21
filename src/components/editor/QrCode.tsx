"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { useT } from "@/components/i18n/LangProvider";

export function QrCode({ value, size = 220, filename = "invitation-qr.png" }: { value: string; size?: number; filename?: string }) {
  const t = useT();
  const [src, setSrc] = useState("");
  useEffect(() => {
    QRCode.toDataURL(value, { width: 720, margin: 2, color: { dark: "#1a1024", light: "#ffffff" } }).then(setSrc).catch(() => setSrc(""));
  }, [value]);
  if (!src) return null;
  return (
    <div className="flex flex-col items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="QR code" width={size} height={size} className="rounded-xl bg-white p-2" />
      <a href={src} download={filename} className="btn-ghost rounded-full px-4 py-2 text-xs text-white">
        {t("Download QR (for printed cards)", "QR ڈاؤن لوڈ کریں (چھپے کارڈ کے لیے)")}
      </a>
    </div>
  );
}
