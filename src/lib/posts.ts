import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { estimateReadingTime } from "@/lib/slugify";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

export interface PostMeta {
  id?: string;
  slug: string;
  title: string;
  seoTitle?: string;
  description: string;
  date: string;
  updatedAt?: string;
  author: string;
  category: string;
  image: string;
  imageAlt: string;
  readingTime: string;
  status?: "draft" | "published";
}

export interface PostItem extends PostMeta {
  content: string;
  format: "html" | "mdx";
}

interface SupabasePostRow {
  id: string;
  slug: string;
  title: string;
  seo_title: string | null;
  description: string;
  content?: string;
  category: string;
  author: string;
  image: string;
  image_alt: string;
  reading_time: string;
  status: "draft" | "published";
  published_at: string;
  updated_at?: string | null;
}

function mapRowToMeta(row: SupabasePostRow): PostMeta {
  const publishedDate = row.published_at ? row.published_at.slice(0, 10) : "2026-01-01";
  const updatedDate = row.updated_at ? row.updated_at.slice(0, 10) : publishedDate;
  const computedReading = row.content ? estimateReadingTime(row.content) : null;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    seoTitle: row.seo_title ?? undefined,
    description: row.description,
    date: publishedDate,
    updatedAt: updatedDate,
    author: row.author || "Conic Computer",
    category: row.category || "Tin tức công nghệ",
    image: row.image || "/images/services/sua-laptop-ve-sinh-mx4.webp",
    imageAlt: row.image_alt || row.title,
    readingTime: computedReading || row.reading_time || "2 phút đọc",
    status: row.status,
  };
}

function getLocalMdxPosts(): PostMeta[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".mdx") || f.endsWith(".md"));

  return files
    .map((file) => {
      const slug = file.replace(/\.mdx?$/, "");
      const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf-8");
      const { data, content } = matter(raw);
      return {
        slug,
        title: String(data.title ?? slug),
        description: String(data.description ?? ""),
        date: String(data.date ?? "2026-01-01"),
        updatedAt: String(data.updatedAt ?? data.date ?? "2026-01-01"),
        author: String(data.author ?? "Conic Computer"),
        category: String(data.category ?? "Tin tức công nghệ"),
        image: String(data.image ?? "/images/services/sua-laptop-ve-sinh-mx4.webp"),
        imageAlt: String(data.imageAlt ?? data.title ?? "Conic Computer"),
        readingTime: estimateReadingTime(content),
        status: "published" as const,
      };
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

function getLocalMdxPostBySlug(slug: string): PostItem | null {
  const mdxPath = path.join(POSTS_DIR, `${slug}.mdx`);
  const mdPath = path.join(POSTS_DIR, `${slug}.md`);
  const filePath = fs.existsSync(mdxPath) ? mdxPath : fs.existsSync(mdPath) ? mdPath : null;
  if (!filePath) return null;

  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);

  return {
    slug,
    title: String(data.title ?? slug),
    description: String(data.description ?? ""),
    date: String(data.date ?? "2026-01-01"),
    updatedAt: String(data.updatedAt ?? data.date ?? "2026-01-01"),
    author: String(data.author ?? "Conic Computer"),
    category: String(data.category ?? "Tin tức công nghệ"),
    image: String(data.image ?? "/images/services/sua-laptop-ve-sinh-mx4.webp"),
    imageAlt: String(data.imageAlt ?? data.title ?? "Conic Computer"),
    readingTime: estimateReadingTime(content),
    status: "published",
    content,
    format: "mdx",
  };
}

export async function getAllPosts(): Promise<PostMeta[]> {
  const supabase = createSupabasePublicClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("posts")
        .select(
          "id, slug, title, seo_title, description, content, category, author, image, image_alt, reading_time, status, published_at, updated_at"
        )
        .eq("status", "published")
        .order("published_at", { ascending: false });

      if (!error && data) {
        return (data as SupabasePostRow[]).map(mapRowToMeta);
      }
    } catch {
      // Fallback sang bài viết MDX cục bộ nếu chưa tạo bảng
    }
  }

  return getLocalMdxPosts();
}

export async function getRelatedPosts(
  currentSlug: string,
  category: string,
  limit = 3
): Promise<PostMeta[]> {
  const all = await getAllPosts();
  const others = all.filter((p) => p.slug !== currentSlug);
  const sameCategory = others.filter((p) => p.category === category);
  const fallback = others.filter((p) => p.category !== category);
  return [...sameCategory, ...fallback].slice(0, limit);
}

function normalizeMatchText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

/**
 * Lọc nghiêm ngặt các bài viết thực tế liên quan trực tiếp đến từng trang dịch vụ.
 * Không fallback sang bài không liên quan để tránh nhồi internal link.
 */
export async function getRelatedPostsForService(
  serviceSlug: string,
  limit = 3
): Promise<PostMeta[]> {
  const all = await getAllPosts();

  const matches = all.filter((post) => {
    const text = normalizeMatchText(`${post.slug.replace(/-/g, " ")} ${post.title}`);
    const isMacbook = /\bmacbook\b|\bmacos\b/.test(text);
    const isPcOnly =
      /\b(sua pc|ve sinh pc|vga|rtx|card man hinh|nguon psu|may tinh de ban|mainboard b\d+)\b/.test(
        text
      ) && !/\blaptop\b/.test(text);
    const isCaiWin = /\b(cai win|cai dat windows|cai windows|phan mem)\b/.test(text);
    const isUpgrade = /\b(nang cap|nang ssd|ssd nvme|nang cap ram)\b/.test(text);
    const isDataRecovery =
      /\b(cuu du lieu|phuc hoi du lieu|bad sector|mat du lieu|o cung raw)\b/.test(text);

    switch (serviceSlug) {
      case "sua-laptop":
        return (
          /\b(laptop|ban le|ban phim|thay pin|thay man hinh|thay fan|dell|asus|lenovo|acer|msi|hp)\b/.test(
            text
          ) &&
          !isMacbook &&
          !isPcOnly &&
          !isCaiWin &&
          !isUpgrade
        );
      case "sua-macbook":
        return isMacbook;
      case "sua-linh-kien-pc":
        return isPcOnly;
      case "cai-win-phan-mem":
        return isCaiWin;
      case "nang-cap-may-tinh":
        return isUpgrade;
      case "cuu-du-lieu":
        return isDataRecovery;
      default:
        return false;
    }
  });

  return matches.slice(0, limit);
}

export async function getPostBySlug(slug: string): Promise<PostItem | null> {
  const supabase = createSupabasePublicClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();

      if (!error && data) {
        const row = data as SupabasePostRow;
        return {
          ...mapRowToMeta(row),
          content: row.content ?? "",
          format: "html",
        };
      }
    } catch {
      // Fallback sang MDX cục bộ
    }
  }

  return getLocalMdxPostBySlug(slug);
}
