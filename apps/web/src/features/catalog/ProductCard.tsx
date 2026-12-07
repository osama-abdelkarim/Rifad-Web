import { useTranslations } from 'next-intl';
import { TransitionLink } from '@/components/navigation/TransitionLink';
import type { ProductView } from '@/lib/catalog';
import { DiscountBadge } from './DiscountBadge';
import { PriceBlock } from './PriceBlock';
import { ProductVisual } from './ProductVisual';

type ProductCardProps = {
  product: ProductView;
};

/** كارت صغير للمنتجات المشابهة. */
export function ProductCard({ product }: ProductCardProps) {
  const t = useTranslations('catalog.product');

  return (
    <TransitionLink
      href={product.href}
      className="group relative grid h-full gap-2 overflow-hidden rounded-2xl border border-white/70 bg-gradient-to-br from-cream-50 to-cream-200 p-2 shadow-[0_20px_40px_-28px_rgb(112_17_39/0.55)] transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-lift focus-visible:-translate-y-1 sm:gap-4 sm:rounded-3xl sm:p-3"
    >
      <ProductVisual
        icon={product.icon}
        image={product.image}
        className="aspect-square rounded-xl sm:aspect-[4/3] sm:rounded-2xl"
        sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 45vw"
      />
      <div className="grid gap-1 px-1 pb-1 sm:gap-2 sm:px-2 sm:pb-2">
        <h3 className="text-sm font-bold leading-snug text-burgundy-800 sm:text-lg">{product.name}</h3>
        <div className="flex flex-wrap items-center justify-between gap-1 sm:gap-2">
          <PriceBlock price={product.price} compareAtPrice={product.compareAtPrice} />
          {product.discount ? <DiscountBadge percent={product.discount} /> : null}
        </div>
        <span className="mt-0.5 hidden text-sm font-semibold text-burgundy-700 underline-offset-4 group-hover:underline sm:inline">
          {t('details')}
        </span>
      </div>
    </TransitionLink>
  );
}
