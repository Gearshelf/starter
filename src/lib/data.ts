import { LAYOUTS, THEMES, type Category, type Collection, type Layout, type Merchant, type Org, type Product, type Theme } from './store/types';
import { MERCHANTS, cleanAffiliateUrl, slugify } from './validate';

export interface StoreFile {
  name: string;
  tagline?: string;
  accent?: string;
  instagram?: string;
  youtube?: string;
  saleMode?: boolean;
  saleTitle?: string;
  notice?: string;
  goatcounter?: string;
  theme?: string;
  layout?: string;
  kitsFirst?: boolean;
  categories?: { slug: string; name: string }[];
  collections?: { slug: string; name: string; kind?: 'kit' | 'collection'; description?: string; video?: string; products: string[] }[];
}

export interface ProductFile {
  slug?: string;
  title: string;
  summary?: string;
  body?: string;
  price?: number;
  dealPrice?: number;
  category?: string;
  featured?: boolean;
  hidden?: boolean;
  image?: string;
  links: Partial<Record<Merchant, string>>;
  labels?: Partial<Record<Merchant, string>>;
}

export interface StoreData {
  org: Org;
  goatcounter: string;
  categories: Category[];
  products: Product[];
  collections: (Collection & { products: Product[] })[];
}

const money = (n: unknown) => (typeof n === 'number' && Number.isInteger(n) && n >= 0 ? n : null);

/** Turns the two JSON files into store data, failing the build with a clear message on bad entries. */
export function parseData(store: StoreFile, files: ProductFile[]): StoreData {
  const errors: string[] = [];
  if (!store.name) errors.push('store.json: "name" is required.');
  const categories = (store.categories ?? []).map((c) => ({ id: c.slug, slug: slugify(c.slug), name: c.name }));
  const seen = new Set<string>();
  const products: Product[] = [];
  files.forEach((f, i) => {
    const where = `products.json #${i + 1} (${f.title ?? 'no title'})`;
    const slug = slugify(f.slug || f.title || '');
    if (!f.title) errors.push(`${where}: "title" is required.`);
    if (!slug) errors.push(`${where}: needs a "slug" or a title with letters or numbers.`);
    if (seen.has(slug)) errors.push(`${where}: slug "${slug}" is used twice.`);
    seen.add(slug);
    if (f.category && !categories.some((c) => c.slug === f.category)) errors.push(`${where}: category "${f.category}" isn't in store.json.`);
    const links = MERCHANTS.flatMap((m) => {
      const raw = f.links?.[m];
      if (!raw) return [];
      const url = cleanAffiliateUrl(m, raw);
      if (!url) {
        errors.push(`${where}: the ${m} link isn't a valid https ${m === 'other' ? '' : `${m} `}link.`);
        return [];
      }
      return [{ merchant: m, url, label: f.labels?.[m] ?? '' }];
    });
    if (links.length === 0 && !errors.some((e) => e.startsWith(where))) errors.push(`${where}: add at least one link under "links".`);
    if (f.image && !/^[\w.-]+\.(jpe?g|png|webp|avif)$/i.test(f.image)) errors.push(`${where}: "image" must be a file name in public/images, like headphones.jpg.`);
    if (f.hidden) return;
    products.push({
      id: slug, slug, title: f.title, summary: f.summary ?? '', body: f.body ?? '', priceInr: money(f.price), dealPriceInr: money(f.dealPrice),
      imageKey: f.image || null, featured: !!f.featured, categoryId: f.category ?? null, links,
    });
  });
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const collections = (store.collections ?? []).map((c) => {
    const missing = c.products.filter((s) => !bySlug.has(s));
    if (missing.length) errors.push(`store.json collection "${c.slug}": unknown products ${missing.join(', ')}.`);
    const videoUrl = c.video ? cleanAffiliateUrl('other', c.video) : null;
    if (c.video && !videoUrl) errors.push(`store.json collection "${c.slug}": "video" must be an https link.`);
    return {
      id: c.slug, slug: slugify(c.slug), name: c.name, kind: c.kind === 'kit' ? ('kit' as const) : ('collection' as const),
      description: c.description ?? '', videoUrl, products: c.products.flatMap((s) => bySlug.get(s) ?? []),
    };
  });
  if (store.theme && !(THEMES as readonly string[]).includes(store.theme)) errors.push(`store.json: "theme" must be one of ${THEMES.join(', ')}.`);
  if (store.layout && !(LAYOUTS as readonly string[]).includes(store.layout)) errors.push(`store.json: "layout" must be one of ${LAYOUTS.join(', ')}.`);
  if (errors.length) throw new Error(`Fix your store data:\n- ${errors.join('\n- ')}`);
  const url = (u?: string) => (u ? cleanAffiliateUrl('other', u) ?? undefined : undefined);
  return {
    org: {
      id: 'store', slug: 'store', name: store.name, tagline: store.tagline ?? '',
      settings: {
        accent: /^#[0-9a-f]{6}$/i.test(store.accent ?? '') ? store.accent : '#6d5dfc', instagram: url(store.instagram), youtube: url(store.youtube),
        saleMode: !!store.saleMode, saleTitle: store.saleTitle || undefined, notice: store.notice || undefined,
        theme: (store.theme as Theme) || undefined, layout: (store.layout as Layout) || undefined, kitsFirst: !!store.kitsFirst,
      },
    },
    goatcounter: /^[a-z0-9-]+$/.test(store.goatcounter ?? '') ? (store.goatcounter as string) : '',
    categories,
    products,
    collections,
  };
}
