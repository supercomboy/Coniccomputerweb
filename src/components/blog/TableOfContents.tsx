"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, List } from "lucide-react";
import type { TocItem } from "@/lib/toc";

export function TableOfContents({ items }: { items: TocItem[] }) {
  const [open, setOpen] = useState(true);

  const h2Count = items.filter((i) => i.level === 2).length;
  if (h2Count < 2 && items.length < 3) return null;

  return (
    <nav
      aria-label="Mục lục bài viết"
      className="mt-8 rounded-2xl border border-border-subtle bg-surface-muted/80 p-4 sm:p-5"
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 text-left text-sm font-bold text-ink"
      >
        <span className="inline-flex items-center gap-2">
          <List className="h-4 w-4 text-brand-red" aria-hidden="true" />
          <span>Nội dung chính trong bài</span>
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
        )}
      </button>

      {open && (
        <ol className="mt-3 space-y-1.5 border-t border-border-subtle pt-3 text-sm">
          {items.map((item) => (
            <li key={item.id} className={item.level === 3 ? "pl-4" : ""}>
              <a
                href={`#${item.id}`}
                className={`inline-block py-0.5 leading-snug transition-colors hover:text-brand-red ${
                  item.level === 2 ? "font-medium text-ink" : "text-xs text-ink-muted"
                }`}
              >
                {item.text}
              </a>
            </li>
          ))}
        </ol>
      )}
    </nav>
  );
}
