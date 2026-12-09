"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Camera, CameraOff, FlipHorizontal2, ImageDown, Trash2 } from "lucide-react";

export function CameraTest() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mirrored, setMirrored] = useState(true);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [resolution, setResolution] = useState<string>("");
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
    setResolution("");
  }, []);

  const startCamera = useCallback(
    async (deviceId?: string) => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError("Trình duyệt hiện tại không hỗ trợ truy cập Camera.");
        return;
      }

      stopCamera();
      setLoading(true);
      setError(null);

      try {
        const videoConstraints: MediaTrackConstraints = deviceId
          ? { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
          : { width: { ideal: 1280 }, height: { ideal: 720 } };

        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setIsActive(true);

        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = allDevices.filter((d) => d.kind === "videoinput");
        setDevices(videoInputs);

        const activeTrack = stream.getVideoTracks()[0];
        const trackSettings = activeTrack?.getSettings();
        if (trackSettings?.deviceId) {
          setSelectedDeviceId(trackSettings.deviceId);
        }
      } catch (err) {
        const name = err instanceof DOMException ? err.name : "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setError(
            "Bạn đã từ chối quyền truy cập Camera. Hãy bấm biểu tượng ổ khóa trên thanh địa chỉ trình duyệt để cho phép rồi thử lại."
          );
        } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
          setError("Không tìm thấy Camera/Webcam trên thiết bị này.");
        } else if (name === "NotReadableError") {
          setError("Camera đang được ứng dụng khác (Zoom, Meet, Zalo...) sử dụng. Hãy tắt ứng dụng đó rồi thử lại.");
        } else {
          setError("Không thể khởi động Camera. Vui lòng kiểm tra driver hoặc cáp kết nối webcam.");
        }
      } finally {
        setLoading(false);
      }
    },
    [stopCamera]
  );

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const handleVideoLoadedMetadata = () => {
    const video = videoRef.current;
    if (video && video.videoWidth && video.videoHeight) {
      setResolution(`${video.videoWidth} × ${video.videoHeight} px`);
    }
  };

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || !isActive) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (mirrored) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    setSnapshotUrl(canvas.toDataURL("image/png"));
  };

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-surface-muted/70 p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          {!isActive ? (
            <button
              type="button"
              disabled={loading}
              onClick={() => void startCamera(selectedDeviceId || undefined)}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand-red px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-red-dark disabled:opacity-50"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              {loading ? "Đang mở Camera..." : "Bật Camera để kiểm tra"}
            </button>
          ) : (
            <button
              type="button"
              onClick={stopCamera}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand-navy px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-navy-light"
            >
              <CameraOff className="h-4 w-4" aria-hidden="true" />
              Tắt Camera
            </button>
          )}

          {isActive && (
            <>
              <button
                type="button"
                onClick={() => setMirrored((prev) => !prev)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-brand-navy"
              >
                <FlipHorizontal2 className="h-4 w-4" aria-hidden="true" />
                {mirrored ? "Tắt lật gương" : "Bật lật gương"}
              </button>
              <button
                type="button"
                onClick={handleCapture}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-brand-red hover:text-brand-red"
              >
                <ImageDown className="h-4 w-4" aria-hidden="true" />
                Chụp thử ảnh
              </button>
            </>
          )}
        </div>

        {devices.length > 1 && (
          <div className="flex items-center gap-2">
            <label htmlFor="camera-select" className="text-xs font-semibold text-ink-muted">
              Chọn Camera:
            </label>
            <select
              id="camera-select"
              value={selectedDeviceId}
              onChange={(e) => {
                setSelectedDeviceId(e.target.value);
                void startCamera(e.target.value);
              }}
              className="rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs text-ink"
            >
              {devices.map((d, idx) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || `Camera ${idx + 1}`}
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

      {/* Video Stage */}
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-slate-950">
        <div className="relative aspect-video w-full">
          <video
            ref={videoRef}
            playsInline
            muted
            onLoadedMetadata={handleVideoLoadedMetadata}
            className={`h-full w-full object-contain transition-transform ${
              mirrored ? "-scale-x-100" : ""
            } ${isActive ? "opacity-100" : "opacity-0"}`}
          />
          {!isActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-slate-300">
              <Camera className="h-10 w-10 text-slate-500" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-white">Camera chưa được bật</p>
              <p className="mt-1 max-w-md text-xs text-slate-400">
                Hình ảnh chỉ hiển thị trực tiếp trên trình duyệt của bạn, hoàn toàn không ghi lại
                hay gửi lên máy chủ.
              </p>
            </div>
          )}
        </div>

        {isActive && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-brand-navy px-4 py-2.5 text-xs text-slate-200">
            <span className="inline-flex items-center gap-2 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Camera đang hoạt động bình thường
            </span>
            {resolution && <span className="tabular-nums text-slate-300">Độ phân giải: {resolution}</span>}
          </div>
        )}
      </div>

      {/* Captured Snapshot */}
      {snapshotUrl && (
        <div className="space-y-3 rounded-2xl border border-border-subtle bg-surface p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-ink">Ảnh chụp kiểm tra độ nét</p>
            <div className="flex items-center gap-2">
              <a
                href={snapshotUrl}
                download="conic-camera-test.png"
                className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-brand-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-navy-light"
              >
                <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
                Tải ảnh
              </a>
              <button
                type="button"
                onClick={() => setSnapshotUrl(null)}
                className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs font-semibold text-ink-muted hover:text-brand-red"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Xóa
              </button>
            </div>
          </div>
          <img
            src={snapshotUrl}
            alt="Ảnh chụp kiểm tra webcam"
            className="max-h-80 w-full rounded-xl border border-border-subtle object-contain bg-surface-muted"
          />
        </div>
      )}
    </div>
  );
}
