import type { Metadata } from "next";
import type { ServiceData } from "@/data/services";
import { SITE } from "@/data/site";

export function buildServiceMetadata(service: ServiceData | undefined, slug: string): Metadata {
  if (!service) return {};
  const url = `${SITE.domain}/${slug}/`;
  const image = service.heroImage || "/images/services/sua-laptop-ve-sinh-mx4.webp";

  return {
    title: service.seoTitle,
    description: service.seoDescription,
    alternates: { canonical: `/${slug}/` },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url,
      siteName: SITE.name,
      title: service.seoTitle,
      description: service.seoDescription,
      images: [
        {
          url: image,
          width: 1024,
          height: 768,
          alt: service.heroImageAlt || service.h1,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: service.seoTitle,
      description: service.seoDescription,
      images: [image],
    },
  };
}
