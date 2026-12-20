# Interactive Isometric Ecosystem Hub

An interactive 3D isometric architecture & tooling hub built with **Next.js**, **React**, **TypeScript**, and **Vanilla CSS**.

## Highlights

- **Layered Isometric Grid (`src/components/IsometricGridBackground.tsx`)**: Full-viewport 2:1 isometric lattice with permanent 3D beveled tiles and hover-revealed hidden tiles, isolated behind the central diagram with a dynamic elliptical exclusion mask.
- **Interactive Isometric Wheel (`src/components/IsometricHub.tsx`)**: Proportional color-coded sectors (`AGENTS`, `SCM`, `PRODUCTIVITY`), 3D extruded brand tiles with unified hover lift + soft floor shadows, animated dashed connectors, orbiting `MCP / Skills / CLI` protocol pills, and a central eye-pyramid that smoothly tracks the cursor.
- **Detail Inspection Popover (`src/components/NodeDetailPopover.tsx`)**: Click any tool tile, sector, protocol pill, or the central core to open a detail card with keyboard navigation (`←` / `→` to step, `Esc` to close).
- **Config-Driven Content (`src/data/hubConfig.ts`)**: Edit sectors, nodes, icons, descriptions, tags, and links in one typed file.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Customizing for Your Portfolio

Edit `src/data/hubConfig.ts` (`defaultHubConfig`) to customize:

- **`sectors`** — Sector labels, colors, shadow tints, and domain summaries.
- **`nodes`** — Tool names, vector icon keys (`claude`, `chatgpt`, `grok`, `github`, `gitlab`, `slack`, `linear`, `code`, `terminal`, `sparkles`), descriptions, tags, and CTA links.
- **`protocols`** — Rotating inner-ring badges (`MCP`, `Skills`, `CLI`, or your own core pillars).
- **`centerHub`** — Title, subtitle, and summary for the central pyramid hub.
