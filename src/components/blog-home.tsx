import Link from "next/link";
import type {Article,Category,FooterData,HomeData,NavigationData,SiteSettings} from "@/lib/sanity/types";
import {imageUrl} from "@/lib/sanity/image";
import {ArticleCard} from "@/components/cms/article-card";
import {SiteFooter,SiteHeader} from "@/components/cms/site-chrome";

function LatestStoryRow({article}:{article:Article}){
 const published=article.publishedAt?new Date(article.publishedAt):null;
 const dateLabel=published&&!Number.isNaN(published.getTime())?new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric"}).format(published):"";
 const avatar=imageUrl(article.author?.profileImage,96);
 return <article className="latest-blog-row">
  <div className="latest-blog-copy">
   <h3><Link href={"/article/"+article.slug}>{article.title}</Link></h3>
   {article.excerpt&&<p>{article.excerpt}</p>}
   <div className="latest-blog-meta">
    {avatar?<img className="latest-blog-avatar" src={avatar} alt=""/>:<span className="latest-blog-avatar latest-blog-avatar-fallback">{article.author?.name?.charAt(0)||"U"}</span>}
    <span>{article.author?.name||"Urban Stories"}{dateLabel?" · "+dateLabel:""}{article.readingTime?" · "+article.readingTime+" min read":""}</span>
   </div>
  </div>
  <Link href={"/article/"+article.slug} className="latest-blog-image" aria-label={"Read "+article.title}>
   {article.featuredImage&&<img src={imageUrl(article.featuredImage,500)} alt={article.featuredImage.alt||article.title} loading="lazy"/>}
  </Link>
 </article>;
}

export default function BlogHome({settings,navigation,footer,home,categories,articles}:{settings:SiteSettings;navigation:NavigationData|null;footer:FooterData|null;home:HomeData|null;categories:Category[];articles:Article[]}){
 const hero=home?.hero;
 const sections=(home?.sections||[]).filter(section=>section.visible!==false);
 return <main className="blog-site">
  <SiteHeader settings={settings} navigation={navigation}/>
  {hero&&<section className="blog-hero" style={hero.backgroundImage?{backgroundImage:"linear-gradient(#1f304e99,#1f304e99),url("+imageUrl(hero.backgroundImage,1800)+")"}:undefined}>
   <div className="hero-content"><p className="hero-eyebrow">{hero.eyebrow}</p><h1>{hero.heading}</h1><p>{hero.description}</p>
    <form className="hero-search" action="/search" method="get"><input name="q" aria-label={hero.searchPlaceholder} placeholder={hero.searchPlaceholder}/><button type="submit">{hero.searchButtonLabel}</button></form>
   </div>
  </section>}
  {sections.map(section=>{
   let selected:Article[]=[];
   if(section.sectionType==="latest")selected=articles;
   else if(section.articles?.length)selected=section.articles;
   else if(section.sectionType==="featured")selected=articles.filter(article=>article.featured);
   else if(section.sectionType==="trending")selected=articles.filter(article=>article.trending);
   else if(section.sectionType==="editorsPicks")selected=articles.filter(article=>article.editorsPick);
   else if(section.sectionType==="categoryStories")selected=articles.filter(article=>article.category?.slug===section.category?.slug);
   else selected=articles;
   const limit=section.limit||4;
   return <section className="featured-section blog-container" key={section._key}>
    <div className="section-heading"><h2>{section.heading}</h2><p>{section.description}</p></div>
    {section.sectionType==="newsletter"?<div className="cms-newsletter"><h2>{section.heading}</h2><p>{section.description}</p></div>:
     section.sectionType==="promo"?<div className="cms-promo">{section.promoImage&&<img src={imageUrl(section.promoImage,1200)} alt={section.heading||""}/>}<div><h2>{section.heading}</h2><p>{section.description}</p>{section.promoLink?.label&&<Link href={section.promoLink.path||section.promoLink.url||"#"}>{section.promoLink.label}</Link>}</div></div>:
     <div className="cms-article-grid">{selected.slice(0,limit).map(article=><ArticleCard key={article._id} article={article}/>)}</div>}
   </section>;
  })}
  {(()=>{
   const latestConfig=sections.find(section=>section.sectionType==="latest");
   const latestArticles=[...articles].sort((a,b)=>(b.publishedAt||"").localeCompare(a.publishedAt||"")).slice(0,latestConfig?.limit||6);
   return <section className="latest-blog-section blog-container" aria-labelledby="latest-blog-heading">
    <div className="latest-blog-main">
     <div className="latest-blog-heading"><h2 id="latest-blog-heading">{latestConfig?.heading||"Latest"}</h2>{latestConfig?.description&&<p>{latestConfig.description}</p>}</div>
     {latestArticles.length?<div className="latest-blog-list">{latestArticles.map(article=><LatestStoryRow key={article._id} article={article}/>)}</div>:<p className="latest-blog-empty">No stories have been published yet. Check back soon.</p>}
     <div className="latest-blog-footer"><Link href="/blogs">See all stories <span aria-hidden="true">→</span></Link></div>
    </div>
   </section>;
  })()}
  {categories.length>0&&<section className="blog-container cms-topics" id="topics"><div>{categories.map(category=><Link key={category._id} href={"/category/"+category.slug}>{category.name}</Link>)}</div></section>}
  <SiteFooter settings={settings} footer={footer}/>
 </main>;
}
