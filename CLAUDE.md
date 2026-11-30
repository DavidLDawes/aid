# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **Traveller Starship Designer** — a React-based web application for designing starships (100–2,000 tons) based on the Traveller SRD (System Reference Document) spacecraft design rules. The application uses IndexedDB for local persistence and features a multi-panel wizard interface for configuring all aspects of a ship.

## General Rules

When you spend time searching for commands to typecheck, lint, build, or test, you should ask the user if it's okay to add those commands to CLAUDE.md. Similarly, when learning about code style preferences or important codebase information, ask if it's okay to add that to CLAUDE.md so you can remember it for next time.

## Common Development Commands

```bash
# Install dependencies
pnpm install

# Local development (Vite dev server, port 5173)
pnpm dev

# Build for production (tsc + vite build)
pnpm build

# Build then preview production build (vite preview, port 4173)
pnpm serve

# Preview an existing production build
pnpm preview

# Linting
pnpm lint

# Testing
pnpm test               # Run tests in watch mode
pnpm test:ui            # Run tests with UI
pnpm test:run           # Run tests once (used in CI)

# Database management (see caveat below - these do NOT touch a real browser's saved ships)
pnpm extractDB          # Export ships from a throwaway in-memory IndexedDB to JSON (see caveat)
pnpm preloadDB          # Import ships from JSON into a throwaway in-memory IndexedDB (see caveat)
pnpm flushDB            # Clear ships from a throwaway in-memory IndexedDB (see caveat)
pnpm apply-feature      # Apply feature branches to ships
```

**Note**: `pnpm test` may fail on Node v24 due to a fake-indexeddb compatibility issue. Use `node_modules\.bin\jest.cmd --no-coverage` directly.

**Caveat — `extractDB`/`preloadDB`/`flushDB` are dev-only stubs, not real data tools**: these three scripts run in Node against `fake-indexeddb`, a pure in-memory reimplementation with no persistence across process runs and no connection whatsoever to a real browser's IndexedDB. Every invocation gets a fresh, empty, throwaway database, so `extractDB` always reports 0 ships and `flushDB` always reports "already empty" — they cannot read or write a real user's saved ship designs. There used to be a fourth script, `setInitialDB`, that chained these together and was documented as "reset DB to initial state"; in practice it did the opposite — because `extractDB` always found 0 ships, it silently copied a stale `data-dumps/ships-export.json` (whatever happened to be sitting on disk) over the real `public/initial-ships.json` baseline. It's been removed. **To actually restore the standard ships (Free Trader, Fat Trader, Far Trader, Scout) to their baseline designs, use the in-app "Reset Ships" button on the Select Ship screen** (`SelectShipPanel.tsx` → `initialDataService.resetStandardShips()`) — that runs in the real browser and can actually reach the real IndexedDB. It matches by ship name (via `saveOrUpdateShipByName`), so it only overwrites those four names, whether the user deleted or changed them; any other ship the user has added is left untouched.

## Project Directory Structure

```
aid/
├── index.html                   # HTML template (Vite entry)
├── public/                      # Static assets
│   └── initial-ships.json      # Default ships loaded on first run
├── src/                        # Source code
│   ├── components/             # React UI components
│   │   ├── SelectShipPanel.tsx # Ship selection screen
│   │   ├── ShipPanel.tsx       # Basic ship info (panel 0)
│   │   ├── EnginesPanel.tsx    # Engines configuration (panel 1)
│   │   ├── FittingsPanel.tsx   # Fittings configuration (panel 2)
│   │   ├── WeaponsPanel.tsx    # Weapons configuration (panel 3)
│   │   ├── DefensesPanel.tsx   # Defenses configuration (panel 4)
│   │   ├── FacilitiesPanel.tsx # Rec/Health facilities (panel 5)
│   │   ├── CargoPanel.tsx      # Cargo bays (panel 6)
│   │   ├── VehiclesPanel.tsx   # Vehicles (panel 7)
│   │   ├── DronesPanel.tsx     # Drones (panel 8)
│   │   ├── BerthsPanel.tsx     # Berths (panel 9)
│   │   ├── StaffPanel.tsx      # Crew requirements (panel 10)
│   │   ├── SummaryPanel.tsx    # Ship summary (panel 11)
│   │   ├── MassSidebar.tsx     # Real-time mass/cost tracker
│   │   ├── FileMenu.tsx        # Save/Load/Print menu
│   │   └── RulesMenu.tsx       # Rules variants menu
│   ├── data/                   # Game data and constants
│   │   └── constants.ts        # Tech levels, engines, weapons, etc.
│   ├── services/               # Business logic
│   │   ├── database.ts         # IndexedDB wrapper
│   │   └── initialDataService.ts # Initial data loader
│   ├── types/                  # TypeScript definitions
│   │   └── ship.ts             # Ship interfaces
│   ├── utils/                  # Utility functions
│   │   └── sparesCalculation.ts
│   ├── test/                   # Test utilities
│   ├── App.tsx                 # Main app component
│   ├── App.css                 # Global styles
│   └── main.tsx                # React entry point
├── dist/                       # Production build output (generated)
├── package.json                # Dependencies and scripts
├── vite.config.js              # Vite configuration
├── tsconfig.json               # TypeScript configuration
├── tsconfig.app.json           # TypeScript configuration for app
├── jest.config.cjs             # Jest configuration
├── babel.config.cjs            # Babel configuration
├── CLAUDE.md                   # This file
└── README.md                   # Project README

Test files are co-located with source files using .test.ts/.test.tsx extension
```

## Build System & Technology Stack

- **Build Tool**: Vite (with @vitejs/plugin-react)
- **Frontend**: React 19 with TypeScript
- **Testing**: Jest with Testing Library
- **Database**: IndexedDB (via fake-indexeddb for tests) — browser-based local storage
- **Bundler Config**: `vite.config.js` — entry point is `index.html` → `src/main.tsx`
- **Dev Server**: Vite defaults (dev 5173, preview 4173)
- **Node Version**: >=22 (specified in package.json engines)

## Architecture Overview

### Core Application Structure

**Main Entry Point**: `src/App.tsx`
- Central state management for entire ship design
- Orchestrates 12 specialized panels in a wizard flow
- Handles mass/cost calculations and validation
- Manages file operations (save/load/print)
- Implements "Rules Menu" system for optional rule sets (e.g., antimatter drives)

**Panel Flow**: Ship → Engines → Fittings → Weapons → Defenses → Rec/Health → Cargo → Vehicles → Drones → Berths → Staff → Ship Design

### Key Design Patterns

1. **Wizard UI Pattern**: User progresses through panels sequentially. Each panel validates before allowing advancement.

2. **Centralized State**: `App.tsx` maintains the complete `shipDesign` object containing all ship components (ship, engines, fittings, weapons, defenses, berths, facilities, cargo, vehicles, drones).

3. **Mass & Cost Tracking**: Real-time calculations in `App.tsx`:
   - `calculateMass()`: Sums masses from all components + fuel + reloads
   - `calculateCost()`: Sums costs from all components
   - `calculateStaffRequirements()`: Determines crew needs based on ship systems
   - Validation prevents over-mass designs

4. **Database Service Pattern**: `src/services/database.ts` provides IndexedDB abstraction
   - Ships are stored with unique names (enforced by unique index)
   - Auto-initialization loads `public/initial-ships.json` on first run
   - Handles version migrations (currently at version 2)

### Critical Data Files

**`src/data/constants.ts`**: Central source of truth for game rules
- Tech levels (A–H mapping to TL 10–17+)
- Engine performance tables (power plant, maneuver, jump drives)
- Weapon types, defense types, vehicle types, drone types
- Fuel calculation formulas
- Staff calculation helpers

**`src/types/ship.ts`**: TypeScript interfaces for all ship components
- `ShipDesign`: Root interface containing all component arrays
- Component interfaces: `Engine`, `Fitting`, `Weapon`, `Defense`, `Berth`, `Facility`, `Cargo`, `Vehicle`, `Drone`
- `StaffRequirements`: Crew calculation results
- `MassCalculation`, `CostCalculation`: Calculation result types

### Component Architecture

Components follow a consistent pattern:
- **Props**: Receive current state + `onUpdate` callback
- **State**: Local UI state only (selections, toggles)
- **Updates**: Call `onUpdate` with new array/object to update parent
- **Validation**: Display warnings but allow invalid states (validation enforced at panel navigation level)

Example: `WeaponsPanel` manages weapon selection UI but calls `onUpdate(weapons)` to update App state.

### Architecture Best Practices

**Immutable State Updates:**
```typescript
// GOOD: Spread operator for immutability
const newItems = [...items, newItem];
onUpdate(newItems);

// AVOID: Direct mutation
items.push(newItem);
onUpdate(items);
```

**Calculate, Don't Store:**
```typescript
// GOOD: Calculate derived values when needed
const mass = calculateMass();
const cost = calculateCost();

// AVOID: Store calculated values in state
const [totalMass, setTotalMass] = useState(0);
```

### Database Persistence

**IndexedDB Schema** (version 3):
- **Object Store**: `ship_ships` (renamed from `ships` in v3 so main and capital branch records coexist in the same `StarshipDesignerDB` database)
- **Key Path**: `id` (auto-increment)
- **Indexes**:
  - `name` (unique) on `ship.name` — enforces unique ship names
  - `createdAt` on `createdAt` — for sorting
- **Migration Logic**: v3 migrates legacy `ships` records into `ship_ships`, deduplicating names (keeps oldest). Migration code must stay callback-based — no async/await inside `onupgradeneeded` (the versionchange transaction auto-commits when no requests are pending)

**Initial Data**: On first load, if DB is empty, loads ships from `public/initial-ships.json` via `initialDataService.ts`

**Data Cleanup**: `constants.ts` includes `cleanInvalidCargo()` to remove deprecated cargo types when loading ships

## Important Implementation Details

### Mass Calculation

The `calculateMass()` function in App.tsx handles:
- Engine masses (sum of mass for each engine)
- Fitting masses
- Weapon masses × quantity
- Defense masses × quantity
- Facility masses × quantity
- Berth masses × quantity
- Vehicle masses × quantity
- Drone masses × quantity
- Cargo tonnage (uses `tonnage` property, not `mass`)
- Fuel mass via `calculateTotalFuelMass()` with optional antimatter rule
- Missile/sand reload storage (direct tonnage)

**Watch out**: Defense/weapon/berth/vehicle/drone mass is stored **per-unit**. Always multiply by `quantity` when summing — don't just sum the `mass` field directly.

### Staff Requirements Logic

`calculateStaffRequirements()` in App.tsx:
- **Engineers**: Based on ship tonnage tiers and engine mass (1 per 100 tons)
- **Gunners**: 1 per 10 turrets of a given type, rounded up per type (Hard Points excluded). Example: 3 missile turrets + 4 pulse laser turrets = 2 gunners
- **Stewards**: 1 per 8 staterooms (rounded up)
- **Medical**: Calculated by `calculateMedicalStaff()` based on medical facilities
- **Service**: For vehicle/drone maintenance

Small ships (100–200 tons) can combine pilot/navigator roles and skip stewards.

### Tech Level Dependencies

Many features are tech-level gated:
- Maximum jump performance: TL A=J1, TL B=J2, … TL F+=J6. With the "Longer Jumps" rule: TL G up to J-8, TL H up to J-10
- Jump drive options in EnginesPanel are filtered by `getMaxJumpByTechLevel()`; lowering the tech level (or disabling Longer Jumps) removes a now-illegal jump drive from the design
- Vehicle availability: Most vehicles have minimum TL requirements; lowering the tech level drops too-advanced vehicles from the design
- Changing hull size clears engine and fuel selections (drive tables are per-hull) and re-tiers the bridge mass/cost
- Default new-ship tech level is C (at TL A the smallest jump drive on a 100-ton hull already exceeds J-1)

Use helper functions: `isTechLevelAtLeast()`, `getMaxJumpByTechLevel()`, `getTechLevelIndex()`

### Rules System

`activeRules` state (Set<string>) enables optional rule sets:
- `'spacecraft_design_srd'`: Always enabled (base rules)
- `'antimatter'`: Antimatter drives (TL-H; fuel takes 10% of normal tonnage)
- `'longer_jumps'`: Extended jumps (TL-G+): raises the jump cap to J-8 (TL G) / J-10 (TL H) and synthesizes "Extended Drive" options (codes `X7`–`X10`) for jump drives and power plants by extrapolating drive mass/cost

Rules affect calculations (e.g., fuel mass with antimatter) — check `activeRules.has('rule_id')` before applying rule-specific logic. RulesMenu must notify App via `onRuleChange` when a rule is force-disabled by a tech level change, or `activeRules` desyncs.

### External Fuel Source

`ship.external_fuel` (optional boolean, chosen on the Engines panel): jump fuel is supplied by external fuelers at departure, so no jump fuel tankage is carried. Requires 1% of hull tonnage in jump batteries (`calculateJumpBatteryMass()`), which antimatter does not reduce, and restricts jumps to systems with fueler support. Hull size changes reset it.

### Hull Configuration

`ship.configuration` is standard, streamlined or distributed. `ship.configuration_shape` (optional) is the shape within it, listed in `CONFIGURATION_TYPES` (`constants.ts`): wedge, cone, sphere or cylinder for standard (default wedge); wing, disk or lifting body for streamlined (default lifting body); none for distributed.

Built-in ships and designs saved before shapes existed store no shape, so read it through `getConfigurationShape()`, which falls back to the default, rather than the field directly. The first line of the CSV uses `getConfigurationName()` ("Standard Wedge configuration"); the Summary page, the rest of the CSV and print still show the plain `ship.configuration`. Shape has no effect on mass, cost or crew.

### Print Functionality

`handleFilePrint()` in App.tsx opens a new window and calls `generateShipPrintContent()` (in `src/utils/printContent.ts`) to produce a standalone HTML document mirroring SummaryPanel's table (hull, components, fuel, reloads, crew).

### Cost Calculation

`calculateCost()` in App.tsx includes the hull cost (`getHullCost()` from HULL_SIZES), all component costs, missile reloads (1 MCr/ton), and sand reloads (0.1 MCr/ton). Bridges follow the SRD: 0.5 MCr per 100 tons of ship; half bridges are half tonnage at 75% of the full bridge cost. Launch tubes cost 0.5 MCr per ton of tube (12.5 MCr per ton of vehicle capacity). The Summary/CSV/print line items must stay in sync with `calculateCost()` so the totals row equals the sum of rows.

## Testing Approach

- **Test Runner**: Jest with jsdom environment
- **Test Location**: Co-located with source files (`.test.ts` extension)
- **Setup Files**:
  - `jest.setup.js`: Global mocks
  - `src/test/setup.ts`: Testing Library setup
  - `jest-environment-jsdom-with-structuredclone.js`: Custom environment for structuredClone support
- **Coverage**: Focus on utility functions, constants, and services
- **Mocking**: `fake-indexeddb` for IndexedDB tests
- **Babel**: `jest.config.cjs` resolves the transform with `require.resolve('babel-jest')`. Keep it that way: a bare `'babel-jest'` picks the copy `jest-config` ships, which runs `@babel/core` 7 and leaves TypeScript annotations in place with the Babel 8 preset (`SyntaxError: Unexpected token ';'` in most suites).

## File Operations

The app supports standard file operations via FileMenu component:
- **Save (Ctrl+S)**: Updates existing ship in DB
- **Save As (Ctrl+Shift+S)**: Prompts for new name and creates copy
- **Print (Ctrl+P)**: Opens print dialog with ship summary
- **Back to Ship Select**: Returns to ship selection panel

Ship names must be unique (enforced by DB unique index). Attempting to save duplicate names will throw an error.

## Deployment

Production deploys as a Cloudflare Worker (`wrangler deploy`, see `wrangler.jsonc`) serving the Vite `dist/` build under `/ShipDesign` at `srd-tools.com`. There is no Docker deployment path — a stale `Dockerfile` (pre-Vite webpack dev server, port 8080) was removed.

## Dependabot

`.github/dependabot.yml` lives only on `main` (Dependabot reads it from the default branch) and has one npm block per active branch: `main`, `capital`, `megastructure`. **Every `ignore` entry must have a matching hold in `.github/dependency-holds.yml`** giving the reason, the PR refs, and a `clear_when` condition (`peer_supports` when the blocker is a peer range, otherwise `version_after` or `issue_closed`). Add or remove the two together. git-mgr (VirtualSoundPNW/git-mgr) checks the holds daily and reports, per branch, when an ignore can be lifted and what must be bumped first; it lists any ignore without a hold. Keep shared dependency ranges identical across the three branches (e.g. `typescript` is `~6.0.3` everywhere).

**Overrides with an upper bound are holds too.** In `pnpm-workspace.yaml` `overrides` (and `package.json` `pnpm.overrides`/`overrides`/`resolutions`), an entry like `'pkg': '>=1.2.3 <2'` blocks the next major on this branch just like a Dependabot ignore, even after the ignore is removed (that is what broke the Babel 8 PRs #379–#381). git-mgr flags these. For a security floor, key the override to the vulnerable versions instead, e.g. `'undici@<7.29.1': '>=7.29.1 <8'`: old copies are raised past the advisory, nothing newer is capped, and no hold is needed. A real cap needs a hold like an ignore does.

## Debugging Tips

1. **Database Issues**: Check browser DevTools → Application → IndexedDB → StarshipDesignerDB
2. **Mass Calculation Problems**: Add console.log in `calculateMass()` to trace component contributions
3. **Panel Validation**: Check `isCurrentPanelValid()` and `canAdvance()` in App.tsx
4. **Initial Data Loading**: Check `SelectShipPanel.tsx` and `initialDataService.ts` for DB initialization logic
5. **Weapon/Defense Cleanup**: Non-standard weapons are automatically removed on ship load (see `handleLoadShip()`)

## Common Modifications

**Adding a new component type**:
1. Add interface to `src/types/ship.ts`
2. Add array to `ShipDesign` interface
3. Add panel component in `src/components/`
4. Add case to `renderCurrentPanel()` in App.tsx
5. Update `calculateMass()` and `calculateCost()`
6. Add to initial ship design state in App.tsx
7. Update `MassSidebar.tsx` to include new category
8. Update `SummaryPanel.tsx` CSV/print/display to include new items
9. Update all test mock data to include empty array for new field

**Adding a new rule**:
1. Add rule definition to RulesMenu component
2. Add rule ID to `activeRules` checks where needed
3. Update calculation functions to use `activeRules.has('rule_id')`

**Modifying validation**:
- Panel-specific validation in `isCurrentPanelValid()` switch statement
- Mass overweight check in `canAdvance()`

## Known Issues & Quirks

- Ship names in DB are stored as `ship.name` (nested property) for indexing
- `public/initial-ships.json` is loaded once on first DB initialization — subsequent changes require DB flush
- TESTING.md incorrectly mentions Vitest, but project uses Jest
- Weapon and defense turrets share the same mount pool (hull tonnage / 100); both panels must count each other's turrets when enforcing the limit
