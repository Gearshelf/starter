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
