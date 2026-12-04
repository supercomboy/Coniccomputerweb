import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getAllPosts } from "@/lib/posts";
import { BlogExplorer } from "@/components/blog/BlogExplorer";
import { SITE } from "@/data/site";

export const revalidate = 60;

const PAGE_TITLE = "Tin Tức Công Nghệ & Kinh Nghiệm Sửa Chữa Máy Tính | Conic Computer";
const PAGE_DESCRIPTION =
  "Tổng hợp kiến thức công nghệ, chia sẻ ca sửa chữa Laptop, MacBook, PC thực tế và mẹo tối ưu Windows/macOS từ đội ngũ kỹ thuật Conic Computer.";
const PAGE_URL = `${SITE.domain}/tai-nguyen/`;

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/tai-nguyen/" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: PAGE_URL,
    siteName: SITE.name,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: "/images/services/sua-laptop-ve-sinh-mx4.webp",
        width: 1024,
        height: 768,
        alt: "Tin tức công nghệ và kinh nghiệm sửa chữa máy tính tại Conic Computer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

export default async function TaiNguyenPage() {
  const posts = await getAllPosts();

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
        item: PAGE_URL,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <section className="border-b border-border-subtle bg-surface-muted">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-ink-muted">
            <Link href="/" className="hover:text-brand-red">
              Trang chủ
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-medium text-ink">Tin tức công nghệ</span>
          </nav>

          <h1 className="text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl">
            Tin Tức Công Nghệ &amp; Kinh Nghiệm Sửa Chữa
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
            Cập nhật thông tin công nghệ mới nhất, hướng dẫn bảo quản máy tính bền bỉ và các ca sửa
            chữa thực tế tại Conic Computer.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <BlogExplorer posts={posts} />
      </section>
    </>
  );
}
