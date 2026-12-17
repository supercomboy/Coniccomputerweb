import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Clock,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { getAllPosts, getPostBySlug, getRelatedPosts } from "@/lib/posts";
import { buildSmartSeoTitle } from "@/lib/seo-scorer";
import { extractHtmlTocAndInjectIds, extractMdxToc } from "@/lib/toc";
import { slugifyVietnamese } from "@/lib/slugify";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { ShareBar } from "@/components/blog/ShareBar";
import { SITE } from "@/data/site";

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;
export const dynamicParams = true;

function resolveAbsoluteImage(image: string): string {
  if (!image) return `${SITE.domain}/images/services/sua-laptop-ve-sinh-mx4.webp`;
  if (image.startsWith("http://") || image.startsWith("https://")) return image;
  return `${SITE.domain}${image.startsWith("/") ? "" : "/"}${image}`;
}

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};

  const fullUrl = `${SITE.domain}/${post.slug}/`;
  const smartTitle = buildSmartSeoTitle(post.title, post.seoTitle);
  const absImage = resolveAbsoluteImage(post.image);

  return {
    title: smartTitle,
    description: post.description,
    alternates: { canonical: `/${post.slug}/` },
    openGraph: {
      type: "article",
      locale: "vi_VN",
      url: fullUrl,
      siteName: SITE.name,
      title: smartTitle,
      description: post.description,
      publishedTime: post.date,
      modifiedTime: post.updatedAt || post.date,
      authors: [post.author],
      images: [{ url: absImage, alt: post.imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: smartTitle,
      description: post.description,
      images: [absImage],
    },
  };
}

function extractNodeText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractNodeText).join("");
  if (node && typeof node === "object" && "props" in node) {
    const props = (node as { props?: { children?: React.ReactNode } }).props;
    return extractNodeText(props?.children);
  }
  return "";
}

function createMdxComponents() {
  const seen = new Map<string, number>();
  const nextId = (children: React.ReactNode) => {
    const base = slugifyVietnamese(extractNodeText(children)) || "muc";
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };

  return {
    h2: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
      <h2
        id={props.id || nextId(children)}
        className="mt-10 mb-3 scroll-mt-22 text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl"
        {...props}
      >
        {children}
      </h2>
    ),
    h3: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
      <h3
        id={props.id || nextId(children)}
        className="mt-7 mb-2 scroll-mt-22 text-lg font-bold text-ink"
        {...props}
      >
        {children}
      </h3>
    ),
    p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
      <p className="my-4 text-base leading-relaxed text-ink-muted" {...props} />
    ),
    ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
      <ul
        className="my-4 list-disc space-y-2 pl-6 text-base leading-relaxed text-ink-muted"
        {...props}
      />
    ),
    ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
      <ol
        className="my-4 list-decimal space-y-2 pl-6 text-base leading-relaxed text-ink-muted"
        {...props}
      />
    ),
    strong: (props: React.HTMLAttributes<HTMLElement>) => (
      <strong className="font-semibold text-ink" {...props} />
    ),
    a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a className="font-medium text-brand-red underline hover:text-brand-red-dark" {...props} />
    ),
  };
}

export default async function BlogPostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const relatedPosts = await getRelatedPosts(post.slug, post.category, 3);
  const fullUrl = `${SITE.domain}/${post.slug}/`;
  const absImage = resolveAbsoluteImage(post.image);

  const htmlResult =
    post.format === "html" ? extractHtmlTocAndInjectIds(post.content) : null;
  const tocItems = htmlResult ? htmlResult.items : extractMdxToc(post.content);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": fullUrl,
    },
    url: fullUrl,
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updatedAt || post.date,
    author: { "@type": "Organization", name: post.author || SITE.name, url: SITE.domain },
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      url: SITE.domain,
      logo: {
        "@type": "ImageObject",
        url: `${SITE.domain}${SITE.logoPng}`,
      },
    },
    image: absImage,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Trang chủ",
        item: `${SITE.domain}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Tin tức công nghệ",
        item: `${SITE.domain}/tai-nguyen/`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: fullUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <article>
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted"
          >
            <Link href="/" className="hover:text-brand-red">
              Trang chủ
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link href="/tai-nguyen/" className="hover:text-brand-red">
              Tin tức công nghệ
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="line-clamp-1 font-medium text-ink">{post.title}</span>
          </nav>

          <header>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-muted">
              <span className="font-semibold text-brand-red">{post.category}</span>
              <span aria-hidden="true">•</span>
              <span>{post.author}</span>
              <span aria-hidden="true">•</span>
              <time dateTime={post.date}>{post.date}</time>
              <span aria-hidden="true">•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {post.readingTime}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-[-0.025em] text-ink sm:text-4xl lg:leading-[1.15]">
              {post.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">{post.description}</p>
          </header>

          <figure className="mt-8 overflow-hidden rounded-2xl border border-border-subtle">
            <img
              src={post.image}
              alt={post.imageAlt}
              width={1024}
              height={768}
              className="aspect-[16/9] w-full object-cover"
            />
          </figure>

          <TableOfContents items={tocItems} />

          <div className="mt-8 max-w-[70ch]">
            {htmlResult ? (
              <div
                className="article-content"
                dangerouslySetInnerHTML={{ __html: htmlResult.html }}
              />
            ) : (
              <MDXRemote source={post.content} components={createMdxComponents()} />
            )}
          </div>

          <ShareBar url={fullUrl} title={post.title} />

          {/* Author / Technician E-E-A-T Box */}
          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface-muted/70 p-5 sm:flex-row sm:items-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-navy text-white">
              <ShieldCheck className="h-6 w-6 text-brand-red" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-ink">
                {post.author} — Đội ngũ Kỹ thuật Conic Computer
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Chuyên sửa Laptop, MacBook, PC, vệ sinh tra keo Arctic MX-4 / Honeywell và cứu dữ
                liệu tại Block G15, KDC Conic 13B, Xã Bình Hưng (Phong Phú, Bình Chánh cũ), TP.HCM.
                Xem chi tiết thời hạn bảo hành từng hạng mục tại{" "}
                <Link href="/chinh-sach-bao-hanh/" className="font-semibold text-brand-red hover:underline">
                  Chính sách bảo hành
                </Link>
                .
              </p>
            </div>
          </div>
        </article>

        {/* Bottom Direct Contact CTA (nằm ngoài thẻ <article>) */}
        <section
          aria-label="Liên hệ tư vấn kỹ thuật"
          className="mt-10 rounded-2xl border border-border-subtle bg-brand-navy p-6 text-white sm:p-8"
        >
          <p className="text-xl font-bold text-white">
            Cần kiểm tra máy hoặc tư vấn kỹ thuật miễn phí?
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Liên hệ ngay đội ngũ kỹ thuật Conic Computer tại KDC Conic 13B, Bình Chánh để được hỗ
            trợ nhanh nhất.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <a
              href={SITE.phoneHref}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-red px-5 py-3 text-sm font-semibold text-white hover:bg-brand-red-dark tabular-nums"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Gọi {SITE.phoneDisplay}
            </a>
            <a
              href={SITE.zaloHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0068FF] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0056d6]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Chat Zalo ngay
            </a>
          </div>
        </section>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <section aria-labelledby="related-posts-heading" className="mt-12">
            <h2
              id="related-posts-heading"
              className="text-lg font-bold tracking-[-0.02em] text-ink sm:text-xl"
            >
              Bài viết liên quan
            </h2>
            <div
              className={`mt-4 grid gap-5 ${
                relatedPosts.length === 1 ? "" : "sm:grid-cols-2"
              }`}
            >
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/${rel.slug}/`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface transition-[border-color,box-shadow] duration-150 hover:border-slate-300 hover:shadow-md"
                >
                  <img
                    src={rel.image}
                    alt={rel.imageAlt}
                    width={640}
                    height={360}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center gap-2 text-[11px] text-ink-muted">
                      <span className="font-semibold text-brand-red">{rel.category}</span>
                      <span aria-hidden="true">•</span>
                      <span>{rel.readingTime}</span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold leading-snug text-ink group-hover:text-brand-red">
                      {rel.title}
                    </h3>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-navy group-hover:text-brand-red">
                      Đọc tiếp
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-8">
          <Link
            href="/tai-nguyen/"
            className="inline-flex min-h-8 items-center gap-2 text-sm font-semibold text-brand-navy hover:text-brand-red"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Quay lại danh sách Tin tức công nghệ
          </Link>
        </div>
      </div>
    </>
  );
}
