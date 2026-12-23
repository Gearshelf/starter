// @data is the data folder: data/ by default, or DATA_DIR (used to build the demo stores in demos/).
import storeJson from '@data/store.json';
import productsJson from '@data/products.json';
import { parseData, type ProductFile, type StoreFile } from './data';

export const data = parseData(storeJson as StoreFile, productsJson as ProductFile[]);
