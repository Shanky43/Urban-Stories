import type { Metadata } from "next";
export const instant = false;
import Link from "next/link";
import { notFound } from "next/navigation";
import { sanityFetch } from "@/lib/sanity/client";
import { ARTICLE_QUERY } from "@/lib/sanity/queries";
import { imageUrl } from "@/lib/sanity/image";
import { PortableContent } from "@/components/cms/portable-content";
import { ArticleCard } from "@/components/cms/article-card";
import { SiteFooter, SiteHeader } from "@/components/cms/site-chrome";
import { SITE_QUERY, NAV_QUERY, FOOTER_QUERY } from "@/lib/sanity/queries";
import type { Article, SiteSettings } from "@/lib/sanity/types";
import { ArticleEngagement } from "@/components/cms/article-engagement";
import { ArticleComments } from "@/components/cms/article-comments";
import { ArticleSectionRenderer } from "@/components/cms/article-section-renderer";
import { NewsletterSection, type NewsletterContent } from "@/components/cms/newsletter-section";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await sanityFetch<Article>({
    query: ARTICLE_QUERY,
    params: { slug },
    tags: ["article:" + slug],
  });
  if (!article) return { title: "Article not found" };
  return {
    title: article.seo?.title || article.title,
    description: article.seo?.description || article.excerpt,
    robots: article.seo?.noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "article",
      title: article.seo?.title || article.title,
      description: article.seo?.description || article.excerpt,
      images: [
        article.seo?.socialImage?.asset?.url ||
          article.featuredImage?.asset?.url ||
          "",
      ].filter(Boolean),
    },
  };
}
export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, settings, navigation, footer] = await Promise.all([
    sanityFetch<Article>({
      query: ARTICLE_QUERY,
      params: { slug },
      tags: ["article:" + slug],
    }),
    sanityFetch<SiteSettings>({ query: SITE_QUERY }),
    sanityFetch<Record<string, unknown>>({ query: NAV_QUERY }),
    sanityFetch<Record<string, unknown>>({ query: FOOTER_QUERY }),
  ]);
  if (!article || !settings) notFound();
  return (
    <main className="cms-detail-page">
      <SiteHeader settings={settings} navigation={navigation} />
      <article className="cms-detail blog-container">
        <nav className="cms-breadcrumb">
          <Link href="/">Home</Link> /{" "}
          {article.category && (
            <Link href={"/category/" + article.category.slug}>
              {article.category.name}
            </Link>
          )}
        </nav>
        <header>
          <div className="cms-category-label">{article.category?.name}</div>
          <h1>{article.title}</h1>
          <p>{article.excerpt}</p>
          <div className="cms-byline">
            {article.author && (
              <Link href={"/author/" + article.author.slug}>
                {article.author.name}
              </Link>
            )}
            {article.publishedAt && (
              <time>{new Date(article.publishedAt).toLocaleDateString()}</time>
            )}
            {article.readingTime && <span>{article.readingTime} min read</span>}
          </div>
        </header>
        {article.featuredImage && (
          <figure className="cms-detail-image">
            <img
              src={imageUrl(article.featuredImage, 1800)}
              alt={article.featuredImage.alt || article.title}
            />
            {article.featuredImage.caption && (
              <figcaption>{article.featuredImage.caption}</figcaption>
            )}
          </figure>
        )}
        <ArticleEngagement
          articleId={article._id}
          title={article.title}
          url={`${process.env.NEXT_PUBLIC_SITE_URL || ""}/article/${slug}`}
          listenText={`${article.title}. ${article.excerpt || ""}. ${(article.body || []).map((block) => ((block as { children?: { text?: string }[] }).children || []).map((child) => child.text || "").join(" ")).join(" ")}`}
        />
        <div className="cms-detail-body">
          <PortableContent value={article.body || []} />
        </div>
        <ArticleSectionRenderer sections={article.sections} articleSlug={slug} />
        <ArticleComments articleId={article._id} />
        {article.author && (
          <aside className="cms-author-box">
            <h3>{article.author.name}</h3>
            <p>{article.author.biography}</p>
            <Link href={"/author/" + article.author.slug}>
              More stories by this author →
            </Link>
          </aside>
        )}
        {article.related && article.related.length > 0 && (
          <section className="cms-related">
            <h2>{settings.uiLabels?.relatedStories}</h2>
            <div className="cms-article-grid">
              {article.related.map((item) => (
                <ArticleCard key={item._id} article={item} />
              ))}
            </div>
          </section>
        )}
      </article>
      <NewsletterSection content={footer?.newsletter as NewsletterContent | undefined} articleSlug={slug} />
      <SiteFooter settings={settings} footer={footer} />
    </main>
  );
}
