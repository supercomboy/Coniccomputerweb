"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  ImagePlus,
  Images,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Star,
  Trash2,
} from "lucide-react";
import { TiptapEditor, TiptapEditorActions } from "./TiptapEditor";
import { RankMathSeoPanel } from "./RankMathSeoPanel";
import { slugifyVietnamese } from "@/lib/slugify";
import { analyzePostSeo, ExistingPostKeywordRef } from "@/lib/seo-scorer";

export interface GalleryItem {
  url: string;
  caption?: string;
}

export interface PostFormInitialData {
  id?: string;
  title: string;
  slug: string;
  seo_title: string;
  focus_keyword?: string;
  gallery_images?: GalleryItem[];
  description: string;
  content: string;
  category: string;
  image: string;
  image_alt: string;
  reading_time: string;
  status: "draft" | "published";
  published_at: string;
}

interface PostFormProps {
  mode: "create" | "edit";
  initialData?: PostFormInitialData;
  existingPosts?: ExistingPostKeywordRef[];
}

const CATEGORIES = [
  "Tin tức công nghệ",
  "Sửa Chữa Thực Tế",
  "Thủ Thuật Máy Tính",
  "Tư Vấn Nâng Cấp",
];

export function PostForm({ mode, initialData, existingPosts = [] }: PostFormProps) {
  const router = useRouter();
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const batchInputRef = useRef<HTMLInputElement>(null);
  const editorActionsRef = useRef<TiptapEditorActions | null>(null);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [seoTitle, setSeoTitle] = useState(initialData?.seo_title ?? "");
  const [focusKeyword, setFocusKeyword] = useState(initialData?.focus_keyword ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [content, setContent] = useState(initialData?.content ?? "");
  const [category, setCategory] = useState(initialData?.category ?? CATEGORIES[0]);
  const [image, setImage] = useState(initialData?.image ?? "");
  const [imageAlt, setImageAlt] = useState(initialData?.image_alt ?? "");
  const [gallery, setGallery] = useState<GalleryItem[]>(
    Array.isArray(initialData?.gallery_images) ? initialData.gallery_images : []
  );
  const [readingTime, setReadingTime] = useState(initialData?.reading_time ?? "");
  const [status, setStatus] = useState<"draft" | "published">(
    initialData?.status ?? "published"
  );
  const [publishedAt, setPublishedAt] = useState(
    initialData?.published_at
      ? initialData.published_at.slice(0, 10)
      : new Date().toISOString().slice(0, 10)
  );

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingBatch, setUploadingBatch] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleEditorReady = useCallback((actions: TiptapEditorActions) => {
    editorActionsRef.current = actions;
  }, []);

  const seoAnalysis = useMemo(
    () =>
      analyzePostSeo(
        {
          id: initialData?.id,
          title,
          slug,
          description,
          content,
          image,
          galleryImages: gallery,
          focusKeyword,
          seoTitle,
        },
        existingPosts
      ),
    [
      initialData?.id,
      title,
      slug,
      description,
      content,
      image,
      gallery,
      focusKeyword,
      seoTitle,
      existingPosts,
    ]
  );

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugifyVietnamese(val));
    }
  };

  async function uploadSingleFile(file: File): Promise<string | null> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/admin/upload/", { method: "POST", body: formData });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error ?? `Upload ảnh "${file.name}" thất bại.`);
      return null;
    }
    return json.url ?? null;
  }

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    setError(null);
    try {
      const url = await uploadSingleFile(file);
      if (url) {
        setImage(url);
        if (!imageAlt && title) setImageAlt(title);
        setGallery((prev) =>
          prev.some((g) => g.url === url)
            ? prev
            : [...prev, { url, caption: file.name.replace(/\.[^.]+$/, "") }]
        );
      }
    } catch {
      setError("Không thể kết nối máy chủ để upload ảnh đại diện.");
    } finally {
      setUploadingThumb(false);
      if (thumbInputRef.current) thumbInputRef.current.value = "";
    }
  };

  const handleBatchUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingBatch(true);
    setError(null);
    try {
      const uploaded: GalleryItem[] = [];
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const url = await uploadSingleFile(f);
        if (url) {
          uploaded.push({
            url,
            caption: f.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
          });
        }
      }
      if (uploaded.length > 0) {
        setGallery((prev) => [...prev, ...uploaded]);
        setSuccess(`Đã tải lên ${uploaded.length} ảnh vào Kho ảnh bài viết.`);
      }
    } finally {
      setUploadingBatch(false);
      if (batchInputRef.current) batchInputRef.current.value = "";
    }
  };

  const handleInsertFaq = (question: string) => {
    const normalizedQ = question.trim().endsWith("?")
      ? question.trim()
      : `${question.trim()}?`;
    const html = `<h3>${normalizedQ}</h3><p>Nhập câu trả lời chi tiết tại đây...</p>`;
    if (editorActionsRef.current) {
      editorActionsRef.current.insertHtml(html);
      setSuccess(`Đã chèn câu hỏi FAQ "${normalizedQ}" vào nội dung bài viết.`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (status === "published") {
      const warnings: string[] = [];
      if (!focusKeyword.trim()) {
        warnings.push("• Chưa nhập Từ khóa chính (Focus Keyword).");
      }
      if (seoAnalysis.score < 50) {
        warnings.push(`• Điểm SEO hiện tại mới đạt ${seoAnalysis.score}/100 (khuyến nghị ≥ 50).`);
      }
      if (!image.trim()) {
        warnings.push("• Chưa chọn ảnh đại diện riêng cho bài viết.");
      }
      if (warnings.length > 0) {
        const confirmed = window.confirm(
          `Bài viết còn một số mục SEO chưa tối ưu:\n\n${warnings.join("\n")}\n\nBạn vẫn muốn xuất bản ngay bây giờ chứ?`
        );
        if (!confirmed) return;
      }
    }

    setSaving(true);

    try {
      const endpoint =
        mode === "edit" && initialData?.id
          ? `/api/admin/posts/${initialData.id}/`
          : "/api/admin/posts/";
      const method = mode === "edit" ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          seo_title: seoTitle,
          focus_keyword: focusKeyword,
          gallery_images: gallery,
          description,
          content,
          category,
          image,
          image_alt: imageAlt || title,
          reading_time: readingTime,
          status,
          published_at: publishedAt ? `${publishedAt}T07:00:00Z` : undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Không thể lưu bài viết.");
        return;
      }

      if (mode === "create" && json.post?.id) {
        router.push(`/admin/posts/${json.post.id}/edit/`);
        router.refresh();
      } else {
        setSuccess(
          status === "published"
            ? "Đã lưu & cập nhật bài viết lên website ngay lập tức."
            : "Đã lưu bản nháp thành công."
        );
        router.refresh();
      }
    } catch {
      setError("Lỗi kết nối máy chủ khi lưu bài viết.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!initialData?.id) return;
    if (!window.confirm(`Bạn chắc chắn muốn xóa vĩnh viễn bài viết "${title}"?`)) return;

    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/posts/${initialData.id}/`, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json();
        setError(json.error ?? "Không thể xóa bài viết.");
        return;
      }
      router.push("/admin/");
      router.refresh();
    } catch {
      setError("Lỗi kết nối khi xóa bài viết.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink-muted hover:text-ink"
            aria-label="Quay lại danh sách bài viết"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-ink sm:text-2xl">
              {mode === "create" ? "Viết bài mới chuẩn SEO" : "Chỉnh sửa bài viết"}
            </h1>
            <p className="text-xs text-ink-muted">
              Điểm SEO hiện tại:{" "}
              <strong
                className={
                  seoAnalysis.score >= 80
                    ? "text-emerald-700"
                    : seoAnalysis.score >= 50
                      ? "text-amber-700"
                      : "text-brand-red"
                }
              >
                {seoAnalysis.score}/100
              </strong>{" "}
              · {seoAnalysis.wordCount} từ
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {mode === "edit" && slug && status === "published" && (
            <a
              href={`/${slug}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-sm font-medium text-ink hover:bg-surface-muted"
            >
              Xem bài trên web
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}

          {mode === "edit" && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-sm font-semibold text-brand-red hover:bg-red-100 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              {deleting ? "Đang xóa..." : "Xóa bài"}
            </button>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-red px-5 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-brand-red-dark disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving
              ? "Đang lưu..."
              : status === "published"
                ? "Lưu & Xuất bản"
                : "Lưu bản nháp"}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-brand-red"
        >
          {error}
        </div>
      )}
      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {success}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Column */}
        <div className="min-w-0 space-y-5 lg:col-span-8">
          <div className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-5">
            <div>
              <label htmlFor="post-title" className="block text-sm font-semibold text-ink">
                Tiêu đề bài viết <span className="text-brand-red">*</span>
              </label>
              <input
                id="post-title"
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Ví dụ: Hướng dẫn kiểm tra pin MacBook chính xác nhất"
                className="mt-1.5 w-full rounded-lg border border-border-subtle px-3.5 py-2.5 text-base font-medium text-ink focus:border-brand-red focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="post-slug" className="block text-sm font-semibold text-ink">
                  Đường dẫn (URL Slug) <span className="text-brand-red">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setSlug(slugifyVietnamese(title));
                    setSlugTouched(false);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-red hover:underline"
                >
                  <RefreshCw className="h-3 w-3" />
                  Tạo tự động từ tiêu đề
                </button>
              </div>
              <div className="mt-1.5 flex items-center rounded-lg border border-border-subtle bg-surface-muted px-3">
                <span className="text-xs text-ink-muted">coniccomputer.vn/</span>
                <input
                  id="post-slug"
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="huong-dan-kiem-tra-pin-macbook"
                  className="w-full bg-transparent py-2 text-sm text-ink focus:outline-none"
                />
                <span className="text-xs text-ink-muted">/</span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="post-status" className="block text-xs font-semibold text-ink">
                  Trạng thái
                </label>
                <select
                  id="post-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                  className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs text-ink"
                >
                  <option value="published">Xuất bản ngay</option>
                  <option value="draft">Bản nháp</option>
                </select>
              </div>
              <div>
                <label htmlFor="post-category" className="block text-xs font-semibold text-ink">
                  Chuyên mục
                </label>
                <select
                  id="post-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs text-ink"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="post-date" className="block text-xs font-semibold text-ink">
                  Ngày đăng
                </label>
                <input
                  id="post-date"
                  type="date"
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border-subtle px-3 py-2 text-xs text-ink tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Tiptap Editor */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-ink">Nội dung bài viết</label>
            <TiptapEditor value={content} onChange={setContent} onReady={handleEditorReady} />
          </div>

          {/* Article Media Tray (Multi-Image Gallery) */}
          <div className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Images className="h-4 w-4 text-brand-red" aria-hidden="true" />
                <h2 className="text-sm font-bold text-ink">
                  Kho ảnh bài viết ({gallery.length} ảnh)
                </h2>
              </div>
              <button
                type="button"
                disabled={uploadingBatch}
                onClick={() => batchInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-navy px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-navy-light disabled:opacity-50"
              >
                {uploadingBatch ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5" />
                )}
                {uploadingBatch ? "Đang tải lên..." : "Tải nhiều ảnh lên kho"}
              </button>
              <input
                ref={batchInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleBatchUpload}
                className="hidden"
              />
            </div>

            {gallery.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border-subtle bg-surface-muted/60 px-4 py-6 text-center text-xs text-ink-muted">
                Chưa có ảnh trong kho bài viết. Bấm <strong>Tải nhiều ảnh lên kho</strong> để upload
                ảnh thực tế và chèn nhanh vào bài chỉ với 1 cú nhấp.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                {gallery.map((item) => (
                  <div
                    key={item.url}
                    className="overflow-hidden rounded-xl border border-border-subtle bg-surface-muted/50"
                  >
                    <img
                      src={item.url}
                      alt={item.caption || "Ảnh trong bài viết"}
                      className="aspect-[16/10] w-full object-cover"
                    />
                    <div className="space-y-2 p-2.5">
                      <div>
                        <label
                          htmlFor={`gallery-alt-${item.url}`}
                          className="sr-only"
                        >
                          Mô tả Alt SEO cho ảnh
                        </label>
                        <input
                          id={`gallery-alt-${item.url}`}
                          type="text"
                          value={item.caption ?? ""}
                          onChange={(e) => {
                            const nextCaption = e.target.value;
                            setGallery((prev) =>
                              prev.map((g) =>
                                g.url === item.url ? { ...g, caption: nextCaption } : g
                              )
                            );
                          }}
                          placeholder="Nhập Alt SEO tiếng Việt có dấu..."
                          className="w-full rounded-md border border-border-subtle bg-surface px-2 py-1 text-[11px] text-ink focus:border-brand-red focus:outline-none"
                        />
                      </div>
                      <div className="flex flex-wrap gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            const altText =
                              item.caption?.trim() ||
                              window.prompt(
                                "Nhập mô tả ảnh tiếng Việt có dấu (Alt SEO):",
                                title || ""
                              )?.trim() ||
                              title ||
                              "Hình ảnh sửa chữa tại Conic Computer";
                            editorActionsRef.current?.insertImage(item.url, altText);
                            setSuccess("Đã chèn ảnh kèm Alt SEO vào vị trí con trỏ.");
                          }}
                          className="inline-flex items-center gap-1 rounded-md bg-brand-red px-2 py-1 text-[10px] font-semibold text-white hover:bg-brand-red-dark"
                        >
                          <Plus className="h-3 w-3" />
                          Chèn bài
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setImage(item.url);
                            if (item.caption) setImageAlt(item.caption);
                            setSuccess("Đã đặt làm ảnh đại diện bài viết.");
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface px-2 py-1 text-[10px] font-semibold text-ink hover:border-brand-navy"
                        >
                          <Star className="h-3 w-3 text-amber-500" />
                          Ảnh bìa
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard.writeText(item.url);
                            setCopiedUrl(item.url);
                            setTimeout(() => setCopiedUrl(null), 1500);
                          }}
                          className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-border-subtle bg-surface text-ink-muted hover:text-ink"
                          title="Copy link ảnh"
                        >
                          {copiedUrl === item.url ? (
                            <Check className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setGallery((prev) => prev.filter((g) => g.url !== item.url))
                          }
                          className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-red-200 bg-red-50 text-brand-red hover:bg-red-100"
                          title="Xóa khỏi kho"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Rank Math SEO Panel + Cover Image */}
        <div className="space-y-5 lg:col-span-4">
          <RankMathSeoPanel
            analysis={seoAnalysis}
            focusKeyword={focusKeyword}
            postTitle={title}
            slug={slug}
            seoTitle={seoTitle}
            description={description}
            onChangeFocusKeyword={setFocusKeyword}
            onChangeSeoTitle={setSeoTitle}
            onChangeDescription={setDescription}
            onInsertFaqQuestion={handleInsertFaq}
          />

          {/* Cover Thumbnail Card */}
          <div className="space-y-3 rounded-2xl border border-border-subtle bg-surface p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Ảnh đại diện (Cover)
              </h2>
              <button
                type="button"
                disabled={uploadingThumb}
                onClick={() => thumbInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg bg-surface-muted px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-slate-200/70 disabled:opacity-50"
              >
                {uploadingThumb ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5 text-brand-red" />
                )}
                {uploadingThumb ? "Đang tải..." : "Tải ảnh bìa"}
              </button>
              <input
                ref={thumbInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleThumbUpload}
                className="hidden"
              />
            </div>

            {image ? (
              <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface-muted">
                <img
                  src={image}
                  alt={imageAlt || "Xem trước ảnh đại diện"}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => thumbInputRef.current?.click()}
                className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border-subtle bg-surface-muted/70 px-4 text-center text-xs text-ink-muted transition-colors hover:border-brand-red hover:text-brand-red"
              >
                <ImagePlus className="h-5 w-5" aria-hidden="true" />
                <span className="font-semibold">Tải ảnh đại diện đúng chủ đề bài viết</span>
                <span className="text-[11px]">Khuyến nghị tỷ lệ 16:9 (VD: 1200×675px)</span>
              </button>
            )}

            <div>
              <label htmlFor="post-image" className="block text-[11px] font-semibold text-ink">
                URL ảnh đại diện
              </label>
              <input
                id="post-image"
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs text-ink"
              />
            </div>

            <div>
              <label htmlFor="post-image-alt" className="block text-[11px] font-semibold text-ink">
                Mô tả ảnh (Alt SEO)
              </label>
              <input
                id="post-image-alt"
                type="text"
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
                placeholder="Mặc định lấy theo tiêu đề"
                className="mt-1 w-full rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs text-ink"
              />
            </div>

            <div>
              <label htmlFor="post-reading" className="block text-[11px] font-semibold text-ink">
                Thời gian đọc (tùy chọn)
              </label>
              <input
                id="post-reading"
                type="text"
                value={readingTime}
                onChange={(e) => setReadingTime(e.target.value)}
                placeholder="Tự động tính nếu để trống"
                className="mt-1 w-full rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs text-ink"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
