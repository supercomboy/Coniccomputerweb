import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getAllPosts } from "@/lib/posts";
import { BlogExplorer } from "@/components/blog/BlogExplorer";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Tin Tức Công Nghệ & Kinh Nghiệm Sửa Chữa Máy Tính | Conic Computer",
  description:
    "Tổng hợp kiến thức công nghệ, chia sẻ ca sửa chữa Laptop, MacBook, PC thực tế và mẹo tối ưu Windows/macOS từ đội ngũ kỹ thuật Conic Computer.",
  alternates: { canonical: "/tai-nguyen/" },
};

export default async function TaiNguyenPage() {
  const posts = await getAllPosts();

  return (
    <>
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
