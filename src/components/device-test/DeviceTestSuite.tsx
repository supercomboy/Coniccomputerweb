"use client";

import { useEffect, useState } from "react";
import { Camera, Keyboard, Mic, Monitor, Volume2 } from "lucide-react";
import { KeyboardTest } from "./KeyboardTest";
import { CameraTest } from "./CameraTest";
import { MicrophoneTest } from "./MicrophoneTest";
import { SpeakerTest } from "./SpeakerTest";
import { LcdTest } from "./LcdTest";

type TestTabId = "keyboard" | "camera" | "microphone" | "speaker" | "lcd";

const TABS: Array<{
  id: TestTabId;
  label: string;
  shortDesc: string;
  icon: typeof Keyboard;
}> = [
  {
    id: "keyboard",
    label: "Test Keyboard",
    shortDesc: "Kiểm tra liệt phím, kẹt phím",
    icon: Keyboard,
  },
  {
    id: "camera",
    label: "Test Camera",
    shortDesc: "Kiểm tra webcam, độ nét",
    icon: Camera,
  },
  {
    id: "microphone",
    label: "Test Microphone",
    shortDesc: "Sóng âm & ghi âm nghe lại",
    icon: Mic,
  },
  {
    id: "speaker",
    label: "Test Speaker",
    shortDesc: "Loa Trái / Phải & chống rè",
    icon: Volume2,
  },
  {
    id: "lcd",
    label: "Test LCD",
    shortDesc: "Điểm chết, hở sáng, sọc màu",
    icon: Monitor,
  },
];

function parseHash(hash: string): TestTabId | null {
  const clean = hash.replace(/^#/, "").toLowerCase();
  if (
    clean === "keyboard" ||
    clean === "camera" ||
    clean === "microphone" ||
    clean === "speaker" ||
    clean === "lcd"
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
      {/* 5-Tool Selector Tabs */}
      <div
        role="tablist"
        aria-label="Chọn chức năng kiểm tra phần cứng"
        className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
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
              className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                isSelected
                  ? "border-brand-red bg-brand-navy text-white shadow-md shadow-slate-900/10"
                  : "border-border-subtle bg-surface text-ink hover:border-brand-red/60 hover:bg-surface-muted/70"
              }`}
            >
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  isSelected ? "bg-brand-red text-white" : "bg-red-50 text-brand-red"
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{tab.label}</p>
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

      {/* Active Test Panel (unmounts previous panel to release camera/mic/audio cleanly) */}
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
      </div>
    </div>
  );
}
