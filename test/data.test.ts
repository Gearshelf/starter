import { describe, expect, it } from 'vitest';
import { parseData, type ProductFile, type StoreFile } from '../src/lib/data';
import store from '../data/store.json';
import products from '../data/products.json';

describe('parseData', () => {
  it('loads the demo data', () => {
    const d = parseData(store as StoreFile, products as ProductFile[]);
    expect(d.products.length).toBe(12);
    expect(d.collections.find((c) => c.kind === 'kit')?.products.length).toBe(3);
  });
  it('lists every problem at once', () => {
    expect(() =>
      parseData({ name: 'X', categories: [] }, [
        { title: 'A', category: 'nope', links: { amazon: 'https://evil.example/x' } },
        { title: 'A', links: { flipkart: 'https://www.flipkart.com/x' }, image: '../secret.png' },
      ]),
    ).toThrow(/category "nope"[\s\S]*amazon link[\s\S]*used twice[\s\S]*"image"/);
  });
  it('skips hidden products', () => {
    const d = parseData({ name: 'X' }, [{ title: 'A', hidden: true, links: { amazon: 'https://amzn.to/a' } }]);
    expect(d.products).toEqual([]);
  });
});

describe('demo stores', () => {
  const files = import.meta.glob<unknown>('../demos/*/*.json', { eager: true, import: 'default' });
  const dirs = [...new Set(Object.keys(files).map((k) => k.split('/')[2]))];
  it.each(dirs)('%s loads and uses a known theme and layout', (dir) => {
    const d = parseData(files[`../demos/${dir}/store.json`] as StoreFile, files[`../demos/${dir}/products.json`] as ProductFile[]);
    expect(d.products.length).toBeGreaterThan(5);
    expect(d.org.settings.theme).toBeDefined();
  });
  it('rejects an unknown theme or layout', () => {
    expect(() => parseData({ name: 'X', theme: 'neo', layout: 'tiles' }, [])).toThrow(/"theme" must be one of[\s\S]*"layout" must be one of/);
  });
});
