# Gearshelf Starter

A free, open-source storefront for creators who share Amazon and Flipkart affiliate links. Each product gets its own
page with buy buttons, plus categories, price filters, video kits ("everything from this video"), setups, sale mode
and dark mode. It's a static site: your products live in one JSON file in your repo and GitHub Pages hosts it for free.

**Demo:** https://gearshelf.github.io/www/

## Get your store online (about 10 minutes)

1. **Fork** this repo (keep it public: GitHub Pages is free for public repos).
2. In your fork: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Edit `data/store.json` (your name, tagline, colour, links) and `data/products.json` (your products and affiliate
   links). Put your own product photos in `public/images/`.
4. Commit to your default branch. The **Deploy to GitHub Pages** action builds and publishes the site to
   `https://<you>.github.io/<repo>/`. Rename the fork to `<you>.github.io` to serve it from the root instead.

Custom domain: add it under Settings → Pages, then point your DNS at GitHub Pages.

## Adding products

```json
{
  "title": "65W GaN charger, 3 ports",
  "summary": "Charges a laptop, phone and earbuds from one plug.",
  "price": 2999,
  "category": "charging",
  "featured": true,
  "image": "gan-charger.jpg",
  "links": {
    "amazon": "https://amzn.to/xxxx",
    "flipkart": "https://fkrt.it/xxxx"
  }
}
```

All fields are listed in `.claude/skills/manage-store/SKILL.md`. The build checks your data and lists every mistake
(wrong link host, unknown category, duplicate page address) so nothing broken goes live.

Use your own photos. Amazon's and Flipkart's affiliate rules don't allow copying their product images.

## Edit it with Claude

The repo includes a Claude Code skill. Open your fork in Claude Code and ask in plain words:

> Add this product to my store: https://amzn.to/xxxx, "Pocket USB-C DAC", ₹2,499, in Audio, mark it as a top pick.

> Make a video kit called "My reel shooting kit" with the gimbal, the clip mic and the power bank, linked to https://youtu.be/xxxx.

> Turn on sale mode with the banner "Big Billion Days deals are live".

Starting from scratch? Paste this into Claude Code in an empty folder:

> Fork https://github.com/Gearshelf/starter into my GitHub account, clone it, set it up for my store called "<name>",
> add these products: <links>, run `npm run verify`, and tell me how to turn on GitHub Pages.

## Local development

```sh
npm install
npm run dev      # http://localhost:4321
npm run verify   # type check, tests, production build
```

Node 22.12 or newer.

## Change the look

In `data/store.json`:

- `"theme"`: `classic` (default), `bold`, `minimal`, `neon` (always dark), `playful` or `editorial`.
- `"layout"`: `grid` (default), `list` or `magazine` (the first product shown big).
- `"kitsFirst": true` puts your kits and setups above the product picks.

See all of them in the [demo stores](https://gearshelf.github.io/www/). Their data is in `demos/`; preview one with
`DATA_DIR=demos/pixel-arena npm run dev`, or build them all into `dist-demos/` with
`BASE_PATH=/www/ npm run build:demos`. You can delete `demos/` in your own copy.

## Analytics (optional, free)

Set `"goatcounter": "<your-code>"` in `data/store.json` after creating a free account at goatcounter.com. Page views and
buy-button clicks are counted. Add `?ref=ig-reel-42` to links you share to see which post sent visitors.

## Want more?

The hosted **Gearshelf platform** adds an admin panel, image uploads, one-tap short links with QR codes, per-reel click
analytics, "open in the Amazon app" from Instagram, and nightly broken-link checks. Open an issue in this repo to ask about it.

## License

MIT. Shared storefront files under `src/components`, `src/layouts`, `src/styles` and `src/lib` are kept in step with
the Gearshelf platform.
