export type SeoCheckStatus = "pass" | "warn" | "fail";
export type SeoGrade = "good" | "ok" | "poor";

export interface SeoCheckItem {
  id: string;
  label: string;
  status: SeoCheckStatus;
  points: number;
  maxPoints: number;
  message: string;
  critical?: boolean;
}

export interface SeoAnalysisInput {
  id?: string;
  title?: string | null;
  slug?: string | null;
  description?: string | null;
  content?: string | null;
  image?: string | null;
  galleryImages?: Array<{ url: string; caption?: string }>;
  focusKeyword?: string | null;
  seoTitle?: string | null;
}

export interface ExistingPostKeywordRef {
  id: string;
  title: string;
  slug?: string;
  focus_keyword?: string | null;
}

export interface SeoAnalysisResult {
  score: number;
  grade: SeoGrade;
  wordCount: number;
  keywordCount: number;
  keywordDensity: number;
  internalLinkCount: number;
  faqCount: number;
  effectiveTitle: string;
  effectiveDescription: string;
  cannibalizationMatches: Array<{ id: string; title: string }>;
  groups: {
    basic: SeoCheckItem[];
    additional: SeoCheckItem[];
    readability: SeoCheckItem[];
  };
}

export function removeVietnameseDiacritics(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

export function normalizeForMatch(input: string): string {
  return removeVietnameseDiacritics(input)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;|&#x27;/gi, "'")
    .replace(/&ndash;/gi, "-")
    .replace(/&mdash;/gi, " ")
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => String.fromCharCode(parseInt(hex, 16)));
}

export function buildSmartSeoTitle(title: string, seoTitle?: string | null): string {
  const custom = (seoTitle || "").trim();
  if (custom) return custom;
  const cleanTitle = title.trim();
  if (!cleanTitle) return "";
  const suffix = " | Conic Computer";
  if (cleanTitle.toLowerCase().includes("conic computer")) return cleanTitle;
  return cleanTitle.length + suffix.length <= 65 ? `${cleanTitle}${suffix}` : cleanTitle;
}

export function stripHtmlAndMarkdown(raw: string): string {
  return decodeHtmlEntities(
    raw
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, " $1 ")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, " $1 ")
      .replace(/^#{1,6}\s+/gm, "")
  )
    .replace(/[*_`>|~]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function countOccurrences(haystackNorm: string, keywordNorm: string): number {
  if (!haystackNorm || !keywordNorm) return 0;
  const escaped = keywordNorm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(?:^|\\s)${escaped}(?=\\s|$)`, "g");
  const matches = haystackNorm.match(regex);
  return matches ? matches.length : 0;
}

function countKeywordMatchRatio(haystackNorm: string, keywordNorm: string): number {
  if (!keywordNorm || !haystackNorm) return 0;
  if (countOccurrences(haystackNorm, keywordNorm) > 0) return 1;
  const tokens = keywordNorm.split(" ").filter((t) => t.length >= 2);
  if (tokens.length === 0) return 0;
  const set = new Set(haystackNorm.split(" "));
  const matched = tokens.filter((t) => set.has(t)).length;
  return matched / tokens.length;
}

function extractHeadings(content: string): Array<{ level: number; text: string }> {
  const results: Array<{ level: number; text: string }> = [];
  const htmlMatches = content.matchAll(/<h([23])[^>]*>([\s\S]*?)<\/h\1>/gi);
  for (const m of htmlMatches) {
    results.push({ level: Number(m[1]), text: stripHtmlAndMarkdown(m[2]) });
  }
  const mdMatches = content.matchAll(/^(#{2,3})\s+(.+)$/gm);
  for (const m of mdMatches) {
    results.push({ level: m[1].length, text: m[2].trim() });
  }
  return results;
}

function countInternalLinks(content: string): number {
  const htmlLinks = [
    ...content.matchAll(
      /href=["'](\/(?:sua-laptop|sua-macbook|sua-linh-kien-pc|cai-win-phan-mem|cuu-du-lieu|nang-cap-may-tinh|tai-nguyen|ve-chung-toi|lien-he|tuyen-dung)[^"']*|https?:\/\/(?:www\.)?coniccomputer\.(?:vn|com)[^"']*)["']/gi
    ),
  ];
  const mdLinks = [
    ...content.matchAll(
      /\[[^\]]+\]\((\/(?:sua-laptop|sua-macbook|sua-linh-kien-pc|cai-win-phan-mem|cuu-du-lieu|nang-cap-may-tinh|tai-nguyen|ve-chung-toi|lien-he|tuyen-dung)[^)\s]*|https?:\/\/(?:www\.)?coniccomputer\.(?:vn|com)[^)\s]*)\)/gi
    ),
  ];
  return htmlLinks.length + mdLinks.length;
}

function countImagesAndAlt(content: string, coverImage: string, galleryCount: number) {
  const htmlImgs = [...content.matchAll(/<img[^>]*>/gi)];
  let withAlt = 0;
  for (const m of htmlImgs) {
    const altMatch = m[0].match(/alt=["']([^"']+)["']/i);
    if (altMatch && altMatch[1].trim().length >= 2) withAlt += 1;
  }
  const mdImgs = [...content.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)];
  for (const m of mdImgs) {
    if (m[1].trim().length >= 2) withAlt += 1;
  }
  const inlineCount = htmlImgs.length + mdImgs.length;
  const totalImages = inlineCount + (coverImage ? 1 : 0) + galleryCount;
  return { inlineCount, totalImages, withAlt };
}

function countFaqQuestions(headings: Array<{ level: number; text: string }>): number {
  return headings.filter((h) => h.text.trim().endsWith("?")).length;
}

export function analyzePostSeo(
  input: SeoAnalysisInput,
  existingPosts: ExistingPostKeywordRef[] = []
): SeoAnalysisResult {
  const title = (input.title || "").trim();
  const slug = (input.slug || "").trim();
  const description = (input.description || "").trim();
  const content = (input.content || "").trim();
  const coverImage = (input.image || "").trim();
  const focusKeyword = (input.focusKeyword || "").trim();
  const effectiveTitle = (input.seoTitle || "").trim() || title;
  const effectiveDescription = description;

  const kwNorm = normalizeForMatch(focusKeyword);
  const hasKeyword = kwNorm.length >= 2;

  const plainText = stripHtmlAndMarkdown(content);
  const words = plainText ? plainText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const first100WordsNorm = normalizeForMatch(words.slice(0, 100).join(" "));
  const fullContentNorm = normalizeForMatch(plainText);

  const kwWordLen = kwNorm ? kwNorm.split(" ").length : 0;
  const keywordCount = hasKeyword ? countOccurrences(fullContentNorm, kwNorm) : 0;
  const keywordDensity =
    wordCount > 0 && keywordCount > 0
      ? Number((((keywordCount * kwWordLen) / wordCount) * 100).toFixed(2))
      : 0;

  const cannibalizationMatches = hasKeyword
    ? existingPosts
        .filter((p) => {
          if (input.id && p.id === input.id) return false;
          const otherKw = normalizeForMatch(p.focus_keyword || "");
          return otherKw.length >= 2 && otherKw === kwNorm;
        })
        .map((p) => ({ id: p.id, title: p.title }))
    : [];

  const headings = extractHeadings(content);
  const h2Count = headings.filter((h) => h.level === 2).length;
  const headingHasKeyword =
    hasKeyword &&
    headings.some((h) => countKeywordMatchRatio(normalizeForMatch(h.text), kwNorm) >= 0.75);

  const internalLinkCount = countInternalLinks(content);
  const faqCount = countFaqQuestions(headings);
  const { inlineCount, totalImages, withAlt } = countImagesAndAlt(
    content,
    coverImage,
    input.galleryImages?.length ?? 0
  );

  // 1. Basic SEO (50 điểm)
  const basic: SeoCheckItem[] = [];

  const titleMatch = hasKeyword
    ? countKeywordMatchRatio(normalizeForMatch(effectiveTitle), kwNorm)
    : 0;
  basic.push({
    id: "kw-title",
    label: "Từ khóa chính trong SEO Title",
    status: !hasKeyword ? "fail" : titleMatch >= 0.9 ? "pass" : titleMatch >= 0.6 ? "warn" : "fail",
    points: !hasKeyword ? 0 : titleMatch >= 0.9 ? 12 : titleMatch >= 0.6 ? 6 : 0,
    maxPoints: 12,
    message: !hasKeyword
      ? "Chưa nhập Từ khóa chính (Focus Keyword)."
      : titleMatch >= 0.9
        ? "Rất tốt! Từ khóa chính đã xuất hiện trong tiêu đề SEO."
        : "Nên đưa cụm từ khóa chính vào gần đầu Tiêu đề bài viết / SEO Title.",
    critical: true,
  });

  const descMatch = hasKeyword
    ? countKeywordMatchRatio(normalizeForMatch(effectiveDescription), kwNorm)
    : 0;
  basic.push({
    id: "kw-desc",
    label: "Từ khóa chính trong Meta Description",
    status: !hasKeyword ? "fail" : descMatch >= 0.85 ? "pass" : descMatch >= 0.5 ? "warn" : "fail",
    points: !hasKeyword ? 0 : descMatch >= 0.85 ? 8 : descMatch >= 0.5 ? 4 : 0,
    maxPoints: 8,
    message: !effectiveDescription
      ? "Chưa có Mô tả ngắn (Meta Description)."
      : descMatch >= 0.85
        ? "Đạt chuẩn! Mô tả ngắn đã chứa từ khóa chính."
        : "Hãy thêm từ khóa chính vào Mô tả ngắn (140–160 ký tự).",
  });

  const slugMatch = hasKeyword
    ? countKeywordMatchRatio(normalizeForMatch(slug.replace(/-/g, " ")), kwNorm)
    : 0;
  basic.push({
    id: "kw-slug",
    label: "Từ khóa chính trong URL Slug",
    status: !hasKeyword ? "fail" : slugMatch >= 0.8 ? "pass" : slugMatch >= 0.5 ? "warn" : "fail",
    points: !hasKeyword ? 0 : slugMatch >= 0.8 ? 8 : slugMatch >= 0.5 ? 4 : 0,
    maxPoints: 8,
    message:
      slugMatch >= 0.8
        ? `URL "/${slug}/" ngắn gọn và chứa từ khóa chính.`
        : "Nên đặt URL slug không dấu chứa từ khóa chính.",
  });

  const introMatch = hasKeyword ? countKeywordMatchRatio(first100WordsNorm, kwNorm) : 0;
  basic.push({
    id: "kw-intro",
    label: "Từ khóa xuất hiện trong 100 từ đầu",
    status: !hasKeyword ? "fail" : introMatch >= 0.85 ? "pass" : "warn",
    points: !hasKeyword ? 0 : introMatch >= 0.85 ? 10 : 4,
    maxPoints: 10,
    message:
      introMatch >= 0.85
        ? "Đoạn mở đầu đã đề cập ngay từ khóa chính."
        : "Nên đưa từ khóa chính vào đoạn mở đầu bài viết để Google hiểu chủ đề nhanh hơn.",
  });

  basic.push({
    id: "word-count",
    label: "Độ dài nội dung bài viết",
    status: wordCount >= 600 ? "pass" : wordCount >= 300 ? "warn" : "fail",
    points: wordCount >= 600 ? 12 : wordCount >= 300 ? 6 : wordCount > 0 ? 2 : 0,
    maxPoints: 12,
    message:
      wordCount >= 600
        ? `Rất tốt (${wordCount} từ) — đủ chiều sâu để cạnh tranh thứ hạng.`
        : wordCount === 0
          ? "Chưa có nội dung bài viết. Khuyến nghị viết tối thiểu 600 từ cho bài chuẩn SEO."
          : `Hiện có ${wordCount} từ. Khuyến nghị viết tối thiểu 600 từ cho bài chuẩn SEO.`,
  });

  // 2. Additional SEO (30 điểm)
  const additional: SeoCheckItem[] = [];

  additional.push({
    id: "kw-heading",
    label: "Từ khóa trong thẻ tiêu đề phụ (H2 / H3)",
    status: !hasKeyword ? "warn" : headingHasKeyword ? "pass" : "fail",
    points: !hasKeyword ? 0 : headingHasKeyword ? 8 : 0,
    maxPoints: 8,
    message: headingHasKeyword
      ? "Từ khóa chính đã nằm trong thẻ H2/H3."
      : "Hãy dùng ít nhất 1 thẻ H2 hoặc H3 chứa từ khóa chính.",
  });

  additional.push({
    id: "kw-density",
    label: "Mật độ từ khóa tự nhiên (0.5% – 2.5%)",
    status:
      !hasKeyword
        ? "warn"
        : keywordDensity >= 0.5 && keywordDensity <= 2.5
          ? "pass"
          : keywordCount > 0
            ? "warn"
            : "fail",
    points:
      !hasKeyword
        ? 0
        : keywordDensity >= 0.5 && keywordDensity <= 2.5
          ? 7
          : keywordCount > 0
            ? 3
            : 0,
    maxPoints: 7,
    message: `Xuất hiện ${keywordCount} lần (${keywordDensity}%). Mức lý tưởng là 0.5% – 2.5%.`,
  });

  additional.push({
    id: "internal-links",
    label: "Liên kết nội bộ tới trang dịch vụ",
    status: internalLinkCount >= 2 ? "pass" : internalLinkCount === 1 ? "warn" : "fail",
    points: internalLinkCount >= 2 ? 8 : internalLinkCount === 1 ? 4 : 0,
    maxPoints: 8,
    message:
      internalLinkCount >= 2
        ? `Đạt chuẩn (${internalLinkCount} link nội bộ).`
        : "Nên chèn ít nhất 2 link nội bộ (VD: /sua-laptop/, /sua-macbook/, /nang-cap-may-tinh/).",
  });

  additional.push({
    id: "media-alt",
    label: "Hình ảnh minh họa & mô tả Alt",
    status:
      totalImages >= 2 && (inlineCount === 0 || withAlt >= inlineCount)
        ? "pass"
        : totalImages >= 1
          ? "warn"
          : "fail",
    points:
      totalImages >= 2 && (inlineCount === 0 || withAlt >= inlineCount)
        ? 7
        : totalImages >= 1
          ? 4
          : 0,
    maxPoints: 7,
    message:
      totalImages >= 2
        ? `Bài viết có ${totalImages} hình ảnh trực quan.`
        : "Nên tải ảnh bìa và chèn thêm ít nhất 1 ảnh thực tế trong nội dung bài.",
  });

  // 3. Readability & Meta Length (20 điểm)
  const readability: SeoCheckItem[] = [];

  const titleLen = effectiveTitle.length;
  readability.push({
    id: "title-len",
    label: "Độ dài SEO Title (40 – 65 ký tự)",
    status: titleLen >= 40 && titleLen <= 65 ? "pass" : titleLen > 0 ? "warn" : "fail",
    points: titleLen >= 40 && titleLen <= 65 ? 7 : titleLen > 0 ? 3 : 0,
    maxPoints: 7,
    message: `Hiện tại ${titleLen} ký tự. Google hiển thị đẹp nhất trong khoảng 40–65 ký tự.`,
  });

  const descLen = effectiveDescription.length;
  readability.push({
    id: "desc-len",
    label: "Độ dài Meta Description (120 – 160 ký tự)",
    status: descLen >= 120 && descLen <= 160 ? "pass" : descLen > 0 ? "warn" : "fail",
    points: descLen >= 120 && descLen <= 160 ? 7 : descLen > 0 ? 3 : 0,
    maxPoints: 7,
    message: `Hiện tại ${descLen} ký tự. Khuyên viết 120–160 ký tự kèm Hotline 0973.535.854.`,
  });

  readability.push({
    id: "structure-h2",
    label: "Cấu trúc chia mục rõ ràng (≥ 2 thẻ H2)",
    status: h2Count >= 2 ? "pass" : h2Count === 1 ? "warn" : "fail",
    points: h2Count >= 2 ? 6 : h2Count === 1 ? 3 : 0,
    maxPoints: 6,
    message:
      h2Count >= 2
        ? `Bố cục tốt (${h2Count} thẻ H2, ${faqCount} câu hỏi FAQ).`
        : "Nên chia bài viết thành ít nhất 2 mục lớn bằng thẻ H2 để khách hàng dễ đọc.",
  });

  const allChecks = [...basic, ...additional, ...readability];
  const score = Math.min(
    100,
    allChecks.reduce((sum, item) => sum + item.points, 0)
  );
  const grade: SeoGrade = score >= 80 ? "good" : score >= 50 ? "ok" : "poor";

  return {
    score,
    grade,
    wordCount,
    keywordCount,
    keywordDensity,
    internalLinkCount,
    faqCount,
    effectiveTitle,
    effectiveDescription,
    cannibalizationMatches,
    groups: { basic, additional, readability },
  };
}
