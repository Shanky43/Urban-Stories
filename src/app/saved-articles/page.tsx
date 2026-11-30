import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClerkSupabaseClient, requireClerkUser } from "@/lib/supabase/server";
import { sanityClient } from "@/lib/sanity/client";
import { ArticleCard } from "@/components/cms/article-card";
import { SiteFooter, SiteHeader } from "@/components/cms/site-chrome";
import { SITE_QUERY, NAV_QUERY, FOOTER_QUERY } from "@/lib/sanity/queries";
import type { Article, SiteSettings } from "@/lib/sanity/types";

export const metadata: Metadata = { title: "Saved Articles | Urban Stories", description: "Your saved stories on Urban Stories." };

export default async function SavedArticlesPage() {
  let userId: string;
  try {
    userId = await requireClerkUser();
  } catch {
    redirect("/sign-in?redirect_url=%2Fsaved-articles");
  }

  const [settings, navigation, footer, supabase] = await Promise.all([
    sanityClient.fetch<SiteSettings | null>(SITE_QUERY),
    sanityClient.fetch<Record<string, unknown>>(NAV_QUERY),
    sanityClient.fetch<Record<string, unknown>>(FOOTER_QUERY),
    createClerkSupabaseClient(),
  ]);

  const { data: bookmarks, error } = await supabase
    .from("article_bookmarks")
    .select("article_sanity_id, created_at")
    .eq("clerk_user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error("Unable to load your saved articles.");
  const ids = (bookmarks || []).map((item) => item.article_sanity_id);
  const articles = ids.length
    ? await sanityClient.fetch<Article[]>(
        `*[_id in $ids && _type == "article"] | order(_updatedAt desc) { _id, title, excerpt, "slug": slug.current, "publishedAt": publishedAt, readingTime, featuredImage{..., asset->}, category->{name, "slug": slug.current}, author->{name, "slug": slug.current} }`,
        { ids },
      )
    : [];
  const byId = new Map(articles.map((article) => [article._id, article]));
  const orderedArticles = ids.map((id) => byId.get(id)).filter(Boolean) as Article[];

  if (!settings) return <main className="cms-detail-page"><p>Site settings are unavailable.</p></main>;
  return (
    <main className="cms-detail-page">
      <SiteHeader settings={settings} navigation={navigation} />
      <section className="blog-container saved-articles-page">
        <p className="cms-category-label">YOUR READING LIST</p>
        <h1>Saved Articles</h1>
        <p>Stories you have bookmarked to read later.</p>
        {orderedArticles.length ? (
          <div className="cms-article-grid">{orderedArticles.map((article) => <ArticleCard key={article._id} article={article} />)}</div>
        ) : (
          <div className="saved-articles-empty">
            <h2>No saved stories yet</h2>
            <p>Bookmark an article and it will appear here.</p>
            <Link href="/blogs">Explore articles</Link>
          </div>
        )}
      </section>
      <SiteFooter settings={settings} footer={footer} />
    </main>
  );
}
