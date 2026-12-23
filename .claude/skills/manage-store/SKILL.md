---
name: manage-store
description: Add, edit, hide or remove products, categories, video kits and setups in this Gearshelf store, change store settings or sale mode, then check the build. Use when the owner asks to add a product, paste an affiliate link, make a kit for a video, turn on a sale, or change the store's name, colour or links.
---

# Manage the store

All store content lives in two files. Nothing else needs editing for content changes.

- `data/store.json`: store name, tagline, `accent` colour (`#rrggbb`), `instagram`/`youtube` links, `saleMode`,
  `saleTitle`, `notice`, optional `goatcounter` code, `theme` (classic, bold, minimal, neon, playful, editorial),
  `layout` (grid, list, magazine), `kitsFirst`, `categories` and `collections` (video kits and setups).
- `data/products.json`: one object per product.

## Product fields

| Field | Required | Notes |
|---|---|---|
| `title` | yes | Shown on the card and page. |
| `slug` | no | Page address `/p/<slug>/`; made from the title when empty. Never change it once shared, or old links break. |
| `links` | yes | At least one of `amazon`, `flipkart`, `other`. Full `https://` affiliate links (amzn.to and fkrt.it short links are fine). |
| `labels` | no | Custom button text per store, e.g. `{ "amazon": "Buy on Amazon India" }`. |
| `summary` | no | One line, under 200 characters. |
| `body` | no | Why the owner recommends it. Blank lines become paragraphs. |
| `price` | no | Whole rupees, no symbol: `2999`. |
| `dealPrice` | no | Sale price, shown only while `saleMode` is true. |
| `category` | no | A `slug` from `store.json` `categories`. |
| `featured` | no | `true` puts it in Top picks. |
| `hidden` | no | `true` keeps it in the file but off the site. |
| `image` | no | A file name in `public/images/`, e.g. `headphones.jpg` (JPG, PNG, WebP or AVIF). |

## Steps

1. Ask only for what's missing: the affiliate link(s) and a title are enough for a product. Don't invent prices,
   specs or reviews; leave fields out rather than guessing.
2. Edit the JSON. Keep the existing formatting (2-space indent) and order; add new products where the owner wants
   them (default: top of the list).
3. Images: use only photos the owner gives you or took themselves. **Never download product images from Amazon or
   Flipkart**: their affiliate rules forbid it. Save files to `public/images/` with short lowercase names.
4. A video kit is a `collections` entry with `"kind": "kit"`, a `video` link and `products` (slugs, in order). A setup
   uses `"kind": "collection"`.
5. Run `npm run verify`. The build fails with a list of every problem in the data (bad link host, unknown category,
   duplicate slug); fix them all and run it again.
6. Tell the owner what changed and the page address(es). Committing and pushing to the default branch publishes the site
   through `.github/workflows/pages.yml`; do it only when the owner asks.

## Tracking tips to pass on

- Share links with `?ref=<where>` (for example `/p/clip-mic/?ref=ig-reel-42`) so GoatCounter shows which reel sent visitors.
- Buy-button clicks are counted as `buy-<store>-<slug>` events when `goatcounter` is set.
