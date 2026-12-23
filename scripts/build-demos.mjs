// Builds the public demo site: every store in demos/ (plus the default data/ as "byte-picks") under BASE/<name>/,
// and a page at BASE/ to pick one. Usage: BASE_PATH=/www/ SITE_URL=https://gearshelf.github.io node scripts/build-demos.mjs
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const base = process.env.BASE_PATH ?? '/';
const out = 'dist-demos';
const stores = [
  { name: 'byte-picks', dir: 'data', blurb: 'Tech reviewer · classic look, card grid' },
  { name: 'pixel-arena', dir: 'demos/pixel-arena', blurb: 'Gaming and streaming · neon look, kits first' },
  { name: 'slow-home', dir: 'demos/slow-home', blurb: 'Home and kitchen · minimal look, list rows' },
  { name: 'rep-ready', dir: 'demos/rep-ready', blurb: 'Fitness · playful look, kits first' },
  { name: 'the-edit', dir: 'demos/the-edit', blurb: 'Fashion and lifestyle · editorial look, magazine layout' },
];
const missing = readdirSync('demos').filter((d) => !stores.some((s) => s.dir === `demos/${d}`));
if (missing.length) throw new Error(`Add these demos to the list in scripts/build-demos.mjs: ${missing.join(', ')}`);

for (const s of stores) {
  console.log(`Building ${s.name}`);
  execFileSync('npx', ['astro', 'build', '--outDir', `${out}/${s.name}`], {
    stdio: ['ignore', 'ignore', 'inherit'],
    env: { ...process.env, DATA_DIR: s.dir, BASE_PATH: `${base}${s.name}/` },
    shell: process.platform === 'win32',
  });
}

const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const cards = stores
  .map((s) => {
    const store = JSON.parse(readFileSync(`${s.dir}/store.json`, 'utf8'));
    return `      <li style="--accent:${store.accent}">
        <a href="${base}${s.name}/"><span class="swatch" aria-hidden="true"></span><strong>${esc(store.name)}</strong></a>
        <p>${esc(store.tagline)}</p>
        <p class="how">${esc(s.blurb)}</p>
      </li>`;
  })
  .join('\n');

writeFileSync(
  `${out}/index.html`,
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <title>Gearshelf demo stores</title>
    <meta name="description" content="Five demo affiliate storefronts made with Gearshelf, each with its own look and layout." />
    <style>
      :root { color-scheme: light dark; --bg: light-dark(#f7f7fb, #0f1015); --surface: light-dark(#fff, #181a22); --text: light-dark(#14151a, #eceef4);
        --muted: light-dark(#5b5f6e, #a3a8b8); --line: light-dark(#e2e4ec, #2b2e3b); font-family: system-ui, sans-serif; line-height: 1.5; }
      body { margin: 0; background: var(--bg); color: var(--text); }
      main { width: min(1000px, 100% - 2rem); margin: 0 auto; padding-block: 3rem; }
      h1 { font-size: clamp(1.8rem, 5vw, 2.6rem); margin: 0; letter-spacing: -.02em; }
      .lead { color: var(--muted); margin: .4rem 0 2rem; max-width: 60ch; }
      ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); }
      li { position: relative; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 1.1rem 1.2rem; }
      li:hover { border-color: var(--accent); }
      li a { color: inherit; text-decoration: none; display: flex; align-items: center; gap: .6rem; font-size: 1.15rem; }
      li a::after { content: ''; position: absolute; inset: 0; border-radius: inherit; }
      li a:focus-visible { outline: none; }
      li:has(a:focus-visible) { outline: 3px solid var(--accent); outline-offset: 2px; }
      .swatch { width: 1rem; height: 1rem; border-radius: 4px; background: var(--accent); flex: none; }
      li p { margin: .4rem 0 0; color: var(--muted); }
      li .how { font-size: .88rem; }
      footer { margin-top: 2.5rem; color: var(--muted); font-size: .9rem; }
      footer a { color: inherit; }
    </style>
  </head>
  <body>
    <main>
      <h1>Gearshelf demo stores</h1>
      <p class="lead">Five made-up creators, five looks. Every store is built from the same open-source starter; only its settings file changes. Products and links are placeholders.</p>
      <ul>
${cards}
      </ul>
      <footer>
        <p>Make your own: <a href="https://github.com/Gearshelf/starter">Gearshelf Starter on GitHub</a> (free, MIT licence).</p>
      </footer>
    </main>
  </body>
</html>
`,
);
console.log(`Done: ${out}/`);
