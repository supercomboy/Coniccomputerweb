import { SITE } from "@/data/site";

export function LocalBusinessJsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE.domain}/#website`,
        url: `${SITE.domain}/`,
        name: SITE.name,
        alternateName: ["Conic Computer Bình Chánh", "coniccomputer.vn"],
        inLanguage: "vi-VN",
        publisher: { "@id": `${SITE.domain}/#localbusiness` },
      },
      {
        "@type": "ComputerRepair",
        "@id": `${SITE.domain}/#localbusiness`,
        name: SITE.name,
        url: `${SITE.domain}/`,
        logo: `${SITE.domain}${SITE.logoPng}`,
        image: `${SITE.domain}/images/services/sua-laptop-ve-sinh-mx4.webp`,
        description: SITE.description,
        telephone: SITE.phoneRaw,
        email: SITE.email,
        priceRange: "$$",
        address: {
          "@type": "PostalAddress",
          streetAddress:
            "Block G15, Chung cư Conic, KDC Conic 13B, Nguyễn Văn Linh, Xã Bình Hưng (Phong Phú, Bình Chánh cũ)",
          addressLocality: "Xã Bình Hưng, TP.HCM",
          addressRegion: "TP.HCM",
          addressCountry: "VN",
        },
        areaServed: [
          "KDC Conic 13B",
          "Xã Bình Hưng",
          "Phong Phú",
          "Bình Chánh",
          "Nam Sài Gòn",
          "TP.HCM",
        ],
        geo: {
          "@type": "GeoCoordinates",
          latitude: SITE.geo.latitude,
          longitude: SITE.geo.longitude,
        },
        hasMap: SITE.mapDirectHref,
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday",
            ],
            opens: "08:00",
            closes: "20:00",
          },
        ],
        sameAs: [SITE.facebookHref],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
