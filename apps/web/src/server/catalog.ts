import { createServiceRoleSupabase } from '@rifad/supabase/service-role';
import { categorySlugs, type CategorySlug } from '@/config/categories';
import {
  productIcons,
  products as fallbackProducts,
  type Product,
  type ProductIconKey,
} from '@/config/products';

/** صف المنتج كما هو محفوظ في جدول store_products. */
export type StoreProductRow = {
  slug: string;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  category_slug: string;
  icon: string;
  image: string | null;
  price: number | string;
  compare_at_price: number | string | null;
  sales: number;
  stock: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export const productColumns =
  'slug, name_ar, name_en, description_ar, description_en, category_slug, icon, image, price, compare_at_price, sales, stock, is_active, created_at, updated_at';

function toIcon(value: string): ProductIconKey {
  return (productIcons as readonly string[]).includes(value)
    ? (value as ProductIconKey)
    : 'headphones';
}

function toCategorySlug(value: string): CategorySlug {
  return (categorySlugs as readonly string[]).includes(value)
    ? (value as CategorySlug)
    : 'electronics';
}

/**
 * يحوّل صف قاعدة البيانات إلى منتج كامل.
 * المميزات والمواصفات التفصيلية تبقى من ملف الكتالوج الثابت لو المنتج موجود فيه،
 * حتى لا تضيع صفحة المنتج عند تعديل السعر أو الاسم من لوحة التحكم.
 */
export function toProduct(row: StoreProductRow): Product {
  const base = fallbackProducts.find((product) => product.slug === row.slug);
  const price = Number(row.price);
  const compareAt = row.compare_at_price === null ? 0 : Number(row.compare_at_price);
  return {
    slug: row.slug,
    categorySlug: toCategorySlug(row.category_slug),
    icon: toIcon(row.icon),
    image: row.image ?? undefined,
    name: { ar: row.name_ar, en: row.name_en },
    description: { ar: row.description_ar, en: row.description_en },
    features: base?.features ?? [],
    specs: base?.specs ?? [],
    price,
    compareAtPrice: compareAt > 0 ? compareAt : undefined,
    sales: row.sales,
  };
}

/** كل المنتجات كما في قاعدة البيانات، بما فيها غير المفعّلة (لوحة التحكم). */
export async function listStoreProducts(): Promise<StoreProductRow[]> {
  const supabase = createServiceRoleSupabase();
  const { data, error } = await supabase
    .from('store_products')
    .select(productColumns)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as unknown as StoreProductRow[];
}

/** الكتالوج النشط الذي يراه المتسوق. لو تعذّرت القراءة نرجع للملف الثابت. */
export async function getCatalog(): Promise<Product[]> {
  try {
    const rows = await listStoreProducts();
    const active = rows.filter((row) => row.is_active).map(toProduct);
    return active.length > 0 ? active : fallbackProducts;
  } catch {
    return fallbackProducts;
  }
}

export async function getCatalogByCategory(categorySlug: string): Promise<Product[]> {
  const catalog = await getCatalog();
  return catalog.filter((product) => product.categorySlug === categorySlug);
}

export async function getCatalogProduct(slug: string): Promise<Product | null> {
  const catalog = await getCatalog();
  return catalog.find((product) => product.slug === slug) ?? null;
}

/** منتج واحد من صفّه في قاعدة البيانات (يُستخدم في صفحة التحرير). */
export async function getStoreProduct(slug: string): Promise<StoreProductRow | null> {
  const supabase = createServiceRoleSupabase();
  const { data, error } = await supabase
    .from('store_products')
    .select(productColumns)
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as StoreProductRow) ?? null;
}
