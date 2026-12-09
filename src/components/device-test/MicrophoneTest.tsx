"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Circle, Mic, MicOff, Square } from "lucide-react";

export function MicrophoneTest() {
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState(0);
  const [peak, setPeak] = useState(0);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);

  const stopRecording = useCallback(() => {
    if (recordTimerRef.current) {
      clearTimeout(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  }, []);

  const stopMic = useCallback(() => {
    stopRecording();
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsActive(false);
    setLevel(0);
    setPeak(0);
  }, [stopRecording]);

  const startMic = useCallback(
    async (deviceId?: string) => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError("Trình duyệt hiện tại không hỗ trợ truy cập Microphone.");
        return;
      }

      stopMic();
      setLoading(true);
      setError(null);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: deviceId ? { deviceId: { exact: deviceId } } : true,
          video: false,
        });
        streamRef.current = stream;

        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioContextClass();
        audioCtxRef.current = ctx;

        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.8;
        source.connect(analyser);

        const timeData = new Uint8Array(analyser.fftSize);

        const draw = () => {
          analyser.getByteTimeDomainData(timeData);

          let sumSquares = 0;
          for (let i = 0; i < timeData.length; i++) {
            const norm = (timeData[i] - 128) / 128;
            sumSquares += norm * norm;
          }
          const rms = Math.sqrt(sumSquares / timeData.length);
          const pct = Math.min(100, Math.round(rms * 280));
          setLevel(pct);
          setPeak((prev) => (pct > prev ? pct : prev));

          const canvas = canvasRef.current;
          if (canvas) {
            const c = canvas.getContext("2d");
            if (c) {
              const { width, height } = canvas;
              c.clearRect(0, 0, width, height);
              c.fillStyle = "#f8fafc";
              c.fillRect(0, 0, width, height);

              c.strokeStyle = "#e2e8f0";
              c.lineWidth = 1;
              c.beginPath();
              c.moveTo(0, height / 2);
              c.lineTo(width, height / 2);
              c.stroke();

              c.strokeStyle = "#ee1b24";
              c.lineWidth = 2;
              c.beginPath();
              const sliceWidth = width / timeData.length;
              let x = 0;
              for (let i = 0; i < timeData.length; i++) {
                const v = timeData[i] / 128.0;
                const y = (v * height) / 2;
                if (i === 0) c.moveTo(x, y);
                else c.lineTo(x, y);
                x += sliceWidth;
              }
              c.stroke();
            }
          }

          rafRef.current = requestAnimationFrame(draw);
        };

        setIsActive(true);
        draw();

        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const audioInputs = allDevices.filter((d) => d.kind === "audioinput");
        setDevices(audioInputs);

        const trackSettings = stream.getAudioTracks()[0]?.getSettings();
        if (trackSettings?.deviceId) {
          setSelectedDeviceId(trackSettings.deviceId);
        }
      } catch (err) {
        const name = err instanceof DOMException ? err.name : "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setError(
            "Bạn đã từ chối quyền truy cập Microphone. Hãy cấp quyền Micro trên thanh địa chỉ trình duyệt rồi thử lại."
          );
        } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
          setError("Không tìm thấy Microphone nào trên máy tính.");
        } else {
          setError("Không thể khởi động Microphone. Hãy kiểm tra lại thiết lập âm thanh Windows/macOS.");
        }
      } finally {
        setLoading(false);
      }
    },
    [stopMic]
  );

  const handleStartRecording = () => {
    if (!streamRef.current || typeof MediaRecorder === "undefined") {
      setError("Trình duyệt không hỗ trợ ghi âm thử trực tiếp.");
      return;
    }

    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }

    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(streamRef.current);
    recorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
      setRecordedUrl(URL.createObjectURL(blob));
      setIsRecording(false);
    };

    recorder.start();
    setIsRecording(true);
    recordTimerRef.current = setTimeout(() => {
      stopRecording();
    }, 10000);
  };

  useEffect(() => {
    return () => {
      stopMic();
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [stopMic, recordedUrl]);

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-surface-muted/70 p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          {!isActive ? (
            <button
              type="button"
              disabled={loading}
              onClick={() => void startMic(selectedDeviceId || undefined)}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand-red px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-red-dark disabled:opacity-50"
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
              {loading ? "Đang kết nối Micro..." : "Bật Microphone để kiểm tra"}
            </button>
          ) : (
            <button
              type="button"
              onClick={stopMic}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand-navy px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-navy-light"
            >
              <MicOff className="h-4 w-4" aria-hidden="true" />
              Tắt Microphone
            </button>
          )}

          {isActive &&
            (!isRecording ? (
              <button
                type="button"
                onClick={handleStartRecording}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-brand-red bg-red-50 px-3.5 py-2 text-xs font-semibold text-brand-red hover:bg-red-100"
              >
                <Circle className="h-3 w-3 fill-brand-red" aria-hidden="true" />
                Ghi âm thử (tối đa 10 giây)
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-red px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-red-dark"
              >
                <Square className="h-3 w-3 fill-white" aria-hidden="true" />
                Dừng ghi âm &amp; Nghe lại
              </button>
            ))}
        </div>

        {devices.length > 1 && (
          <div className="flex items-center gap-2">
            <label htmlFor="mic-select" className="text-xs font-semibold text-ink-muted">
              Chọn Micro:
            </label>
            <select
              id="mic-select"
              value={selectedDeviceId}
              onChange={(e) => {
                setSelectedDeviceId(e.target.value);
                void startMic(e.target.value);
              }}
              className="rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs text-ink"
            >
              {devices.map((d, idx) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || `Microphone ${idx + 1}`}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-brand-red"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}

      {/* Waveform & Level Meter */}
      <div className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-ink">
            {isActive
              ? "Hãy nói thử vào micro — sóng âm dao động tức là Micro đang thu tín hiệu"
              : "Bấm Bật Microphone để xem sóng âm thời gian thực"}
          </span>
          <span className="tabular-nums text-ink-muted">
            Mức thu hiện tại: <strong className="text-ink">{level}%</strong> · Đỉnh:{" "}
            <strong className="text-brand-red">{peak}%</strong>
          </span>
        </div>

        <canvas
          ref={canvasRef}
          width={800}
          height={150}
          className="h-36 w-full rounded-xl border border-border-subtle bg-surface-muted"
        />

        {/* Volume Bar */}
        <div className="space-y-1.5">
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full transition-all duration-75 ${
                level > 80 ? "bg-brand-red" : level > 25 ? "bg-emerald-500" : "bg-brand-navy"
              }`}
              style={{ width: `${level}%` }}
            />
          </div>
          <p className="text-[11px] text-ink-muted">
            Mẹo kiểm tra: Nếu không nói mà thanh âm lượng vẫn nhảy liên tục &gt; 20%, micro có thể
            đang bị nhiễu hoặc rè. Hãy bấm <strong>Ghi âm thử</strong> để nghe lại chất lượng tiếng
            thật.
          </p>
        </div>
      </div>

      {/* Recorded Playback */}
      {recordedUrl && (
        <div className="space-y-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
          <p className="text-xs font-bold text-emerald-900">
            Bản ghi âm kiểm tra (bấm Play để nghe lại tiếng micro của bạn):
          </p>
          <audio controls src={recordedUrl} className="w-full" />
        </div>
      )}
    </div>
  );
}
