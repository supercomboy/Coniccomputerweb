"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Keyboard, RotateCcw } from "lucide-react";

interface KeyDef {
  code: string;
  label: string;
  sub?: string;
  grow?: number;
}

const MAIN_ROWS: KeyDef[][] = [
  [
    { code: "Escape", label: "Esc", grow: 1.1 },
    { code: "F1", label: "F1" },
    { code: "F2", label: "F2" },
    { code: "F3", label: "F3" },
    { code: "F4", label: "F4" },
    { code: "F5", label: "F5" },
    { code: "F6", label: "F6" },
    { code: "F7", label: "F7" },
    { code: "F8", label: "F8" },
    { code: "F9", label: "F9" },
    { code: "F10", label: "F10" },
    { code: "F11", label: "F11" },
    { code: "F12", label: "F12" },
    { code: "Delete", label: "Del", grow: 1.1 },
  ],
  [
    { code: "Backquote", label: "`", sub: "~" },
    { code: "Digit1", label: "1" },
    { code: "Digit2", label: "2" },
    { code: "Digit3", label: "3" },
    { code: "Digit4", label: "4" },
    { code: "Digit5", label: "5" },
    { code: "Digit6", label: "6" },
    { code: "Digit7", label: "7" },
    { code: "Digit8", label: "8" },
    { code: "Digit9", label: "9" },
    { code: "Digit0", label: "0" },
    { code: "Minus", label: "-" },
    { code: "Equal", label: "=" },
    { code: "Backspace", label: "Backspace", grow: 2.1 },
  ],
  [
    { code: "Tab", label: "Tab", grow: 1.5 },
    { code: "KeyQ", label: "Q" },
    { code: "KeyW", label: "W" },
    { code: "KeyE", label: "E" },
    { code: "KeyR", label: "R" },
    { code: "KeyT", label: "T" },
    { code: "KeyY", label: "Y" },
    { code: "KeyU", label: "U" },
    { code: "KeyI", label: "I" },
    { code: "KeyO", label: "O" },
    { code: "KeyP", label: "P" },
    { code: "BracketLeft", label: "[" },
    { code: "BracketRight", label: "]" },
    { code: "Backslash", label: "\\", grow: 1.6 },
  ],
  [
    { code: "CapsLock", label: "Caps", grow: 1.85 },
    { code: "KeyA", label: "A" },
    { code: "KeyS", label: "S" },
    { code: "KeyD", label: "D" },
    { code: "KeyF", label: "F" },
    { code: "KeyG", label: "G" },
    { code: "KeyH", label: "H" },
    { code: "KeyJ", label: "J" },
    { code: "KeyK", label: "K" },
    { code: "KeyL", label: "L" },
    { code: "Semicolon", label: ";" },
    { code: "Quote", label: "'" },
    { code: "Enter", label: "Enter", grow: 2.35 },
  ],
  [
    { code: "ShiftLeft", label: "Shift", grow: 2.35 },
    { code: "KeyZ", label: "Z" },
    { code: "KeyX", label: "X" },
    { code: "KeyC", label: "C" },
    { code: "KeyV", label: "V" },
    { code: "KeyB", label: "B" },
    { code: "KeyN", label: "N" },
    { code: "KeyM", label: "M" },
    { code: "Comma", label: "," },
    { code: "Period", label: "." },
    { code: "Slash", label: "/" },
    { code: "ShiftRight", label: "Shift", grow: 2.85 },
  ],
  [
    { code: "ControlLeft", label: "Ctrl", grow: 1.35 },
    { code: "MetaLeft", label: "Win/Cmd", grow: 1.25 },
    { code: "AltLeft", label: "Alt", grow: 1.25 },
    { code: "Space", label: "Space", grow: 6.1 },
    { code: "AltRight", label: "Alt", grow: 1.25 },
    { code: "MetaRight", label: "Menu", grow: 1.15 },
    { code: "ControlRight", label: "Ctrl", grow: 1.35 },
  ],
];

const NAV_CLUSTER: KeyDef[][] = [
  [
    { code: "Insert", label: "Ins" },
    { code: "Home", label: "Home" },
    { code: "PageUp", label: "PgUp" },
  ],
  [
    { code: "PrintScreen", label: "PrtSc" },
    { code: "End", label: "End" },
    { code: "PageDown", label: "PgDn" },
  ],
];

const NUMPAD_ROWS: KeyDef[][] = [
  [
    { code: "NumLock", label: "Num" },
    { code: "NumpadDivide", label: "/" },
    { code: "NumpadMultiply", label: "*" },
    { code: "NumpadSubtract", label: "-" },
  ],
  [
    { code: "Numpad7", label: "7" },
    { code: "Numpad8", label: "8" },
    { code: "Numpad9", label: "9" },
    { code: "NumpadAdd", label: "+" },
  ],
  [
    { code: "Numpad4", label: "4" },
    { code: "Numpad5", label: "5" },
    { code: "Numpad6", label: "6" },
    { code: "NumpadEnter", label: "Ent" },
  ],
  [
    { code: "Numpad1", label: "1" },
    { code: "Numpad2", label: "2" },
    { code: "Numpad3", label: "3" },
    { code: "NumpadDecimal", label: "." },
  ],
  [{ code: "Numpad0", label: "0 (Numpad)", grow: 4 }],
];

interface KeyEventInfo {
  key: string;
  code: string;
  repeat: boolean;
}

export function KeyboardTest() {
  const [activeKeys, setActiveKeys] = useState<Set<string>>(() => new Set());
  const [testedKeys, setTestedKeys] = useState<Set<string>>(() => new Set());
  const [lastEvent, setLastEvent] = useState<KeyEventInfo | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [preventShortcuts, setPreventShortcuts] = useState(true);
  const [showNumpad, setShowNumpad] = useState(false);

  const totalMainKeys = useMemo(
    () => MAIN_ROWS.reduce((sum, row) => sum + row.length, 0) + 4,
    []
  );

  const handleReset = useCallback(() => {
    setActiveKeys(new Set());
    setTestedKeys(new Set());
    setLastEvent(null);
    setHistory([]);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      if (preventShortcuts) {
        const shouldBlock =
          e.code === "Tab" ||
          e.code === "Space" ||
          e.code.startsWith("Arrow") ||
          /^F([1-9]|1[0-2])$/.test(e.code) ||
          e.code === "AltLeft" ||
          e.code === "AltRight" ||
          e.code === "ContextMenu" ||
          e.code === "Backspace";
        if (shouldBlock) e.preventDefault();
      }

      const code = e.code || e.key;
      setActiveKeys((prev) => {
        if (prev.has(code)) return prev;
        const next = new Set(prev);
        next.add(code);
        return next;
      });
      setTestedKeys((prev) => {
        if (prev.has(code)) return prev;
        const next = new Set(prev);
        next.add(code);
        return next;
      });
      setLastEvent({
        key: e.key === " " ? "Space" : e.key,
        code,
        repeat: e.repeat,
      });
      if (!e.repeat) {
        setHistory((prev) => [code, ...prev].slice(0, 12));
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const code = e.code || e.key;
      setActiveKeys((prev) => {
        if (!prev.has(code)) return prev;
        const next = new Set(prev);
        next.delete(code);
        return next;
      });
      setTestedKeys((prev) => {
        if (prev.has(code)) return prev;
        const next = new Set(prev);
        next.add(code);
        return next;
      });
    };

    const onBlur = () => {
      setActiveKeys(new Set());
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [preventShortcuts]);

  const getKeyClass = (code: string) => {
    if (activeKeys.has(code)) {
      return "border-brand-red bg-brand-red text-white shadow-xs scale-[0.97]";
    }
    if (testedKeys.has(code)) {
      return "border-emerald-400 bg-emerald-50 text-emerald-900";
    }
    return "border-border-subtle bg-surface text-ink hover:border-slate-300";
  };

  return (
    <div className="space-y-6">
      {/* Top Status & Controls */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border-subtle bg-surface-muted/70 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div>
            <span className="text-xs text-ink-muted">Đã nhận tín hiệu</span>
            <p className="font-bold text-ink tabular-nums">
              {testedKeys.size}{" "}
              <span className="text-xs font-normal text-ink-muted">/ {totalMainKeys}+ phím</span>
            </p>
          </div>
          <div className="h-8 w-px bg-border-subtle" aria-hidden="true" />
          <div>
            <span className="text-xs text-ink-muted">Phím vừa nhấn</span>
            <p className="font-bold text-brand-red">
              {lastEvent ? `${lastEvent.key} (${lastEvent.code})` : "Hãy nhấn bất kỳ phím nào"}
            </p>
          </div>
          {lastEvent?.repeat && (
            <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              Đang giữ phím / lặp tín hiệu
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs font-medium text-ink">
            <input
              type="checkbox"
              checked={preventShortcuts}
              onChange={(e) => setPreventShortcuts(e.target.checked)}
              className="h-3.5 w-3.5 accent-brand-red"
            />
            Chặn phím tắt trình duyệt
          </label>
          <button
            type="button"
            onClick={() => setShowNumpad((prev) => !prev)}
            className="inline-flex min-h-9 items-center rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand-navy"
          >
            {showNumpad ? "Ẩn bàn phím số" : "Hiện bàn phím số"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-brand-navy px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-navy-light"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Làm mới
          </button>
        </div>
      </div>

      {/* Color Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded border border-border-subtle bg-surface" />
            Chưa kiểm tra
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded border border-brand-red bg-brand-red" />
            Đang nhấn (nếu tự sáng là kẹt/chập phím)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded border border-emerald-400 bg-emerald-50" />
            Phím hoạt động tốt
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5">
          <Keyboard className="h-3.5 w-3.5 text-brand-red" aria-hidden="true" />
          Nhấn lần lượt từng phím trên laptop / bàn phím rời
        </span>
      </div>

      {/* Visual Keyboard */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Sơ đồ bàn phím kiểm tra trực quan"
        className="overflow-x-auto pb-2"
      >
        <div className="min-w-[700px] space-y-4">
          <div className={`grid gap-4 ${showNumpad ? "lg:grid-cols-12" : ""}`}>
            <div className={showNumpad ? "lg:col-span-9" : ""}>
              <div className="space-y-1.5 rounded-2xl border border-border-subtle bg-surface-muted p-3 sm:p-4">
                {MAIN_ROWS.map((row, rowIdx) => (
                  <div key={rowIdx} className="flex gap-1.5">
                    {row.map((k) => (
                      <div
                        key={k.code}
                        style={{ flex: k.grow ?? 1 }}
                        className={`flex h-11 select-none flex-col items-center justify-center rounded-lg border text-xs font-semibold transition-all duration-75 sm:h-12 ${getKeyClass(
                          k.code
                        )}`}
                      >
                        <span className="leading-none">{k.label}</span>
                        {k.sub && <span className="mt-0.5 text-[9px] opacity-60">{k.sub}</span>}
                      </div>
                    ))}
                  </div>
                ))}

                {/* Arrow & Navigation Cluster */}
                <div className="mt-3 flex flex-wrap items-end justify-between gap-4 border-t border-border-subtle pt-3">
                  <div className="space-y-1.5">
                    {NAV_CLUSTER.map((row, idx) => (
                      <div key={idx} className="flex gap-1.5">
                        {row.map((k) => (
                          <div
                            key={k.code}
                            className={`flex h-9 w-14 select-none items-center justify-center rounded-lg border text-[11px] font-semibold transition-all ${getKeyClass(
                              k.code
                            )}`}
                          >
                            {k.label}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>

                  {/* Arrows */}
                  <div className="flex flex-col items-center gap-1.5">
                    <div
                      className={`flex h-9 w-12 select-none items-center justify-center rounded-lg border text-xs font-bold transition-all ${getKeyClass(
                        "ArrowUp"
                      )}`}
                    >
                      ↑
                    </div>
                    <div className="flex gap-1.5">
                      <div
                        className={`flex h-9 w-12 select-none items-center justify-center rounded-lg border text-xs font-bold transition-all ${getKeyClass(
                          "ArrowLeft"
                        )}`}
                      >
                        ←
                      </div>
                      <div
                        className={`flex h-9 w-12 select-none items-center justify-center rounded-lg border text-xs font-bold transition-all ${getKeyClass(
                          "ArrowDown"
                        )}`}
                      >
                        ↓
                      </div>
                      <div
                        className={`flex h-9 w-12 select-none items-center justify-center rounded-lg border text-xs font-bold transition-all ${getKeyClass(
                          "ArrowRight"
                        )}`}
                      >
                        →
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {showNumpad && (
              <div className="lg:col-span-3">
                <div className="space-y-1.5 rounded-2xl border border-border-subtle bg-surface-muted p-3 sm:p-4">
                  <p className="mb-2 text-xs font-bold text-ink">Bàn phím số (Numpad)</p>
                  {NUMPAD_ROWS.map((row, idx) => (
                    <div key={idx} className="flex gap-1.5">
                      {row.map((k) => (
                        <div
                          key={k.code}
                          style={{ flex: k.grow ?? 1 }}
                          className={`flex h-10 select-none items-center justify-center rounded-lg border text-xs font-semibold transition-all ${getKeyClass(
                            k.code
                          )}`}
                        >
                          {k.label}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Key History */}
      {history.length > 0 && (
        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <p className="text-xs font-semibold text-ink-muted">Lịch sử phím vừa nhấn gần đây:</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {history.map((code, index) => (
              <span
                key={`${code}-${index}`}
                className="rounded-md border border-border-subtle bg-surface-muted px-2 py-1 font-mono text-xs text-ink"
              >
                {code}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
