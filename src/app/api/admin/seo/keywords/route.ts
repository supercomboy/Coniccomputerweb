import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export interface ScoredKeyword {
  keyword: string;
  tier: "high" | "medium" | "longtail";
  score: number;
}

async function fetchGoogleSuggest(query: string): Promise<string[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=vi&gl=vn&q=${encodeURIComponent(
      trimmed
    )}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
        Accept: "application/json",
      },
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data?.[1])) return [];
    return data[1]
      .map((item: unknown) => String(item ?? "").trim())
      .filter(Boolean);
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

const QUESTION_PATTERN =
  /(là gì|là bị gì|phải làm sao|làm sao|có sửa được không|có nên|giá bao nhiêu|bao nhiêu tiền|tại sao|vì sao|cách |khắc phục|xử lý|fix |hướng dẫn|ở đâu)/i;

const LOCAL_PATTERN =
  /(bình chánh|binh chanh|tphcm|tp hcm|tp\.hcm|hcm|sài gòn|sai gon|mizuki|nguyễn văn linh|quận 7|quận 8)/i;

export async function GET(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Chưa cấu hình Supabase." }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const query = (req.nextUrl.searchParams.get("q") || "").trim().slice(0, 100);
  if (query.length < 2) {
    return NextResponse.json(
      { error: "Vui lòng nhập ít nhất 2 ký tự để tra cứu gợi ý từ khóa." },
      { status: 400 }
    );
  }

  const lower = query.toLowerCase();
  const hasLocal = LOCAL_PATTERN.test(lower);

  const seedJobs: Array<{ q: string; weight: number }> = [
    { q: query, weight: 3 },
    { q: `cách sửa ${query}`, weight: 2 },
    { q: `khắc phục ${query}`, weight: 2 },
    { q: `${query} giá bao nhiêu`, weight: 2 },
    { q: `${query} phải làm sao`, weight: 2 },
  ];

  if (hasLocal) {
    seedJobs.push({ q: `${query} uy tín`, weight: 2 }, { q: `${query} lấy liền`, weight: 2 });
  } else {
    seedJobs.push({ q: `${query} tphcm`, weight: 2 }, { q: `${query} bình chánh`, weight: 2 });
  }

  const rawResults = await Promise.all(
    seedJobs.map(async (job) => ({
      weight: job.weight,
      items: await fetchGoogleSuggest(job.q),
    }))
  );

  const scoreMap = new Map<string, { keyword: string; score: number }>();

  for (const batch of rawResults) {
    batch.items.forEach((item, idx) => {
      const clean = item.replace(/\s+/g, " ").trim();
      const key = clean.toLowerCase();
      if (!key || key === lower || clean.length < 4) return;

      const pts = Math.max(1, 10 - idx) * batch.weight;
      const existing = scoreMap.get(key);
      if (existing) {
        existing.score += pts;
      } else {
        scoreMap.set(key, { keyword: clean, score: pts });
      }
    });
  }

  const allScored: ScoredKeyword[] = Array.from(scoreMap.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 36)
    .map((item) => ({
      keyword: item.keyword,
      score: item.score,
      tier: item.score >= 22 ? "high" : item.score >= 12 ? "medium" : "longtail",
    }));

  const local = allScored.filter((k) => LOCAL_PATTERN.test(k.keyword)).slice(0, 12);
  const questions = allScored.filter((k) => QUESTION_PATTERN.test(k.keyword)).slice(0, 12);
  const direct = allScored
    .filter((k) => !LOCAL_PATTERN.test(k.keyword) && !QUESTION_PATTERN.test(k.keyword))
    .slice(0, 12);

  return NextResponse.json({
    query,
    totalCount: allScored.length,
    direct,
    local,
    questions,
  });
}
