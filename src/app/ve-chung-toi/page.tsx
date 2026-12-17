import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronRight,
  MessageCircle,
  Phone,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { SITE } from "@/data/site";
import { VI_COPY } from "@/i18n/vi";

const ABOUT_TITLE = "Về Chúng Tôi | Conic Computer – Sửa Laptop & MacBook Bình Chánh";
const ABOUT_DESC =
  "Đội ngũ kỹ thuật Conic Computer hơn 15 năm kinh nghiệm sửa chữa laptop, MacBook và PC tại KDC Conic 13B, Xã Bình Hưng (Phong Phú, Bình Chánh cũ), TP.HCM. Kiểm tra miễn phí, ký tên linh kiện minh bạch.";
const HERO_WORKSHOP_IMG =
  "https://fnfzekirbysvkzfdrtbr.supabase.co/storage/v1/object/public/blog-images/posts/1796628528658-wtjidu.jpg";

const REAL_WORKSHOP_GALLERY = [
  {
    src: "https://fnfzekirbysvkzfdrtbr.supabase.co/storage/v1/object/public/blog-images/posts/1796354768385-wls2dv.jpg",
    alt: "Sửa chữa MacBook Pro 16 inch A2141 thực tế tại Conic Computer",
    caption: "Xử lý pan bệnh chuyên sâu MacBook Pro Intel & Apple Silicon",
    href: "/sua-macbook-pro-a2141-mat-firmware-khong-vao-duoc-he-dieu-hanh/",
  },
  {
    src: "https://fnfzekirbysvkzfdrtbr.supabase.co/storage/v1/object/public/blog-images/posts/1796627785576-s7emmd.jpg",
    alt: "Vệ sinh và phục hồi VGA ZOTAC RTX 3060 vào nước tại Conic Computer Bình Chánh",
    caption: "Kiểm tra, vệ sinh & phục hồi PC Gaming, card VGA chuyên nghiệp",
    href: "/ve-sinh-vga-vao-nuoc-rtx-3060-binh-chanh/",
  },
  {
    src: "https://fnfzekirbysvkzfdrtbr.supabase.co/storage/v1/object/public/blog-images/posts/1796350514934-26eol9.jpg",
    alt: "Thay màn hình Asus ExpertBook B1400C lấy liền tại Conic Computer",
    caption: "Thay linh kiện laptop chính hãng, kiểm tra sắc nét trước khi bàn giao",
    href: "/thay-man-hinh-asus-expertbook-b1400c-binh-chanh/",
  },
];

export const metadata: Metadata = {
  title: ABOUT_TITLE,
  description: ABOUT_DESC,
  alternates: { canonical: "/ve-chung-toi/" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: `${SITE.domain}/ve-chung-toi/`,
    siteName: SITE.name,
    title: ABOUT_TITLE,
    description: ABOUT_DESC,
    images: [
      {
        url: HERO_WORKSHOP_IMG,
        width: 1024,
        height: 768,
        alt: "Khách hàng kiểm tra laptop trực tiếp cùng kỹ thuật viên Conic Computer tại Bình Chánh",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: ABOUT_TITLE,
    description: ABOUT_DESC,
    images: [HERO_WORKSHOP_IMG],
  },
};

export default function VeChungToiPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: `${SITE.domain}/` },
      { "@type": "ListItem", position: 2, name: "Về chúng tôi", item: `${SITE.domain}/ve-chung-toi/` },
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
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-1.5 text-xs text-ink-muted"
          >
            <Link href="/" className="hover:text-brand-red">
              Trang chủ
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-medium text-ink">Về chúng tôi</span>
          </nav>

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl">
                Đội Ngũ Kỹ Thuật Conic Computer — Hơn 15 Năm Tận Tâm Tại Bình Chánh
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted">
                Xuất phát từ chuyên môn phần cứng, đội ngũ kỹ thuật Conic Computer đã gắn bó hơn 15
                năm với dịch vụ{" "}
                <Link href="/" className="font-semibold text-brand-red underline hover:text-brand-red-dark">
                  sửa máy tính Bình Chánh
                </Link>{" "}
                cho các dòng Laptop, MacBook và PC tại KDC Conic 13B, Nguyễn Văn Linh, Xã Bình Hưng
                (Phong Phú, Bình Chánh cũ) cùng khu vực Quận 7, Quận 8. Điều chúng tôi trân trọng
                nhất không chỉ là khôi phục một thiết bị hỏng, mà là sự rõ ràng khi khách hàng giao
                máy cùng dữ liệu công việc của mình.
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
                Mọi ca sửa chữa tại cửa hàng đều tuân thủ nguyên tắc: <strong>đo đúng bệnh bằng
                thiết bị chuyên dụng &amp; sơ đồ mạch (schematic)</strong>, dùng keo tản nhiệt cao
                cấp <strong>Arctic MX-4 / Honeywell</strong>, khách hàng trực tiếp quan sát và ký
                tên lên linh kiện trước khi sửa.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={SITE.phoneHref}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-red px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-red-dark tabular-nums"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Gọi {SITE.phoneDisplay}
                </a>
                <a
                  href={SITE.zaloHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0068FF] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0056d6]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Chat Zalo với kỹ thuật viên
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <figure className="overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-sm">
                <img
                  src={HERO_WORKSHOP_IMG}
                  alt="Khách hàng trực tiếp kiểm tra máy sau khi bảo dưỡng tại Conic Computer Bình Chánh"
                  width={1024}
                  height={768}
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="border-t border-border-subtle bg-surface px-4 py-3 text-xs text-ink-muted">
                  Khách hàng trực tiếp kiểm tra và nghiệm thu máy ngay tại bàn kỹ thuật Conic
                  Computer (KDC Conic 13B).
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">
              Nguyên tắc làm nghề tại Conic Computer
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              Chúng tôi giữ nguyên tắc trung thực kỹ thuật, báo giá trước khi làm và chính sách bảo
              hành đổi mới 1-1 theo phiếu.
            </p>
          </div>
          <Link
            href="/chinh-sach-bao-hanh/"
            className="inline-flex min-h-8 items-center gap-1.5 text-sm font-semibold text-brand-red hover:text-brand-red-dark"
          >
            Xem Chính sách bảo hành &amp; đổi trả
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {VI_COPY.whyChoose.map((item, idx) => {
            const Icon = idx % 2 === 0 ? Award : ShieldCheck;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-border-subtle bg-surface p-6"
              >
                <Icon className="h-6 w-6 text-brand-red" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Real Workshop Cases Gallery */}
      <section className="border-t border-border-subtle bg-surface py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">
                Hình ảnh ca sửa chữa thực tế tại cửa hàng
              </h2>
              <p className="mt-2 text-base text-ink-muted">
                Mọi ca xử lý Laptop, MacBook và PC đều được kiểm thử kỹ nhiệt độ, điện áp và phần
                cứng trước khi giao khách.
              </p>
            </div>
            <Link
              href="/tai-nguyen/"
              className="inline-flex min-h-8 items-center gap-1.5 text-sm font-semibold text-brand-red hover:text-brand-red-dark"
            >
              Xem thêm các ca sửa thực tế
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {REAL_WORKSHOP_GALLERY.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group overflow-hidden rounded-2xl border border-border-subtle bg-surface transition-[border-color,box-shadow] duration-150 hover:border-slate-300 hover:shadow-md"
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="flex items-start gap-2.5 p-4">
                  <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-brand-red" aria-hidden="true" />
                  <p className="text-sm font-semibold leading-snug text-ink group-hover:text-brand-red">
                    {item.caption}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Transparent Process Anchor */}
      <section
        id="quy-trinh"
        className="border-t border-border-subtle bg-surface-muted py-14 lg:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">
              Quy trình ký tên linh kiện &amp; kiểm tra công khai
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              Mọi thiết bị tiếp nhận tại Conic Computer đều tuân thủ quy trình 5 bước rõ ràng để
              khách hàng hoàn toàn chủ động.
            </p>
          </div>

          <ol className="mt-8 grid gap-5 md:grid-cols-5">
            {VI_COPY.process.map((step) => (
              <li
                key={step.step}
                className="rounded-2xl border border-border-subtle bg-surface p-5"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-navy text-xs font-bold text-white tabular-nums">
                  {step.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.desc}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10 rounded-2xl border border-border-subtle bg-surface p-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-brand-red"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-bold text-ink">Địa chỉ cửa hàng: {SITE.address}</p>
                  <p className="mt-0.5 text-sm text-ink-muted">
                    Giờ làm việc: {SITE.workingHours} · Hotline/Zalo: {SITE.phoneDisplay}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/device-test/"
                  className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg border border-border-subtle bg-surface-muted px-4 py-2 text-sm font-semibold text-ink hover:border-brand-red hover:text-brand-red"
                >
                  Thử Device Test
                </Link>
                <Link
                  href="/lien-he/"
                  className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg bg-brand-navy px-4 py-2 text-sm font-semibold text-white hover:bg-brand-navy-light"
                >
                  Xem bản đồ &amp; Liên hệ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
