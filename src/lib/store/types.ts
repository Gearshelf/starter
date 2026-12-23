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
}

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
