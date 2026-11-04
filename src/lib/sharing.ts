import { byId } from "../data/catalog";
import { parseRemote } from "../features/generator/remote";
import type { Excuse } from "../types";

export function shareUrl(excuse: Excuse, base = location.href): string {
  const url = new URL(base);
  url.search = "";
  url.hash = "";
  if (excuse.source === "local") url.searchParams.set("e", excuse.id);
  else url.searchParams.set("text", excuse.text);
  return url.href;
}
export function decodeShare(input: string): {
  excuse: Excuse | null;
  invalid: boolean;
} {
  try {
    const url = new URL(input);
    if (!["https:", "http:"].includes(url.protocol))
      return { excuse: null, invalid: true };
    const id = url.searchParams.get("e");
    const text = url.searchParams.get("text");
    if (id) return { excuse: byId.get(id) || null, invalid: !byId.has(id) };
    if (text) {
      const excuse = parseRemote([{ excuse: text }]);
      return { excuse, invalid: !excuse };
    }
    return {
      excuse: null,
      invalid: url.searchParams.has("e") || url.searchParams.has("text"),
    };
  } catch {
    return { excuse: null, invalid: true };
  }
}
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* try legacy selection below */
  }
  const active = document.activeElement as HTMLElement | null;
  const input = document.createElement("textarea");
  input.value = text;
  input.setAttribute("aria-label", "Text to copy");
  input.className = "clipboard-helper";
  document.body.append(input);
  input.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    /* caller presents manual copy */
  }
  input.remove();
  active?.focus();
  return copied;
}
export async function shareExcuse(
  excuse: Excuse,
): Promise<"shared" | "copied" | "cancelled" | "manual"> {
  const url = shareUrl(excuse);
  if (navigator.share) {
    try {
      await navigator.share({
        title: "Excuse Generator 3000",
        text: excuse.text,
        url,
      });
      return "shared";
    } catch (e) {
      if (e && typeof e === "object" && "name" in e && e.name === "AbortError")
        return "cancelled";
    }
  }
  return (await copyText(url)) ? "copied" : "manual";
}
export async function downloadCard(excuse: Excuse): Promise<void> {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 900;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.fillStyle = "#F7F5F0";
  ctx.fillRect(0, 0, 1200, 900);
  ctx.fillStyle = "#FF5A36";
  ctx.fillRect(64, 64, 52, 10);
  ctx.fillStyle = "#171717";
  ctx.font = 'bold 22px "DM Sans Variable", sans-serif';
  ctx.fillText("EXCUSE GENERATOR 3000", 138, 78);
  let size = 62;
  let lines: string[];
  do {
    ctx.font = `500 ${size}px "Space Grotesk Variable", sans-serif`;
    lines = [""];
    for (const word of excuse.text.split(/\s+/)) {
      const last = lines.length - 1;
      const candidate = `${lines[last]}${lines[last] ? " " : ""}${word}`;
      if (ctx.measureText(candidate).width > 1040 && lines[last])
        lines.push(word);
      else lines[last] = candidate;
    }
    if (lines.length * size * 1.25 <= 540) break;
    size -= 2;
  } while (size > 28);
  lines.forEach((line, i) => ctx.fillText(line, 80, 225 + i * size * 1.25));
  ctx.fillStyle = "#6B625C";
  ctx.font = '24px "DM Sans Variable", sans-serif';
  ctx.fillText("Because reality is overrated.", 80, 814);
  ctx.fillStyle = "#FF5A36";
  ctx.fillText("A perfectly unofficial explanation.", 720, 814);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Export unavailable"))),
      "image/png",
    ),
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "a-perfectly-good-excuse.png";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
