# pokedex-next

A handheld-inspired Pokédex built with Next.js, React, TypeScript and Tailwind CSS. Browse all 1,025 Pokémon, filter by name, type or generation, open a dossier with base stats, abilities, type matchups, evolutions and key moves, save favorites, and build a team of six with `/team`.

## Requirements

- Node.js 20+
- pnpm

## Getting started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

Optionally set `NEXT_PUBLIC_SITE_URL` (for example `https://pokedex.example.com`) to choose the origin used for canonical links and Open Graph metadata. On Vercel it falls back to the production deployment URL, otherwise `http://localhost:3000`.

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Serve the production build |

## How it works

- The homepage is a Server Component. `src/lib/pokemon/api.ts` loads the index with a single batched PokéAPI GraphQL query and falls back to the REST API (names and types only) if GraphQL is unavailable.
- The grid, filters and evolution previews are rendered from that index; no per-card network requests are needed.
- Search, type and generation filters are mirrored in the URL (`?q=...&type=fire&gen=1`), so filtered views can be shared and survive reloads or back/forward navigation. The Random button opens a random Pokémon from the current results.
- Clicking a Pokémon on the home screen opens the side inspector and mirrors the selection in the URL (`/charizard?q=...`) without leaving the grid; Back/Forward reopen or close the inspector. Visiting or reloading `/charizard` directly renders the full detail page, and the inspector's "Open full page" link goes there as well.
- Favorites are toggled with the star button in the inspector or on a detail page and stored in `localStorage`, so they persist without an account.
- The Team Builder at `/team` stores a squad of up to six Pokémon in `localStorage`, with quick-add search, combined base stats and an 18-type team defense chart.
- Selecting a Pokémon fetches its dossier lazily with SWR from `GET /api/pokemon/[id]`. The route handler validates the dex number, assembles the detail from PokéAPI REST endpoints and caches the response.
- PokéAPI responses are cached in the Next.js data cache for seven days.

## Project structure

```text
src/
  app/                 App Router entry points and the detail route
  components/pokedex/  Pokédex UI
  components/ui/       Shared UI primitives
  hooks/               Client hooks (media query, detail fetching, favorites, team)
  lib/pokemon/         PokéAPI client, types, constants and index/team helpers
  lib/utils.ts         Class name helper
```

## Data source

This project reads public data from [PokéAPI](https://pokeapi.co). No API key or database is required.
