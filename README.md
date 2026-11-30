# Traveller Starship Designer

A Starship Designer for the Traveller RPG, built with Claude. Uses a Wizard UI and IndexedDB for browser-local persistence — no backend server required.

## Quick Start

```bash
pnpm install
pnpm dev
```

The application will be available at `http://localhost:5173`.

## Deployment

Production deploys as a Cloudflare Worker (`wrangler deploy`, see `wrangler.jsonc`) serving the Vite `dist/` build under `/CapitalShipDesign` at `srd-tools.com`. There is no Docker deployment path.

## Features

- **Multi-Panel Design Interface**: 13 specialized panels for complete starship configuration
- **Capital Ship Support**: Designs from 100 tons to 1,000,000 tons
  - Hull codes (CA–CZ) and hull sections (2–6) for ships ≥3,000 tons
  - Spinal weapons, bay weapons, and defensive screens
  - Armor percentage and tech-level-gated computer requirements
- **Real-time Mass & Cost Tracking**: Live calculations with overweight warnings
- **Component Library**: Extensive selection of engines, weapons, defenses, and facilities
- **Staff Requirements**: Auto-calculated crew based on ship systems
- **Database Persistence**: Save and load ship designs using IndexedDB
- **Non-Standard Rules**: Optional rule variants (antimatter drives, etc.)

## System Requirements

- **Node.js** 24+ (LTS)
- **pnpm** 11+ package manager

## Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/DavidLDawes/aid.git
cd aid
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Start the Development Server

```bash
pnpm dev
```

IndexedDB is auto-initialized on first run with ships from `public/initial-ships.json`.

## Design Process

1. **Ship Panel**: Name, Tech Level (A–H), Tonnage, Configuration, optional description
2. **Engines Panel**: Power Plant, Maneuver Drive, Jump Drive
3. **Fittings Panel**: Bridge or Half Bridge (required), Launch Tubes, Sensors, etc.
4. **Weapons Panel**: Turrets, barbettes, bay weapons, and spinal weapons (capital ships)
5. **Defenses Panel**: Armor, Point Defense, Screens (Nuclear Damper, Meson Screen, Black Globe)
6. **Rec/Health Panel**: Commissary (required), Medical, recreational, and utility facilities
7. **Cargo Panel**: Multiple cargo bay types
8. **Vehicles Panel**: Shuttles, fighters, and utility vehicles
9. **Drones Panel**: Combat, repair, and sensor drones
10. **Custom Panel**: Any component not in the predefined lists (name, tonnage, cost)
11. **Berths Panel**: Crew and passenger accommodations
12. **Staff Panel**: Auto-calculated crew requirements
13. **Ship Design Panel**: Final summary, CSV export, print-friendly view

### Mass Tracking

The **Mass Sidebar** (visible from Engines panel onward) shows total, used, and remaining tonnage with an overweight warning when the design exceeds limits.

## Project Structure

```
aid/
├── public/
│   ├── index.html
│   └── initial-ships.json       # Default ships loaded on first run
├── src/
│   ├── components/
│   │   ├── SelectShipPanel.tsx  # Ship selection screen
│   │   ├── ShipPanel.tsx        # Panel 0 — basic ship info
│   │   ├── EnginesPanel.tsx     # Panel 1 — engines
│   │   ├── FittingsPanel.tsx    # Panel 2 — fittings
│   │   ├── WeaponsPanel.tsx     # Panel 3 — weapons
│   │   ├── DefensesPanel.tsx    # Panel 4 — defenses
│   │   ├── FacilitiesPanel.tsx  # Panel 5 — Rec/Health
│   │   ├── CargoPanel.tsx       # Panel 6 — cargo
│   │   ├── VehiclesPanel.tsx    # Panel 7 — vehicles
│   │   ├── DronesPanel.tsx      # Panel 8 — drones
│   │   ├── CustomPanel.tsx      # Panel 9 — custom items
│   │   ├── BerthsPanel.tsx      # Panel 10 — berths
│   │   ├── StaffPanel.tsx       # Panel 11 — crew requirements
│   │   ├── SummaryPanel.tsx     # Panel 12 — ship summary
│   │   ├── MassSidebar.tsx      # Real-time mass/cost tracker
│   │   ├── FileMenu.tsx         # Save/Load/Print menu
│   │   └── RulesMenu.tsx        # Rules variants menu
│   ├── data/
│   │   └── constants.ts         # Tech levels, engines, weapons, etc.
│   ├── services/
│   │   ├── database.ts          # IndexedDB wrapper
│   │   └── initialDataService.ts
│   ├── types/
│   │   └── ship.ts              # TypeScript interfaces
│   ├── utils/
│   │   ├── calculations.ts      # Mass/cost aggregation helpers
│   │   ├── printContent.ts      # Shared print HTML generator
│   │   └── shipDefaults.ts      # Ship initialization helpers
│   ├── test/                    # Test utilities
│   ├── App.tsx                  # Main app component
│   ├── App.css                  # Global styles
│   └── main.tsx                 # React entry point
├── dist/                        # Production build (generated)
├── package.json
├── vite.config.js               # Vite configuration
├── tsconfig.json
├── jest.config.cjs
├── CLAUDE.md
└── README.md
```

## Development Commands

```bash
pnpm install         # Install dependencies
pnpm dev             # Development server on port 5173
pnpm start           # Build, then preview the production build (port 4173)
pnpm build           # Build for production
pnpm preview         # Preview production build
pnpm lint            # Lint source files
pnpm test:run        # Run tests once (CI)
pnpm test            # Run tests in watch mode

# Database management (dev-only; these don't reach a real browser's saved ships - see CLAUDE.md)
pnpm extractDB       # Export ships from IndexedDB to JSON files
pnpm preloadDB       # Import ships from JSON files to IndexedDB
pnpm flushDB         # Clear all ships from IndexedDB

# To restore the standard ships (Large Liner, Destroyer) to their
# baseline designs, use the in-app "Reset Ships" button on the Select
# Ship screen instead - it leaves any other saved ship untouched.
```

## Engine Performance Data

This application uses engine performance ratings from the Traveller SRD Spacecraft Design rules:
https://www.traveller-srd.com/core-rules/spacecraft-design/

Drive performance by drive letter (A–Z) across hull tonnages is implemented in `src/data/constants.ts` as the `ENGINE_DRIVES` object.

## Technology Stack

- **React 19** with TypeScript
- **Vite** for the dev server and production build
- **Jest** for testing
- **IndexedDB** for browser-local persistence
- **Node.js 24+ (LTS)**
- **pnpm 11+**

## Troubleshooting

1. **Port Already in Use**: The dev server defaults to port 5173 (Vite); change it with `pnpm dev -- --port <port>`
2. **Module Not Found**: Run `pnpm install`; clear cache with `pnpm store prune`
3. **Database Issues**: Browser DevTools → Application → IndexedDB → StarshipDesignerDB

## Contributing

1. Create a feature branch
2. Make your changes
3. Run `pnpm test:run` to verify all tests pass
4. Submit a pull request

## License

This project is part of the aid repository and follows the same licensing terms.
