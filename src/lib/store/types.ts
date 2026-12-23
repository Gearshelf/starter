export type Merchant = 'amazon' | 'flipkart' | 'other';

export interface Org {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  settings: OrgSettings;
}

export interface OrgSettings {
  accent?: string;
  instagram?: string;
  youtube?: string;
  saleMode?: boolean;
  saleTitle?: string;
  /** Shown above every page, e.g. that a store is a concept preview. */
  notice?: string;
  theme?: Theme;
  layout?: Layout;
  /** Show kits and setups above the product picks on the home page. */
  kitsFirst?: boolean;
}

export const THEMES = ['classic', 'bold', 'minimal', 'neon', 'playful', 'editorial'] as const;
export type Theme = (typeof THEMES)[number];
export const THEME_NAMES: Record<Theme, string> = {
  classic: 'Classic',
  bold: 'Bold',
  minimal: 'Minimal',
  neon: 'Neon (always dark)',
  playful: 'Playful',
  editorial: 'Editorial',
};

export const LAYOUTS = ['grid', 'list', 'magazine'] as const;
export type Layout = (typeof LAYOUTS)[number];
export const LAYOUT_NAMES: Record<Layout, string> = { grid: 'Grid of cards', list: 'List rows', magazine: 'Magazine (big first pick)' };

export interface Category {
  id: string;
  slug: string;
  name: string;
}

export interface ProductLink {
  merchant: Merchant;
  url: string;
  label: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  priceInr: number | null;
  dealPriceInr: number | null;
  imageKey: string | null;
  featured: boolean;
  categoryId: string | null;
  links: ProductLink[];
}

export interface Collection {
  id: string;
  slug: string;
  name: string;
  kind: 'collection' | 'kit';
  description: string;
  videoUrl: string | null;
}
