"use client";

import { useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Loader2,
  MapPin,
  Monitor,
  Plus,
  Search,
  Smartphone,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type { SeoAnalysisResult, SeoCheckItem } from "@/lib/seo-scorer";

interface ScoredKeyword {
  keyword: string;
  tier: "high" | "medium" | "longtail";
  score: number;
}

interface KeywordSuggestionData {
  query: string;
  totalCount: number;
  direct: ScoredKeyword[];
  local: ScoredKeyword[];
  questions: ScoredKeyword[];
}

const CONIC_QUICK_SEEDS = [
  "sửa laptop bình chánh",
  "sửa macbook tphcm",
  "thay pin macbook lấy liền",
  "laptop không lên nguồn",
  "nâng cấp ssd laptop",
  "vệ sinh laptop tra keo",
];

function getTierBadge(tier: ScoredKeyword["tier"]) {
  if (tier === "high") {
    return { label: "Hot", className: "bg-red-50 text-brand-red border-red-200" };
  }
  if (tier === "medium") {
    return { label: "TB", className: "bg-amber-50 text-amber-700 border-amber-200" };
  }
  return { label: "Ngách", className: "bg-surface-muted text-ink-muted border-border-subtle" };
}

function getScorePalette(score: number) {
  if (score >= 80) {
    return {
      ring: "stroke-emerald-600",
      text: "text-emerald-700",
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
      label: "Đạt chuẩn SEO",
    };
  }
  if (score >= 50) {
    return {
      ring: "stroke-amber-500",
      text: "text-amber-700",
      badge: "bg-amber-50 text-amber-700 border-amber-200",
      label: "Cần tối ưu thêm",
    };
  }
  return {
    ring: "stroke-red-600",
    text: "text-brand-red",
    badge: "bg-red-50 text-brand-red border-red-200",
    label: "Chưa đạt chuẩn",
  };
}

function getLengthBarClass(len: number, min: number, max: number) {
  if (len === 0) return "bg-slate-200";
  if (len >= min && len <= max) return "bg-emerald-500";
  if (len < min) return "bg-amber-500";
  return "bg-red-500";
}

function truncateSerp(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, Math.max(0, maxChars - 1)).trimEnd()}…`;
}

function CheckGroup({
  title,
  items,
  defaultOpen = true,
}: {
  title: string;
  items: SeoCheckItem[];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const passed = items.filter((i) => i.status === "pass").length;
  const failed = items.filter((i) => i.status === "fail").length;

  return (
    <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-bold text-ink transition-colors hover:bg-surface-muted"
      >
        <span className="flex flex-wrap items-center gap-1.5">
          <span>{title}</span>
          <span className="rounded-full border border-border-subtle bg-surface-muted px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
            {passed}/{items.length} đạt
          </span>
          {failed > 0 && (
            <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-brand-red">
              {failed} lỗi
            </span>
          )}
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-ink-muted" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" />
        )}
      </button>

      {open && (
        <ul className="divide-y divide-border-subtle border-t border-border-subtle">
          {items.map((item) => (
            <li key={item.id} className="flex items-start gap-2.5 px-3.5 py-2.5">
              {item.status === "pass" ? (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
              ) : item.status === "warn" ? (
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-red"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold leading-snug text-ink">{item.label}</p>
                  <span className="shrink-0 text-[10px] font-semibold text-ink-muted tabular-nums">
                    {item.points}/{item.maxPoints}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">{item.message}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface RankMathSeoPanelProps {
  analysis: SeoAnalysisResult;
  focusKeyword: string;
  postTitle: string;
  slug: string;
  seoTitle: string;
  description: string;
  onChangeFocusKeyword: (value: string) => void;
  onChangeSeoTitle: (value: string) => void;
  onChangeDescription: (value: string) => void;
  onInsertFaqQuestion?: (question: string) => void;
}

export function RankMathSeoPanel({
  analysis,
  focusKeyword,
  postTitle,
  slug,
  seoTitle,
  description,
  onChangeFocusKeyword,
  onChangeSeoTitle,
  onChangeDescription,
  onInsertFaqQuestion,
}: RankMathSeoPanelProps) {
  const [serpMode, setSerpMode] = useState<"desktop" | "mobile">("desktop");
  const [kwOpen, setKwOpen] = useState(false);
  const [kwLoading, setKwLoading] = useState(false);
  const [kwError, setKwError] = useState<string | null>(null);
  const [kwData, setKwData] = useState<KeywordSuggestionData | null>(null);

  const palette = getScorePalette(analysis.score);
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (analysis.score / 100) * circumference;

  const titleLen = analysis.effectiveTitle.length;
  const descLen = analysis.effectiveDescription.length;
  const titlePct = Math.min(100, Math.round((titleLen / 65) * 100));
  const descPct = Math.min(100, Math.round((descLen / 165) * 100));

  const previewTitle = truncateSerp(
    analysis.effectiveTitle || "Tiêu đề bài viết chuẩn SEO | Conic Computer",
    serpMode === "mobile" ? 56 : 62
  );
  const previewDesc = truncateSerp(
    analysis.effectiveDescription ||
      "Mô tả ngắn hiển thị trên kết quả tìm kiếm Google. Nêu rõ lỗi, giải pháp sửa lấy liền tại KDC Conic 13B Bình Chánh và Hotline 0973.535.854.",
    serpMode === "mobile" ? 128 : 158
  );

  async function handleFetchKeywords(seedOverride?: string) {
    const seed = (seedOverride ?? focusKeyword ?? "").trim();
    setKwOpen(true);
    setKwError(null);

    if (seed.length < 2) {
      setKwData(null);
      setKwError(
        "Vui lòng nhập cụm từ khóa ngắn (2–5 từ) vào ô Từ khóa chính, hoặc chọn 1 gợi ý nhanh bên dưới."
      );
      return;
    }

    if (!seedOverride && seed.split(/\s+/).length > 8) {
      setKwData(null);
      setKwError(
        "Từ khóa quá dài để tra cứu Google Suggest. Hãy rút gọn còn 2–5 từ cốt lõi (VD: thay bàn phím dell)."
      );
      return;
    }

    setKwLoading(true);
    try {
      const res = await fetch(`/api/admin/seo/keywords/?q=${encodeURIComponent(seed)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setKwData(null);
        setKwError(json?.error || "Không lấy được gợi ý từ khóa.");
      } else {
        setKwData(json as KeywordSuggestionData);
      }
    } catch {
      setKwData(null);
      setKwError("Lỗi kết nối khi tra cứu Google Suggest.");
    } finally {
      setKwLoading(false);
    }
  }

  function handleQuickSeedClick(seed: string) {
    const current = focusKeyword.trim();
    if (!current || current.toLowerCase() === seed.toLowerCase()) {
      onChangeFocusKeyword(seed);
    } else if (
      window.confirm(`Thay đổi Từ khóa chính từ "${current}" sang "${seed}" và tra cứu gợi ý?`)
    ) {
      onChangeFocusKeyword(seed);
    }
    void handleFetchKeywords(seed);
  }

  return (
    <aside
      aria-label="Chấm điểm SEO chuẩn Rank Math"
      className="space-y-4 rounded-2xl border border-border-subtle bg-surface-muted/70 p-4"
    >
      {/* Score Ring */}
      <div className="flex items-center gap-3.5 rounded-xl border border-border-subtle bg-surface p-3.5">
        <div className="relative h-16 w-16 shrink-0">
          <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              strokeWidth="6"
              className="stroke-slate-200"
            />
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className={`${palette.ring} transition-all duration-300`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-base font-extrabold leading-none tabular-nums ${palette.text}`}>
              {analysis.score}
            </span>
            <span className="text-[9px] font-semibold text-ink-muted">/100</span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-sm font-bold text-ink">
              <Sparkles className="h-3.5 w-3.5 text-brand-red" aria-hidden="true" />
              <span>SEO Score</span>
            </span>
            <span
              className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${palette.badge}`}
            >
              {palette.label}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[11px] text-ink-muted">
            <span>
              Độ dài: <strong className="text-ink tabular-nums">{analysis.wordCount} từ</strong>
            </span>
            <span>
              Mật độ: <strong className="text-ink tabular-nums">{analysis.keywordDensity}%</strong>
            </span>
            <span>
              Link nội bộ:{" "}
              <strong className="text-ink tabular-nums">{analysis.internalLinkCount}</strong>
            </span>
            <span>
              FAQ:{" "}
              <strong className={analysis.faqCount >= 2 ? "text-emerald-700" : "text-ink"}>
                {analysis.faqCount > 0 ? `${analysis.faqCount} câu` : "Chưa có"}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Focus Keyword + Google Suggest */}
      <div className="space-y-2.5 rounded-xl border border-border-subtle bg-surface p-3.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="postFocusKeyword"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-ink"
          >
            <Search className="h-3.5 w-3.5 text-brand-red" aria-hidden="true" />
            <span>Từ khóa chính (Focus Keyword)</span>
          </label>
          <button
            type="button"
            onClick={() => void handleFetchKeywords()}
            disabled={kwLoading}
            className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface-muted px-2 py-1 text-[11px] font-semibold text-ink hover:border-brand-red hover:text-brand-red disabled:opacity-50"
          >
            {kwLoading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <TrendingUp className="h-3 w-3 text-brand-red" />
            )}
            <span>Gợi ý Google</span>
          </button>
        </div>

        <input
          id="postFocusKeyword"
          type="text"
          maxLength={120}
          placeholder="VD: thay bàn phím dell bình chánh"
          value={focusKeyword}
          onChange={(e) => onChangeFocusKeyword(e.target.value)}
          className="w-full rounded-lg border border-border-subtle px-3 py-2 text-xs text-ink focus:border-brand-red focus:outline-none"
        />

        {analysis.cannibalizationMatches.length > 0 && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-900">
            <strong>Cảnh báo trùng từ khóa:</strong> Đã dùng trong bài{" "}
            {analysis.cannibalizationMatches.map((m) => `"${m.title}"`).join(", ")}.
          </div>
        )}

        {/* Quick local seeds */}
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {CONIC_QUICK_SEEDS.map((seed) => (
            <button
              key={seed}
              type="button"
              onClick={() => handleQuickSeedClick(seed)}
              className="rounded-full border border-border-subtle bg-surface-muted px-2 py-0.5 text-[10px] font-medium text-ink-muted hover:border-brand-red hover:text-brand-red"
            >
              {seed}
            </button>
          ))}
        </div>

        {/* Google Suggest Panel */}
        {kwOpen && (
          <div className="space-y-2.5 border-t border-border-subtle pt-2.5">
            {kwError && <p className="text-[11px] text-brand-red">{kwError}</p>}
            {kwData && kwData.totalCount === 0 && !kwLoading && (
              <p className="rounded-lg border border-border-subtle bg-surface-muted px-2.5 py-2 text-[11px] text-ink-muted">
                Không tìm thấy gợi ý Google cho <strong>&ldquo;{kwData.query}&rdquo;</strong>. Hãy
                thử rút gọn còn 2–4 từ khóa chính (VD: <em>sửa laptop bình chánh</em> hoặc{" "}
                <em>thay bàn phím dell</em>).
              </p>
            )}
            {kwData && kwData.totalCount > 0 && (
              <div className="space-y-2.5 text-[11px]">
                {kwData.local.length > 0 && (
                  <div>
                    <p className="mb-1 inline-flex items-center gap-1 font-bold text-ink">
                      <MapPin className="h-3 w-3 text-brand-red" />
                      Từ khóa địa phương Bình Chánh / TP.HCM
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {kwData.local.map((k) => {
                        const badge = getTierBadge(k.tier);
                        return (
                          <button
                            key={k.keyword}
                            type="button"
                            onClick={() => onChangeFocusKeyword(k.keyword)}
                            className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface-muted px-2 py-1 text-left text-[11px] text-ink hover:border-brand-red"
                          >
                            <span>{k.keyword}</span>
                            <span className={`rounded border px-1 text-[9px] font-bold ${badge.className}`}>
                              {badge.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {kwData.direct.length > 0 && (
                  <div>
                    <p className="mb-1 font-bold text-ink">Từ khóa liên quan trực tiếp</p>
                    <div className="flex flex-wrap gap-1">
                      {kwData.direct.map((k) => (
                        <button
                          key={k.keyword}
                          type="button"
                          onClick={() => onChangeFocusKeyword(k.keyword)}
                          className="rounded-md border border-border-subtle bg-surface-muted px-2 py-1 text-[11px] text-ink hover:border-brand-red"
                        >
                          {k.keyword}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {kwData.questions.length > 0 && (
                  <div>
                    <p className="mb-1 inline-flex items-center gap-1 font-bold text-ink">
                      <HelpCircle className="h-3 w-3 text-brand-red" />
                      Câu hỏi người dùng tìm (bấm để chèn vào bài)
                    </p>
                    <div className="space-y-1">
                      {kwData.questions.slice(0, 6).map((q) => (
                        <button
                          key={q.keyword}
                          type="button"
                          onClick={() =>
                            onInsertFaqQuestion
                              ? onInsertFaqQuestion(q.keyword)
                              : onChangeFocusKeyword(q.keyword)
                          }
                          className="flex w-full items-center justify-between gap-2 rounded-md border border-border-subtle bg-surface-muted px-2.5 py-1.5 text-left text-[11px] text-ink hover:border-brand-red"
                        >
                          <span className="truncate">{q.keyword}</span>
                          <Plus className="h-3 w-3 shrink-0 text-brand-red" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Google SERP Preview */}
      <div className="space-y-3 rounded-xl border border-border-subtle bg-surface p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-ink">Xem trước trên Google</span>
          <div className="inline-flex rounded-lg border border-border-subtle p-0.5">
            <button
              type="button"
              onClick={() => setSerpMode("desktop")}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold ${
                serpMode === "desktop" ? "bg-brand-navy text-white" : "text-ink-muted"
              }`}
            >
              <Monitor className="h-3 w-3" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setSerpMode("mobile")}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold ${
                serpMode === "mobile" ? "bg-brand-navy text-white" : "text-ink-muted"
              }`}
            >
              <Smartphone className="h-3 w-3" />
              Mobile
            </button>
          </div>
        </div>

        <div
          className={`rounded-lg border border-border-subtle bg-white p-3 ${
            serpMode === "mobile" ? "max-w-[320px]" : ""
          }`}
        >
          <p className="truncate text-[11px] text-emerald-700">
            https://coniccomputer.vn/{slug || "duong-dan-bai-viet"}/
          </p>
          <p className="mt-0.5 text-sm font-semibold leading-snug text-[#1a0dab]">{previewTitle}</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">{previewDesc}</p>
        </div>

        {/* SEO Title + Length Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <label htmlFor="seo-panel-title" className="font-semibold text-ink">
              SEO Title (tùy chọn)
            </label>
            <span className="tabular-nums text-ink-muted">{titleLen}/65</span>
          </div>
          <input
            id="seo-panel-title"
            type="text"
            value={seoTitle}
            onChange={(e) => onChangeSeoTitle(e.target.value)}
            placeholder="Để trống sẽ tự lấy theo Tiêu đề bài viết"
            className="w-full rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs text-ink focus:border-brand-red focus:outline-none"
          />
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full transition-all ${getLengthBarClass(titleLen, 40, 65)}`}
              style={{ width: `${titlePct}%` }}
            />
          </div>
        </div>

        {/* Meta Description + Length Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <label htmlFor="seo-panel-desc" className="font-semibold text-ink">
              Meta Description
            </label>
            <span className="tabular-nums text-ink-muted">{descLen}/160</span>
          </div>
          <textarea
            id="seo-panel-desc"
            rows={2}
            value={description}
            onChange={(e) => onChangeDescription(e.target.value)}
            placeholder="Tóm tắt 120–160 ký tự chứa từ khóa chính..."
            className="w-full rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs text-ink focus:border-brand-red focus:outline-none"
          />
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full transition-all ${getLengthBarClass(descLen, 120, 160)}`}
              style={{ width: `${descPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Checklist Groups */}
      <CheckGroup title="Basic SEO" items={analysis.groups.basic} defaultOpen />
      <CheckGroup title="Additional SEO" items={analysis.groups.additional} defaultOpen={false} />
      <CheckGroup
        title="Readability & Cấu trúc"
        items={analysis.groups.readability}
        defaultOpen={false}
      />
    </aside>
  );
}
