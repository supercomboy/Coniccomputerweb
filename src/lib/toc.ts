import { decodeHtmlEntities } from "@/lib/seo-scorer";
import { slugifyVietnamese } from "@/lib/slugify";

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

function makeUniqueId(rawText: string, seen: Map<string, number>, fallbackIndex: number): string {
  const base = slugifyVietnamese(rawText) || `muc-${fallbackIndex}`;
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

export function extractHtmlTocAndInjectIds(html: string): { html: string; items: TocItem[] } {
  const items: TocItem[] = [];
  const seen = new Map<string, number>();

  const processed = html.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (match, levelStr: string, attrs: string, inner: string) => {
      const level = Number(levelStr) as 2 | 3;
      const plainText = decodeHtmlEntities(inner.replace(/<[^>]+>/g, " "))
        .replace(/\s+/g, " ")
        .trim();
      if (!plainText) return match;

      const existingIdMatch = attrs.match(/\sid=["']([^"']+)["']/i);
      const id = existingIdMatch
        ? existingIdMatch[1]
        : makeUniqueId(plainText, seen, items.length + 1);

      items.push({ id, text: plainText, level });

      if (existingIdMatch) return match;
      return `<h${level}${attrs} id="${id}">${inner}</h${level}>`;
    }
  );

  return { html: processed, items };
}

export function extractMdxToc(markdown: string): TocItem[] {
  const items: TocItem[] = [];
  const seen = new Map<string, number>();
  const matches = markdown.matchAll(/^(#{2,3})\s+(.+)$/gm);

  for (const m of matches) {
    const level = m[1].length as 2 | 3;
    const text = m[2]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_`~]/g, "")
      .trim();
    if (!text) continue;
    const id = makeUniqueId(text, seen, items.length + 1);
    items.push({ id, text, level });
  }

  return items;
}
