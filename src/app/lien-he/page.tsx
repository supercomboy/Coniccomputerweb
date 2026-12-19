import type { Metadata } from "next";
import Link from "next/link";
import {
  ChevronRight,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Truck,
} from "lucide-react";
import { SITE } from "@/data/site";
import { GoogleMapEmbed } from "@/components/GoogleMapEmbed";

const CONTACT_TITLE = "Liên Hệ & Chỉ Đường Conic Computer | Block G15 KDC Conic 13B";
const CONTACT_DESC =
  "Địa chỉ Conic Computer: Block G15, Chung cư Conic, KDC Conic 13B, Nguyễn Văn Linh, Xã Bình Hưng (Bình Chánh cũ). Mở cửa 08:00–20:00 cả tuần. Gọi hoặc nhắn Zalo 0973.535.854.";
const PAGE_URL = `${SITE.domain}/lien-he/`;

export const metadata: Metadata = {
  title: CONTACT_TITLE,
  description: CONTACT_DESC,
  alternates: { canonical: "/lien-he/" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: PAGE_URL,
    siteName: SITE.name,
    title: CONTACT_TITLE,
    description: CONTACT_DESC,
    images: [
      {
        url: "/images/services/sua-laptop-ve-sinh-mx4.webp",
        width: 1024,
        height: 768,
        alt: "Thông tin liên hệ và chỉ đường đến Conic Computer tại Block G15 KDC Conic 13B",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: CONTACT_TITLE,
    description: CONTACT_DESC,
  },
};

const DIRECTIONS_GUIDE = [
  {
    from: "Từ hướng Quận 7 / Phú Mỹ Hưng (đường Nguyễn Văn Linh)",
    steps:
      "Đi thẳng đại lộ Nguyễn Văn Linh hướng về Quốc lộ 50 / Bình Chánh. Qua nút giao Phạm Hùng – Nguyễn Văn Linh khoảng 1,5 km, nhìn bên tay phải rẽ vào cổng KDC Conic 13B, đi thẳng vào khu Chung cư Conic tới Block G15.",
  },
  {
    from: "Từ hướng Quận 8 / Quốc lộ 50 / Bình Chánh",
    steps:
      "Di chuyển theo Quốc lộ 50 rẽ vào đại lộ Nguyễn Văn Linh hướng về Quận 7. Chạy qua đoạn giao Trịnh Quang Nghị – Nguyễn Văn Linh rồi quay đầu sang cổng KDC Conic 13B, chạy vào Block G15 (có chỗ đậu xe máy và ô tô ngay trước block).",
  },
  {
    from: "Hỗ trợ sửa tận nơi & gửi bảo hành",
    steps:
      "Nếu không tiện mang máy trực tiếp, tiệm có hỗ trợ kỹ thuật viên đến tận nơi tại Bình Chánh, Quận 7 và Quận 8 (phí đi lại 50.000đ). Gọi hoặc nhắn Zalo 0973.535.854 trước khi đến để kỹ thuật viên kiểm tra sẵn linh kiện.",
  },
];

export default function LienHePage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: `${SITE.domain}/` },
      { "@type": "ListItem", position: 2, name: "Liên hệ", item: PAGE_URL },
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
            <span className="font-medium text-ink">Liên hệ</span>
          </nav>

          <div className="max-w-3xl">
            <h1 className="text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl">
              Liên Hệ &amp; Chỉ Đường Conic Computer — Block G15, KDC Conic 13B
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              Không cần điền biểu mẫu chờ đợi. Anh/chị chỉ cần gọi trực tiếp hoặc nhắn Zalo{" "}
              <strong className="tabular-nums text-ink">{SITE.phoneDisplay}</strong> kèm tên máy và
              tình trạng lỗi để kỹ thuật viên tư vấn, báo giá và kiểm tra sẵn linh kiện trước khi
              ghé cửa hàng.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {/* Primary Direct Action Cards */}
        <div className="grid gap-6 md:grid-cols-2">
          <a
            href={SITE.phoneHref}
            className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-7 transition-[border-color,box-shadow] duration-150 hover:border-brand-red hover:shadow-lg hover:shadow-red-900/5"
          >
            <div className="flex items-start gap-4">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-red text-white">
                <Phone className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-ink group-hover:text-brand-red">
                  Gọi Hotline trực tiếp
                </h2>
                <p className="mt-1 text-2xl font-bold text-brand-red tabular-nums">
                  {SITE.phoneDisplay}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Hỗ trợ tư vấn kỹ thuật nhanh, báo giá trước khi sửa và hướng dẫn xử lý sự cố khẩn
                  cấp (máy vô nước, sập nguồn) trong khung giờ {SITE.workingHours}.
                </p>
              </div>
            </div>
            <div className="mt-6 text-sm font-semibold text-brand-red">
              Bấm để gọi ngay →
            </div>
          </a>

          <a
            href={SITE.zaloHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-7 transition-[border-color,box-shadow] duration-150 hover:border-[#0068FF] hover:shadow-lg hover:shadow-blue-900/5"
          >
            <div className="flex items-start gap-4">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0068FF] text-white">
                <MessageCircle className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-ink group-hover:text-[#0068FF]">
                  Nhắn tin Zalo tư vấn &amp; gửi ảnh lỗi
                </h2>
                <p className="mt-1 text-2xl font-bold text-[#0068FF] tabular-nums">
                  Zalo: {SITE.phoneDisplay}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Gửi ảnh chụp tem model máy hoặc tình trạng màn hình qua Zalo để kỹ thuật viên kiểm
                  tra linh kiện có sẵn và báo giá chính xác.
                </p>
              </div>
            </div>
            <div className="mt-6 text-sm font-semibold text-[#0068FF]">
              Mở khung chat Zalo ngay →
            </div>
          </a>
        </div>

        {/* Store Information + Working Google Maps */}
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-6 rounded-2xl border border-border-subtle bg-surface-muted p-7 lg:col-span-5">
            <h2 className="text-xl font-bold text-ink">Thông tin cửa hàng</h2>

            <ul role="list" className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-red" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">Địa chỉ chính xác</p>
                  <p className="mt-0.5 leading-relaxed text-ink-muted">{SITE.address}</p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-red" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">Giờ làm việc</p>
                  <p className="mt-0.5 text-ink-muted tabular-nums">{SITE.workingHours}</p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-brand-red" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">Khu vực nhận sửa tại nhà</p>
                  <p className="mt-0.5 leading-relaxed text-ink-muted">
                    Bình Chánh, Quận 7, Quận 8 (phí đi lại{" "}
                    <span className="font-semibold text-ink tabular-nums">50.000đ</span>).
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand-red" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-ink">Email hỗ trợ</p>
                  <p className="mt-0.5">
                    <a href={SITE.emailHref} className="text-ink-muted hover:text-brand-red">
                      {SITE.email}
                    </a>
                  </p>
                </div>
              </li>
            </ul>

            <div className="border-t border-border-subtle pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Chỉ đường &amp; kênh kết nối
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <a
                  href={SITE.mapDirectHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-brand-navy px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-navy-light"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                  Mở chỉ đường Google Maps
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href={SITE.facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-brand-navy"
                >
                  Facebook Fanpage
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href={SITE.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-brand-navy"
                >
                  WhatsApp
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <GoogleMapEmbed heightClass="h-[400px] sm:h-[460px]" />
          </div>
        </div>

        {/* Practical Directions Guide */}
        <div className="mt-12 rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
          <div className="max-w-2xl">
            <h2 className="text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl">
              Hướng dẫn đường đi thực tế vào Block G15, KDC Conic 13B
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Cửa hàng nằm ngay mặt tiền Block G15 trong khu dân cư Conic 13B (đại lộ Nguyễn Văn
              Linh, Xã Bình Hưng), thuận tiện dừng xe gửi máy trực tiếp.
            </p>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {DIRECTIONS_GUIDE.map((item) => (
              <div
                key={item.from}
                className="rounded-xl border border-border-subtle bg-surface-muted/70 p-5"
              >
                <h3 className="text-sm font-bold text-ink">{item.from}</h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">{item.steps}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-border-subtle pt-5 text-xs text-ink-muted">
            <span>Cần tham khảo trước khi ghé cửa hàng?</span>
            <Link href="/" className="font-semibold text-brand-red hover:underline">
              Xem bảng giá dịch vụ
            </Link>
            <span aria-hidden="true">•</span>
            <Link
              href="/chinh-sach-bao-hanh/"
              className="font-semibold text-brand-red hover:underline"
            >
              Chính sách bảo hành &amp; đổi trả
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
