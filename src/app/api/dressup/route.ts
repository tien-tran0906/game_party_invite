import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"]);
const ACCENTS = ["#ff2e93", "#0ac8b9", "#c8aa6e", "#c77dff", "#4ade80", "#facc15"];

function fileNameToCharacterName(fileName: string): string {
  const base = fileName.replace(/\.[^.]+$/, "");
  return base
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function GET() {
  const dir = path.join(process.cwd(), "public", "images", "dressup");
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const files = entries
      .filter((e) => e.isFile() && IMAGE_EXTS.has(path.extname(e.name).toLowerCase()))
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b));

    const items = files.map((file, i) => {
      const ext = path.extname(file).toLowerCase();
      return {
        id: `dressup-${file}`,
        name: fileNameToCharacterName(file),
        game: "",
        src: encodeURI(`/images/dressup/${file}`),
        cutout: ext === ".png" || ext === ".webp" || ext === ".gif",
        accent: ACCENTS[i % ACCENTS.length],
      };
    });

    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ items: [] });
  }
}
