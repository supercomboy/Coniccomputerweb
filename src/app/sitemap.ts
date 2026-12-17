import type { MetadataRoute } from "next";
import { SITE } from "@/data/site";
import { SERVICES } from "@/data/services";
import { getAllPosts } from "@/lib/posts";

const UPDATED_MAIN = new Date("2026-12-17T00:00:00+07:00");
const UPDATED_DEVICE_TEST = new Date("2026-12-12T00:00:00+07:00");
const UPDATED_STATIC = new Date("2026-12-09T00:00:00+07:00");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts();
  const latestPostDate =
    posts.length > 0 ? new Date(posts[0].updatedAt || posts[0].date) : UPDATED_MAIN;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE.domain}/`, lastModified: UPDATED_MAIN, changeFrequency: "weekly", priority: 1.0 },
    {
      url: `${SITE.domain}/ve-chung-toi/`,
      lastModified: UPDATED_MAIN,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE.domain}/lien-he/`,
      lastModified: UPDATED_STATIC,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE.domain}/tai-nguyen/`,
      lastModified: latestPostDate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE.domain}/device-test/`,
      lastModified: UPDATED_DEVICE_TEST,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE.domain}/tuyen-dung/`,
      lastModified: UPDATED_STATIC,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE.domain}/chinh-sach-bao-hanh/`,
      lastModified: UPDATED_MAIN,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE.domain}/chinh-sach-bao-mat/`,
      lastModified: UPDATED_STATIC,
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];

  const serviceRoutes: MetadataRoute.Sitemap = SERVICES.map((s) => ({
    url: `${SITE.domain}/${s.slug}/`,
    lastModified: UPDATED_MAIN,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${SITE.domain}/${p.slug}/`,
    lastModified: new Date(p.updatedAt || p.date),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...serviceRoutes, ...postRoutes];
}
