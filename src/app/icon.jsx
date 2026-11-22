import { ImageResponse } from "next/og";
import { LogoMark } from "@/components/site/LogoMark";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

/** Favicon / app icon: the gold "B" logo mark. */
export default function Icon() {
  return new ImageResponse(<LogoMark size={512} />, size);
}
