import "./about-page.css";
import type {Metadata} from "next";
import Link from "next/link";
import Image from "next/image";
import {notFound} from "next/navigation";
import {sanityFetch} from "@/lib/sanity/client";
import {ABOUT_PAGE_QUERY,SITE_QUERY,NAV_QUERY,FOOTER_QUERY} from "@/lib/sanity/queries";
import {imageUrl} from "@/lib/sanity/image";
import {SiteHeader,SiteFooter} from "@/components/cms/site-chrome";
import type {SiteSettings,NavigationData,FooterData} from "@/lib/sanity/types";

type AboutImage={asset?:unknown;alt?:string};
type AboutData={
 title?:string;heroEyebrow?:string;heroHeading?:string;heroDescription?:string;
 heroGallery?:{_key?:string;image?:AboutImage;alt?:string}[];
 primaryButtonLabel?:string;primaryButtonHref?:string;secondaryButtonLabel?:string;secondaryButtonHref?:string;
 missionTitle?:string;missionDescription?:string;visionTitle?:string;visionDescription?:string;
 coverageEyebrow?:string;coverageHeading?:string;coverageDescription?:string;coverageItems?:{_key?:string;label:string;icon?:string}[];
 valuesEyebrow?:string;valuesHeading?:string;valuesItems?:{_key?:string;title:string;description:string;icon?:string}[];
 communityEyebrow?:string;communityHeading?:string;communityDescription?:string;communityButtonLabel?:string;communityButtonHref?:string;communityImage?:AboutImage;
 seo?:{title?:string;description?:string;noIndex?:boolean;socialImage?:AboutImage};
};
const siteUrl=(process.env.NEXT_PUBLIC_SITE_URL||"https://urbanstories.vercel.app").replace(/\/$/,"");
export async function generateMetadata():Promise<Metadata>{
 const page=await sanityFetch<AboutData>({query:ABOUT_PAGE_QUERY,tags:["about-page"]});
 const title=page?.seo?.title||page?.heroHeading||"About Urban Stories";
 const description=page?.seo?.description||page?.heroDescription;
 const social=imageUrl(page?.seo?.socialImage,1200);
 return {title,description,robots:page?.seo?.noIndex?{index:false,follow:false}:undefined,alternates:{canonical:siteUrl+"/about"},openGraph:{type:"website",title,description,url:siteUrl+"/about",images:social?[{url:social}]:undefined}};
}
export default async function AboutPage(){
 const [page,settings,navigation,footer]=await Promise.all([
  sanityFetch<AboutData>({query:ABOUT_PAGE_QUERY,tags:["about-page"]}),
  sanityFetch<SiteSettings>({query:SITE_QUERY}),sanityFetch<NavigationData>({query:NAV_QUERY}),sanityFetch<FooterData>({query:FOOTER_QUERY})
 ]);
 if(!page)notFound();
 const gallery=(page.heroGallery||[]).filter(item=>imageUrl(item.image,900));
 const communityImage=imageUrl(page.communityImage,1800);
 return <main className="about-reference-page">
  <SiteHeader settings={settings} navigation={navigation}/>
  <section className="about-reference-hero"><div className="about-reference-container about-reference-hero-inner">
   <div className="about-reference-copy"><span className="about-reference-eyebrow">{page.heroEyebrow||"ABOUT URBAN STORIES"}<i/></span><h1>{page.heroHeading}</h1><p>{page.heroDescription}</p><div className="about-reference-actions">
    {page.primaryButtonLabel&&<Link className="about-reference-primary" href={page.primaryButtonHref||"/blogs"}>{page.primaryButtonLabel}<span>→</span></Link>}
    {page.secondaryButtonLabel&&<Link className="about-reference-secondary" href={page.secondaryButtonHref||"/contributor/editor"}>{page.secondaryButtonLabel}</Link>}
   </div></div>
   <div className="about-reference-gallery" aria-label="Urban Stories topics">{gallery.map((item,index)=>{const src=imageUrl(item.image,900);return src?<div className={"about-gallery-card about-gallery-card-"+index} key={item._key||index}><Image src={src} alt={item.alt||item.image?.alt||""} fill sizes="(max-width: 760px) 20vw, 16vw" unoptimized/></div>:null})}<span className="about-gallery-swoosh"/></div>
  </div></section>
  <section className="about-reference-mission"><div className="about-reference-container about-mission-grid">
   <article className="about-mission-card"><span className="about-mission-icon" aria-hidden="true">◎</span><div><h2>{page.missionTitle}</h2><p>{page.missionDescription}</p></div></article>
   <article className="about-mission-card"><span className="about-mission-icon about-eye-icon" aria-hidden="true">◉</span><div><h2>{page.visionTitle}</h2><p>{page.visionDescription}</p></div></article>
  </div></section>
  <section className="about-reference-coverage"><div className="about-reference-container"><span className="about-reference-eyebrow">{page.coverageEyebrow||"WHAT WE COVER"}<i/></span><h2>{page.coverageHeading}</h2><p className="about-section-intro">{page.coverageDescription}</p><div className="about-coverage-grid">{(page.coverageItems||[]).map((item,index)=><article key={item._key||index}><span aria-hidden="true">{item.icon||"✧"}</span><strong>{item.label}</strong></article>)}</div></div></section>
  <section className="about-reference-values"><div className="about-reference-container"><span className="about-reference-eyebrow">{page.valuesEyebrow||"OUR VALUES"}<i/></span><h2>{page.valuesHeading}</h2><div className="about-values-grid">{(page.valuesItems||[]).map((item,index)=><article key={item._key||index}><span aria-hidden="true">{item.icon||"✧"}</span><div><h3>{item.title}</h3><p>{item.description}</p></div></article>)}</div></div></section>
  <section className="about-reference-community"><div className="about-reference-container"><div className="about-community-panel" style={communityImage?{backgroundImage:"linear-gradient(90deg,rgba(7,24,43,.96) 0%,rgba(7,24,43,.87) 42%,rgba(7,24,43,.08) 100%),url("+communityImage+")"}:undefined}>
   <span className="about-reference-eyebrow">{page.communityEyebrow||"JOIN OUR COMMUNITY"}<i/></span><h2>{page.communityHeading}</h2><p>{page.communityDescription}</p>{page.communityButtonLabel&&<Link className="about-reference-primary" href={page.communityButtonHref||"/contributor/editor"}>{page.communityButtonLabel}<span>→</span></Link>}
  </div></div></section>
  <SiteFooter settings={settings} footer={footer} showContributorCta={false}/>
 </main>;
}
