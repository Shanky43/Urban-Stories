"use client";
import {useMemo,useState} from "react";
import type {Article,Category} from "@/lib/sanity/types";
import {ArticleCard} from "@/components/cms/article-card";

const PAGE_SIZE=12;
export default function HomepageStoryExplorer({articles,categories}:{articles:Article[];categories:Category[]}){
 const [activeCategory,setActiveCategory]=useState("all");
 const [search,setSearch]=useState("");
 const [visibleCount,setVisibleCount]=useState(PAGE_SIZE);
 const [sort,setSort]=useState("newest");
 const filtered=useMemo(()=>{
  const term=search.trim().toLocaleLowerCase();
  const rows=articles.filter(article=>{
   const categoryMatch=activeCategory==="all"||article.category?.slug===activeCategory;
   const textMatch=!term||[article.title,article.excerpt,article.author?.name,article.category?.name,...(article.tags||[])].filter(Boolean).join(" ").toLocaleLowerCase().includes(term);
   return categoryMatch&&textMatch;
  });
  return rows.sort((a,b)=>{
   if(sort==="oldest")return (a.publishedAt||"").localeCompare(b.publishedAt||"");
   if(sort==="title")return a.title.localeCompare(b.title);
   return (b.publishedAt||"").localeCompare(a.publishedAt||"");
  });
 },[articles,activeCategory,search,sort]);
 const shown=filtered.slice(0,visibleCount);
 return <section className="home-story-explorer blog-container" aria-label="Explore published stories">
  <div className="home-explorer-heading"><div><p className="home-explorer-eyebrow">DISCOVER MORE</p><h2>Explore Stories</h2><p>Find perspectives, ideas and inspiration across our topics.</p></div>
   <label className="home-explorer-sort"><span>Sort by</span><select value={sort} onChange={e=>{setSort(e.target.value);setVisibleCount(PAGE_SIZE)}}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="title">Title A–Z</option></select></label>
  </div>
  <div className="home-explorer-toolbar">
   <div className="home-explorer-filters" role="group" aria-label="Filter stories by category">
    <button type="button" className={activeCategory==="all"?"active":""} onClick={()=>{setActiveCategory("all");setVisibleCount(PAGE_SIZE)}}>All stories</button>
    {categories.map(category=><button type="button" key={category._id} className={activeCategory===category.slug?"active":""} onClick={()=>{setActiveCategory(category.slug);setVisibleCount(PAGE_SIZE)}}>{category.name}</button>)}
   </div>
   <label className="home-explorer-search"><span className="sr-only">Search stories</span><input value={search} onChange={e=>{setSearch(e.target.value);setVisibleCount(PAGE_SIZE)}} placeholder="Search stories..."/><span aria-hidden="true">⌕</span></label>
  </div>
  <div className="home-explorer-results" aria-live="polite"><span>{filtered.length} {filtered.length===1?"story":"stories"}</span>{(activeCategory!=="all"||search)&&<button type="button" onClick={()=>{setActiveCategory("all");setSearch("");setVisibleCount(PAGE_SIZE)}}>Clear filters</button>}</div>
  {shown.length?<div className="cms-article-grid home-explorer-grid">{shown.map(article=><ArticleCard key={article._id} article={article}/>)}</div>:<div className="home-explorer-empty"><h3>No stories found</h3><p>Try another category or search term.</p></div>}
  {visibleCount<filtered.length&&<div className="home-explorer-more"><button type="button" onClick={()=>setVisibleCount(count=>count+PAGE_SIZE)}>View more stories <span aria-hidden="true">↓</span></button></div>}
 </section>;
}
