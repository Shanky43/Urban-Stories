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
export function SiteFooter({ settings, footer }: { settings: any; footer: any }) {
  const contributorImage = imageUrl(footer?.contributorCtaImage, 1800);
  const configuredLinks = (footer?.groups || []).flatMap((group: any) => group?.links || [])
    .filter((item: any) => item?.visible !== false)
    .map((item: any) => ({ label: item.label, href: navigationHref(item), external: item.kind === "external" }))
    .filter((item: any) => item.label && item.href && (item.external || routeExists(item.href)));
  const footerLinks = configuredLinks.length ? configuredLinks : [
    { label: "About", href: "/about" }, { label: "Contact", href: "/contact" }, { label: "Blog", href: "/" },
  ];
  const footerGroups = (footer?.groups || []).map((group: any) => ({
    title: group?.title,
    links: (group?.links || []).filter((item: any) => item?.visible !== false)
      .map((item: any) => ({ label: item.label, href: navigationHref(item), external: item.kind === "external" }))
      .filter((item: any) => item.label && item.href && (item.external || routeExists(item.href))),
  })).filter((group: any) => group.title && group.links.length);
  const socialLinks = footer?.socialLinks?.length ? footer.socialLinks : settings?.socialLinks || [];
  const logo = imageUrl(footer?.logo || settings?.logo, 520);
  const description = footer?.description || settings?.description || "Stories beyond boundaries. Perspectives for curious minds.";
  return <>
    <section className="contributor-cta" aria-labelledby="contributor-cta-title"
      style={contributorImage ? { backgroundImage: "linear-gradient(105deg,rgba(20,36,59,.76),rgba(20,36,59,.52)),url(" + contributorImage + ")" } : undefined}>
      <div className="blog-container contributor-cta-inner">
        <div className="contributor-cta-copy">
          <span className="contributor-cta-eyebrow">WRITE WITH US</span>
          <h2 id="contributor-cta-title">Have a story worth sharing?</h2>
          <p>Join the Urban Stories contributor community and share your perspective with curious minds everywhere.</p>
          <Link href="/contributor/editor" className="contributor-cta-button">Become a Contributor <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </section>
    <footer className="site-footer">
      <div className="blog-container site-footer-main">
        <div className="site-footer-brand">
          <Link href="/" className="footer-brand-logo" aria-label="Urban Stories – Go to homepage">
            {logo ? <img src={logo} alt={settings?.siteName || "Urban Stories"} /> : <span className="footer-brand-wordmark">Urban <b>Stories</b></span>}
          </Link>
          <p>{description}</p>
          {settings?.contactEmail && <a className="footer-contact" href={"mailto:" + settings.contactEmail}>{settings.contactEmail}</a>}
          {socialLinks.length > 0 && <div className="footer-social-links" aria-label="Social media">
            {socialLinks.map((item: any) => <a key={item.label} href={item.url} target="_blank" rel="noreferrer" aria-label={item.label} title={item.label}>{item.label}</a>)}
          </div>}
        </div>
        <div className="site-footer-link-groups">
          {(footerGroups.length ? footerGroups : [{title:"Explore",links:footerLinks}]).map((group: any) => <nav className="site-footer-link-group" key={group.title} aria-label={group.title}>
            <h3>{group.title}</h3>
            {group.links.map((item: any) => item.external
              ? <a key={item.label} href={item.href} target="_blank" rel="noreferrer">{item.label}<span aria-hidden="true">↗</span></a>
              : <Link key={item.label} href={item.href}>{item.label}</Link>)}
          </nav>)}
          <div className="site-footer-note">
            <span className="footer-note-mark">US</span>
            <h3>Stories beyond boundaries.</h3>
            <p>Ideas, people and places worth discovering.</p>
            <Link href="/blogs">Explore the latest stories <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </div>
      <div className="blog-container site-footer-bottom">
        <span>{footer?.copyrightText || settings?.copyrightText || "© 2026 Urban Stories. All rights reserved."}</span>
        <nav className="footer-legal-links" aria-label="Footer links">
          {footerLinks.map((item: any) => item.external
            ? <a key={item.label} href={item.href} target="_blank" rel="noreferrer">{item.label}</a>
            : <Link key={item.label} href={item.href}>{item.label}</Link>)}
        </nav>
        <a className="footer-back-top" href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Back to top ↑</a>
      </div>
    </footer>
  </>;
}
