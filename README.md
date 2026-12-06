# Code-n-Canvas

An exploratory project on what a combined code-and-canvas workflow could feel like: designing on a canvas and working in code in the same place.

> **Status:** early. The repository currently holds the project foundation (Next.js with shadcn/ui, theming and tooling) that the exploration will build on.

## Tech stack

- [Next.js](https://nextjs.org) (App Router) and React, TypeScript
- [shadcn/ui](https://ui.shadcn.com) on [Base UI](https://base-ui.com) primitives
- Tailwind CSS v4 with `tw-animate-css`
- `next-themes` for light and dark mode (press `d` to toggle)
- Lucide icons
- ESLint and Prettier (with the Tailwind plugin)

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run format` | Format with Prettier |

## Adding components

Add shadcn/ui components with the CLI. They land in `components/ui/`:

```bash
npx shadcn@latest add button
```

```tsx
import { Button } from "@/components/ui/button"
```

## Project structure

```
app/                  layout, global styles and the home page
components/ui/        shadcn/ui components
components/theme-provider.tsx
lib/utils.ts          cn() class helper
components.json       shadcn/ui configuration
```
