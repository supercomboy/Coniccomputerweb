import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServiceBySlug } from "@/data/services";
import { getServicePricingBySlug } from "@/lib/pricing";
import { buildServiceMetadata } from "@/lib/service-metadata";
import { ServicePageTemplate } from "@/components/ServicePageTemplate";

export const revalidate = 60;

const SLUG = "nang-cap-may-tinh";
const service = getServiceBySlug(SLUG);

export const metadata: Metadata = buildServiceMetadata(service, SLUG);

export default async function NangCapMayTinhPage() {
  if (!service) notFound();
  const pricing = await getServicePricingBySlug(SLUG);
  return <ServicePageTemplate service={service} pricing={pricing} />;
}
