import { defineArrayMember, defineField, defineType } from "sanity";

export const publicationProfile = defineType({
  name: "publicationProfile", title: "Publication profile", type: "object",
  fields: [
    defineField({ name: "name", title: "Publication / author name", type: "string", validation: (Rule) => Rule.required().max(100) }),
    defineField({ name: "logo", title: "Profile image / logo", type: "image", options: { hotspot: true } }),
    defineField({ name: "followers", title: "Follower count", type: "string", description: "Example: 118M followers" }),
    defineField({ name: "metadata", title: "Additional metadata", type: "string", description: "Example: 162 following or Last published 6 days ago" }),
    defineField({ name: "description", title: "Description", type: "text", rows: 2 }),
    defineField({ name: "followUrl", title: "Follow URL", type: "url", validation: (Rule) => Rule.uri({ scheme: ["http", "https"] }) }),
    defineField({ name: "followLabel", title: "Follow button label", type: "string", initialValue: "Follow" }),
    defineField({ name: "visible", title: "Visible", type: "boolean", initialValue: true }),
    defineField({ name: "displayOrder", title: "Display order", type: "number", initialValue: 0 }),
  ],
  preview: { select: { title: "name", media: "logo", subtitle: "followers" } },
});

const enabledField = defineField({ name: "enabled", title: "Enable section", type: "boolean", initialValue: true });

export const publicationFollowSection = defineType({
  name: "publicationFollowSection", title: "Publication / author follow", type: "object",
  fields: [enabledField, defineField({ name: "heading", title: "Section heading", type: "string", initialValue: "Discover more voices" }), defineField({ name: "profiles", title: "Profiles", type: "array", of: [{ type: "publicationProfile" }], validation: (Rule) => Rule.min(1) })],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: title || "Publication / author follow" }) },
});

export const articleNewsletterSection = defineType({
  name: "articleNewsletterSection", title: "Newsletter subscription", type: "object",
  fields: [enabledField, defineField({ name: "successMessage", title: "Success message", type: "string", initialValue: "Check your inbox to confirm your subscription." })],
  preview: { prepare: () => ({ title: "Newsletter subscription" }) },
});

export const articleRelatedStoriesSection = defineType({
  name: "articleRelatedStoriesSection", title: "Related stories", type: "object",
  fields: [enabledField, defineField({ name: "heading", title: "Heading", type: "string", initialValue: "Related stories" }), defineField({ name: "description", title: "Description", type: "string" }), defineField({ name: "articles", title: "Articles", type: "array", of: [{ type: "reference", to: [{ type: "article" }] }], validation: (Rule) => Rule.max(6) })],
  preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: title || "Related stories" }) },
});

export const articleAuthorProfileSection = defineType({
  name: "articleAuthorProfileSection", title: "Author profile", type: "object",
  fields: [enabledField, defineField({ name: "heading", title: "Heading", type: "string", initialValue: "About the author" }), defineField({ name: "name", title: "Display name (optional override)", type: "string" }), defineField({ name: "role", title: "Role / designation", type: "string" }), defineField({ name: "photo", title: "Profile image (optional override)", type: "image", options: { hotspot: true } }), defineField({ name: "bio", title: "Biography", type: "text", rows: 4 }), defineField({ name: "website", title: "Website", type: "url", validation: (Rule) => Rule.uri({ scheme: ["http", "https"] }) }), defineField({ name: "ctaLabel", title: "Link label", type: "string", initialValue: "Visit profile" })],
  preview: { select: { title: "name", media: "photo" }, prepare: ({ title, media }) => ({ title: title || "Author profile", media }) },
});

export const articleCustomCtaSection = defineType({
  name: "articleCustomCtaSection", title: "Custom call to action", type: "object",
  fields: [enabledField, defineField({ name: "eyebrow", title: "Eyebrow", type: "string" }), defineField({ name: "heading", title: "Heading", type: "string", validation: (Rule) => Rule.required() }), defineField({ name: "description", title: "Description", type: "text", rows: 3 }), defineField({ name: "image", title: "Image", type: "image", options: { hotspot: true } }), defineField({ name: "buttonLabel", title: "Button label", type: "string", initialValue: "Learn more" }), defineField({ name: "buttonUrl", title: "Button URL", type: "url", validation: (Rule) => Rule.uri({ scheme: ["http", "https"] }) }), defineField({ name: "style", title: "Layout", type: "string", options: { list: [{ title: "Centered", value: "centered" }, { title: "Image left", value: "imageLeft" }, { title: "Image right", value: "imageRight" }] }, initialValue: "centered" })],
  preview: { select: { title: "heading", media: "image" }, prepare: ({ title, media }) => ({ title: title || "Custom call to action", media }) },
});

export const articleRelatedImage = defineType({
  name: "articleRelatedImage",
  title: "Related Image",
  type: "object",
  fields: [
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative Text",
          type: "string",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "caption",
          title: "Caption",
          type: "string",
        }),
      ],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      description: "Optional additional context about the image.",
    }),
  ],
  preview: {
    select: {
      title: "image.caption",
      subtitle: "image.alt",
      media: "image",
    },
    prepare: ({ title, subtitle, media }) => ({
      title: title || subtitle || "Related Image",
      subtitle: subtitle || "No alternative text",
      media,
    }),
  },
});

export const articleRelatedImagesSection = defineType({
  name: "articleRelatedImagesSection",
  title: "Related Images",
  type: "object",
  fields: [
    enabledField,
    defineField({
      name: "heading",
      title: "Section heading",
      type: "string",
      initialValue: "Related Images",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "layout",
      title: "Image layout",
      type: "string",
      options: {
        list: [
          { title: "Grid", value: "grid" },
          { title: "Masonry", value: "masonry" },
          { title: "Carousel", value: "carousel" },
        ],
        layout: "radio",
      },
      initialValue: "grid",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "images",
      title: "Images",
      type: "array",
      of: [defineArrayMember({ type: "articleRelatedImage" })],
      validation: (Rule) => Rule.min(1),
    }),
  ],
  preview: {
    select: {
      title: "heading",
      enabled: "enabled",
      images: "images",
      layout: "layout",
    },
    prepare: ({ title, enabled, images, layout }) => ({
      title: title || "Related Images",
      subtitle: `${enabled ? "Enabled" : "Disabled"} · ${images?.length || 0} images · ${layout || "grid"}`,
    }),
  },
});

export const articleResource = defineType({
  name: "articleResource",
  title: "Article Resource",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Resource title",
      type: "string",
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: "url",
      title: "Resource URL",
      type: "url",
      validation: (Rule) =>
        Rule.required().uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "resourceType",
      title: "Resource type",
      type: "string",
      options: {
        list: [
          { title: "Official Document", value: "officialDocument" },
          { title: "Website", value: "website" },
          { title: "Further Reading", value: "furtherReading" },
        ],
        layout: "radio",
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.max(300),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "resourceType" },
    prepare: ({ title, subtitle }) => ({
      title: title || "Untitled resource",
      subtitle: subtitle
        ? subtitle.replace(/([A-Z])/g, " $1")
        : "Article Resource",
    }),
  },
});

export const articleRelatedResourcesSection = defineType({
  name: "articleRelatedResourcesSection",
  title: "Related Resources",
  type: "object",
  fields: [
    enabledField,
    defineField({
      name: "heading",
      title: "Section heading",
      type: "string",
      initialValue: "Related Resources",
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: "description",
      title: "Introductory description",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.max(300),
    }),
    defineField({
      name: "resources",
      title: "Resources",
      type: "array",
      of: [defineArrayMember({ type: "articleResource" })],
      validation: (Rule) => Rule.min(1),
    }),
  ],
  preview: {
    select: { title: "heading", enabled: "enabled", resources: "resources" },
    prepare: ({ title, enabled, resources }) => ({
      title: title || "Related Resources",
      subtitle: `${enabled ? "Enabled" : "Disabled"} · ${resources?.length || 0} resources`,
    }),
  },
});

