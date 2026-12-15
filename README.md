# How Many Drinks

Snap a drinks fridge, get the stock count. A mobile-first stocktake tool: point your phone at a fridge and every can, bottle and carton is identified, categorised and counted, with the change since the last count at that location.

Live: https://howmanydrinks.com

## How it works
- `public/index.html` – homepage with the animated guide
- `public/count.html` – the app at /count (live camera viewfinder, history saved on the device)
- `DESIGN.md` – design system (Direction B: Stock sheet)
- `src/worker.js` – Cloudflare Worker: serves the app, redirects www to the apex, adds security headers, and handles `POST /api/count` by sending the photos to Claude with a shelf-by-shelf counting prompt
- Rate limited to 10 counts per minute per visitor

## Deploy
Cloudflare Workers Builds is connected to this repo: every push to `main` deploys (`npx wrangler deploy`). Set the `ANTHROPIC_API_KEY` secret on the Worker in the Cloudflare dashboard (Settings → Variables and secrets).

Model is set by `MODEL` in `wrangler.toml` (default `claude-opus-5-5`; `claude-sonnet-5-5` is cheaper).

Part of [30 Products 30 Days](https://30products30days.com).
