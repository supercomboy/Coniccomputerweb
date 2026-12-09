"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, Monitor, X } from "lucide-react";

interface LcdPattern {
  id: string;
  name: string;
  purpose: string;
  style: React.CSSProperties;
  darkText?: boolean;
}

const LCD_PATTERNS: LcdPattern[] = [
  {
    id: "black",
    name: "Đen tuyền (#000000)",
    purpose: "Soi hở sáng viền màn hình & điểm sáng chết (bright pixel)",
    style: { backgroundColor: "#000000" },
  },
  {
    id: "white",
    name: "Trắng tinh (#FFFFFF)",
    purpose: "Soi điểm chết tối (dead pixel), vết ố vàng & bụi phản quang",
    style: { backgroundColor: "#FFFFFF" },
    darkText: true,
  },
  {
    id: "red",
    name: "Đỏ nguyên sắc (#FF0000)",
    purpose: "Kiểm tra điểm ảnh phụ màu Đỏ (Red sub-pixel)",
    style: { backgroundColor: "#FF0000" },
  },
  {
    id: "green",
    name: "Xanh lá (#00FF00)",
    purpose: "Kiểm tra điểm ảnh phụ màu Xanh lá (Green sub-pixel)",
    style: { backgroundColor: "#00FF00" },
    darkText: true,
  },
  {
    id: "blue",
    name: "Xanh dương (#0000FF)",
    purpose: "Kiểm tra điểm ảnh phụ màu Xanh dương (Blue sub-pixel)",
    style: { backgroundColor: "#0000FF" },
  },
  {
    id: "gray",
    name: "Xám 50% (#808080)",
    purpose: "Kiểm tra độ đồng đều đèn nền & bóng mờ lưu ảnh (burn-in)",
    style: { backgroundColor: "#808080" },
  },
  {
    id: "gradient",
    name: "Dải chuyển sắc (Gradient)",
    purpose: "Kiểm tra sọc màu, gãy chuyển sắc (color banding)",
    style: {
      background:
        "linear-gradient(90deg, #000000 0%, #ff0000 20%, #ffff00 35%, #00ff00 50%, #00ffff 65%, #0000ff 80%, #ffffff 100%)",
    },
  },
  {
    id: "grid",
    name: "Lưới căn chỉnh (Grid)",
    purpose: "Kiểm tra độ sắc nét, sọc mảnh & méo hình",
    style: {
      backgroundColor: "#0f172a",
      backgroundImage:
        "linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
      backgroundSize: "40px 40px",
    },
  },
];

export function LcdTest() {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const hudTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [patternIdx, setPatternIdx] = useState(0);
  const [showHud, setShowHud] = useState(true);

  const scheduleHideHud = useCallback(() => {
    setShowHud(true);
    if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
    hudTimerRef.current = setTimeout(() => setShowHud(false), 2500);
  }, []);

  const exitTest = useCallback(() => {
    setIsOpen(false);
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
  }, []);

  const startTest = useCallback(
    (index = 0) => {
      setPatternIdx(index);
      setIsOpen(true);
      scheduleHideHud();
      requestAnimationFrame(() => {
        if (overlayRef.current?.requestFullscreen) {
          void overlayRef.current.requestFullscreen().catch(() => {});
        }
      });
    },
    [scheduleHideHud]
  );

  const nextPattern = useCallback(() => {
    setPatternIdx((prev) => (prev + 1) % LCD_PATTERNS.length);
    scheduleHideHud();
  }, [scheduleHideHud]);

  const prevPattern = useCallback(() => {
    setPatternIdx((prev) => (prev - 1 + LCD_PATTERNS.length) % LCD_PATTERNS.length);
    scheduleHideHud();
  }, [scheduleHideHud]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        exitTest();
      } else if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") {
        e.preventDefault();
        nextPattern();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevPattern();
      }
    };

    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
    };
  }, [isOpen, exitTest, nextPattern, prevPattern]);

  const current = LCD_PATTERNS[patternIdx];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border-subtle bg-surface-muted/70 p-4 sm:flex-row sm:items-center sm:p-5">
        <div>
          <p className="text-sm font-bold text-ink">Kiểm tra màn hình LCD / IPS / OLED toàn màn hình</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Bấm <strong>Bắt đầu toàn màn hình</strong> hoặc chọn thẳng 1 màu bên dưới. Khi đang test,
            bấm chuột trái hoặc phím <strong>Space / →</strong> để đổi màu, nhấn <strong>ESC</strong>{" "}
            để thoát.
          </p>
        </div>
        <button
          type="button"
          onClick={() => startTest(0)}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-red px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-red-dark"
        >
          <Maximize2 className="h-4 w-4" aria-hidden="true" />
          Bắt đầu toàn màn hình
        </button>
      </div>

      {/* Color Swatch Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {LCD_PATTERNS.map((pattern, idx) => (
          <button
            key={pattern.id}
            type="button"
            onClick={() => startTest(idx)}
            className="group overflow-hidden rounded-2xl border border-border-subtle bg-surface text-left transition-all hover:border-brand-red hover:shadow-md"
          >
            <div className="h-24 w-full border-b border-border-subtle" style={pattern.style} />
            <div className="p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink group-hover:text-brand-red">
                  {pattern.name}
                </span>
                <Monitor className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">{pattern.purpose}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Fullscreen Diagnostic Overlay */}
      {isOpen && (
        <div
          ref={overlayRef}
          onClick={nextPattern}
          onMouseMove={scheduleHideHud}
          style={current.style}
          className="fixed inset-0 z-[100] cursor-pointer select-none"
          role="dialog"
          aria-modal="true"
          aria-label="Màn hình kiểm tra LCD"
        >
          <div
            className={`pointer-events-none fixed inset-x-0 top-4 flex items-center justify-between px-4 transition-opacity duration-300 sm:px-6 ${
              showHud ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className="rounded-xl bg-black/70 px-4 py-2 text-xs text-white backdrop-blur-xs">
              <p className="font-bold">
                {patternIdx + 1}/{LCD_PATTERNS.length}: {current.name}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-300">
                Click / Space / → để đổi màu · ESC để thoát
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                exitTest();
              }}
              className="pointer-events-auto inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-black/75 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xs hover:bg-brand-red"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Thoát (ESC)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
