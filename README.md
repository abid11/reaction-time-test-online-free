# Reaction Time Test — Test Your Reflexes in Milliseconds Online Free

A fast, zero-backend React + Vite + TypeScript + Tailwind web application for measuring visual and keyboard reaction times in milliseconds, complete with a 5-round reflex test, aim trainer mini-mode, percentile estimates, local history charts, and 10 in-depth science articles.

## Installation Note

To avoid peer dependency conflicts when installing packages locally or on Vercel, run:

```bash
npm install --legacy-peer-deps
```

`vercel.json` is preconfigured with `"installCommand": "npm install --legacy-peer-deps"`, SPA rewrites for clean History API routes, and direct static serving for `robots.txt`, `sitemap.xml`, and Google Search Console verification files.

## Development & Build

```bash
npm run dev
npm run build
npm run preview
```

## Features

- Click / tap and spacebar reaction time modes with random wait-for-green delay and false-start detection
- 5-round session tracking with average, median, best score, and consistency (standard deviation)
- Aim Trainer mini-mode (15 / 20 / 30 targets) with hit time and accuracy metrics
- Percentile and rank estimation with visual distribution chart
- `localStorage`-persisted test history chart, sound preference, theme preference, and cookie consent
- Optional Web Audio sound cues (zero external audio files)
- Accessible dark/light theme and full keyboard navigation
- 10 unique 800+ word SEO articles plus `/blog`, `/about`, `/privacy`, and `/contact` pages using clean History API routing
- Canonical SEO metadata, OpenGraph/Twitter tags, dynamic JSON-LD structured data, `public/robots.txt`, `public/sitemap.xml` (15 URLs), and Google Search Console verification files
