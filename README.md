# Vice Ledger

A spoiler-safe GTA VI companion for tracking missables, side quests, and save slots across the story.

**Live app:** https://vice-ledger.ai.studio/

---

## What it does

- **Chapter guide:** Missables, side quests, weapons, vehicles, collectibles, and exploration spots, grouped by chapter and mission.
- **Spoiler shield:** Later chapters stay hidden until you unlock them, so you only see what you've reached.
- **Cutoff warnings:** Each item is marked by urgency (critical cutoff, mission window, or optional), so you know what you can miss for good.
- **Progress tracking:** Tick items off as you finish them.
- **Personal entries:** Add your own items to any chapter, and edit or delete them later.
- **Save slot planner:** A 15-slot plan (10 permanent, 5 rotating) so you can keep a save before every point of no return.
- **Saved links:** Keep YouTube videos, Reddit threads, maps, and guides in one place, or attach them to a single item.
- **Backup and restore:** Export your progress as a JSON file, import it on another device, or reset it.

## Chapters covered

| # | Chapter |
|---|---------|
| 1 | Just Like Paradise |
| 2 | Paradise Lost |
| 3 | TADM |
| 4 | Vice City, Baby |
| 5 | Top of the World, Ma |

## Your data

- Everything is saved in your browser's local storage.
- There is no account and no server-side storage.
- Clearing your browser data deletes your progress, so export a backup now and then.

## Run it locally

**You need:** Node.js 18 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

### Other commands

| Command | What it does |
|---------|--------------|
| `npm run build` | Builds the app into `dist/` |
| `npm run preview` | Serves the built app |
| `npm run lint` | Checks types with TypeScript |

## Built with

React 19, TypeScript, Vite, Tailwind CSS, Motion, and Lucide icons.

## Project layout

```
src/
├── components/   # Screens and modals (chapter guide, save planner, links, backups)
├── data/         # Chapter and guide content (gta6Guide.ts)
├── store/        # Progress state and local storage
├── types.ts      # Shared types
└── App.tsx       # Main app
```

## Disclaimer

Vice Ledger is a fan-made guide. It is not affiliated with or endorsed by Rockstar Games or Take-Two Interactive. Grand Theft Auto and GTA are their trademarks.
