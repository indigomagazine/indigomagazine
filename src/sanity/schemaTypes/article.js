import { defineField, defineType } from 'sanity';
import { CLOUDFLARE_CDN_PREFIX } from '../env';

const validateCdnUrl = (rule) =>
  rule.uri({ scheme: ['https'] }).custom((value) => {
    if (!value) return true;
    return value.startsWith(CLOUDFLARE_CDN_PREFIX)
      ? true
      : `Image URL must start with ${CLOUDFLARE_CDN_PREFIX}`;
  });

const STATUS_OPTIONS = [
  { title: 'Submitted', value: 'submitted' },
  { title: 'In Review', value: 'in_review' },
  { title: 'Needs Changes', value: 'needs_changes' },
  { title: 'Approved', value: 'approved' },
  { title: 'Rejected', value: 'rejected' },
];

const CATEGORY_OPTIONS = [
  'Culture',
  'Campus Life',
  'Valentine',
  'indiGO LIVE!',
  'Music',
  'Film',
  'Fashion',
  'Opinion',
  'Creative Writing',
];

export const articleType = defineType({
  name: 'article',
  title: 'Article',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 80,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'status',
      title: 'Review Status',
      type: 'string',
      initialValue: 'submitted',
      options: {
        list: STATUS_OPTIONS,
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'string',
      description: 'Public display name shown on the article page.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'submitterEmail',
      title: 'Submitter Email (Internal Only)',
      type: 'string',
      description: 'Private contact email for officer follow-up. Never exposed in public queries.',
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {
        list: CATEGORY_OPTIONS,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      description: 'Short blurb shown on the article hub card (max 300 characters).',
      validation: (rule) => rule.required().max(300),
    }),
    defineField({
      name: 'date',
      title: 'Publish Date',
      type: 'date',
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'layout',
      title: 'Layout',
      type: 'string',
      initialValue: 'standard',
      options: {
        list: [{ title: 'Standard', value: 'standard' }],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover Image (Cloudflare CDN URL)',
      type: 'url',
      description: `Hosted on Cloudflare R2, e.g. ${CLOUDFLARE_CDN_PREFIX}articlephotos/rollingcontent/<slug>/cover.jpg`,
      validation: (rule) => validateCdnUrl(rule),
    }),
    defineField({
      name: 'designers',
      title: 'Designers',
      type: 'string',
    }),
    defineField({
      name: 'photographers',
      title: 'Photographers',
      type: 'string',
    }),
    defineField({
      name: 'graphics',
      title: 'Graphics',
      type: 'string',
    }),
    defineField({
      name: 'content',
      title: 'Content Blocks',
      type: 'array',
      validation: (rule) => rule.required().min(1),
      of: [
        {
          name: 'textBlock',
          title: 'Paragraph',
          type: 'object',
          fields: [
            defineField({
              name: 'value',
              title: 'Text',
              type: 'text',
              rows: 4,
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: { title: 'value' },
            prepare({ title }) {
              return { title: title || 'Empty paragraph', subtitle: 'Paragraph' };
            },
          },
        },
        {
          name: 'headingBlock',
          title: 'Section Heading',
          type: 'object',
          fields: [
            defineField({
              name: 'value',
              title: 'Heading',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: { title: 'value' },
            prepare({ title }) {
              return { title: title || 'Untitled heading', subtitle: 'Heading' };
            },
          },
        },
        {
          name: 'imageBlock',
          title: 'Image (Cloudflare CDN)',
          type: 'object',
          fields: [
            defineField({
              name: 'url',
              title: 'Cloudflare CDN URL',
              type: 'url',
              validation: (rule) => validateCdnUrl(rule).required(),
            }),
            defineField({
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              description: 'Required accessibility description for screen readers.',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'caption',
              title: 'Caption',
              type: 'string',
            }),
          ],
          preview: {
            select: { title: 'alt', subtitle: 'url' },
            prepare({ title, subtitle }) {
              return { title: title || 'Image', subtitle: subtitle || 'Cloudflare CDN' };
            },
          },
        },
        {
          name: 'galleryBlock',
          title: 'Image Gallery',
          type: 'object',
          fields: [
            defineField({
              name: 'images',
              title: 'Images',
              type: 'array',
              validation: (rule) => rule.required().min(2),
              of: [
                {
                  name: 'galleryImage',
                  title: 'Gallery Image',
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'url',
                      title: 'Cloudflare CDN URL',
                      type: 'url',
                      validation: (rule) => validateCdnUrl(rule).required(),
                    }),
                    defineField({
                      name: 'alt',
                      title: 'Alt Text',
                      type: 'string',
                      validation: (rule) => rule.required(),
                    }),
                    defineField({
                      name: 'caption',
                      title: 'Caption',
                      type: 'string',
                    }),
                  ],
                },
              ],
            }),
          ],
          preview: {
            select: { images: 'images' },
            prepare({ images }) {
              const count = Array.isArray(images) ? images.length : 0;
              return { title: `Gallery (${count} images)`, subtitle: 'Gallery' };
            },
          },
        },
        {
          name: 'quoteBlock',
          title: 'Quote',
          type: 'object',
          fields: [
            defineField({
              name: 'text',
              title: 'Quote Text',
              type: 'text',
              rows: 3,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'speaker',
              title: 'Speaker',
              type: 'string',
            }),
          ],
          preview: {
            select: { title: 'text', subtitle: 'speaker' },
          },
        },
        {
          name: 'creditsBlock',
          title: 'Credits',
          type: 'object',
          fields: [
            defineField({ name: 'author', title: 'Author', type: 'string' }),
            defineField({ name: 'reporter', title: 'Reporter', type: 'string' }),
            defineField({ name: 'editor', title: 'Editor', type: 'string' }),
            defineField({ name: 'photographer', title: 'Photographer', type: 'string' }),
          ],
          preview: {
            prepare() {
              return { title: 'Credits Block' };
            },
          },
        },
      ],
    }),
  ],
  orderings: [
    {
      title: 'Publish Date, Newest',
      name: 'dateDesc',
      by: [{ field: 'date', direction: 'desc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      author: 'author',
      status: 'status',
      date: 'date',
    },
    prepare({ title, author, status, date }) {
      const parts = [author, status, date].filter(Boolean);
      return {
        title: title || 'Untitled article',
        subtitle: parts.join(' | '),
      };
    },
  },
});
