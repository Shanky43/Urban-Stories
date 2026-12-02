/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { imageUrl } from "@/lib/sanity/image";
import { SiteHeaderNav } from "@/components/cms/site-header-nav";

const existingFooterRoutes = new Set(["/", "/about", "/contact", "/search", "/contributor/editor", "/contributor/dashboard", "/admin"]);
function routeExists(path: string) { return existingFooterRoutes.has(path) || path.startsWith("/article/") || path.startsWith("/category/") || path.startsWith("/pages/") || path.startsWith("/articles/") || path.startsWith("/author/"); }
function navigationHref(item: any) {
  if (item?.kind === "external") return item.url || "";
  if (item?.kind === "article") return item.article?.slug ? "/article/" + item.article.slug : "";
  if (item?.kind === "category") return item.category?.slug ? "/category/" + item.category.slug : "";
  if (item?.kind === "page") return item.page?.slug ? "/pages/" + item.page.slug : "";
  return item?.path || "";
}
export function SiteHeader(props: { settings: any; navigation: any }) {
  void props;
  return <SiteHeaderNav />;
}
export function SiteFooter({ settings, footer, showContributorCta = true }: { settings: any; footer: any; showContributorCta?: boolean }) {
  const contributorImage = imageUrl(footer?.contributorCtaImage, 1800);
  const exploreImage = imageUrl(footer?.exploreCardImage, 900);
  const groups = (footer?.groups || []).map((group: any) => ({
    title: group?.title,
    links: (group?.links || []).filter((item: any) => item?.visible !== false)
      .map((item: any) => ({ label: item.label, href: navigationHref(item), external: item.kind === "external" }))
      .filter((item: any) => item.label && item.href && (item.external || routeExists(item.href))),
  })).filter((group: any) => group.title && group.links.length);
  const fallbackLinks = [
    { label: "Our Story", href: "/about" }, { label: "Categories", href: "/categories" },
    { label: "Write for Us", href: "/contributor/editor" }, { label: "Authors", href: "/authors" },
  ];
  const exploreGroup = groups.find((group: any) => /explore/i.test(group.title)) || { title: "Explore", links: fallbackLinks };
  const resourcesGroup = groups.find((group: any) => /resource|legal|policy/i.test(group.title)) || { title: "Resources", links: [
    { label: "Help & Support", href: "/contact" }, { label: "Editorial Policy", href: "/editorial-policy" },
    { label: "Privacy Policy", href: "/privacy-policy" }, { label: "Terms of Service", href: "/terms" },
  ] };
  const socialLinks = footer?.socialLinks?.length ? footer.socialLinks : settings?.socialLinks || [];
  const logo = imageUrl(footer?.logo || settings?.logo, 520);
  const description = footer?.description || settings?.description || "A home for ideas, perspectives and stories on people, places, culture, technology and everything in between.";
  const email = settings?.contactEmail || footer?.contactEmail || "hello@urbanstories.in";
  const location = footer?.location || settings?.location || settings?.address || "Mumbai, India";
  const displayedSocialLinks = socialLinks.length ? socialLinks : [
    { label: "X" }, { label: "Instagram" }, { label: "YouTube" }, { label: "LinkedIn" },
  ];
  const bottomLinks = [
    { label: "About", href: "/about" }, { label: "Contact", href: "/contact" }, { label: "Blog", href: "/blogs" },
  ];
  return <>
    {showContributorCta && <section className="contributor-cta" aria-labelledby="contributor-cta-title"
      style={contributorImage ? { backgroundImage: "linear-gradient(90deg,rgba(7,20,37,.96) 0%,rgba(7,20,37,.84) 40%,rgba(7,20,37,.12) 100%),url(" + contributorImage + ")" } : undefined}>
      <div className="blog-container contributor-cta-inner">
        <div className="contributor-cta-copy">
          <span className="contributor-cta-eyebrow">WRITE FOR URBAN STORIES</span>
          <h2 id="contributor-cta-title">Have a <span>story</span> worth sharing?</h2>
          <p>Join the Urban Stories contributor community and share your ideas, experiences and perspectives with a curious audience.</p>
          <Link href="/contributor/editor" className="contributor-cta-button">Become a Contributor <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>}
    <footer className="site-footer">
      <div className="blog-container site-footer-main">
        <div className="site-footer-brand">
          <Link href="/" className="footer-brand-logo" aria-label="Urban Stories – Go to homepage">
            {logo ? <img src={logo} alt={settings?.siteName || "Urban Stories"} /> : <span className="footer-brand-wordmark">Urban <b>Stories</b></span>}
          </Link>
          <p className="footer-tagline">Stories Beyond Boundaries.</p>
          <p>{description}</p>
          {socialLinks.length > 0 && <div className="footer-social-links" aria-label="Social media">
            {socialLinks.map((item: any) => <a key={item.label} href={item.url} target="_blank" rel="noreferrer" aria-label={item.label} title={item.label}>
              <span aria-hidden="true">{/instagram/i.test(item.label) ? "◎" : /youtube/i.test(item.label) ? "▶" : /linkedin/i.test(item.label) ? "in" : /twitter|x\.com/i.test(item.label) ? "𝕏" : item.label?.slice(0, 1)}</span>
            </a>)}
          </div>}
        </div>
        <div className="site-footer-link-groups">
          <nav className="site-footer-link-group" aria-label="Explore">
            <h3>Explore</h3>
            {exploreGroup.links.map((item: any) => item.external
              ? <a key={item.label} href={item.href} target="_blank" rel="noreferrer">{item.label}</a>
              : <Link key={item.label} href={item.href}>{item.label}</Link>)}
          </nav>
          <nav className="site-footer-link-group" aria-label="Resources">
            <h3>Resources</h3>
            {resourcesGroup.links.map((item: any) => item.external
              ? <a key={item.label} href={item.href} target="_blank" rel="noreferrer">{item.label}</a>
              : <Link key={item.label} href={item.href}>{item.label}</Link>)}
          </nav>
          <div className="site-footer-link-group site-footer-connect">
            <h3>Connect</h3>
            {email && <a href={"mailto:" + email}><span aria-hidden="true">✉</span>{email}</a>}
            {location && <p><span aria-hidden="true">⌖</span>{location}</p>}
          </div>
        </div>
        <aside className="site-footer-note" style={exploreImage ? { backgroundImage: "linear-gradient(180deg,rgba(18,42,70,.5),rgba(8,26,48,.94)),url(" + exploreImage + ")" } : undefined}>
          <span className="footer-note-mark" aria-hidden="true">▤</span>
          <h3>Explore Stories</h3>
          <p>Discover ideas, people and places that move us.</p>
          <Link href="/blogs">Read Blogs <span aria-hidden="true">→</span></Link>
        </aside>
      </div>
      <div className="blog-container site-footer-bottom">
        <span>{footer?.copyrightText || settings?.copyrightText || "© 2026 Urban Stories. All rights reserved."}</span>
        <nav className="footer-legal-links" aria-label="Footer links">
          {bottomLinks.map((item) => <Link key={item.label} href={item.href}>{item.label}</Link>)}
        </nav>
        <a className="footer-back-top" href="#"><span aria-hidden="true">↑</span>Back to top</a>
      </div>
    </footer>
  </>;
}
