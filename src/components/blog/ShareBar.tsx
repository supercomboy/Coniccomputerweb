"use client";

import { useState } from "react";
import { Check, Link2, MessageCircle, Share2 } from "lucide-react";

interface ShareBarProps {
  url: string;
  title: string;
}

export function ShareBar({ url, title }: ShareBarProps) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  const zaloHref = `https://zalo.me/share?url=${encodedUrl}&title=${encodedTitle}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback nếu trình duyệt chặn clipboard
    }
  };

  return (
    <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-y border-border-subtle py-4">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
        <Share2 className="h-3.5 w-3.5 text-brand-red" aria-hidden="true" />
        Chia sẻ bài viết này:
      </span>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand-red hover:text-brand-red"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span className="text-emerald-700">Đã sao chép</span>
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sao chép liên kết</span>
            </>
          )}
        </button>

        <a
          href={facebookHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-[#1877F2] hover:text-[#1877F2]"
        >
          <span>Facebook</span>
        </a>

        <a
          href={zaloHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-[#0068FF] hover:text-[#0068FF]"
        >
          <MessageCircle className="h-3.5 w-3.5 text-[#0068FF]" aria-hidden="true" />
          <span>Zalo</span>
        </a>
      </div>
    </div>
  );
}
