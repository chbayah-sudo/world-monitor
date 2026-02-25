# World Simulator

<p align="center">
  <img src="assets/Demo.png" alt="World Simulator Demo" width="100%" />
</p>

Cinematic world-intelligence demo built with Next.js, Mapbox GL, deck.gl, and Zustand.

## What Is Implemented

### Core experience
- Globe-first startup view.
- Automatic demo boot sequence: globe for 3 seconds, then auto-focus on San Francisco.
- Second-stage auto fly-in to a major SF road corridor (street-level cinematic camera).
- Country selection with dynamic data overlays and simulation controls.

### Visual and interaction features
- 3D map mode with building extrusions and terrain support where style/source allows.
- Cinematic camera commands (`Skyline`, `Tour`, broadcast mode).
- Human avatar agents rendered as icon sprites (not basic dots).
- Animated mobility, sentiment, and event layers.
- Mission Control command panel for scenario actions.
- Repositioned control surfaces to avoid panel overlap.

### Live Ops / CCTV wall
- Interactive `Live Ops` camera wall panel.
- Clickable camera tiles that move the map camera to tactical viewpoints.
- SF demo mode includes embedded real public live feeds (YouTube live streams) in camera tiles.
- One-click SF signature route trigger from Live Ops and Mission Control.

### SF-specific demo mode
- Automatic San Francisco default territory on launch.
- SF-only cinematic `SF Demo` route for presentations.
- SF-conditioned Live Ops enhancements (real live feed embeds + route trigger).

## Demo Flow (Recommended For Presentation)
1. Launch app.
2. Let globe intro run for ~3 seconds.
3. App auto-selects San Francisco and flies to major-road view.
4. Open `Mission Control` and use:
   - `Pulse` to activate mobility/social layers.
   - `Live Ops` to open CCTV wall.
   - `SF Demo` to run signature cinematic route.
5. In `Live Ops`, click camera tiles to jump between viewpoints.

## Project Structure
- `apps/web/src/components/map/` map setup, deck overlay, layer builders, camera events
- `apps/web/src/components/ui/` HUD, controls, Mission Control, Live Ops wall
- `apps/web/src/components/panels/` broadcast/simulation/people side panels
- `apps/web/src/lib/` mock data generators and API adapters
- `apps/web/src/store/` Zustand app state

## Local Run

### Prerequisites
- Node.js 18+
- npm

### Install
```bash
npm install
```

### Environment
Create `apps/web/.env.local` with:
```bash
NEXT_PUBLIC_MAPBOX_TOKEN=your_mapbox_token
OPENWEATHER_API_KEY=your_openweather_key
NEWSAPI_KEY=your_newsapi_key
```

### Start dev server
```bash
npm run dev
```

## Scripts
From repo root:
- `npm run dev` start Next.js app in `apps/web`
- `npm run build` production build for `apps/web`

## Notes
- Live CCTV embeds depend on external stream availability and browser/network policy.
- If visuals look stale after updates, do a hard refresh to clear cached client assets.
