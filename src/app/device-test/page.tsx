import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { DeviceTestSuite } from "@/components/device-test/DeviceTestSuite";
import { SITE } from "@/data/site";

const PAGE_TITLE =
  "Device Test Online — Test Bàn Phím, Camera, Mic, Loa, LCD, CPU & GPU 3D | Conic Computer";
const PAGE_DESCRIPTION =
  "Công cụ kiểm tra phần cứng Laptop, MacBook, PC miễn phí trực tiếp trên trình duyệt: Test Keyboard, Camera, Microphone, Speaker, Màn hình LCD, Stress Test CPU đa luồng và Test GPU 3D ConicMark.";
const PAGE_URL = `${SITE.domain}/device-test/`;

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/device-test/" },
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
        alt: "Công cụ Device Test kiểm tra phần cứng máy tính trực tuyến của Conic Computer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

export default function DeviceTestPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: `${SITE.domain}/` },
      { "@type": "ListItem", position: 2, name: "Device Test", item: PAGE_URL },
    ],
  };

  const appSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Conic Computer Device Test",
    url: PAGE_URL,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Windows, macOS, Linux, ChromeOS",
    offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
    description: PAGE_DESCRIPTION,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }}
      />

      <section className="border-b border-border-subtle bg-surface-muted">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-1.5 text-xs text-ink-muted"
          >
            <Link href="/" className="hover:text-brand-red">
              Trang chủ
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-medium text-ink">Device Test</span>
          </nav>

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <h1 className="text-2xl font-bold tracking-[-0.025em] text-ink sm:text-3xl lg:text-4xl">
                Device Test — Kiểm Tra Phần Cứng Máy Tính Online
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-base">
                Tự kiểm tra nhanh{" "}
                <strong>Bàn phím, Camera, Microphone, Loa, Màn hình LCD, Test CPU và Test GPU 3D</strong>{" "}
                ngay trên trình duyệt mà không cần cài phần mềm.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-xs text-ink-muted">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>Chạy trực tiếp trên trình duyệt của bạn — không lưu hình ảnh hay âm thanh</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <DeviceTestSuite />

        {/* Support CTA if hardware fails */}
        <div className="mt-10 flex flex-col justify-between gap-5 rounded-2xl border border-border-subtle bg-brand-navy p-6 text-white sm:p-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h2 className="text-lg font-bold text-white sm:text-xl">
              Phát hiện phím liệt, màn hình có đốm/sọc, loa rè hay camera không lên?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Gửi kết quả kiểm tra qua Zalo hoặc mang máy trực tiếp đến Conic Computer tại KDC Conic
              13B, Xã Bình Hưng (Bình Chánh cũ) để kỹ thuật viên kiểm tra miễn phí và báo giá thay
              thế lấy liền.
            </p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
              <Link href="/sua-laptop/" className="underline hover:text-white">
                Xem bảng giá Sửa Laptop
              </Link>
              <Link href="/sua-macbook/" className="underline hover:text-white">
                Xem bảng giá Sửa MacBook
              </Link>
              <Link href="/sua-linh-kien-pc/" className="underline hover:text-white">
                Xem bảng giá Sửa PC
              </Link>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row">
            <a
              href={SITE.phoneHref}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-red px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-red-dark tabular-nums"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Gọi {SITE.phoneDisplay}
            </a>
            <a
              href={SITE.zaloHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0068FF] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0056d6]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Chat Zalo báo giá
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
