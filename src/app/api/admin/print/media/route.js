import { NextResponse } from "next/server";
import { guard } from "@/lib/adminApi";
import { saveMedia } from "@/lib/db";
import { MEDIA_TYPES } from "@/lib/printMedia";
import { prepareDesign } from "@/lib/printUpload";

const MAX_FILES = 40;

/** Multipart form: type (image | video | pdf | html) and one or more `files`. Returns { id, type, name, size }. */
export async function POST(req) {
  const denied = await guard();
  if (denied) return denied;
  let form;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Upload failed — please try again." }, { status: 400 });
  }
  const type = String(form.get("type") ?? "");
  if (!(type in MEDIA_TYPES)) return NextResponse.json({ error: "Unknown design type" }, { status: 400 });
  const entries = form.getAll("files").filter((f) => typeof f === "object" && f && typeof f.arrayBuffer === "function");
  if (entries.length > MAX_FILES) return NextResponse.json({ error: `Up to ${MAX_FILES} files at a time.` }, { status: 400 });
  try {
    const files = await Promise.all(entries.map(async (f) => ({ name: String(f.name || "file"), buf: Buffer.from(await f.arrayBuffer()) })));
    return NextResponse.json(await saveMedia(prepareDesign(type, files)));
  } catch (e) {
    if (e.status === 400) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error("[print media] upload failed", e);
    return NextResponse.json({ error: "Could not save the file." }, { status: 500 });
  }
}
