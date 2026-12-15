# How Many Drinks — design system (Direction B: Stock sheet)

The printed stocktake count sheet, made digital. Black rules on bright white, condensed figures, and a highlighter yellow for the one thing to do next or the one thing to check. Every page and asset follows this guide; extend the guide before adding anything it doesn't cover.

## Colour

| Token | Hex | Use |
|---|---|---|
| `--sheet` | `#FFFFFF` | Page and screen ground |
| `--ink` | `#111111` | Text, rules, borders, icons |
| `--hl` | `#FFE600` | Highlighter: primary buttons, items to check, the active step, one emphasised phrase per heading at most |
| `--rule` | `#ECECEC` | Faint ruled lines (sheet texture), disabled fills |
| `--muted` | `#444444` | Secondary text (meta lines, notes); passes 9.7:1 on white |
| `--dark` | `#111111` / `--hl` text | The camera screen and dark bands: ink ground, white or highlighter on it |

No other colours in UI. Product colours appear only inside illustrations of drinks.
There is no dark theme: the sheet stays white so it reads in bright cool rooms.

## Type

- **Archivo Narrow 700** — headings, figures, buttons, labels. Headings and labels are UPPERCASE.
- **Archivo 400/600** — body text, product names, meta lines. Sentence case.
- Scale (px): figure 84 · h1 clamp(48, 7.4vw, 104) · h2 clamp(34, 4.6vw, 60) · h3 22–26 · body 17 · meta 12–14 · label 12–15. Line-height 0.92 for display, 1.55 for body.
- Numbers use tabular figures in lists.

## Rules and spacing

- Rules: 4px ink for section and header borders, 2px for group headers and buttons, 1px between rows.
- Spacing steps: 4, 8, 12, 16, 20, 28, 40, 56, 72. Side gutter 20px; content max-width 1200px.
- Corners are square. The only round things are the shutter button and the phone frame.

## Components

- **Primary button**: highlighter fill, 4px ink border (3px in nav), Archivo Narrow 700 uppercase, min-height 56px in the app, 48px on the web.
- **Secondary button**: white fill, same border.
- **Stepper**: two 44×44 square buttons with 2px border around a 22px Archivo Narrow figure.
- **Row**: product name (Archivo 600 15px) over a meta line (12px muted), change column, count stepper; 1px rule below. Items to check: name highlighted.
- **Group header**: uppercase label and subtotal, 2px rule below.
- **Total block**: 84px figure left, label stack right (drinks · products, change since last count, to check on highlighter).
- **Shutter**: 80px circle, highlighter fill, 6px white ring, on the ink camera screen.
- **Badge**: "PART OF 30 PRODUCTS 30 DAYS", 3px ink border, links to https://30products30days.com.
- **Buy me a drink**: "🍾 BUY ME A DRINK · $5", highlighter fill, 3px ink border, sits beside the badge in every footer; links to the Stripe payment link (A$5 preset, customer can change). The bottle emoji is the one emoji allowed in the UI.

## Motion

Short and mechanical: 150–250ms, ease-out. Homepage hero on load (about 1.4s in all): the sheet rules draw left to right, the label row fades in, headline words drop up into place one after another, the highlighter swipes across the highlighted phrase, then the paragraph, button and guide arrive. The homepage guide loops scan → snap → count → result. Under `prefers-reduced-motion` all animation stops and the guide shows the finished count.

## Voice

Plain, short, practical, written for the person holding the fridge door. Say what it does and how long it takes. No hype, no "AI-powered", no exclamation marks. Never claim accuracy figures beyond what has been tested.

## Assets

- OG / Twitter image 1200×630: white sheet, ruled lines, "HOW MANY DRINKS" in Archivo Narrow, the result phone, highlighter on the call-out.
- Icons: a yellow square with an ink tally (four strokes and a slash), square corners; favicon.svg, favicon.ico, apple-touch-icon 180, icon-192, icon-512 (maskable safe zone respected).
