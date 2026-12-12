"use client";

import { useRef } from "react";
import { AlertTriangle, ExternalLink, Maximize2 } from "lucide-react";

export function Gpu3DTest() {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const handleFullscreen = () => {
    const el = iframeRef.current;
    if (el?.requestFullscreen) {
      void el.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Info & Safety Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-surface-muted/70 p-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-muted">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
          <p>
            <strong className="text-ink">ConicMark 3D (WebGL Three.js):</strong> Hãy{" "}
            <strong className="text-ink">cắm sạc</strong> trước khi đẩy tải lên 10K–25K khối hoặc
            chạy <em>Tăng tải tự động</em>. Nhiệt độ hiển thị là mức <em>ước tính theo tải</em>;
            kéo chuột để xoay 3D, nhấn <kbd className="rounded border border-border-subtle bg-surface px-1 font-mono text-[10px]">H</kbd> ẩn/hiện bảng,{" "}
            <kbd className="rounded border border-border-subtle bg-surface px-1 font-mono text-[10px]">Space</kbd> tạm dừng.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleFullscreen}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-red px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-red-dark"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            Toàn màn hình
          </button>
          <a
            href="/gpu-test.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-brand-navy"
          >
            Mở tab riêng
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Isolated 3D WebGL Iframe (unmounts cleanly when switching tabs to free VRAM) */}
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-[#07090e] shadow-sm">
        <iframe
          ref={iframeRef}
          src="/gpu-test.html"
          title="ConicMark 3D — Kiểm tra hiệu năng & tải nặng GPU"
          allow="fullscreen"
          className="block h-[640px] w-full border-0 sm:h-[760px]"
        />
      </div>
    </div>
  );
}
