# UDICFBL Draft Command Center

A live draft-day tool for the **UDICFBL** — an 8-team, NL-only auction keeper fantasy baseball league. Built with React + Vite.

## What it does

Pulls your league's Google Sheet every 30 seconds and surfaces everything you need to make fast, confident auction decisions:

- **Live roster board** — all 8 teams with salary, position, and keeper/drafted status color-coded in real time
- **Draft board** — prospect database cross-referenced across Keith Law (The Athletic), ESPN/Kiley McDaniel, Baseball Prospectus, and BP Dynasty rankings, with taken/available status updating automatically
- **Minors board** — NL-only prospect pool with filters by league/position and claim tracking
- **My team view** — your remaining salary, open roster slots, and keeper salaries
- **Watchlist** — track specific players with notes and get notified when they're taken
- **AI advisor** — chat with Claude (claude-sonnet-4) that has full live draft context: every player taken, your remaining budget, open positions, the scoring system, and prospect rankings

## League rules embedded in the app

- 8 teams, NL-only (`ARI ATL CHC CIN COL LAD MIA MIL NYM PHI PIT SD SF STL WAS`)
- $26M auction salary cap per team, 23 roster spots
- Head-to-head, 21 categories across 3 weekly games:
  - **Game 1 (Hitting):** R, H, D+T, HR, RBI, SB, BA
  - **Game 2 (Pitching):** W, L, S, IP, WHIP, K, ERA
  - **Game 3 (Mixed):** BPA, BB, SO, Holds, K/9, APP, E
- Keeper salaries hardcoded in `src/App.jsx` for the Jayhawks roster

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```
VITE_ANTHROPIC_API_KEY=your-anthropic-key

VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...

# Used only by the seed script — never exposed to the browser
SUPABASE_SECRET_KEY=sb_secret_...
```

- **Anthropic key** — [console.anthropic.com](https://console.anthropic.com)
- **Supabase keys** — create a free project at [supabase.com](https://supabase.com), then go to **Settings → Data API** to copy your Project URL, publishable key, and secret key

### 3. Set up the database

In your Supabase project, open the **SQL Editor**, paste the contents of `supabase/schema.sql`, and click Run. This creates the four tables (`prospects`, `dynasty_players`, `position_rankings`, `blurbs`) and sets up read access.

### 4. Seed the database

Run once from the project root to load all player, prospect, and scouting blurb data into Supabase:

```bash
node --env-file=.env supabase/seed.js
```

Re-running is safe — all inserts are upserts.

### 5. Start the dev server

```bash
npm run dev
```

The app connects to a specific Google Sheet by default (Sheet ID and GID are set at the top of `src/App.jsx`). The sheet must be shared as **"Anyone with the link can view"**. You can override the sheet URL from the settings panel (⚙) in the app.

## Project structure

```
src/
  App.jsx          # Main app — all tabs and UI logic
  lib/
    supabase.js    # Supabase client (reads VITE_SUPABASE_* env vars)
supabase/
  schema.sql       # Run once in Supabase SQL editor to create tables
  seed.js          # Run once with node --env-file=.env to populate tables
```

## Updating data for a new season

Player rankings, blurbs, and prospect lists live in `supabase/seed.js`. To update for a new season:

1. Edit the `BP_NL_DYNASTY`, `BP_NL_POS`, `ESPN_BLURBS`, `LAW_BLURBS`, and `PROSPECTS` arrays/objects in `supabase/seed.js`
2. Re-run the seed script — existing rows are updated in place via upsert

Team-specific data (your roster, keeper salaries, farm system) is still hardcoded at the top of `src/App.jsx`.

## Notes

- The Anthropic and Supabase publishable keys are called directly from the browser. This is fine for local/personal use but the app should not be deployed publicly with those keys exposed.
- The app falls back through multiple CORS proxies if the Google Sheet fetch fails directly.
