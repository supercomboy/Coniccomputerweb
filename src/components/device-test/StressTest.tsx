"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  MessageCircle,
  Phone,
  Play,
  Square,
  Timer,
} from "lucide-react";
import { SITE } from "@/data/site";

type DurationOption = 60 | 180 | 300 | 0;

interface CpuTelemetryPoint {
  sec: number;
  cpuPct: number;
}

interface CpuSummary {
  durationSec: number;
  cpuThreads: number;
  totalCores: number;
  peakCpuKops: number;
  avgCpuKops: number;
  minCpuStability: number;
  suspectedThrottling: boolean;
  reason: "completed" | "stopped" | "hidden";
}

const DURATION_OPTIONS: Array<{ value: DurationOption; label: string }> = [
  { value: 60, label: "1 phút" },
  { value: 180, label: "3 phút" },
  { value: 300, label: "5 phút" },
  { value: 0, label: "Không giới hạn" },
];

const CPU_WORKER_SOURCE = `
self.onmessage = function(e) {
  if (e.data !== 'start') return;
  var running = true;
  self.onmessage = function(ev) {
    if (ev.data === 'stop') running = false;
  };
  var seed = 1.0001;
  function burn() {
    if (!running) return;
    var ops = 0;
    var end = performance.now() + 200;
    while (performance.now() < end) {
      for (var i = 0; i < 4000; i++) {
        seed = Math.sin(seed * 1.13 + i) * Math.cos(seed * 0.71) + Math.sqrt(Math.abs(seed) + 1.0);
        if (seed > 1e6 || !isFinite(seed)) seed = 1.0001;
      }
      ops += 4;
    }
    self.postMessage(ops);
    setTimeout(burn, 0);
  }
  burn();
};
`;

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function StressTest() {
  const [totalCores, setTotalCores] = useState(4);
  const [cpuThreads, setCpuThreads] = useState(4);
  const [durationLimit, setDurationLimit] = useState<DurationOption>(180);

  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [currentCpuKops, setCurrentCpuKops] = useState(0);
  const [peakCpuKops, setPeakCpuKops] = useState(0);
  const [cpuStabilityPct, setCpuStabilityPct] = useState(100);
  const [throttleAlert, setThrottleAlert] = useState(false);
  const [summary, setSummary] = useState<CpuSummary | null>(null);

  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const runningRef = useRef(false);
  const workersRef = useRef<Worker[]>([]);
  const workerUrlRef = useRef<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const opsBucketRef = useRef(0);
  const historyRef = useRef<CpuTelemetryPoint[]>([]);
  const peakCpuRef = useRef(0);
  const cpuSamplesRef = useRef<number[]>([]);
  const elapsedRef = useRef(0);
  const configSnapshotRef = useRef({ cpuThreads: 4, totalCores: 4 });

  useEffect(() => {
    const cores = Math.max(1, Math.min(32, navigator.hardwareConcurrency || 4));
    setTotalCores(cores);
    setCpuThreads(cores);
  }, []);

  const drawChart = useCallback(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    const isDark =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;

    ctx.fillStyle = isDark ? "#111827" : "#f8fafc";
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = isDark ? "#1e293b" : "#e2e8f0";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = Math.round((height / 4) * i) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // 80% throttling threshold dashed line
    const y80 = height - 10 - 0.8 * (height - 20);
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = isDark ? "rgba(255,107,114,0.45)" : "rgba(217,22,32,0.35)";
    ctx.beginPath();
    ctx.moveTo(0, y80);
    ctx.lineTo(width, y80);
    ctx.stroke();
    ctx.restore();

    const data = historyRef.current.slice(-60);
    if (data.length < 2) return;

    const stepX = width / Math.max(1, 59);
    const offsetX = width - (data.length - 1) * stepX;

    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    data.forEach((pt, idx) => {
      const x = offsetX + idx * stepX;
      const clamped = Math.max(0, Math.min(100, pt.cpuPct));
      const y = height - 10 - (clamped / 100) * (height - 20);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }, []);

  const stopStress = useCallback((reason: "completed" | "stopped" | "hidden" = "stopped") => {
    if (!runningRef.current) return;
    runningRef.current = false;

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    workersRef.current.forEach((w) => {
      try {
        w.postMessage("stop");
        w.terminate();
      } catch {
        // ignore
      }
    });
    workersRef.current = [];

    if (workerUrlRef.current) {
      URL.revokeObjectURL(workerUrlRef.current);
      workerUrlRef.current = null;
    }

    setIsRunning(false);

    const snap = configSnapshotRef.current;
    const cpuSamples = cpuSamplesRef.current;
    const peakCpu = peakCpuRef.current;
    const avgCpu =
      cpuSamples.length > 0
        ? Math.round(cpuSamples.reduce((a, b) => a + b, 0) / cpuSamples.length)
        : 0;
    const minCpu = cpuSamples.length > 0 ? Math.min(...cpuSamples) : 0;
    const minCpuStab = peakCpu > 0 ? Math.min(100, Math.round((minCpu / peakCpu) * 100)) : 100;
    const cpuDropped = cpuSamples.length >= 6 && minCpuStab < 80;

    if (elapsedRef.current >= 2) {
      setSummary({
        durationSec: elapsedRef.current,
        cpuThreads: snap.cpuThreads,
        totalCores: snap.totalCores,
        peakCpuKops: peakCpu,
        avgCpuKops: avgCpu,
        minCpuStability: minCpuStab,
        suspectedThrottling: cpuDropped,
        reason,
      });
    }
  }, []);

  const startStress = useCallback(() => {
    stopStress("stopped");
    setSummary(null);
    setThrottleAlert(false);
    setElapsedSec(0);
    setCurrentCpuKops(0);
    setPeakCpuKops(0);
    setCpuStabilityPct(100);

    opsBucketRef.current = 0;
    historyRef.current = [];
    peakCpuRef.current = 0;
    cpuSamplesRef.current = [];
    elapsedRef.current = 0;
    configSnapshotRef.current = { cpuThreads, totalCores };

    runningRef.current = true;
    setIsRunning(true);

    const blob = new Blob([CPU_WORKER_SOURCE], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    workerUrlRef.current = url;

    const workers: Worker[] = [];
    for (let i = 0; i < cpuThreads; i++) {
      const w = new Worker(url);
      w.onmessage = (ev: MessageEvent<number>) => {
        opsBucketRef.current += Number(ev.data) || 0;
      };
      w.postMessage("start");
      workers.push(w);
    }
    workersRef.current = workers;

    intervalRef.current = setInterval(() => {
      if (!runningRef.current) return;
      elapsedRef.current += 1;
      const sec = elapsedRef.current;
      setElapsedSec(sec);

      const kops = opsBucketRef.current;
      opsBucketRef.current = 0;
      setCurrentCpuKops(kops);

      let stabPct = 100;
      if (sec >= 2 && kops > 0) {
        cpuSamplesRef.current.push(kops);
        if (kops > peakCpuRef.current) {
          peakCpuRef.current = kops;
          setPeakCpuKops(kops);
        }
        stabPct =
          peakCpuRef.current > 0
            ? Math.min(100, Math.round((kops / peakCpuRef.current) * 100))
            : 100;
        setCpuStabilityPct(stabPct);
        if (sec >= 10 && stabPct < 80) {
          setThrottleAlert(true);
        }
      }

      historyRef.current.push({ sec, cpuPct: stabPct });
      drawChart();

      if (durationLimit > 0 && sec >= durationLimit) {
        stopStress("completed");
      }
    }, 1000);
  }, [cpuThreads, totalCores, durationLimit, drawChart, stopStress]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden" && runningRef.current) {
        stopStress("hidden");
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      stopStress("stopped");
    };
  }, [stopStress]);

  const remainingSec = durationLimit > 0 ? Math.max(0, durationLimit - elapsedSec) : null;

  return (
    <div className="space-y-6">
      {/* Safety Warning Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-300/70 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
        <AlertTriangle
          className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
          aria-hidden="true"
        />
        <p>
          <strong>Lưu ý an toàn nhiệt CPU:</strong> Hãy <strong>cắm sạc nguồn</strong> trước khi chạy
          tải đa luồng. Trình duyệt không đọc trực tiếp nhiệt độ °C của CPU — nếu vỏ máy quá nóng
          hoặc quạt hú bất thường, hãy bấm <strong>Dừng ngay</strong>. Bài test tự dừng khi hết giờ
          hoặc khi bạn chuyển tab.
        </p>
      </div>

      {/* Controls */}
      <div className="grid gap-4 rounded-2xl border border-border-subtle bg-surface-muted/70 p-4 sm:p-5 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="cpu-threads-range" className="font-bold text-ink">
              Số luồng CPU chạy tải (Web Workers)
            </label>
            <span className="font-bold text-brand-red tabular-nums">
              {cpuThreads} / {totalCores} luồng ({Math.round((cpuThreads / totalCores) * 100)}%)
            </span>
          </div>
          <input
            id="cpu-threads-range"
            type="range"
            min={1}
            max={totalCores}
            disabled={isRunning}
            value={cpuThreads}
            onChange={(e) => setCpuThreads(Number(e.target.value))}
            className="h-11 w-full cursor-pointer accent-brand-red disabled:opacity-40"
          />
        </div>

        <div className="space-y-2 lg:col-span-4">
          <p className="text-xs font-bold text-ink">Hẹn giờ tự dừng</p>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            {DURATION_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                disabled={isRunning}
                onClick={() => setDurationLimit(opt.value)}
                className={`min-h-11 rounded-xl border px-2 py-2 text-[11px] font-semibold transition-colors disabled:opacity-60 ${
                  durationLimit === opt.value
                    ? "border-brand-red bg-brand-navy text-white"
                    : "border-border-subtle bg-surface text-ink hover:border-brand-red"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-end lg:col-span-3">
          {!isRunning ? (
            <button
              type="button"
              onClick={startStress}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-red px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-red-dark"
            >
              <Play className="h-4 w-4 fill-white" aria-hidden="true" />
              Bắt đầu Test CPU
            </button>
          ) : (
            <button
              type="button"
              onClick={() => stopStress("stopped")}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-navy px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-navy-light tabular-nums"
            >
              <Square className="h-4 w-4 fill-white" aria-hidden="true" />
              Dừng ngay ({formatClock(elapsedSec)})
            </button>
          )}
        </div>
      </div>

      {/* Live Telemetry KPIs */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Thời gian chạy</span>
            <Timer className="h-4 w-4 text-brand-red" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-ink tabular-nums">
            {formatClock(elapsedSec)}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-muted tabular-nums">
            {remainingSec !== null
              ? `Còn lại: ${formatClock(remainingSec)}`
              : "Chế độ chạy tự do"}
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Độ ổn định xung CPU</span>
            <Cpu className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-ink tabular-nums">{cpuStabilityPct}%</p>
          <p className="mt-0.5 text-[11px] text-ink-muted tabular-nums">
            Đang dùng {cpuThreads} / {totalCores} luồng logic
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Thông lượng tính toán</span>
            <Activity className="h-4 w-4 text-brand-red" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-brand-red tabular-nums">
            {currentCpuKops.toLocaleString("vi-VN")}{" "}
            <span className="text-xs font-normal text-ink-muted">kOps/s</span>
          </p>
          <p className="mt-0.5 text-[11px] text-ink-muted tabular-nums">
            Đỉnh: {peakCpuKops.toLocaleString("vi-VN")} kOps/s
          </p>
        </div>
      </div>

      {/* Live Throttle Alert */}
      {throttleAlert && isRunning && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-4 text-xs text-brand-red"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            <strong>Cảnh báo tụt hiệu năng CPU (&gt; 20%):</strong> CPU có dấu hiệu giảm xung nhịp
            (thermal throttling) do tản nhiệt nóng hoặc keo tản nhiệt đã khô. Bạn nên dừng test nếu
            vỏ máy quá nóng.
          </p>
        </div>
      )}

      {/* Real-Time Stability Chart */}
      <div className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-ink">
            <Activity className="h-4 w-4 text-brand-red" aria-hidden="true" />
            Biểu đồ độ ổn định CPU (60 giây gần nhất)
          </span>
          <div className="flex items-center gap-4 text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Độ ổn định CPU (%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t border-dashed border-brand-red" />
              Ngưỡng cảnh báo 80%
            </span>
          </div>
        </div>

        <canvas
          ref={chartCanvasRef}
          width={800}
          height={200}
          className="mt-3 h-48 w-full rounded-xl border border-border-subtle bg-surface-muted"
        />

        <p className="mt-2.5 text-[11px] leading-relaxed text-ink-muted">
          Đường biểu đồ đi ngang đều trên 85–100% là hệ thống tản nhiệt CPU đang tốt. Nếu đường đồ
          thị lao dốc xuống dưới vạch đứt 80% sau 30–60 giây, máy nhiều khả năng bị nghẽn bụi quạt
          hoặc khô keo tản nhiệt.
        </p>
      </div>

      {/* Post-Test Summary Card */}
      {summary && !isRunning && (
        <div
          className={`space-y-4 rounded-2xl border p-5 ${
            summary.suspectedThrottling
              ? "border-red-300 bg-red-50/50 dark:border-red-500/40 dark:bg-red-950/25"
              : "border-emerald-300 bg-emerald-50/50 dark:border-emerald-500/30 dark:bg-emerald-950/20"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              {summary.suspectedThrottling ? (
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-brand-red"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
              )}
              <div>
                <h3 className="text-base font-bold text-ink">
                  {summary.suspectedThrottling
                    ? "Phát hiện tụt hiệu năng CPU (> 20%) — Nghi ngờ quá nhiệt / giảm xung"
                    : "Kết quả Stress Test CPU ổn định"}
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {summary.reason === "completed"
                    ? "Đã hoàn thành đủ thời gian hẹn giờ."
                    : summary.reason === "hidden"
                      ? "Đã tự động dừng an toàn khi chuyển tab trình duyệt."
                      : "Đã dừng thủ công theo yêu cầu."}
                </p>
              </div>
            </div>
            <span className="rounded-full border border-border-subtle bg-surface px-3 py-1 text-xs font-bold text-ink tabular-nums">
              Thời lượng: {formatClock(summary.durationSec)}
            </span>
          </div>

          <div className="grid gap-3 text-xs sm:grid-cols-3">
            <div className="rounded-xl border border-border-subtle bg-surface p-3">
              <span className="text-ink-muted">Số luồng tải</span>
              <p className="mt-1 font-bold text-ink tabular-nums">
                {summary.cpuThreads} / {summary.totalCores} luồng
              </p>
            </div>
            <div className="rounded-xl border border-border-subtle bg-surface p-3">
              <span className="text-ink-muted">Thông lượng &amp; Độ ổn định</span>
              <p className="mt-1 font-bold text-ink tabular-nums">
                Thấp nhất {summary.minCpuStability}% · TB {summary.avgCpuKops.toLocaleString("vi-VN")}{" "}
                kOps/s
              </p>
            </div>
            <div className="rounded-xl border border-border-subtle bg-surface p-3">
              <span className="text-ink-muted">Đánh giá tản nhiệt CPU</span>
              <p
                className={`mt-1 font-bold ${
                  summary.suspectedThrottling
                    ? "text-brand-red"
                    : "text-emerald-700 dark:text-emerald-400"
                }`}
              >
                {summary.suspectedThrottling
                  ? "Nên vệ sinh & tra keo tản nhiệt"
                  : "Chưa thấy giảm xung bất thường"}
              </p>
            </div>
          </div>

          {summary.suspectedThrottling && (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-4 sm:flex-row sm:items-center">
              <p className="text-xs leading-relaxed text-ink-muted">
                CPU giảm xung khi tải nặng thường do <strong>quạt bám bụi hoặc keo tản nhiệt khô</strong>.
                Mang máy đến <strong>Conic Computer</strong> vệ sinh &amp; tra keo cao cấp{" "}
                <strong>Arctic MX-4 / Honeywell</strong> lấy liền trong 30 phút (giảm ngay 10–20°C).
              </p>
              <div className="flex shrink-0 flex-wrap gap-2">
                <a
                  href={SITE.phoneHref}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-brand-red px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-red-dark tabular-nums"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  Gọi {SITE.phoneDisplay}
                </a>
                <a
                  href={SITE.zaloHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#0068FF] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0056d6]"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Nhắn Zalo
                </a>
                <Link
                  href="/sua-laptop/"
                  className="inline-flex min-h-11 items-center rounded-lg border border-border-subtle px-3 py-2 text-xs font-semibold text-ink hover:border-brand-red hover:text-brand-red"
                >
                  Xem bảng giá vệ sinh
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
