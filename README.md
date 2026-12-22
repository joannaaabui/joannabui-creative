# Joanna Bui — Creative

A photography showcase: five rolls and one endless miscellany. Static HTML, CSS and vanilla JS, no build step.

- `index.html` — the shell (header, footer, one section per view)
- `styles.css` — paper, ink, one mono, one serif
- `app.js` — hash router and the five views: `#wall`, `#archive/N`, `#index`, `#book/KK/I`, `#about`
- `data.js` — every roll, place, date, caption and link. **Edit this to change content.**
- `photos/<roll>/<n>.jpg` — the photos

## Run locally

```powershell
npx serve .
```

## Deploy

Deployed on Vercel as a static site (`vercel.json` only sets clean URLs and long cache headers for photos).
