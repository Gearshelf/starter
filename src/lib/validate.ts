import type { Merchant } from './store/types';

export const MERCHANTS: Merchant[] = ['amazon', 'flipkart', 'other'];

const MERCHANT_HOSTS: Record<Exclude<Merchant, 'other'>, RegExp> = {
  amazon: /(^|\.)(amazon\.(in|com|co\.uk|de|ae)|amzn\.(to|in|eu))$/i,
  flipkart: /(^|\.)(flipkart\.com|fkrt\.(it|co|cc|to))$/i,
};

/** An https affiliate URL whose host matches the merchant, or null. Blocks javascript: and look-alike hosts. */
export function cleanAffiliateUrl(merchant: Merchant, raw: string): string | null {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' || u.username || u.password) return null;
  if (merchant !== 'other' && !MERCHANT_HOSTS[merchant].test(u.hostname)) return null;
  return u.toString();
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export interface ProductInput {
  title: string;
  slug: string;
  summary: string;
  body: string;
  priceInr: number | null;
  dealPriceInr: number | null;
  categoryId: string | null;
  featured: boolean;
  active: boolean;
  links: { merchant: Merchant; url: string; label: string }[];
}

export type Parsed<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };

const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? '').trim().slice(0, max);

function rupees(f: FormData, k: string, errors: Record<string, string>): number | null {
  const raw = text(f, k, 12).replace(/[₹,\s]/g, '');
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0 || n > 10_000_000) {
    errors[k] = 'Use a whole number of rupees.';
    return null;
  }
  return n;
}

export function parseProductForm(f: FormData): Parsed<ProductInput> {
  const errors: Record<string, string> = {};
  const title = text(f, 'title', 120);
  if (!title) errors.title = 'Title is required.';
  const slug = slugify(text(f, 'slug', 60) || title);
  if (!slug) errors.slug = 'Use letters or numbers in the slug.';
  const priceInr = rupees(f, 'price', errors);
  const dealPriceInr = rupees(f, 'deal_price', errors);
  const links: ProductInput['links'] = [];
  for (const m of MERCHANTS) {
    const raw = text(f, `link_${m}`, 2000);
    if (!raw) continue;
    const url = cleanAffiliateUrl(m, raw);
    if (!url) errors[`link_${m}`] = m === 'other' ? 'Use a full https:// link.' : `This doesn't look like a ${m} link.`;
    else links.push({ merchant: m, url, label: text(f, `label_${m}`, 40) });
  }
  if (links.length === 0 && !errors.link_amazon && !errors.link_flipkart && !errors.link_other) {
    errors.link_amazon = 'Add at least one affiliate link.';
  }
  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      title,
      slug,
      summary: text(f, 'summary', 200),
      body: text(f, 'body', 5000),
      priceInr,
      dealPriceInr,
      categoryId: text(f, 'category', 64) || null,
      featured: f.get('featured') === 'on',
      active: f.get('active') === 'on',
      links,
    },
  };
}

export const IMAGE_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' };
export const IMAGE_MAX_BYTES = 2 * 1024 * 1024;

/** File extension for an acceptable upload, or an error message. */
export function checkImage(file: File): { ext: string } | { error: string } {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) return { error: 'Use a JPG, PNG, WebP or AVIF image.' };
  if (file.size > IMAGE_MAX_BYTES) return { error: 'Images must be 2 MB or smaller.' };
  return { ext };
}

export interface CollectionInput {
  name: string;
  slug: string;
  kind: 'collection' | 'kit';
  description: string;
  videoUrl: string | null;
  productIds: string[];
}

export function parseCollectionForm(f: FormData): Parsed<CollectionInput> {
  const errors: Record<string, string> = {};
  const name = text(f, 'name', 80);
  if (!name) errors.name = 'Name is required.';
  const slug = slugify(text(f, 'slug', 60) || name);
  if (!slug) errors.slug = 'Use letters or numbers in the slug.';
  const rawVideo = text(f, 'video', 500);
  const videoUrl = rawVideo ? cleanAffiliateUrl('other', rawVideo) : null;
  if (rawVideo && !videoUrl) errors.video = 'Use a full https:// link.';
  // Products arrive as "order:id" so the creator can set the order with numbers.
  const productIds = f
    .getAll('product')
    .map(String)
    .map((id) => ({ id, order: Number(f.get(`order_${id}`) ?? 0) || 0 }))
    .sort((a, b) => a.order - b.order)
    .map((p) => p.id);
  if (productIds.length === 0) errors.product = 'Pick at least one product.';
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { name, slug, kind: f.get('kind') === 'kit' ? 'kit' : 'collection', description: text(f, 'description', 300), videoUrl, productIds } };
}
