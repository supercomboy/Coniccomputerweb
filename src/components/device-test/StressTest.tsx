"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Flame,
  Gauge,
  MessageCircle,
  Phone,
  Play,
  Square,
  Timer,
} from "lucide-react";
import { SITE } from "@/data/site";

type StressMode = "both" | "cpu" | "gpu";
type GpuIntensity = "light" | "heavy" | "extreme";
type DurationOption = 60 | 180 | 300 | 0;

interface TelemetryPoint {
  sec: number;
  cpuPct: number;
  fps: number;
}

interface StressSummary {
  mode: StressMode;
  durationSec: number;
  cpuThreads: number;
  totalCores: number;
  gpuName: string;
  gpuIntensity: GpuIntensity;
  peakCpuKops: number;
  avgCpuKops: number;
  minCpuStability: number;
  avgFps: number;
  minFps: number;
  suspectedThrottling: boolean;
  reason: "completed" | "stopped" | "hidden";
}

const GPU_PRESETS: Record<
  GpuIntensity,
  { label: string; desc: string; width: number; height: number; steps: number }
> = {
  light: {
    label: "Nhẹ",
    desc: "640×360 · Laptop văn phòng / iGPU",
    width: 640,
    height: 360,
    steps: 24,
  },
  heavy: {
    label: "Nặng",
    desc: "1024×576 · MacBook / Laptop đồ họa",
    width: 1024,
    height: 576,
    steps: 56,
  },
  extreme: {
    label: "Cực nặng",
    desc: "1440×810 · Card rời RTX / Gaming",
    width: 1440,
    height: 810,
    steps: 96,
  },
};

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
      ops += 4; // in kOps
    }
    self.postMessage(ops);
    setTimeout(burn, 0);
  }
  burn();
};
`;

const VERTEX_SHADER = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

function buildFragmentShader(steps: number): string {
  return `
precision highp float;
uniform vec2 u_res;
uniform float u_time;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}

float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.04 + vec3(0.4, 0.2, 0.1);
    a *= 0.5;
  }
  return v;
}

float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

mat2 rot(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

float mapScene(vec3 p) {
  p.xz *= rot(u_time * 0.65);
  p.xy *= rot(u_time * 0.42);
  float disp = fbm(p * 3.2 + vec3(0.0, u_time * 1.1, 0.0)) * 0.24;
  return sdTorus(p, vec2(1.05, 0.42)) - disp;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res.xy) / u_res.y;
  vec3 ro = vec3(0.0, 0.0, -3.1);
  vec3 rd = normalize(vec3(uv, 1.35));

  float t = 0.0;
  float glow = 0.0;
  bool hit = false;
  vec3 pos = ro;

  for (int i = 0; i < ${steps}; i++) {
    pos = ro + rd * t;
    float d = mapScene(pos);
    glow += 0.015 / (0.04 + abs(d));
    if (d < 0.004) {
      hit = true;
      break;
    }
    t += max(d * 0.55, 0.02);
    if (t > 7.5) break;
  }

  vec3 col = vec3(0.05, 0.07, 0.12);
  if (hit) {
    float n = fbm(pos * 4.5 + u_time * 0.8);
    vec3 hot = mix(vec3(0.85, 0.09, 0.13), vec3(1.0, 0.56, 0.12), n);
    vec3 core = mix(hot, vec3(1.0, 0.94, 0.72), smoothstep(0.55, 0.92, n));
    col = core * (1.25 - t * 0.12);
  }
  col += vec3(0.85, 0.14, 0.18) * glow * 0.045;
  gl_FragColor = vec4(col, 1.0);
}
`;
}

function detectGpuRenderer(): string {
  if (typeof document === "undefined") return "Đang nhận diện...";
  try {
    const canvas = document.createElement("canvas");
    const gl =
      (canvas.getContext("webgl") as WebGLRenderingContext | null) ||
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);
    if (!gl) return "Không hỗ trợ WebGL";
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const raw = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "")
      : String(gl.getParameter(gl.RENDERER) || "");
    const lose = gl.getExtension("WEBGL_lose_context");
    lose?.loseContext();
    return raw.trim() || "WebGL GPU";
  } catch {
    return "WebGL GPU";
  }
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function StressTest() {
  const [totalCores, setTotalCores] = useState(4);
  const [cpuThreads, setCpuThreads] = useState(4);
  const [mode, setMode] = useState<StressMode>("both");
  const [gpuIntensity, setGpuIntensity] = useState<GpuIntensity>("heavy");
  const [durationLimit, setDurationLimit] = useState<DurationOption>(180);
  const [gpuName, setGpuName] = useState("Đang nhận diện...");

  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [currentFps, setCurrentFps] = useState(0);
  const [frameTimeMs, setFrameTimeMs] = useState(0);
  const [currentCpuKops, setCurrentCpuKops] = useState(0);
  const [cpuStabilityPct, setCpuStabilityPct] = useState(100);
  const [throttleAlert, setThrottleAlert] = useState(false);
  const [summary, setSummary] = useState<StressSummary | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const gpuCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const runningRef = useRef(false);
  const workersRef = useRef<Worker[]>([]);
  const workerUrlRef = useRef<string | null>(null);
  const rafRef = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const glRef = useRef<WebGLRenderingContext | null>(null);

  // Live metric accumulators
  const opsBucketRef = useRef(0);
  const fpsFramesRef = useRef(0);
  const lastFpsTsRef = useRef(0);
  const latestFpsRef = useRef(0);
  const historyRef = useRef<TelemetryPoint[]>([]);
  const peakCpuRef = useRef(0);
  const cpuSamplesRef = useRef<number[]>([]);
  const fpsSamplesRef = useRef<number[]>([]);
  const elapsedRef = useRef(0);

  const configSnapshotRef = useRef({
    mode: "both" as StressMode,
    cpuThreads: 4,
    totalCores: 4,
    gpuIntensity: "heavy" as GpuIntensity,
    gpuName: "",
  });

  useEffect(() => {
    const cores = Math.max(1, Math.min(32, navigator.hardwareConcurrency || 4));
    setTotalCores(cores);
    setCpuThreads(cores);
    setGpuName(detectGpuRenderer());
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

    // Grid lines
    ctx.strokeStyle = isDark ? "#1e293b" : "#e2e8f0";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = Math.round((height / 4) * i) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const data = historyRef.current.slice(-60);
    if (data.length < 2) return;

    const stepX = width / Math.max(1, 59);
    const offsetX = width - (data.length - 1) * stepX;

    // CPU Stability line (0 - 100%)
    if (configSnapshotRef.current.mode !== "gpu") {
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      data.forEach((pt, idx) => {
        const x = offsetX + idx * stepX;
        const clamped = Math.max(0, Math.min(100, pt.cpuPct));
        const y = height - 10 - (clamped / 100) * (height - 20);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // GPU FPS line (scaled 0 - maxFps)
    if (configSnapshotRef.current.mode !== "cpu") {
      const maxFps = Math.max(60, ...data.map((d) => d.fps));
      ctx.strokeStyle = isDark ? "#ff6b72" : "#d91620";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      data.forEach((pt, idx) => {
        const x = offsetX + idx * stepX;
        const y = height - 10 - (Math.min(pt.fps, maxFps) / maxFps) * (height - 20);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
  }, []);

  const stopStress = useCallback(
    (reason: "completed" | "stopped" | "hidden" = "stopped") => {
      if (!runningRef.current) return;
      runningRef.current = false;

      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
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

      if (glRef.current) {
        try {
          const lose = glRef.current.getExtension("WEBGL_lose_context");
          lose?.loseContext();
        } catch {
          // ignore
        }
        glRef.current = null;
      }

      setIsRunning(false);

      const snap = configSnapshotRef.current;
      const cpuSamples = cpuSamplesRef.current;
      const fpsSamples = fpsSamplesRef.current;
      const peakCpu = peakCpuRef.current;
      const avgCpu =
        cpuSamples.length > 0
          ? Math.round(cpuSamples.reduce((a, b) => a + b, 0) / cpuSamples.length)
          : 0;
      const minCpu = cpuSamples.length > 0 ? Math.min(...cpuSamples) : 0;
      const minCpuStab = peakCpu > 0 ? Math.min(100, Math.round((minCpu / peakCpu) * 100)) : 100;

      const avgFps =
        fpsSamples.length > 0
          ? Math.round(fpsSamples.reduce((a, b) => a + b, 0) / fpsSamples.length)
          : 0;
      const minFps = fpsSamples.length > 0 ? Math.min(...fpsSamples) : 0;

      const firstFps =
        fpsSamples.length >= 4
          ? Math.round(
              fpsSamples.slice(0, 3).reduce((a, b) => a + b, 0) / Math.min(3, fpsSamples.length)
            )
          : avgFps;
      const gpuDropped = firstFps >= 15 && minFps < firstFps * 0.72;
      const cpuDropped = cpuSamples.length >= 6 && minCpuStab < 80;

      if (elapsedRef.current >= 2) {
        setSummary({
          mode: snap.mode,
          durationSec: elapsedRef.current,
          cpuThreads: snap.cpuThreads,
          totalCores: snap.totalCores,
          gpuName: snap.gpuName,
          gpuIntensity: snap.gpuIntensity,
          peakCpuKops: peakCpu,
          avgCpuKops: avgCpu,
          minCpuStability: minCpuStab,
          avgFps,
          minFps,
          suspectedThrottling: Boolean(cpuDropped || gpuDropped),
          reason,
        });
      }
    },
    []
  );

  const startGpuRenderer = useCallback(
    (intensity: GpuIntensity) => {
      const canvas = gpuCanvasRef.current;
      if (!canvas) return;

      const preset = GPU_PRESETS[intensity];
      canvas.width = preset.width;
      canvas.height = preset.height;

      const gl =
        (canvas.getContext("webgl", {
          antialias: false,
          powerPreference: "high-performance",
          preserveDrawingBuffer: false,
        }) as WebGLRenderingContext | null) ||
        (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);

      if (!gl) {
        setWebglError("Trình duyệt hoặc driver đồ họa hiện tại không bật WebGL để chạy Stress GPU.");
        return;
      }

      glRef.current = gl;

      const compile = (type: number, source: string) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      };

      const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compile(gl.FRAGMENT_SHADER, buildFragmentShader(preset.steps));
      if (!vs || !fs) {
        setWebglError("Không thể biên dịch shader WebGL trên thiết bị này.");
        return;
      }

      const program = gl.createProgram();
      if (!program) return;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        setWebglError("Lỗi khởi tạo chương trình đồ họa WebGL.");
        return;
      }

      gl.useProgram(program);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );

      const posLoc = gl.getAttribLocation(program, "a_pos");
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      const resLoc = gl.getUniformLocation(program, "u_res");
      const timeLoc = gl.getUniformLocation(program, "u_time");

      gl.viewport(0, 0, preset.width, preset.height);
      gl.uniform2f(resLoc, preset.width, preset.height);

      const startTs = performance.now();
      lastFpsTsRef.current = startTs;
      fpsFramesRef.current = 0;

      const renderFrame = (now: number) => {
        if (!runningRef.current) return;
        gl.uniform1f(timeLoc, (now - startTs) / 1000);
        gl.drawArrays(gl.TRIANGLES, 0, 6);

        fpsFramesRef.current += 1;
        const delta = now - lastFpsTsRef.current;
        if (delta >= 500) {
          const fps = Math.round((fpsFramesRef.current * 1000) / delta);
          latestFpsRef.current = fps;
          setCurrentFps(fps);
          setFrameTimeMs(fps > 0 ? Number((1000 / fps).toFixed(1)) : 0);
          fpsFramesRef.current = 0;
          lastFpsTsRef.current = now;
        }

        rafRef.current = requestAnimationFrame(renderFrame);
      };

      rafRef.current = requestAnimationFrame(renderFrame);
    },
    []
  );

  const startStress = useCallback(() => {
    stopStress("stopped");
    setSummary(null);
    setWebglError(null);
    setThrottleAlert(false);
    setElapsedSec(0);
    setCurrentFps(0);
    setFrameTimeMs(0);
    setCurrentCpuKops(0);
    setCpuStabilityPct(100);

    opsBucketRef.current = 0;
    latestFpsRef.current = 0;
    historyRef.current = [];
    peakCpuRef.current = 0;
    cpuSamplesRef.current = [];
    fpsSamplesRef.current = [];
    elapsedRef.current = 0;

    configSnapshotRef.current = {
      mode,
      cpuThreads,
      totalCores,
      gpuIntensity,
      gpuName,
    };

    runningRef.current = true;
    setIsRunning(true);

    // 1. Spawn CPU Web Workers
    if (mode === "cpu" || mode === "both") {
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
    }

    // 2. Start GPU WebGL Shader Stress
    if (mode === "gpu" || mode === "both") {
      requestAnimationFrame(() => {
        if (runningRef.current) {
          startGpuRenderer(gpuIntensity);
        }
      });
    }

    // 3. 1-second Telemetry Sampler + Auto-stop Timer
    intervalRef.current = setInterval(() => {
      if (!runningRef.current) return;
      elapsedRef.current += 1;
      const sec = elapsedRef.current;
      setElapsedSec(sec);

      const kops = opsBucketRef.current;
      opsBucketRef.current = 0;

      let stabPct = 100;
      if (mode === "cpu" || mode === "both") {
        setCurrentCpuKops(kops);
        if (sec >= 2 && kops > 0) {
          cpuSamplesRef.current.push(kops);
          if (kops > peakCpuRef.current) peakCpuRef.current = kops;
          stabPct =
            peakCpuRef.current > 0
              ? Math.min(100, Math.round((kops / peakCpuRef.current) * 100))
              : 100;
          setCpuStabilityPct(stabPct);
          if (sec >= 10 && stabPct < 80) {
            setThrottleAlert(true);
          }
        }
      }

      const fps = latestFpsRef.current;
      if ((mode === "gpu" || mode === "both") && fps > 0) {
        fpsSamplesRef.current.push(fps);
        const baseline =
          fpsSamplesRef.current.length >= 4
            ? Math.round(
                fpsSamplesRef.current.slice(0, 3).reduce((a, b) => a + b, 0) / 3
              )
            : fps;
        if (sec >= 10 && baseline >= 15 && fps < baseline * 0.72) {
          setThrottleAlert(true);
        }
      }

      historyRef.current.push({ sec, cpuPct: stabPct, fps });
      drawChart();

      if (durationLimit > 0 && sec >= durationLimit) {
        stopStress("completed");
      }
    }, 1000);
  }, [
    mode,
    cpuThreads,
    totalCores,
    gpuIntensity,
    gpuName,
    durationLimit,
    startGpuRenderer,
    drawChart,
    stopStress,
  ]);

  // Auto-stop when tab becomes hidden or component unmounts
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
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
        <p>
          <strong>Lưu ý an toàn nhiệt:</strong> Hãy <strong>cắm sạc nguồn</strong> trước khi chạy tải
          nặng. Do giới hạn bảo mật của trình duyệt, công cụ không đọc trực tiếp được nhiệt độ °C của
          CPU/GPU — nếu thấy máy nóng rát, quạt hú bất thường hoặc giật lag mạnh, hãy bấm{" "}
          <strong>Dừng ngay</strong>. Bài test sẽ tự động dừng khi hết giờ hoặc khi bạn chuyển tab.
        </p>
      </div>

      {/* Configuration & Start/Stop Controls */}
      <div className="grid gap-4 rounded-2xl border border-border-subtle bg-surface-muted/70 p-4 sm:p-5 lg:grid-cols-12">
        {/* Mode Selector */}
        <div className="space-y-2 lg:col-span-4">
          <p className="text-xs font-bold text-ink">Chế độ tải</p>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "both", label: "CPU + GPU" },
                { id: "cpu", label: "Chỉ CPU" },
                { id: "gpu", label: "Chỉ GPU" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={isRunning}
                onClick={() => setMode(opt.id)}
                className={`min-h-11 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${
                  mode === opt.id
                    ? "border-brand-red bg-brand-navy text-white"
                    : "border-border-subtle bg-surface text-ink hover:border-brand-red"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* CPU Threads Slider */}
        <div className="space-y-2 lg:col-span-4">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="cpu-threads-range" className="font-bold text-ink">
              Số luồng CPU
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
            disabled={isRunning || mode === "gpu"}
            value={cpuThreads}
            onChange={(e) => setCpuThreads(Number(e.target.value))}
            className="h-11 w-full cursor-pointer accent-brand-red disabled:opacity-40"
          />
        </div>

        {/* Duration Selector */}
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

        {/* GPU Intensity Row */}
        {mode !== "cpu" && (
          <div className="space-y-2 border-t border-border-subtle pt-4 lg:col-span-8">
            <p className="text-xs font-bold text-ink">Mức tải GPU (WebGL Shader kiểu FurMark)</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {(["light", "heavy", "extreme"] as const).map((level) => {
                const preset = GPU_PRESETS[level];
                const active = gpuIntensity === level;
                return (
                  <button
                    key={level}
                    type="button"
                    disabled={isRunning}
                    onClick={() => setGpuIntensity(level)}
                    className={`min-h-11 rounded-xl border p-2.5 text-left transition-colors disabled:opacity-60 ${
                      active
                        ? "border-brand-red bg-red-50 text-ink"
                        : "border-border-subtle bg-surface text-ink hover:border-slate-300"
                    }`}
                  >
                    <p className="text-xs font-bold">{preset.label}</p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">{preset.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Primary Action Button */}
        <div
          className={`flex items-end justify-end border-t border-border-subtle pt-4 ${
            mode === "cpu" ? "lg:col-span-12" : "lg:col-span-4"
          }`}
        >
          {!isRunning ? (
            <button
              type="button"
              onClick={startStress}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-red px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-red-dark"
            >
              <Play className="h-4 w-4 fill-white" aria-hidden="true" />
              Bắt đầu Stress Test
            </button>
          ) : (
            <button
              type="button"
              onClick={() => stopStress("stopped")}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-navy px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-navy-light"
            >
              <Square className="h-4 w-4 fill-white" aria-hidden="true" />
              Dừng ngay ({formatClock(elapsedSec)})
            </button>
          )}
        </div>
      </div>

      {/* Live Telemetry KPIs */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
            <span>Tốc độ khung hình GPU</span>
            <Flame className="h-4 w-4 text-brand-red" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-brand-red tabular-nums">
            {mode === "cpu" ? "Tắt" : `${currentFps} FPS`}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-muted tabular-nums">
            {mode === "cpu"
              ? "Đang chạy chế độ chỉ CPU"
              : frameTimeMs > 0
                ? `Frame time: ${frameTimeMs} ms`
                : "Chờ bắt đầu..."}
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Hiệu năng &amp; ổn định CPU</span>
            <Cpu className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-xl font-bold text-ink tabular-nums">
            {mode === "gpu" ? "Tắt" : `${cpuStabilityPct}%`}
          </p>
          <p className="mt-0.5 text-[11px] text-ink-muted tabular-nums">
            {mode === "gpu"
              ? "Đang chạy chế độ chỉ GPU"
              : `${currentCpuKops.toLocaleString("vi-VN")} kOps/giây · ${cpuThreads} luồng`}
          </p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Card đồ họa phát hiện</span>
            <Gauge className="h-4 w-4 text-brand-red" aria-hidden="true" />
          </div>
          <p className="mt-1.5 line-clamp-2 text-xs font-bold leading-snug text-ink">{gpuName}</p>
          <p className="mt-1 text-[11px] text-ink-muted tabular-nums">
            CPU hệ thống: {totalCores} luồng logic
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
            <strong>Cảnh báo tụt hiệu năng (&gt; 20%):</strong> CPU/GPU có dấu hiệu giảm xung nhịp
            (thermal throttling) do tản nhiệt nóng hoặc keo tản nhiệt đã khô. Bạn nên dừng test nếu
            vỏ máy quá nóng.
          </p>
        </div>
      )}

      {webglError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-brand-red"
        >
          {webglError}
        </div>
      )}

      {/* GPU Render Viewport + Real-Time Stability Chart */}
      <div className="grid gap-5 lg:grid-cols-12">
        {mode !== "cpu" && (
          <div className="overflow-hidden rounded-2xl border border-border-subtle bg-slate-950 lg:col-span-6">
            <div className="relative aspect-video w-full">
              <canvas
                ref={gpuCanvasRef}
                className={`h-full w-full object-cover ${isRunning ? "opacity-100" : "opacity-25"}`}
              />
              {!isRunning && (
                <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-slate-300">
                  <Flame className="h-9 w-9 text-brand-red" aria-hidden="true" />
                  <p className="mt-2.5 text-sm font-bold text-white">Khung dựng hình WebGL GPU</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Bấm Bắt đầu Stress Test để chạy hiệu ứng vòng nhiệt 3D kiểm tra ổn định GPU &amp;
                    quạt tản nhiệt.
                  </p>
                </div>
              )}
              {isRunning && (
                <div className="absolute left-3 top-3 rounded-lg bg-black/70 px-2.5 py-1 text-xs font-bold text-white tabular-nums backdrop-blur-xs">
                  {currentFps} FPS · {GPU_PRESETS[gpuIntensity].width}×
                  {GPU_PRESETS[gpuIntensity].height}
                </div>
              )}
            </div>
          </div>
        )}

        <div
          className={`flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-4 ${
            mode === "cpu" ? "lg:col-span-12" : "lg:col-span-6"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-ink">
              <Activity className="h-4 w-4 text-brand-red" aria-hidden="true" />
              Biểu đồ độ ổn định theo thời gian (60 giây gần nhất)
            </span>
            <div className="flex items-center gap-3 text-[11px] text-ink-muted">
              {mode !== "gpu" && (
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Ổn định CPU (%)
                </span>
              )}
              {mode !== "cpu" && (
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-brand-red" />
                  GPU FPS
                </span>
              )}
            </div>
          </div>

          <canvas
            ref={chartCanvasRef}
            width={640}
            height={220}
            className="mt-3 h-48 w-full rounded-xl border border-border-subtle bg-surface-muted"
          />

          <p className="mt-2.5 text-[11px] leading-relaxed text-ink-muted">
            Đường biểu đồ đi ngang đều là hệ thống tản nhiệt &amp; cấp nguồn đang ổn định. Nếu đường
            đồ thị lao dốc mạnh sau 30–60 giây, máy rất có thể đang bị nghẽn bụi quạt hoặc khô keo
            tản nhiệt.
          </p>
        </div>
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
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-brand-red" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
              )}
              <div>
                <h3 className="text-base font-bold text-ink">
                  {summary.suspectedThrottling
                    ? "Phát hiện tụt hiệu năng (> 20%) — Nghi ngờ quá nhiệt / giảm xung"
                    : "Kết quả Stress Test ổn định"}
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

          <div className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border-subtle bg-surface p-3">
              <span className="text-ink-muted">Cấu hình GPU</span>
              <p className="mt-1 line-clamp-1 font-bold text-ink">{summary.gpuName}</p>
            </div>
            {summary.mode !== "gpu" && (
              <div className="rounded-xl border border-border-subtle bg-surface p-3">
                <span className="text-ink-muted">Độ ổn định CPU ({summary.cpuThreads} luồng)</span>
                <p className="mt-1 font-bold text-ink tabular-nums">
                  Thấp nhất {summary.minCpuStability}% · TB {summary.avgCpuKops.toLocaleString("vi-VN")}{" "}
                  kOps/s
                </p>
              </div>
            )}
            {summary.mode !== "cpu" && (
              <div className="rounded-xl border border-border-subtle bg-surface p-3">
                <span className="text-ink-muted">
                  GPU FPS ({GPU_PRESETS[summary.gpuIntensity].label})
                </span>
                <p className="mt-1 font-bold text-ink tabular-nums">
                  TB {summary.avgFps} FPS · Thấp nhất {summary.minFps} FPS
                </p>
              </div>
            )}
            <div className="rounded-xl border border-border-subtle bg-surface p-3">
              <span className="text-ink-muted">Đánh giá tản nhiệt</span>
              <p
                className={`mt-1 font-bold ${
                  summary.suspectedThrottling ? "text-brand-red" : "text-emerald-700 dark:text-emerald-400"
                }`}
              >
                {summary.suspectedThrottling
                  ? "Nên kiểm tra bụi & keo tản nhiệt"
                  : "Chưa thấy giảm xung bất thường"}
              </p>
            </div>
          </div>

          {summary.suspectedThrottling && (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-4 sm:flex-row sm:items-center">
              <p className="text-xs leading-relaxed text-ink-muted">
                Máy giảm xung khi tải nặng thường do <strong>quạt bám bụi hoặc keo tản nhiệt đã khô</strong>.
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
