import Image from "next/image";
import Link from "next/link";
import { NewsletterSection } from "@/components/cms/newsletter-section";
import { PublicationFollowSection } from "@/components/cms/publication-follow-section";

type Section = {
  _key: string; _type: string; enabled?: boolean; heading?: string; description?: string;
  profiles?: Array<{ _key: string; name: string; logo?: { asset?: { url?: string } }; followers?: string; metadata?: string; description?: string; followUrl?: string; followLabel?: string; visible?: boolean; displayOrder?: number }>;
  successMessage?: string;
  articles?: Array<{ _id: string; title: string; slug?: string; excerpt?: string; readingTime?: number; featuredImage?: { asset?: { url?: string }; alt?: string } }>;
  name?: string; role?: string; bio?: string; website?: string; ctaLabel?: string; photo?: { asset?: { url?: string } };
  eyebrow?: string; image?: { asset?: { url?: string } }; buttonLabel?: string; buttonUrl?: string; style?: string;
  layout?: "grid" | "masonry" | "carousel";
  images?: Array<{ _key: string; image?: { asset?: { url?: string } }; alt: string; caption?: string; description?: string }>;
};

export function ArticleSectionRenderer({ sections, articleSlug }: { sections?: Section[] | null; articleSlug: string }) {
  const safeSections = Array.isArray(sections) ? sections.filter((section): section is Section => Boolean(section)) : [];

  return <div className="article-section-stack">
    {safeSections.map((section) => {
      if (section.enabled === false) return null;
      switch (section._type) {
        case "publicationFollowSection": return <PublicationFollowSection key={section._key} section={section} />;
        case "articleNewsletterSection": return <NewsletterSection key={section._key} content={{ visible: true, successMessage: section.successMessage }} articleSlug={articleSlug} />;
        case "articleRelatedStoriesSection": {
          const stories = (section.articles || []).filter((item) => item.slug);
          if (!stories.length) return null;
          return <section className="article-dynamic-section article-related-section" key={section._key}>
            <div className="article-dynamic-section-heading"><h2>{section.heading || "Related stories"}</h2>{section.description && <p>{section.description}</p>}</div>
            <div className="article-related-grid">{stories.map((story) => <Link className="article-related-card" href={`/article/${story.slug}`} key={story._id}>
              {story.featuredImage?.asset?.url && <Image src={story.featuredImage.asset.url} alt={story.featuredImage.alt || story.title} width={640} height={360} />}
              <div><h3>{story.title}</h3>{story.excerpt && <p>{story.excerpt}</p>}{story.readingTime ? <span>{story.readingTime} min read</span> : null}</div>
            </Link>)}</div>
          </section>;
        }
        case "articleRelatedImagesSection": {
          const images = (section.images || []).filter((item) => item.image?.asset?.url);
          if (!images.length) return null;
          return <section className={"article-dynamic-section article-related-images article-related-images-" + (section.layout || "grid")} key={section._key}>
            {section.heading && <h2>{section.heading}</h2>}
            <div className="article-related-images-list">
              {images.map((item) => <figure key={item._key}>
                <Image src={item.image!.asset!.url!} alt={item.alt || ""} width={1200} height={900} />
                {item.caption && <figcaption>{item.caption}</figcaption>}
                {item.description && <p>{item.description}</p>}
              </figure>)}
            </div>
          </section>;
        }
        case "articleAuthorProfileSection": return <section className="article-dynamic-section article-author-profile" key={section._key}>
          <h2>{section.heading || "About the author"}</h2><div className="article-author-profile-content">
            {section.photo?.asset?.url && <Image src={section.photo.asset.url} alt={section.name || "Author"} width={112} height={112} />}
            <div>{section.name && <h3>{section.name}</h3>}{section.role && <p className="article-author-role">{section.role}</p>}{section.bio && <p>{section.bio}</p>}{section.website && <a href={section.website} target="_blank" rel="noreferrer">{section.ctaLabel || "Visit profile"}</a>}</div>
          </div></section>;
        case "articleCustomCtaSection": return <section className={`article-dynamic-section article-custom-cta article-custom-cta-${section.style || "centered"}`} key={section._key}>
          {section.image?.asset?.url && <Image className="article-custom-cta-image" src={section.image.asset.url} alt="" width={960} height={540} />}
          <div>{section.eyebrow && <span className="article-custom-cta-eyebrow">{section.eyebrow}</span>}<h2>{section.heading}</h2>{section.description && <p>{section.description}</p>}{section.buttonUrl && <a className="article-custom-cta-button" href={section.buttonUrl}>{section.buttonLabel || "Learn more"}</a>}</div>
        </section>;
        default: return null;
      }
    })}
  </div>;
}
