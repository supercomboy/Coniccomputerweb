"use client";

import { useEffect } from "react";
import Script from "next/script";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() || "";

export function GoogleAnalytics() {
  useEffect(() => {
    if (!GA_ID) return;

    const handleClick = (event: MouseEvent) => {
      if (window.location.pathname.startsWith("/admin")) return;
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href") || "";
      if (!href || typeof window.gtag !== "function") return;

      const pagePath = window.location.pathname;
      const label = (anchor.textContent || "").trim().slice(0, 80);

      if (href.startsWith("tel:")) {
        window.gtag("event", "click_phone", {
          event_category: "contact",
          event_label: label || "Gọi Hotline",
          link_url: href,
          page_path: pagePath,
        });
      } else if (href.includes("zalo.me")) {
        window.gtag("event", "click_zalo", {
          event_category: "contact",
          event_label: label || "Chat Zalo",
          link_url: href,
          page_path: pagePath,
        });
      } else if (href.includes("maps.app.goo.gl") || href.includes("google.com/maps")) {
        window.gtag("event", "click_directions", {
          event_category: "contact",
          event_label: label || "Chỉ đường Google Maps",
          link_url: href,
          page_path: pagePath,
        });
      } else if (href.includes("facebook.com")) {
        window.gtag("event", "click_facebook", {
          event_category: "social",
          event_label: label || "Facebook",
          link_url: href,
          page_path: pagePath,
        });
      }
    };

    document.addEventListener("click", handleClick, { passive: true });
    return () => document.removeEventListener("click", handleClick);
  }, []);

  if (!GA_ID) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="conic-ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${GA_ID}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}
