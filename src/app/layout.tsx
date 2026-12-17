import type { Metadata } from "next";
import { Be_Vietnam_Pro, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/SiteChrome";
import { LocalBusinessJsonLd } from "@/components/JsonLd";
import { GoogleAnalytics } from "@/components/Analytics";
import { SITE } from "@/data/site";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-body",
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700", "800"],
  display: "swap",
  variable: "--font-heading",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.domain),
  title: {
    default: "Sửa Máy Tính Bình Chánh: Laptop, PC, MacBook | Conic Computer",
    template: "%s",
  },
  description: SITE.description,
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: `${SITE.domain}/`,
    siteName: SITE.name,
    title: "Sửa Máy Tính Bình Chánh: Laptop, PC, MacBook | Conic Computer",
    description: SITE.description,
    images: [
      {
        url: "/images/services/sua-laptop-ve-sinh-mx4.webp",
        width: 1024,
        height: 768,
        alt: "Conic Computer - Trung tâm sửa chữa máy tính, Laptop, MacBook và PC tại Bình Chánh, TP.HCM",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sửa Máy Tính Bình Chánh: Laptop, PC, MacBook | Conic Computer",
    description: SITE.description,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${plusJakartaSans.variable} ${beVietnamPro.variable}`}>
      <body className="flex min-h-screen flex-col bg-surface text-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:min-w-11 focus:items-center focus:rounded-lg focus:bg-brand-navy focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
        >
          Chuyển đến nội dung chính
        </a>
        <LocalBusinessJsonLd />
        <GoogleAnalytics />
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
