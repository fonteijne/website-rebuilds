# scart2shell

A parody of [usb2shell.com](https://usb2shell.com/), the CVE-2026-98232 Linux USB advisory. Same one-page advisory format, but the bug is in the SCART socket of your CRT television. Everything in it (CVE-1986-00021, the "Euroconnector Research Bureau", the commits) is made up. The page has a parody banner at the top and a disclaimer at the bottom.

Kept on purpose: little animation (one blinking cursor, which is off under `prefers-reduced-motion`) and plain styling. So, unlike the other sites in this repo, there is no GSAP, no Lenis and no Tailwind, just one CSS file.

## Stack

- Vite + React 19 + TypeScript
- Plain CSS (`src/styles.css`), light and dark mode
- `@fontsource/jetbrains-mono` (400/700, latin) for the monospace parts; system fonts for body text

## Commands

```bash
npm install
npm run dev      # dev server
npm run build    # typecheck + production build to dist/
npm run preview  # serve the production build
```

## Structure

- `src/content.ts`: all copy (sections, tables, timeline, references)
- `src/App.tsx`: page layout
- `src/styles.css`: design tokens and styles
- `public/tools/scart2shell-check.sh`: the joke "checker" script. It only prints text and asks one question.
- `public/favicon.svg`: SCART plug icon

## Vercel

- Project: `scart2shell` (team KERS)
- Root Directory: `scart2shell`, Framework preset: Vite, output `dist` (also set in `vercel.json`)
- No env vars needed
- No `noindex`: this page is meant to be public
- Domain `scart2shell.com` is not connected. To use it, buy or point it at the Vercel project first.
