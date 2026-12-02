---
title: "Reviving The World of Ash"
description: "Why this blog went quiet, how it’s built now, and what I’m planning to explore next."
pubDate: "2026-12-02"
updatedDate: "2026-12-02"
tags:
  - meta
  - astro
  - svelte
  - webdev
draft: false
heroImage: "../../assets/wearesoback.jpeg"
thumbnailimg: "../../assets/wearesoback.jpeg"
shareimg: "../../assets/wearesoback.jpeg"
author: Ash
---

For a long time, this page has been mostly quiet.

Some of that silence came from life getting busy. Some of it came from the classic trap: *if I’m going to post again, it should be something big, polished, and important*. That mindset raises the bar so high that it becomes easier to do nothing at all.

This post is my way of breaking that inertia and documenting what this blog has become under the hood.

## Why I'm Writing This

When I first put this site together, it was mostly a portfolio for job hunting—a place to prove I could build and ship things.

Then I stopped updating it.

Part of that was life, but a bigger part was feeling pretty hopeless about where I was heading and whether any of this mattered. Writing here started to feel pointless, so I just… didn't.

I'm writing this now because something shifted. I feel a little bit alive again—just enough to care about making things, even small ones. This post isn't a grand relaunch; it's a quiet signal to myself that I'm still here, still capable of building, and that this space can be more than a static résumé.

I want this blog to be:

- A place where I can publish small, honest updates.
- A notebook for technical experiments, ideas, and things I'm learning.
- A space for creative work and worldbuilding.
- A record of how **The World of Ash** and I change over time.

To get there, I needed a setup that's easy to maintain and enjoyable to work with.

## Under the Hood: How This Blog Works Now

This site is built as an **Astro** application. The structure is intentionally simple:

- `src/pages` contains route-facing pages.
- `src/components` holds reusable UI, with `.astro` files for static elements and `.svelte` files for interactive ones.
- `src/layouts` defines shared layouts.
- `src/styles` keeps styles in one place.
- `src/assets` and `public/` hold images and other static files.

Content like this post lives in `src/content` as Markdown or MDX. A `content.config.ts` file defines the schema so new posts are type-checked and consistent. This means:

- Frontmatter is validated.
- Missing fields and typos can be caught during the build.
- Posts follow a predictable structure.

The build pipeline uses **pnpm** and Astro's standard commands:

- `pnpm dev` for local development.
- `pnpm build` to generate the production build.
- `pnpm preview` to preview and test the production build locally.

Deployment is configured to send the production build to the hosting environment, with environment variables managed outside the repository. The goal is simple: keep development and production as consistent as possible.

## Why Astro (and Svelte)

Astro fits this blog for a few reasons:

- **Content-first:** Most pages are primarily text and images. Astro is designed with this kind of content-heavy website in mind.
- **Islands of interactivity:** When I need interactive components, I can use Svelte alongside Astro without turning the entire site into a single-page application.
- **Performance:** Astro keeps the default experience lightweight, so I can focus on building features rather than optimizing unnecessary JavaScript.

Svelte is here for the more interactive parts:

- Components that benefit from reactivity and state.
- Visualizations, interactive experiments, and small tools.
- Future projects that may need more complex user interfaces.

I don't want to over-engineer a personal blog. The technology should support the content and experiments, not become the main reason for maintaining the site.

## How I Plan to Use This Space

Going forward, I'm aiming for shorter, more frequent posts instead of waiting for something big.

Some things I'd like to write about:

- **Development notes:** Decisions about the tech stack, performance, architecture, and things I learn while building.
- **World of Ash fragments:** Short pieces of lore, scenes, and worldbuilding notes.
- **Technical experiments:** Small projects involving Linux, programming, networking, data visualization, or other technologies that catch my interest.
- **Science and computing:** Topics I'm curious about, including artificial intelligence, neuroscience, and how complex systems work.
- **Personal observations and trading notes:** Exploring markets, economics, and the wider world through research and personal reflections.

There are also some ideas I'd like to explore when I have the time. One possibility is a small project involving fruit fly brain simulations. I'm curious about how biological neural circuits work and how they compare with artificial neural networks and modern large language models. I don't know yet what form such a project might take, or whether my current hardware will be sufficient for anything ambitious, but it's an interesting direction to investigate.

Some posts may be rough or experimental. That's intentional. I'd rather let this space breathe than freeze it while I chase perfection.

## If You're Reading This Later

If you're stumbling across this post in the future, this is the moment when I decided to reset both the code and my expectations for this blog.

The plan is simple:

- Keep the structure solid.
- Keep learning and experimenting.
- Write honestly about what works, what doesn't, and what I discover along the way.
- Let **The World of Ash** grow in public, one small entry at a time.

If you see newer posts above this one, that means it worked.
