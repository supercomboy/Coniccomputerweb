"use client";

import { useCallback, useEffect, useState } from "react";
import { Keyboard, RotateCcw } from "lucide-react";

interface KeyDef {
  code: string;
  label: string;
  sub?: string;
  grow?: number;
}

const FUNCTION_GROUPS: KeyDef[][] = [
  [{ code: "Escape", label: "Esc" }],
  [
    { code: "F1", label: "F1" },
    { code: "F2", label: "F2" },
    { code: "F3", label: "F3" },
    { code: "F4", label: "F4" },
  ],
  [
    { code: "F5", label: "F5" },
    { code: "F6", label: "F6" },
    { code: "F7", label: "F7" },
    { code: "F8", label: "F8" },
  ],
  [
    { code: "F9", label: "F9" },
    { code: "F10", label: "F10" },
    { code: "F11", label: "F11" },
    { code: "F12", label: "F12" },
  ],
];

const MAIN_ROWS: KeyDef[][] = [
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
    { code: "Backspace", label: "Backspace", grow: 2 },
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
    { code: "Backslash", label: "\\", grow: 1.5 },
  ],
  [
    { code: "CapsLock", label: "Caps", grow: 1.75 },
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
    { code: "Enter", label: "Enter", grow: 2.25 },
  ],
  [
    { code: "ShiftLeft", label: "Shift", grow: 2.25 },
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
    { code: "ShiftRight", label: "Shift", grow: 2.75 },
  ],
  [
    { code: "ControlLeft", label: "Ctrl", grow: 1.25 },
    { code: "MetaLeft", label: "Win", grow: 1.25 },
    { code: "AltLeft", label: "Alt", grow: 1.25 },
    { code: "Space", label: "Space", grow: 6.25 },
    { code: "AltRight", label: "Alt", grow: 1.25 },
    { code: "MetaRight", label: "Win", grow: 1.25 },
    { code: "ContextMenu", label: "Menu", grow: 1.25 },
    { code: "ControlRight", label: "Ctrl", grow: 1.25 },
  ],
];

const NAV_TOP_ROW: KeyDef[] = [
  { code: "PrintScreen", label: "PrtSc" },
  { code: "ScrollLock", label: "ScrLk" },
  { code: "Pause", label: "Pause" },
];

const NAV_MID_ROWS: KeyDef[][] = [
  [
    { code: "Insert", label: "Ins" },
    { code: "Home", label: "Home" },
    { code: "PageUp", label: "PgUp" },
  ],
  [
    { code: "Delete", label: "Del" },
    { code: "End", label: "End" },
    { code: "PageDown", label: "PgDn" },
  ],
];

const BLOCKED_SINGLE_CODES = new Set([
  "Tab",
  "Space",
  "Enter",
  "NumpadEnter",
  "Backspace",
  "ContextMenu",
  "AltLeft",
  "AltRight",
  "Home",
  "End",
  "PageUp",
  "PageDown",
  "Insert",
  "Delete",
  "ScrollLock",
  "Pause",
  "PrintScreen",
  "Slash",
  "Quote",
]);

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

      const code = e.code || e.key;
      const shouldBlock =
        BLOCKED_SINGLE_CODES.has(code) ||
        code.startsWith("Arrow") ||
        /^F([1-9]|1[0-2])$/.test(code) ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey;

      if (shouldBlock) {
        e.preventDefault();
      }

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
        setHistory((prev) => [code, ...prev].slice(0, 14));
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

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
      if (code === "PrintScreen") {
        setLastEvent({ key: "PrintScreen", code, repeat: false });
        setHistory((prev) => [code, ...prev].slice(0, 14));
      }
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
  }, []);

  const getKeyClass = (code: string) => {
    if (activeKeys.has(code)) {
      return "border-brand-red bg-brand-red text-white shadow-xs";
    }
    if (testedKeys.has(code)) {
      return "border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-500/60 dark:bg-emerald-950/60 dark:text-emerald-200";
    }
    return "border-border-subtle bg-surface text-ink";
  };

  return (
    <div className="space-y-5">
      {/* Top Status & Reset */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border-subtle bg-surface-muted/70 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div>
            <span className="text-xs text-ink-muted">Đã nhận tín hiệu</span>
            <p className="font-bold text-ink tabular-nums">
              {testedKeys.size}{" "}
              <span className="text-xs font-normal text-ink-muted">phím</span>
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
            <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/50 dark:text-amber-200">
              Đang giữ phím / lặp tín hiệu
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-navy px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-navy-light"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Làm mới
        </button>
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
            <span className="h-3.5 w-3.5 rounded border border-emerald-400 bg-emerald-50 dark:border-emerald-500/60 dark:bg-emerald-950/60" />
            Phím hoạt động tốt
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5">
          <Keyboard className="h-3.5 w-3.5 text-brand-red" aria-hidden="true" />
          Đã tự động chặn phím tắt trình duyệt (F1–F12, Tab, Alt, Ctrl+...)
        </span>
      </div>

      {/* Full-Size 104-Key Visual Keyboard (3 Clusters Side-by-Side) */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Sơ đồ bàn phím Full-size 104 phím kiểm tra trực quan"
        className="overflow-x-auto pb-2"
      >
        <div className="min-w-[960px] rounded-2xl border border-border-subtle bg-surface-muted p-3.5 sm:p-4">
          <div className="grid grid-cols-[15fr_3fr_4fr] gap-3.5">
            {/* Cluster 1: Main QWERTY Block */}
            <div className="space-y-1.5">
              {/* Row 0: Esc + F1–F12 */}
              <div className="mb-2.5 flex items-center gap-1.5">
                {FUNCTION_GROUPS.map((group, gIdx) => (
                  <div
                    key={gIdx}
                    style={{ flex: group.length }}
                    className={`flex gap-1.5 ${gIdx > 0 ? "ml-2.5" : ""}`}
                  >
                    {group.map((k) => (
                      <div
                        key={k.code}
                        className={`flex h-10 flex-1 select-none items-center justify-center rounded-lg border text-[11px] font-semibold transition-colors duration-75 ${getKeyClass(
                          k.code
                        )}`}
                      >
                        {k.label}
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* Rows 1–5: Main Alphanumeric & Modifiers */}
              {MAIN_ROWS.map((row, rowIdx) => (
                <div key={rowIdx} className="flex gap-1.5">
                  {row.map((k) => (
                    <div
                      key={k.code}
                      style={{ flex: k.grow ?? 1 }}
                      className={`flex h-11 select-none flex-col items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-75 ${getKeyClass(
                        k.code
                      )}`}
                    >
                      <span className="leading-none">{k.label}</span>
                      {k.sub && <span className="mt-0.5 text-[9px] opacity-60">{k.sub}</span>}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Cluster 2: Navigation (PrtSc/ScrLk/Pause + 6 Nav Keys + 4 Arrows) */}
            <div className="flex flex-col justify-between space-y-1.5">
              <div className="space-y-1.5">
                {/* Row 0: System keys */}
                <div className="mb-2.5 grid grid-cols-3 gap-1.5">
                  {NAV_TOP_ROW.map((k) => (
                    <div
                      key={k.code}
                      className={`flex h-10 select-none items-center justify-center rounded-lg border text-[10px] font-semibold transition-colors duration-75 ${getKeyClass(
                        k.code
                      )}`}
                    >
                      {k.label}
                    </div>
                  ))}
                </div>

                {/* Rows 1–2: Ins/Home/PgUp & Del/End/PgDn */}
                {NAV_MID_ROWS.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-1.5">
                    {row.map((k) => (
                      <div
                        key={k.code}
                        className={`flex h-11 select-none items-center justify-center rounded-lg border text-[11px] font-semibold transition-colors duration-75 ${getKeyClass(
                          k.code
                        )}`}
                      >
                        {k.label}
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* Rows 4–5: Arrow Keys */}
              <div className="space-y-1.5">
                <div className="grid grid-cols-3 gap-1.5">
                  <div aria-hidden="true" />
                  <div
                    className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-bold transition-colors duration-75 ${getKeyClass(
                      "ArrowUp"
                    )}`}
                  >
                    ↑
                  </div>
                  <div aria-hidden="true" />
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <div
                    className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-bold transition-colors duration-75 ${getKeyClass(
                      "ArrowLeft"
                    )}`}
                  >
                    ←
                  </div>
                  <div
                    className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-bold transition-colors duration-75 ${getKeyClass(
                      "ArrowDown"
                    )}`}
                  >
                    ↓
                  </div>
                  <div
                    className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-bold transition-colors duration-75 ${getKeyClass(
                      "ArrowRight"
                    )}`}
                  >
                    →
                  </div>
                </div>
              </div>
            </div>

            {/* Cluster 3: Full-Size Numpad (Always Visible) */}
            <div className="space-y-1.5">
              {/* Row 0 header spacer aligned with Esc/F-row */}
              <div className="mb-2.5 flex h-10 items-center justify-between rounded-lg border border-dashed border-border-subtle px-2.5 text-[11px] font-semibold text-ink-muted">
                <span>Bàn phím số</span>
                <span className="font-mono text-[10px] uppercase">Numpad</span>
              </div>

              {/* Rows 1–5: True Physical 4×5 Numpad Grid (+ and Enter span 2 rows, 0 spans 2 cols) */}
              <div className="grid grid-cols-4 grid-rows-5 gap-1.5">
                {/* Row 1 */}
                <div
                  className={`flex h-11 select-none items-center justify-center rounded-lg border text-[11px] font-semibold transition-colors duration-75 ${getKeyClass(
                    "NumLock"
                  )}`}
                >
                  Num
                </div>
                <div
                  className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-75 ${getKeyClass(
                    "NumpadDivide"
                  )}`}
                >
                  /
                </div>
                <div
                  className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-75 ${getKeyClass(
                    "NumpadMultiply"
                  )}`}
                >
                  *
                </div>
                <div
                  className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-75 ${getKeyClass(
                    "NumpadSubtract"
                  )}`}
                >
                  -
                </div>

                {/* Row 2 (+ spans rows 2 & 3) */}
                <div
                  className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-75 ${getKeyClass(
                    "Numpad7"
                  )}`}
                >
                  7
                </div>
                <div
                  className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-75 ${getKeyClass(
                    "Numpad8"
                  )}`}
                >
                  8
                </div>
                <div
                  className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-75 ${getKeyClass(
                    "Numpad9"
                  )}`}
                >
                  9
                </div>
                <div
                  className={`row-span-2 flex select-none items-center justify-center rounded-lg border text-sm font-semibold transition-colors duration-75 ${getKeyClass(
                    "NumpadAdd"
                  )}`}
                >
                  +
                </div>

                {/* Row 3 */}
                <div
                  className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-75 ${getKeyClass(
                    "Numpad4"
                  )}`}
                >
                  4
                </div>
                <div
                  className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-75 ${getKeyClass(
                    "Numpad5"
                  )}`}
                >
                  5
                </div>
                <div
                  className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-75 ${getKeyClass(
                    "Numpad6"
                  )}`}
                >
                  6
                </div>

                {/* Row 4 (Enter spans rows 4 & 5) */}
                <div
                  className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-75 ${getKeyClass(
                    "Numpad1"
                  )}`}
                >
                  1
                </div>
                <div
                  className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-75 ${getKeyClass(
                    "Numpad2"
                  )}`}
                >
                  2
                </div>
                <div
                  className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-75 ${getKeyClass(
                    "Numpad3"
                  )}`}
                >
                  3
                </div>
                <div
                  className={`row-span-2 flex select-none items-center justify-center rounded-lg border text-[11px] font-semibold transition-colors duration-75 ${getKeyClass(
                    "NumpadEnter"
                  )}`}
                >
                  Ent
                </div>

                {/* Row 5 (0 spans 2 cols) */}
                <div
                  className={`col-span-2 flex h-11 select-none items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-75 ${getKeyClass(
                    "Numpad0"
                  )}`}
                >
                  0
                </div>
                <div
                  className={`flex h-11 select-none items-center justify-center rounded-lg border text-xs font-semibold transition-colors duration-75 ${getKeyClass(
                    "NumpadDecimal"
                  )}`}
                >
                  .
                </div>
              </div>
            </div>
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
