import type { MetadataRoute } from 'next';
import { categories } from '@/config/categories';
import { getCatalog } from '@/server/catalog';
import { siteConfig } from '@/config/site';
import { localePath } from '@/i18n/paths';
import { routing } from '@/i18n/routing';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getCatalog();
  const routes = [
    '',
    '/shop',
    '/categories',
    ...categories.map((category) => `/categories/${category.slug}`),
    ...products.map((product) => `/categories/${product.categorySlug}/${product.slug}`),
    '/offers',
    '/about',
    '/contact',
  ];

  return routes.flatMap((route) =>
    routing.locales.map((locale) => ({
      url: `${siteConfig.url}${localePath(locale, route || '/')}`,
      changeFrequency: route === '' ? ('daily' as const) : ('weekly' as const),
      priority: route === '' ? 1 : 0.7,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((item) => [
            item,
            `${siteConfig.url}${localePath(item, route || '/')}`,
          ]),
        ),
      },
    })),
  );
}
