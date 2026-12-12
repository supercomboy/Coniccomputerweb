"use client";

import { useEffect, useState } from "react";
import { Camera, Cpu, Flame, Keyboard, Mic, Monitor, Volume2 } from "lucide-react";
import { KeyboardTest } from "./KeyboardTest";
import { CameraTest } from "./CameraTest";
import { MicrophoneTest } from "./MicrophoneTest";
import { SpeakerTest } from "./SpeakerTest";
import { LcdTest } from "./LcdTest";
import { StressTest } from "./StressTest";
import { Gpu3DTest } from "./Gpu3DTest";

type TestTabId = "keyboard" | "camera" | "microphone" | "speaker" | "lcd" | "cpu" | "gpu";

const TABS: Array<{
  id: TestTabId;
  label: string;
  shortDesc: string;
  icon: typeof Keyboard;
}> = [
  {
    id: "keyboard",
    label: "Test Keyboard",
    shortDesc: "Liệt phím, kẹt phím",
    icon: Keyboard,
  },
  {
    id: "camera",
    label: "Test Camera",
    shortDesc: "Webcam & độ nét",
    icon: Camera,
  },
  {
    id: "microphone",
    label: "Test Micro",
    shortDesc: "Sóng âm & ghi âm",
    icon: Mic,
  },
  {
    id: "speaker",
    label: "Test Speaker",
    shortDesc: "Loa Trái / Phải",
    icon: Volume2,
  },
  {
    id: "lcd",
    label: "Test LCD",
    shortDesc: "Điểm chết, hở sáng",
    icon: Monitor,
  },
  {
    id: "cpu",
    label: "Test CPU",
    shortDesc: "Stress đa luồng",
    icon: Cpu,
  },
  {
    id: "gpu",
    label: "Test GPU 3D",
    shortDesc: "ConicMark 3D PBR",
    icon: Flame,
  },
];

function parseHash(hash: string): TestTabId | null {
  const clean = hash.replace(/^#/, "").toLowerCase();
  if (clean === "stress") return "cpu";
  if (
    clean === "keyboard" ||
    clean === "camera" ||
    clean === "microphone" ||
    clean === "speaker" ||
    clean === "lcd" ||
    clean === "cpu" ||
    clean === "gpu"
  ) {
    return clean;
  }
  return null;
}

export function DeviceTestSuite() {
  const [activeTab, setActiveTab] = useState<TestTabId>("keyboard");

  useEffect(() => {
    const initial = parseHash(window.location.hash);
    if (initial) setActiveTab(initial);

    const onHashChange = () => {
      const next = parseHash(window.location.hash);
      if (next) setActiveTab(next);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const handleSelectTab = (id: TestTabId) => {
    setActiveTab(id);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* 7-Tool Selector Tabs */}
      <div
        role="tablist"
        aria-label="Chọn chức năng kiểm tra phần cứng"
        className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              onClick={() => handleSelectTab(tab.id)}
              className={`flex min-h-14 items-center gap-2.5 rounded-2xl border p-3 text-left transition-colors ${
                isSelected
                  ? "border-brand-red bg-brand-navy text-white shadow-md shadow-slate-900/10"
                  : "border-border-subtle bg-surface text-ink hover:border-brand-red/60 hover:bg-surface-muted/70"
              }`}
            >
              <span
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  isSelected ? "bg-brand-red text-white" : "bg-red-50 text-brand-red"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">{tab.label}</p>
                <p
                  className={`truncate text-[11px] ${
                    isSelected ? "text-slate-300" : "text-ink-muted"
                  }`}
                >
                  {tab.shortDesc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Test Panel (unmounts previous panel to release camera/mic/audio/workers/WebGL cleanly) */}
      <div
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        className="rounded-2xl border border-border-subtle bg-surface p-4 shadow-xs sm:p-6"
      >
        {activeTab === "keyboard" && <KeyboardTest />}
        {activeTab === "camera" && <CameraTest />}
        {activeTab === "microphone" && <MicrophoneTest />}
        {activeTab === "speaker" && <SpeakerTest />}
        {activeTab === "lcd" && <LcdTest />}
        {activeTab === "cpu" && <StressTest />}
        {activeTab === "gpu" && <Gpu3DTest />}
      </div>
    </div>
  );
}
