"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Square, Volume2 } from "lucide-react";

type ActiveChannel = "idle" | "left" | "right" | "stereo" | "bass" | "mid" | "treble" | "sweep";

export function SpeakerTest() {
  const ctxRef = useRef<AudioContext | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [active, setActive] = useState<ActiveChannel>("idle");
  const [volume, setVolume] = useState(50);

  const stopAudio = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (ctxRef.current) {
      void ctxRef.current.close();
      ctxRef.current = null;
    }
    setActive("idle");
  }, []);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  const createAudioContext = () => {
    stopAudio();
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioContextClass();
    ctxRef.current = ctx;
    return ctx;
  };

  const playChime = (panValue: number, channel: ActiveChannel) => {
    const ctx = createAudioContext();
    setActive(channel);

    const gainMaster = ctx.createGain();
    gainMaster.gain.value = (volume / 100) * 0.35;

    const panner =
      typeof ctx.createStereoPanner === "function" ? ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = panValue;
      gainMaster.connect(panner);
      panner.connect(ctx.destination);
    } else {
      gainMaster.connect(ctx.destination);
    }

    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.28);

      noteGain.gain.setValueAtTime(0.001, now + idx * 0.28);
      noteGain.gain.exponentialRampToValueAtTime(1, now + idx * 0.28 + 0.03);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.28 + 0.26);

      osc.connect(noteGain);
      noteGain.connect(gainMaster);
      osc.start(now + idx * 0.28);
      osc.stop(now + idx * 0.28 + 0.28);
    });

    timeoutRef.current = setTimeout(() => {
      stopAudio();
    }, 1400);
  };

  const playStereoAlternating = () => {
    const ctx = createAudioContext();
    setActive("stereo");

    const gainMaster = ctx.createGain();
    gainMaster.gain.value = (volume / 100) * 0.35;
    gainMaster.connect(ctx.destination);

    const steps: Array<{ pan: number; freq: number; start: number }> = [
      { pan: -1, freq: 523.25, start: 0 },
      { pan: -1, freq: 659.25, start: 0.35 },
      { pan: 1, freq: 523.25, start: 0.9 },
      { pan: 1, freq: 659.25, start: 1.25 },
      { pan: 0, freq: 783.99, start: 1.85 },
    ];

    const now = ctx.currentTime;
    steps.forEach((s) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(s.freq, now + s.start);

      env.gain.setValueAtTime(0.001, now + s.start);
      env.gain.exponentialRampToValueAtTime(1, now + s.start + 0.03);
      env.gain.exponentialRampToValueAtTime(0.001, now + s.start + 0.32);

      osc.connect(env);
      if (typeof ctx.createStereoPanner === "function") {
        const panner = ctx.createStereoPanner();
        panner.pan.value = s.pan;
        env.connect(panner);
        panner.connect(gainMaster);
      } else {
        env.connect(gainMaster);
      }

      osc.start(now + s.start);
      osc.stop(now + s.start + 0.34);
    });

    timeoutRef.current = setTimeout(() => {
      stopAudio();
    }, 2400);
  };

  const playTone = (freq: number, channel: ActiveChannel, sweepTo?: number) => {
    const ctx = createAudioContext();
    setActive(channel);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    const now = ctx.currentTime;
    const duration = sweepTo ? 3.0 : 1.6;

    osc.frequency.setValueAtTime(freq, now);
    if (sweepTo) {
      osc.frequency.exponentialRampToValueAtTime(sweepTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime((volume / 100) * 0.3, now + 0.05);
    gain.gain.setValueAtTime((volume / 100) * 0.3, now + duration - 0.1);
    gain.gain.linearRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);

    timeoutRef.current = setTimeout(() => {
      stopAudio();
    }, duration * 1000 + 100);
  };

  return (
    <div className="space-y-6">
      {/* Volume Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border-subtle bg-surface-muted/70 p-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-3">
          <Volume2 className="h-5 w-5 shrink-0 text-brand-red" aria-hidden="true" />
          <label htmlFor="speaker-vol" className="text-xs font-semibold text-ink">
            Âm lượng phát thử:
          </label>
          <input
            id="speaker-vol"
            type="range"
            min={10}
            max={100}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-36 accent-brand-red sm:w-48"
          />
          <span className="text-xs font-bold text-ink tabular-nums">{volume}%</span>
        </div>

        {active !== "idle" && (
          <button
            type="button"
            onClick={stopAudio}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-brand-navy px-4 py-2 text-xs font-semibold text-white hover:bg-brand-navy-light"
          >
            <Square className="h-3.5 w-3.5 fill-white" aria-hidden="true" />
            Dừng phát
          </button>
        )}
      </div>

      {/* Left / Right / Stereo Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => playChime(-1, "left")}
          className={`flex flex-col items-center justify-center gap-2 rounded-2xl border p-6 text-center transition-all ${
            active === "left"
              ? "border-brand-red bg-red-50/70 shadow-sm"
              : "border-border-subtle bg-surface hover:border-brand-red"
          }`}
        >
          <span
            className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${
              active === "left" ? "bg-brand-red text-white" : "bg-surface-muted text-brand-navy"
            }`}
          >
            <Play className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-base font-bold text-ink">Test Loa Trái (Left)</span>
          <span className="text-xs text-ink-muted">Chỉ phát âm thanh sang kênh loa bên trái</span>
        </button>

        <button
          type="button"
          onClick={playStereoAlternating}
          className={`flex flex-col items-center justify-center gap-2 rounded-2xl border p-6 text-center transition-all ${
            active === "stereo"
              ? "border-brand-red bg-red-50/70 shadow-sm"
              : "border-border-subtle bg-surface hover:border-brand-red"
          }`}
        >
          <span
            className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${
              active === "stereo" ? "bg-brand-red text-white" : "bg-surface-muted text-brand-navy"
            }`}
          >
            <Volume2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-base font-bold text-ink">Test Stereo (Trái → Phải)</span>
          <span className="text-xs text-ink-muted">Kiểm tra cân bằng âm lượng giữa 2 bên loa</span>
        </button>

        <button
          type="button"
          onClick={() => playChime(1, "right")}
          className={`flex flex-col items-center justify-center gap-2 rounded-2xl border p-6 text-center transition-all ${
            active === "right"
              ? "border-brand-red bg-red-50/70 shadow-sm"
              : "border-border-subtle bg-surface hover:border-brand-red"
          }`}
        >
          <span
            className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${
              active === "right" ? "bg-brand-red text-white" : "bg-surface-muted text-brand-navy"
            }`}
          >
            <Play className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-base font-bold text-ink">Test Loa Phải (Right)</span>
          <span className="text-xs text-ink-muted">Chỉ phát âm thanh sang kênh loa bên phải</span>
        </button>
      </div>

      {/* Frequency Rattle Check */}
      <div className="space-y-3 rounded-2xl border border-border-subtle bg-surface p-5">
        <div>
          <p className="text-sm font-bold text-ink">Kiểm tra rè loa theo dải tần số</p>
          <p className="mt-0.5 text-xs text-ink-muted">
            Phát âm thanh chuẩn từng dải tần để phát hiện màng loa bị rách, rè hoặc rung vỏ máy.
          </p>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => playTone(150, "bass")}
            className={`min-h-11 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors ${
              active === "bass"
                ? "border-brand-red bg-brand-red text-white"
                : "border-border-subtle bg-surface-muted text-ink hover:border-brand-navy"
            }`}
          >
            Âm trầm — 150 Hz (Bass)
          </button>
          <button
            type="button"
            onClick={() => playTone(440, "mid")}
            className={`min-h-11 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors ${
              active === "mid"
                ? "border-brand-red bg-brand-red text-white"
                : "border-border-subtle bg-surface-muted text-ink hover:border-brand-navy"
            }`}
          >
            Âm trung — 440 Hz (Mid)
          </button>
          <button
            type="button"
            onClick={() => playTone(2000, "treble")}
            className={`min-h-11 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors ${
              active === "treble"
                ? "border-brand-red bg-brand-red text-white"
                : "border-border-subtle bg-surface-muted text-ink hover:border-brand-navy"
            }`}
          >
            Âm cao — 2000 Hz (Treble)
          </button>
          <button
            type="button"
            onClick={() => playTone(200, "sweep", 3000)}
            className={`min-h-11 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-colors ${
              active === "sweep"
                ? "border-brand-red bg-brand-red text-white"
                : "border-border-subtle bg-surface-muted text-ink hover:border-brand-navy"
            }`}
          >
            Quét tần số (200 → 3000 Hz)
          </button>
        </div>
      </div>
    </div>
  );
}
