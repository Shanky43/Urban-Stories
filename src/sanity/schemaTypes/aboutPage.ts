import {defineArrayMember,defineField,defineType} from "sanity";
import {DocumentIcon} from "@sanity/icons/Document";

export const aboutPage=defineType({
 name:"aboutPage",title:"About page",type:"document",icon:DocumentIcon,
 fields:[
  defineField({name:"title",title:"Internal title",type:"string",initialValue:"About Urban Stories",validation:r=>r.required()}),
  defineField({name:"heroEyebrow",title:"Hero eyebrow",type:"string",initialValue:"ABOUT URBAN STORIES"}),
  defineField({name:"heroHeading",title:"Hero heading",type:"string",validation:r=>r.required()}),
  defineField({name:"heroDescription",title:"Hero introduction",type:"text",rows:4,validation:r=>r.required()}),
  defineField({name:"heroGallery",title:"Hero image collage",type:"array",description:"Five portrait images shown as the angled editorial collage.",of:[defineArrayMember({type:"object",fields:[
   defineField({name:"image",title:"Image",type:"image",options:{hotspot:true},validation:r=>r.required()}),
   defineField({name:"alt",title:"Alternative text",type:"string"})
  ],preview:{select:{title:"alt",media:"image"}}})]}),
  defineField({name:"primaryButtonLabel",title:"Primary button label",type:"string"}),
  defineField({name:"primaryButtonHref",title:"Primary button destination",type:"string"}),
  defineField({name:"secondaryButtonLabel",title:"Secondary button label",type:"string"}),
  defineField({name:"secondaryButtonHref",title:"Secondary button destination",type:"string"}),
  defineField({name:"missionTitle",title:"Mission title",type:"string"}),
  defineField({name:"missionDescription",title:"Mission description",type:"text",rows:3}),
  defineField({name:"visionTitle",title:"Vision title",type:"string"}),
  defineField({name:"visionDescription",title:"Vision description",type:"text",rows:3}),
  defineField({name:"coverageEyebrow",title:"Coverage eyebrow",type:"string"}),
  defineField({name:"coverageHeading",title:"Coverage heading",type:"string"}),
  defineField({name:"coverageDescription",title:"Coverage description",type:"text",rows:2}),
  defineField({name:"coverageItems",title:"Coverage topics",type:"array",of:[defineArrayMember({type:"object",fields:[
   defineField({name:"label",title:"Topic label",type:"string",validation:r=>r.required()}),
   defineField({name:"icon",title:"Icon symbol",type:"string",description:"Emoji or simple symbol."})
  ],preview:{select:{title:"label",subtitle:"icon"}}})]}),
  defineField({name:"valuesEyebrow",title:"Values eyebrow",type:"string"}),
  defineField({name:"valuesHeading",title:"Values heading",type:"string"}),
  defineField({name:"valuesItems",title:"Our values",type:"array",of:[defineArrayMember({type:"object",fields:[
   defineField({name:"title",title:"Value",type:"string",validation:r=>r.required()}),
   defineField({name:"description",title:"Description",type:"text",rows:2}),
   defineField({name:"icon",title:"Icon symbol",type:"string"})
  ],preview:{select:{title:"title",subtitle:"description"}}})]}),
  defineField({name:"communityEyebrow",title:"Community eyebrow",type:"string"}),
  defineField({name:"communityHeading",title:"Community heading",type:"string"}),
  defineField({name:"communityDescription",title:"Community description",type:"text",rows:2}),
  defineField({name:"communityButtonLabel",title:"Community button label",type:"string"}),
  defineField({name:"communityButtonHref",title:"Community button destination",type:"string"}),
  defineField({name:"communityImage",title:"Community banner image",type:"image",options:{hotspot:true},fields:[{name:"alt",title:"Alternative text",type:"string"}]}),
  defineField({name:"seo",title:"SEO metadata",type:"seoFields"})
 ],
 preview:{select:{title:"title",subtitle:"heroHeading"},prepare:({title,subtitle})=>({title:title||"About page",subtitle})}
});
