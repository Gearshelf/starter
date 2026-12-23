import { defineMiddleware } from 'astro:middleware';
import { data } from './lib/store';
import { path } from './lib/format';

// Runs at build time for every page: the shared components read the store from locals.
export const onRequest = defineMiddleware((ctx, next) => {
  ctx.locals.org = data.org;
  ctx.locals.imageBase = path('/images/');
  return next();
});
