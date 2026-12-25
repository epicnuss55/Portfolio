import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const pastWork = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/assets/data/Past' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    image: image(),
    duration: z.string(),
    description: z.string(),
    link: z.string(),
    role: z.array(z.string()),
    images: z.optional(z.array(z.object({
      mediatxt: z.string(),
      mediasrc: image(),
      alt: z.string()
    }))),
    videos: z.optional(z.array(z.object({
      mediatxt: z.string(),
      mediasrc: z.string(),
      alt: z.string()
    })))
  }),
});

const personalProjects = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/assets/data/Present' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    image: image(),
    duration: z.string(),
    description: z.string(),
    link: z.string(),
    role: z.array(z.string()),
    images: z.optional(z.array(z.object({
      mediatxt: z.string(),
      mediasrc: image(),
      alt: z.string()
    }))),
    videos: z.optional(z.array(z.object({
      mediatxt: z.string(),
      mediasrc: z.string(),
      alt: z.string()
    })))
  }),
});

export const collections = { personalProjects, pastWork };
