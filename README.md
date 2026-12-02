# World of Ash

**World of Ash** is a personal blog and interactive web project exploring technology, data visualization, and web development.

Built with [Astro](https://astro.build) and [Svelte](https://svelte.dev), the project combines content publishing with interactive visual experiences, including map-based interfaces and historical weather data visualization.

🌐 **Live Website:** https://worldofash.com  
💻 **Source Code:** https://github.com/BurningZilch

## Features

- **Interactive Maps:** Map-based visualizations powered by MapLibre GL JS and D3.js.
- **Weather Visualization:** Explore historical weather data through interactive timelines and visualizations.
- **Technical Blog:** MDX-powered content for publishing articles and technical notes.
- **Performance-Oriented Architecture:** Uses Astro's island architecture to keep pages lightweight while supporting interactive components.

## Technology Stack

| Area | Technologies |
|---|---|
| Framework | Astro 5 |
| UI Components | Svelte 5 |
| Mapping | MapLibre GL JS |
| Data Visualization | D3.js |
| Content | Markdown / MDX |
| Hosting & Deployment | AWS Amplify |
| Package Manager | pnpm |

## Getting Started

### Prerequisites

- Node.js
- pnpm

### Installation

```bash
git clone https://github.com/BurningZilch/BurningZilch.github.io.git
cd BurningZilch.github.io
pnpm install
```

### Development

Start the local development server:

```bash
pnpm dev
```

The site will be available at `http://localhost:4321`.

### Production Build

Build the project:

```bash
pnpm build
```

Preview the production build locally:

```bash
pnpm preview
```

## Project Structure

```text
├── public/          # Static assets
├── src/
│   ├── components/  # Astro and Svelte components
│   ├── content/     # Markdown/MDX content collections
│   ├── layouts/     # Page layouts
│   ├── pages/       # File-based routing
│   └── styles/      # Global styles
├── astro.config.mjs # Astro configuration
├── amplify.yml      # AWS Amplify build settings
└── package.json
```

## Deployment

The project is configured for deployment through **AWS Amplify**.

The production build uses Astro's Amplify hosting output configuration:

```bash
pnpm build
```

The generated output is configured for deployment through `.amplify-hosting`.

---

*An ongoing personal project for experimenting with modern web technologies, interactive visualization, and technical writing.*
