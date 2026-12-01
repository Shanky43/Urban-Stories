import Link from "next/link";
import type {Article,Category,FooterData,HomeData,NavigationData,SiteSettings} from "@/lib/sanity/types";
import {imageUrl} from "@/lib/sanity/image";
import {ArticleCard} from "@/components/cms/article-card";
import {SiteFooter,SiteHeader} from "@/components/cms/site-chrome";

export default function BlogHome({settings,navigation,footer,home,categories,articles,exploreArticles}:{settings:SiteSettings;navigation:NavigationData|null;footer:FooterData|null;home:HomeData|null;categories:Category[];articles:Article[];exploreArticles:Article[]}){
 const hero=home?.hero;
 const sections=(home?.sections||[]).filter(section=>section.visible!==false&&section.sectionType!=="latest");
 return <main className="blog-site">
  <SiteHeader settings={settings} navigation={navigation}/>
  {hero&&<section className="blog-hero" style={hero.backgroundImage?{backgroundImage:"linear-gradient(#1f304e99,#1f304e99),url("+imageUrl(hero.backgroundImage,1800)+")"}:undefined}>
   <div className="hero-content"><p className="hero-eyebrow">{hero.eyebrow}</p><h1>{hero.heading}</h1><p>{hero.description}</p>
    <form className="hero-search" action="/search" method="get"><input name="q" aria-label={hero.searchPlaceholder} placeholder={hero.searchPlaceholder}/><button type="submit">{hero.searchButtonLabel}</button></form>
   </div>
  </section>}
  <section className="featured-section blog-container homepage-top-stories" aria-label="Featured stories">
   <div className="cms-article-grid">{exploreArticles.slice(0,12).map(article=><ArticleCard key={article._id} article={article}/>)}</div>
   <div className="latest-stories-action"><Link href="/blogs" className="latest-stories-link">View more stories ↓</Link></div>
  </section>
  <section className="latest-editorial-list blog-container" aria-labelledby="latest-editorial-heading">
   <div className="latest-editorial-heading"><h2 id="latest-editorial-heading">Latest Stories</h2><p>Fresh perspectives from the Urban Stories community.</p></div>
   <div className="latest-editorial-items">{exploreArticles.slice(12,18).map(article=>{
    const date=article.publishedAt?new Date(article.publishedAt):null;
    const dateLabel=date&&!Number.isNaN(date.getTime())?new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric"}).format(date):"";
    const avatar=imageUrl(article.author?.profileImage,72);
    return <article className="latest-editorial-item" key={article._id}>
     <div className="latest-editorial-copy"><h3><Link href={"/article/"+article.slug}>{article.title}</Link></h3>{article.excerpt&&<p>{article.excerpt}</p>}
      <div className="latest-editorial-meta">{avatar?<img src={avatar} alt="" loading="lazy"/>:<span className="latest-editorial-avatar">{article.author?.name?.charAt(0)||"U"}</span>}<span>{article.author?.name||"Urban Stories Editorial Team"}{dateLabel?" · "+dateLabel:""}{article.readingTime?" · "+article.readingTime+" min read":""}</span></div>
     </div><Link className="latest-editorial-image" href={"/article/"+article.slug} aria-label={"Read "+article.title}>{article.featuredImage&&<img src={imageUrl(article.featuredImage,480)} alt={article.featuredImage.alt||article.title} loading="lazy"/>}</Link>
    </article>;
   })}</div>
   <div className="latest-editorial-all"><Link href="/blogs">View All Stories →</Link></div>
  </section>
  {sections.map(section=>{
   let selected:Article[]=[];
   if(section.sectionType==="latest")selected=articles;
   else if(section.articles?.length)selected=section.articles;
   else if(section.sectionType==="featured")selected=articles.filter(article=>article.featured);
   else if(section.sectionType==="trending")selected=articles.filter(article=>article.trending);
   else if(section.sectionType==="editorsPicks")selected=articles.filter(article=>article.editorsPick);
   else if(section.sectionType==="categoryStories")selected=articles.filter(article=>article.category?.slug===section.category?.slug);
   else selected=articles;
   return <section className="featured-section blog-container" key={section._key}>
    <div className="section-heading"><h2>{section.heading}</h2><p>{section.description}</p></div>
    {section.sectionType==="newsletter"?<div className="cms-newsletter"><h2>{section.heading}</h2><p>{section.description}</p></div>:
     section.sectionType==="promo"?<div className="cms-promo">{section.promoImage&&<img src={imageUrl(section.promoImage,1200)} alt={section.heading||""}/>}<div><h2>{section.heading}</h2><p>{section.description}</p>{section.promoLink?.label&&<Link href={section.promoLink.path||section.promoLink.url||"#"}>{section.promoLink.label}</Link>}</div></div>:
     <>
      <div className="cms-article-grid">{selected.slice(0,section.sectionType==="latest"?10:(section.limit||4)).map(article=><ArticleCard key={article._id} article={article}/>)}</div>
      {section.sectionType==="latest"&&<div className="latest-stories-action"><Link href="/blogs" className="latest-stories-link">View All Blogs</Link></div>}
     </>}
   </section>;
  })}

  <SiteFooter settings={settings} footer={footer}/>
 </main>;
}
