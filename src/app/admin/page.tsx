import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminPostsTable, AdminPostRow } from "@/components/admin/AdminPostsTable";
import { analyzePostSeo } from "@/lib/seo-scorer";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login/");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login/");

  const { data } = await supabase
    .from("posts")
    .select("*")
    .order("updated_at", { ascending: false });

  const rawPosts = (data ?? []) as Array<Record<string, unknown>>;
  const existingRefs = rawPosts.map((p) => ({
    id: String(p.id),
    title: String(p.title ?? ""),
    slug: String(p.slug ?? ""),
    focus_keyword: String(p.focus_keyword ?? ""),
  }));

  const rows: AdminPostRow[] = rawPosts.map((p) => {
    const analysis = analyzePostSeo(
      {
        id: String(p.id),
        title: String(p.title ?? ""),
        slug: String(p.slug ?? ""),
        description: String(p.description ?? ""),
        content: String(p.content ?? ""),
        image: String(p.image ?? ""),
        focusKeyword: String(p.focus_keyword ?? ""),
        seoTitle: String(p.seo_title ?? ""),
      },
      existingRefs
    );
    return {
      id: String(p.id),
      slug: String(p.slug ?? ""),
      title: String(p.title ?? ""),
      category: String(p.category ?? "Tin tức công nghệ"),
      status: p.status === "published" ? "published" : "draft",
      published_at: String(p.published_at ?? ""),
      updated_at: String(p.updated_at ?? ""),
      seoScore: analysis.score,
    };
  });

  return (
    <>
      <AdminHeader userEmail={user.email} />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AdminPostsTable initialPosts={rows} />
      </div>
    </>
  );
}
