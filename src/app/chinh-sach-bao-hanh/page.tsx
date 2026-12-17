import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { SITE } from "@/data/site";

const PAGE_TITLE = "Chính Sách Bảo Hành & Đổi Trả 1-1 | Conic Computer";
const PAGE_DESCRIPTION =
  "Chính sách bảo hành và đổi trả minh bạch tại Conic Computer (KDC Conic 13B, Xã Bình Hưng, Bình Chánh cũ): sửa mainboard 1–3 tháng, linh kiện 6–12 tháng, RAM/SSD 36 tháng đổi 1-1, hỗ trợ nhận bảo hành tận nơi.";
const PAGE_URL = `${SITE.domain}/chinh-sach-bao-hanh/`;

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/chinh-sach-bao-hanh/" },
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
        alt: "Chính sách bảo hành và đổi trả tại Conic Computer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

const WARRANTY_TIERS = [
  {
    group: "Sửa mainboard / nguồn (Laptop, MacBook, PC)",
    duration: "1 – 3 tháng",
    detail: "Áp dụng theo đúng lỗi mạch / nguồn đã sửa chữa ghi trên phiếu bảo hành.",
  },
  {
    group: "Thay pin, bàn phím (Laptop & MacBook)",
    duration: "6 – 12 tháng",
    detail: "Đổi mới 1-1 trong suốt thời hạn bảo hành nếu phát sinh lỗi kỹ thuật từ nhà sản xuất.",
  },
  {
    group: "Thay màn hình Laptop, sửa bản lề / gia cố vỏ",
    duration: "3 – 12 tháng",
    detail: "Áp dụng theo từng dòng màn hình hoặc tình trạng khung vỏ ghi cụ thể trên phiếu.",
  },
  {
    group: "Thay màn hình & ép cáp màn hình MacBook",
    duration: "6 – 12 tháng",
    detail: "Bảo đảm hiển thị và tín hiệu cáp màn hình ổn định sau khi thay thế hoặc ép cáp.",
  },
  {
    group: "Nâng cấp RAM / ổ cứng SSD (Laptop & PC)",
    duration: "1 – 36 tháng",
    detail: "Từ 1 – 36 tháng tùy linh kiện mới chính hãng (36 tháng đổi 1-1) hoặc linh kiện tháo máy.",
  },
  {
    group: "Cài Windows / macOS, phần mềm & vệ sinh máy",
    duration: "Hỗ trợ 1 tuần",
    detail: "Hỗ trợ kiểm tra, tinh chỉnh lại miễn phí trong vòng 7 ngày kể từ ngày bàn giao.",
  },
];

const EXCLUSIONS = [
  "Thiết bị bị vô nước, đổ chất lỏng, ẩm mốc hoặc oxy hóa bo mạch sau khi bàn giao.",
  "Thiết bị bị rơi vỡ, va đập mạnh, cấn móp vỏ, nứt bể màn hình do tác động vật lý.",
  "Hư hỏng, cháy nổ linh kiện do nguồn điện không ổn định, sét đánh hoặc sử dụng bộ sạc không đúng chuẩn.",
  "Tem bảo hành bị rách, tẩy xóa, mờ không còn nhận diện được thông tin hoặc bị mất tem.",
  "Thiết bị có dấu hiệu khách hàng tự ý tháo mở hoặc đã mang đến đơn vị khác can thiệp sửa chữa trước khi gửi bảo hành.",
];

export default function ChinhSachBaoHanhPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: `${SITE.domain}/` },
      { "@type": "ListItem", position: 2, name: "Chính sách bảo hành & đổi trả", item: PAGE_URL },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <section className="border-b border-border-subtle bg-surface-muted">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-1.5 text-xs text-ink-muted"
          >
            <Link href="/" className="hover:text-brand-red">
              Trang chủ
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-medium text-ink">Chính sách bảo hành &amp; đổi trả</span>
          </nav>

          <h1 className="text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl">
            Chính Sách Bảo Hành &amp; Đổi Trả Tại Conic Computer
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            Mọi dịch vụ sửa chữa và thay thế linh kiện tại Conic Computer đều được dán tem, ghi rõ
            thời hạn trên phiếu bảo hành và áp dụng chính sách đổi mới 1-1 minh bạch.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-12 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {/* 1. Thời hạn bảo hành chuẩn */}
        <section>
          <h2 className="text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl">
            1. Thời hạn bảo hành chuẩn theo từng hạng mục
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Thời hạn bảo hành cụ thể của từng dòng máy và mã linh kiện được ghi rõ trực tiếp trên
            phiếu bàn giao khi khách nhận máy:
          </p>

          <div
            tabIndex={0}
            role="region"
            aria-label="Bảng thời hạn bảo hành theo nhóm dịch vụ"
            className="mt-5 overflow-x-auto rounded-2xl border border-border-subtle bg-surface"
          >
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle bg-surface-muted text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-3.5">Nhóm dịch vụ / Linh kiện</th>
                  <th className="px-5 py-3.5">Thời hạn bảo hành</th>
                  <th className="px-5 py-3.5">Quyền lợi áp dụng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {WARRANTY_TIERS.map((row) => (
                  <tr key={row.group} className="hover:bg-surface-muted/50">
                    <td className="px-5 py-4 font-semibold text-ink">{row.group}</td>
                    <td className="px-5 py-4 font-bold text-brand-red whitespace-nowrap tabular-nums">
                      {row.duration}
                    </td>
                    <td className="px-5 py-4 text-ink-muted">{row.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 2. Điều kiện đổi mới 1-1 & thời gian xử lý */}
        <section className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-border-subtle bg-surface p-6">
            <RefreshCw className="h-6 w-6 text-brand-red" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-ink">
              2. Chính sách đổi mới 1-1 suốt thời hạn bảo hành
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Các linh kiện thay thế mới (pin, bàn phím, màn hình, RAM, SSD) nếu phát sinh lỗi kỹ
              thuật từ nhà sản xuất sẽ được <strong>đổi mới 1-1 trong suốt thời hạn bảo hành</strong>{" "}
              mà không tính thêm chi phí sửa chữa.
            </p>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-surface p-6">
            <Clock className="h-6 w-6 text-brand-red" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-ink">
              3. Thời gian xử lý bảo hành nhanh chóng
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Thời gian kiểm tra và hoàn tất bảo hành từ <strong>1 – 3 ngày làm việc</strong> kể từ
              lúc tiếp nhận máy. Đối với linh kiện đang có sẵn tại cửa hàng, kỹ thuật viên ưu tiên
              kiểm tra và xử lý sớm nhất để không gián đoạn công việc của khách hàng.
            </p>
          </div>
        </section>

        {/* 3. Trường hợp từ chối bảo hành */}
        <section className="rounded-2xl border border-red-200/80 bg-red-50/40 p-6 sm:p-7">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-brand-red" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold text-ink sm:text-xl">
                4. Các trường hợp từ chối bảo hành
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">
                Conic Computer xin phép từ chối bảo hành miễn phí (và hỗ trợ kiểm tra báo giá sửa
                ưu đãi) đối với các trường hợp sau:
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-2.5 pl-1 text-sm leading-relaxed text-ink">
            {EXCLUSIONS.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-red" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 4. Hình thức tiếp nhận bảo hành */}
        <section>
          <h2 className="text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl">
            5. Hình thức tiếp nhận bảo hành
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-border-subtle bg-surface-muted/70 p-6">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-5 w-5 shrink-0 text-brand-red" aria-hidden="true" />
                <h3 className="text-base font-bold text-ink">Bảo hành trực tiếp tại cửa hàng</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                Quý khách mang máy cùng tem/phiếu bảo hành đến trực tiếp cửa hàng để kỹ thuật viên
                kiểm tra ngay:
              </p>
              <p className="mt-2 text-sm font-semibold text-ink">{SITE.address}</p>
              <p className="mt-1 text-xs text-ink-muted">Giờ mở cửa: {SITE.workingHours}</p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-surface-muted/70 p-6">
              <div className="flex items-center gap-2.5">
                <Truck className="h-5 w-5 shrink-0 text-brand-red" aria-hidden="true" />
                <h3 className="text-base font-bold text-ink">Hỗ trợ nhận bảo hành tận nơi</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                Với khách hàng bận rộn hoặc ở khu vực quanh KDC Conic, Xã Bình Hưng (Bình Chánh cũ)
                và TP.HCM, Conic Computer <strong>có hỗ trợ nhận máy bảo hành tận nơi</strong>. Chỉ
                cần gọi Hotline hoặc nhắn Zalo chụp ảnh tem bảo hành để sắp xếp lịch nhận máy.
              </p>
            </div>
          </div>
        </section>

        {/* Quick Support CTA */}
        <section className="rounded-2xl bg-brand-navy p-6 text-white sm:p-8">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-brand-red" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-bold text-white">Cần tra cứu hoặc gửi bảo hành ngay?</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Liên hệ trực tiếp Hotline hoặc nhắn Zalo gửi ảnh tem máy, kỹ thuật viên Conic
                Computer sẽ kiểm tra hồ sơ bảo hành và hỗ trợ anh/chị ngay lập tức.
              </p>
            </div>
          </div>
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
              Nhắn Zalo hỗ trợ bảo hành
            </a>
            <Link
              href="/lien-he/"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-navy-light"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Xem bản đồ cửa hàng
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
