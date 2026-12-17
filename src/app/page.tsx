import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  Disc,
  ExternalLink,
  FileCheck2,
  HardDrive,
  Laptop,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  Truck,
  Wrench,
  Zap,
} from "lucide-react";
import { SITE } from "@/data/site";
import { SERVICES } from "@/data/services";
import { GOOGLE_MAPS_SUMMARY, VERBATIM_GOOGLE_REVIEWS } from "@/data/reviews";
import { VI_COPY } from "@/i18n/vi";
import { getAllPosts } from "@/lib/posts";
import { getHomePricingCategories } from "@/lib/pricing";
import { HomePricingTabs } from "@/components/HomePricingTabs";
import { GoogleMapEmbed } from "@/components/GoogleMapEmbed";

const FEATURED_GUIDES = [
  {
    title: "Sửa laptop bao nhiêu tiền? Bảng giá tham khảo tại Bình Chánh",
    href: "/sua-laptop-bao-nhieu-tien-bang-gia-binh-chanh/",
    desc: "Tổng hợp chi phí vệ sinh, thay pin, bàn phím, màn hình, sửa nguồn và nâng cấp SSD/RAM mới nhất.",
  },
  {
    title: "Laptop chạy chậm: nên vệ sinh, nâng cấp SSD hay mua máy mới?",
    href: "/laptop-chay-cham-ve-sinh-nang-ssd-hay-mua-may-moi/",
    desc: "Cách xác định nguyên nhân chậm máy và chọn phương án tiết kiệm nhất cho từng dòng máy.",
  },
  {
    title: "Dịch vụ sửa máy tính tại nhà Bình Chánh, Quận 7 & Quận 8",
    href: "/sua-may-tinh-tai-nha-binh-chanh-quan-8/",
    desc: "Thông tin khu vực nhận sửa tận nơi, phí đi lại 50.000đ và các hạng mục hỗ trợ tại nhà.",
  },
];

const HOME_FAQS = [
  {
    q: "Kiểm tra lỗi máy tính tại Conic Computer có mất phí không?",
    a: "Không. Kỹ thuật viên kiểm tra tình trạng máy, báo rõ nguyên nhân và chi phí trọn gói trước khi sửa. Nếu bạn chưa muốn sửa ngay, bạn nhận lại máy mà không mất phí kiểm tra.",
  },
  {
    q: "Thời gian sửa máy tính, laptop, MacBook mất bao lâu?",
    a: "Các hạng mục như vệ sinh tra keo Arctic MX-4 / Honeywell, cài Windows/macOS, thay pin, bàn phím, màn hình hoặc nâng cấp SSD/RAM thường hoàn tất trong 20–45 phút để bạn chờ lấy liền. Với lỗi nguồn hoặc mainboard cần đo mạch, thời gian xử lý từ 1–3 ngày.",
  },
  {
    q: "Chế độ bảo hành sau khi sửa chữa và thay linh kiện ra sao?",
    a: "Thời hạn bảo hành được ghi rõ trên phiếu theo từng hạng mục: sửa mainboard/nguồn 1–3 tháng; thay màn hình laptop và sửa bản lề 3–12 tháng; thay pin, bàn phím và màn hình/ép cáp MacBook 6–12 tháng; nâng cấp RAM/SSD 1–36 tháng tùy loại; cài Win và vệ sinh hỗ trợ 1 tuần.",
  },
  {
    q: "Mang máy đi sửa có bị mất dữ liệu cá nhân không?",
    a: "Các hạng mục thay linh kiện phần cứng (pin, phím, màn hình, bản lề, quạt, nguồn) không can thiệp vào dữ liệu ổ cứng. Với trường hợp cài lại hệ điều hành, kỹ thuật viên luôn kiểm tra và sao lưu dữ liệu trên Desktop, Documents trước khi thao tác.",
  },
  {
    q: "Tiệm có nhận sửa máy tính tại nhà không và phí đi lại bao nhiêu?",
    a: "Có. Ngoài tiếp nhận trực tiếp tại Block G15, KDC Conic 13B (Xã Bình Hưng, Bình Chánh cũ), tiệm có hỗ trợ sửa máy tính tại nhà khu vực Bình Chánh, Quận 7 và Quận 8 với phí đi lại 50.000đ.",
  },
];

const PRIMARY_SLUGS = ["sua-laptop", "sua-macbook", "sua-linh-kien-pc"];
const SUPPORT_SLUGS = ["cai-win-phan-mem", "cuu-du-lieu", "nang-cap-may-tinh"];

function ServiceIcon({ icon }: { icon: string }) {
  const cls = "h-5 w-5 text-brand-red";
  switch (icon) {
    case "laptop":
      return <Laptop className={cls} aria-hidden="true" />;
    case "apple":
      return <Wrench className={cls} aria-hidden="true" />;
    case "cpu":
      return <Cpu className={cls} aria-hidden="true" />;
    case "disc":
      return <Disc className={cls} aria-hidden="true" />;
    case "hard-drive":
      return <HardDrive className={cls} aria-hidden="true" />;
    default:
      return <Zap className={cls} aria-hidden="true" />;
  }
}

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Sửa Máy Tính Bình Chánh: Laptop, PC, MacBook | Conic Computer",
  description: SITE.description,
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const primaryServices = SERVICES.filter((s) => PRIMARY_SLUGS.includes(s.slug));
  const supportServices = SERVICES.filter((s) => SUPPORT_SLUGS.includes(s.slug));
  const latestPosts = (await getAllPosts()).slice(0, 4);
  const pricingCategories = await getHomePricingCategories();

  return (
    <>
      {/* 1. Hero Section */}
      <section className="border-b border-border-subtle bg-surface-muted">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <h1 className="text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl lg:text-[2.85rem] lg:leading-[1.12]">
              Sửa Máy Tính Tại Bình Chánh: Laptop, MacBook, PC
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Conic Computer đặt tại Block G15, KDC Conic 13B, Xã Bình Hưng (Phong Phú, Bình Chánh
              cũ), nhận sửa chữa Laptop Windows, Apple MacBook và máy tính để bàn PC lấy liền trong
              ngày. Khách hàng được kiểm tra miễn phí, biết rõ chi phí trước khi sửa và ký tên trực
              tiếp lên linh kiện khi gửi máy.
            </p>

            {/* Direct CTA: Call & Zalo */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href={SITE.phoneHref}
                className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-brand-red px-6 py-3.5 text-base font-semibold text-white shadow-md shadow-red-900/15 transition-colors hover:bg-brand-red-dark tabular-nums"
              >
                <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Gọi ngay {SITE.phoneDisplay}</span>
              </a>
              <a
                href={SITE.zaloHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#0068FF] px-6 py-3.5 text-base font-semibold text-white shadow-md shadow-blue-900/15 transition-colors hover:bg-[#0056d6]"
              >
                <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Nhắn Zalo báo giá nhanh</span>
              </a>
            </div>

            {/* 3 Trust Guarantees */}
            <ul
              role="list"
              className="mt-10 grid gap-4 border-t border-border-subtle pt-6 sm:grid-cols-3"
            >
              {VI_COPY.badges.map((item) => (
                <li key={item.title} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-red"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Real Workshop Image + Direct Info Strip */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-lg shadow-slate-900/5">
              <img
                src="/images/services/sua-laptop-ve-sinh-mx4.webp"
                alt="Kỹ thuật viên Conic Computer kiểm tra và vệ sinh tra keo tản nhiệt Arctic MX-4 / Honeywell cho laptop"
                width={1024}
                height={768}
                fetchPriority="high"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="flex flex-col gap-2.5 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm">
                  <p className="font-semibold text-ink">KDC Conic 13B, Nguyễn Văn Linh</p>
                  <p className="text-xs text-ink-muted">{SITE.workingHours}</p>
                </div>
                <a
                  href={SITE.mapDirectHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 py-2 text-sm font-semibold text-brand-red transition-colors hover:text-brand-red-dark"
                >
                  Chỉ đường
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Core Services (3 Primary + 3 Support) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">
            Sửa máy tính gồm những gì
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-muted">
            Tiếp nhận từ cài đặt phần mềm, vệ sinh tản nhiệt đến sửa bo mạch chủ chuyên sâu cho cả
            Laptop Windows, Apple MacBook và máy tính để bàn PC.
          </p>
        </div>

        {/* 3 Primary Repair Pillars */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {primaryServices.map((service) => (
            <Link
              key={service.slug}
              href={`/${service.slug}/`}
              className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-6 transition-[border-color,box-shadow] duration-150 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
                    <ServiceIcon icon={service.icon} />
                  </span>
                  <ArrowRight
                    className="h-5 w-5 text-slate-400 transition-transform duration-150 group-hover:translate-x-1 group-hover:text-brand-red"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-5 text-xl font-bold text-ink transition-colors group-hover:text-brand-red">
                  {service.shortTitle}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{service.lead}</p>
              </div>

              <div className="mt-6 border-t border-border-subtle pt-4 text-sm font-semibold text-ink transition-colors group-hover:text-brand-red">
                Xem chi tiết &amp; bảng giá
              </div>
            </Link>
          ))}
        </div>

        {/* 3 Supporting Technical Services (Horizontal List) */}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {supportServices.map((service) => (
            <Link
              key={service.slug}
              href={`/${service.slug}/`}
              className="group flex items-start gap-4 rounded-xl border border-border-subtle bg-surface-muted/70 p-5 transition-colors hover:border-slate-300 hover:bg-surface"
            >
              <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface shadow-xs">
                <ServiceIcon icon={service.icon} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold text-ink transition-colors group-hover:text-brand-red">
                  {service.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                  {service.lead}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Hardware Self-Check Banner (Device Test) */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border-subtle bg-surface-muted px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-ink">
              Muốn tự kiểm tra bàn phím, màn hình, mic hoặc webcam trước khi mang đi sửa?
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              Sử dụng công cụ Device Test trực tuyến miễn phí ngay trên trình duyệt của bạn.
            </p>
          </div>
          <Link
            href={SITE.deviceTestHref}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-brand-navy bg-brand-navy px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-navy-light"
          >
            Mở Device Test
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 3. Transparent Pricing Tabs */}
      <section className="border-y border-border-subtle bg-surface-muted/70 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">
              Bảng giá dịch vụ tham khảo minh bạch
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              Báo giá rõ ràng trước khi sửa, cam kết không vẽ bệnh và không phát sinh chi phí ngoài
              thỏa thuận.
            </p>
          </div>
          <HomePricingTabs categories={pricingCategories} />
        </div>
      </section>

      {/* 4. 5-Step Transparent Process */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">
            Quy trình 5 bước tiếp nhận &amp; sửa chữa minh bạch
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-muted">
            Mọi thao tác tháo lắp, kiểm tra và ký tên linh kiện đều công khai để bạn hoàn toàn yên
            tâm về thiết bị và dữ liệu cá nhân.
          </p>
        </div>

        <ol className="mt-10 grid gap-6 md:grid-cols-5">
          {VI_COPY.process.map((item) => (
            <li key={item.step} className="relative flex flex-col">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-navy text-sm font-bold text-white tabular-nums">
                {item.step}
              </span>
              <h3 className="mt-4 text-base font-bold text-ink">{item.title}</h3>
              <p className="mt-2 text-pretty text-sm leading-relaxed text-ink-muted">{item.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 5. Why Choose Conic Computer (Brand Navy Contrast Band) */}
      <section className="bg-brand-navy py-16 text-white lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-white sm:text-3xl">
                Tại sao khách hàng Bình Chánh &amp; TP.HCM tin chọn Conic Computer?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300">
                Chúng tôi đặt chất lượng kỹ thuật lên hàng đầu: tư vấn phương án tối ưu chi phí,
                tôn trọng quyền riêng tư dữ liệu khách hàng và bảo hành đúng phiếu sau sửa chữa.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={SITE.phoneHref}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-red px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-red-dark tabular-nums"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Gọi {SITE.phoneDisplay}
                </a>
                <Link
                  href="/ve-chung-toi/"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-navy-light"
                >
                  Tìm hiểu về chúng tôi
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
              {VI_COPY.whyChoose.map((item, idx) => {
                const icons = [Award, ShieldCheck, CheckCircle2, FileCheck2];
                const Icon = icons[idx] ?? ShieldCheck;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-700/80 bg-brand-navy-light/70 p-6"
                  >
                    <Icon className="h-6 w-6 text-brand-red" aria-hidden="true" />
                    <h3 className="mt-4 text-base font-bold text-white">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5.5. Service Area + Real Google Maps Rating + Homepage FAQ (No FAQ/AggregateRating Schema) */}
      <section className="mx-auto max-w-7xl space-y-16 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        {/* Service Area */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">
              Tiệm nhận sửa cho khu vực nào
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              Khách hàng có thể mang máy đến trực tiếp cửa hàng để kiểm tra lấy liền, hoặc đặt lịch
              kỹ thuật viên hỗ trợ tận nơi trong các khu vực phục vụ thực tế của tiệm.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <div className="rounded-2xl border border-border-subtle bg-surface-muted/70 p-6">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-5 w-5 shrink-0 text-brand-red" aria-hidden="true" />
                <h3 className="text-base font-bold text-ink">Nhận máy trực tiếp tại tiệm</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                {SITE.address}. Mở cửa <strong>{SITE.workingHours}</strong>, thuận tiện cho cư dân
                KDC Conic 13B, Nguyễn Văn Linh, Xã Bình Hưng và khu vực Bình Chánh.
              </p>
            </div>
            <div className="rounded-2xl border border-border-subtle bg-surface-muted/70 p-6">
              <div className="flex items-center gap-2.5">
                <Truck className="h-5 w-5 shrink-0 text-brand-red" aria-hidden="true" />
                <h3 className="text-base font-bold text-ink">Sửa máy tính tại nhà</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                Nhận sửa tận nơi tại <strong>Bình Chánh, Quận 7 và Quận 8</strong> với phí đi lại{" "}
                <strong className="tabular-nums text-ink">50.000đ</strong>.{" "}
                <Link
                  href="/sua-may-tinh-tai-nha-binh-chanh-quan-8/"
                  className="font-semibold text-brand-red underline hover:text-brand-red-dark"
                >
                  Xem chi tiết dịch vụ tại nhà
                </Link>
                .
              </p>
            </div>
          </div>
        </div>

        {/* Real Google Maps Reviews Block */}
        <div className="rounded-2xl border border-border-subtle bg-surface-muted/60 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink">
                Đánh giá từ khách hàng trên Google Maps
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-2.5 text-sm text-ink-muted">
                <span className="inline-flex items-center gap-1 font-bold text-ink tabular-nums">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                  {GOOGLE_MAPS_SUMMARY.rating} / 5.0
                </span>
                <span aria-hidden="true">•</span>
                <span className="tabular-nums">
                  <strong>{GOOGLE_MAPS_SUMMARY.reviewCount} đánh giá</strong> thực tế tại hồ sơ
                  Google Maps Conic Computer
                </span>
              </div>
            </div>
            <a
              href={SITE.mapDirectHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-border-subtle bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-brand-red hover:text-brand-red"
            >
              Xem toàn bộ đánh giá trên Google Maps
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          {VERBATIM_GOOGLE_REVIEWS.length > 0 && (
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {VERBATIM_GOOGLE_REVIEWS.map((rev) => (
                <blockquote
                  key={`${rev.author}-${rev.dateLabel}`}
                  className="flex flex-col justify-between rounded-xl border border-border-subtle bg-surface p-5"
                >
                  <p className="text-sm leading-relaxed text-ink-muted">&ldquo;{rev.text}&rdquo;</p>
                  <footer className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3 text-xs">
                    <span className="font-semibold text-ink">{rev.author}</span>
                    <span className="text-ink-muted tabular-nums">
                      {rev.rating}.0 ★ · {rev.dateLabel}
                    </span>
                  </footer>
                </blockquote>
              ))}
            </div>
          )}
        </div>

        {/* Homepage FAQs (Reader-focused, no FAQPage schema) */}
        <div>
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">
              Câu hỏi thường gặp khi sửa máy tính
            </h2>
            <p className="mt-2 text-base text-ink-muted">
              Giải đáp nhanh về chi phí, thời gian xử lý, chính sách bảo hành và bảo vệ dữ liệu.
            </p>
          </div>
          <div className="mt-6 divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-surface">
            {HOME_FAQS.map((item) => (
              <details key={item.q} className="group p-5" open>
                <summary className="cursor-pointer list-none text-base font-bold text-ink">
                  {item.q}
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{item.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-4">
            <Link
              href="/chinh-sach-bao-hanh/"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-red transition-colors hover:text-brand-red-dark"
            >
              Xem đầy đủ Chính sách bảo hành &amp; đổi trả
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Featured Guides + Latest Tech News (Links correctly to /tai-nguyen/) */}
      <section className="mx-auto max-w-7xl border-t border-border-subtle px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        {/* 3 Featured Guides */}
        <div className="mb-12">
          <h2 className="text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl">
            Bài hướng dẫn &amp; bảng giá nổi bật
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {FEATURED_GUIDES.map((guide) => (
              <Link
                key={guide.href}
                href={guide.href}
                className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface-muted/70 p-5 transition-colors hover:border-brand-red hover:bg-surface"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-red">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Hướng dẫn nên đọc
                  </span>
                  <h3 className="mt-2 text-base font-bold leading-snug text-ink transition-colors group-hover:text-brand-red">
                    {guide.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{guide.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-ink group-hover:text-brand-red">
                  Đọc chi tiết
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">
              Tin tức &amp; kinh nghiệm sử dụng máy tính
            </h2>
            <p className="mt-2 text-base text-ink-muted">
              Chia sẻ ca sửa chữa thực tế và mẹo tối ưu giúp laptop, PC hoạt động bền bỉ hơn.
            </p>
          </div>
          <Link
            href="/tai-nguyen/"
            className="inline-flex min-h-11 items-center gap-1.5 py-2 text-sm font-semibold text-brand-red transition-colors hover:text-brand-red-dark"
          >
            Xem tất cả bài viết
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {latestPosts.map((post) => (
            <article
              key={post.slug}
              className="group overflow-hidden rounded-2xl border border-border-subtle bg-surface transition-[border-color,box-shadow] duration-150 hover:border-slate-300 hover:shadow-md"
            >
              <Link href={`/${post.slug}/`} className="block">
                <img
                  src={post.image}
                  alt={post.imageAlt}
                  width={1024}
                  height={768}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/9] w-full object-cover"
                />
                <div className="p-6">
                  <div className="flex items-center gap-3 text-xs text-ink-muted">
                    <span className="font-semibold text-brand-red">{post.category}</span>
                    <span aria-hidden="true">•</span>
                    <time dateTime={post.date}>{post.date}</time>
                    <span aria-hidden="true">•</span>
                    <span>{post.readingTime}</span>
                  </div>
                  <h3 className="mt-2.5 text-lg font-bold text-ink transition-colors group-hover:text-brand-red">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">
                    {post.description}
                  </p>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* 7. Map & Direct Contact Section */}
      <section className="border-t border-border-subtle bg-surface-muted py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">
              Ghé trực tiếp Conic Computer hoặc gọi tư vấn ngay
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              Không cần đặt lịch phức tạp — bạn chỉ cần gọi điện hoặc nhắn tình trạng máy qua Zalo,
              kỹ thuật viên sẽ hỗ trợ kiểm tra và báo giá ngay.
            </p>

            <div className="mt-6 space-y-3 text-sm text-ink">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-red" aria-hidden="true" />
                <span>{SITE.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 shrink-0 text-brand-red" aria-hidden="true" />
                <span>{SITE.workingHours}</span>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href={SITE.phoneHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-red px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-red-dark tabular-nums"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                Gọi {SITE.phoneDisplay}
              </a>
              <a
                href={SITE.zaloHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0068FF] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0056d6]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat Zalo ngay
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <GoogleMapEmbed />
          </div>
        </div>
      </section>
    </>
  );
}
