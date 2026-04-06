# LP Intelligence

A research dashboard for analyzing Meteora DLMM pools and top LPer behavior.
Built to support a disciplined 0.5 → 100 SOL compounding strategy.

## What it does

- **Pool analysis** — loads top LPers for any Meteora pool via lpagent.io API
- **Wallet drill-down** — click any LPer to inspect their full position history
- **Scope toggle** — view positions in this pool only, or all pools
- **Insight strip** — auto-flags copy trades, dominant strategy, win rate quality
- **Compounder** — simulates your compounding path with real variance modeling

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Add your API key

```bash
cp .env.example .env
```

Then edit `.env` and add your lpagent.io API key:

```
REACT_APP_LPAGENT_API_KEY=your_key_here
```

Get an API key at: https://lpagent.mintlify.app/api-key-dashboard/dashboard

### 3. Run locally

```bash
npm start
```

Opens at http://localhost:3000

### 4. Build for production

```bash
npm run build
```

## Usage

1. Paste a Meteora pool address into the top bar
2. Click **Analyze pool** — top LPers load on the left
3. Click any wallet row — their history loads on the right
4. Use the **This pool / All pools** scope toggle to zoom in or out
5. Read the insight strip at the bottom of the drill panel

If you don't have an API key yet, hit **Demo** to explore with mock data.

## File structure

```
src/
  lib/
    api.js        — lpagent.io API calls
    utils.js      — helpers: formatting, signal logic, compounding sim
  hooks/
    useLocalStorage.js  — persists API key + last pool across sessions
  components/
    PoolPanel.jsx   — left panel: top LPers table
    DrillPanel.jsx  — right panel: wallet history + insight
    Compounder.jsx  — compounding simulator tab
    MetricCard.jsx  — reusable stat card
    SignalPill.jsx  — ENTER / WATCH / AVOID badge
  App.jsx         — root component, state, layout
  App.css         — design tokens + base styles
```

## Strategy notes

- Start with **Spot** strategy only until you reach 1 SOL
- SOL/USDC and SOL/USDT pools for your first positions
- Never put more than 60% of your bag in a single position
- Use the pool signal (ENTER / WATCH / AVOID) as a pre-entry filter, not a guarantee
- The copy trade flag in the drill panel matters — don't mirror someone who's just following someone else

## Roadmap ideas

- [ ] Your own wallet tracker (open + closed positions)
- [ ] Pool discovery tab (filter by signal, volume, fee tier)
- [ ] Lookback window selector for top LPer analysis
- [ ] Export position history to CSV
- [ ] Alert when a pool's signal changes
