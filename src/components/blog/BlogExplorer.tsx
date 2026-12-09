"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search } from "lucide-react";
import type { PostMeta } from "@/lib/posts";

export function BlogExplorer({ posts }: { posts: PostMeta[] }) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");

  const categories = useMemo(
    () => ["Tất cả", ...Array.from(new Set(posts.map((p) => p.category)))],
    [posts]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchCat = selectedCategory === "Tất cả" || post.category === selectedCategory;
      const matchSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [posts, query, selectedCategory]);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="space-y-8">
      {/* Search + Category Filter */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <label htmlFor="blog-search-input" className="sr-only">
            Tìm kiếm bài viết công nghệ và sửa chữa
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            id="blog-search-input"
            type="search"
            maxLength={120}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm bài viết: thay bàn phím, Windows 11, vệ sinh laptop..."
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface py-2.5 pl-10 pr-4 text-sm text-ink focus:border-brand-red focus:outline-none"
          />
        </div>

        <div
          role="group"
          aria-label="Lọc chuyên mục bài viết"
          className="flex flex-wrap gap-2"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-10 rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? "bg-brand-navy text-white"
                    : "border border-border-subtle bg-surface text-ink-muted hover:border-brand-red hover:text-brand-red"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Đang hiển thị {filtered.length} bài viết.
      </p>

      {filtered.length === 0 ? (
        <div
          role="status"
          aria-live="polite"
          className="space-y-4 rounded-2xl border border-border-subtle bg-surface-muted p-10 text-center"
        >
          <p className="text-sm text-ink-muted">
            Không tìm thấy bài viết phù hợp với từ khóa hoặc chuyên mục đang chọn.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("Tất cả");
            }}
            className="inline-flex min-h-10 items-center rounded-xl bg-brand-red px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-red-dark"
          >
            Xóa bộ lọc tìm kiếm
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Featured Post */}
          {featured && (
            <article className="group overflow-hidden rounded-2xl border border-border-subtle bg-surface transition-[border-color,box-shadow] duration-150 hover:border-slate-300 hover:shadow-md">
              <Link href={`/${featured.slug}/`} className="grid lg:grid-cols-2">
                <div className="overflow-hidden bg-surface-muted">
                  <img
                    src={featured.image}
                    alt={featured.imageAlt}
                    width={1024}
                    height={768}
                    fetchPriority="high"
                    decoding="async"
                    className="h-64 w-full object-cover lg:h-full"
                  />
                </div>
                <div className="flex flex-col justify-between p-6 sm:p-8">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                      <span className="rounded-full bg-red-50 px-2.5 py-0.5 font-semibold text-brand-red">
                        {featured.category}
                      </span>
                      <span aria-hidden="true">•</span>
                      <time dateTime={featured.date}>{featured.date}</time>
                    </div>
                    <h2 className="mt-3 text-xl font-bold text-ink transition-colors group-hover:text-brand-red sm:text-2xl">
                      {featured.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                      {featured.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-border-subtle pt-4 text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {featured.author} · {featured.readingTime}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-brand-red">
                      Đọc bài viết
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            </article>
          )}

          {/* Remaining Posts Grid */}
          {rest.length > 0 && (
            <div
              className={
                rest.length === 1
                  ? "grid gap-6"
                  : rest.length === 2
                    ? "grid gap-6 md:grid-cols-2"
                    : "grid gap-6 md:grid-cols-2 lg:grid-cols-3"
              }
            >
              {rest.map((post) =>
                rest.length === 1 ? (
                  <article
                    key={post.slug}
                    className="group overflow-hidden rounded-2xl border border-border-subtle bg-surface transition-[border-color,box-shadow] duration-150 hover:border-slate-300 hover:shadow-md"
                  >
                    <Link href={`/${post.slug}/`} className="grid lg:grid-cols-2">
                      <div className="overflow-hidden bg-surface-muted">
                        <img
                          src={post.image}
                          alt={post.imageAlt}
                          width={1024}
                          height={768}
                          loading="lazy"
                          decoding="async"
                          className="h-60 w-full object-cover lg:h-full"
                        />
                      </div>
                      <div className="flex flex-col justify-between p-6 sm:p-8">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                            <span className="font-semibold text-brand-red">{post.category}</span>
                            <span aria-hidden="true">•</span>
                            <time dateTime={post.date}>{post.date}</time>
                          </div>
                          <h2 className="mt-2.5 text-xl font-bold text-ink transition-colors group-hover:text-brand-red">
                            {post.title}
                          </h2>
                          <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                            {post.description}
                          </p>
                        </div>
                        <div className="mt-6 flex items-center justify-between border-t border-border-subtle pt-4 text-xs text-ink-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {post.author} · {post.readingTime}
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-brand-navy group-hover:text-brand-red">
                            Đọc thêm
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </article>
                ) : (
                  <article
                    key={post.slug}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface transition-[border-color,box-shadow] duration-150 hover:border-slate-300 hover:shadow-md"
                  >
                    <Link href={`/${post.slug}/`} className="flex flex-1 flex-col">
                      <img
                        src={post.image}
                        alt={post.imageAlt}
                        width={1024}
                        height={768}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[16/9] w-full object-cover"
                      />
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-center gap-2 text-xs text-ink-muted">
                          <span className="font-semibold text-brand-red">{post.category}</span>
                          <span aria-hidden="true">•</span>
                          <time dateTime={post.date}>{post.date}</time>
                        </div>
                        <h2 className="mt-2.5 text-lg font-bold text-ink group-hover:text-brand-red">
                          {post.title}
                        </h2>
                        <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
                          {post.description}
                        </p>
                        <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4 text-xs text-ink-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {post.author} · {post.readingTime}
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-brand-navy group-hover:text-brand-red">
                            Đọc thêm
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </article>
                )
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
