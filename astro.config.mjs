// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, passthroughImageService } from 'astro/config';

import sentry from '@sentry/astro';
import spotlightjs from '@spotlightjs/astro';
import svelte from "@astrojs/svelte";

import amplifyAdapter from '@aws-amplifygen3/adapter-astro';

// https://astro.build/config
export default defineConfig({
    site: 'https://example.com',
    output: 'server',
    adapter: amplifyAdapter(),
    image: {
        service: passthroughImageService()
    },
    // Keep html-escaper external in the SSR bundle: bundling it into the shared
    // astro chunk creates a circular chunk import that crashes prerendering with
    // "Cannot access 'escape' before initialization" on clean installs.
    vite: {
        ssr: {
            external: ['html-escaper'],
        },
    },
    integrations: [
        mdx(),
        sitemap(),
        // Only load Sentry if DSN is present
        process.env.SENTRY_DSN ? sentry() : null,
        // Only load Spotlight in dev mode
        process.env.NODE_ENV === 'development' ? spotlightjs() : null,
        svelte()
    ].filter(Boolean),
});
