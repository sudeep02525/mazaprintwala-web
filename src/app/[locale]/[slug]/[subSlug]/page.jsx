import React, { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import { CategoryContent } from '@/components/category/CategoryView.jsx';
import { ProductDetailContent } from '@/components/products/ProductView.jsx';
import PageSkeleton from '@/components/ui/PageSkeleton.jsx';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

async function getCategory(slug) {
  try {
    const res = await fetch(`${API}/api/categories/${slug}`, { next: { revalidate: 60 } });
    const data = await res.json();
    return data?.data?.category || data?.category || null;
  } catch {
    return null;
  }
}

async function getProduct(slug) {
  try {
    const res = await fetch(`${API}/api/products/${slug}`, { next: { revalidate: 60 } });
    const data = await res.json();
    return data?.data?.product || data?.product || null;
  } catch {
    return null;
  }
}

const findSubcategory = (category, subSlug) => {
  for (const group of category?.subcategoryGroups || []) {
    const hit = (group.items || []).find((item) => item.slug === subSlug);
    if (hit) return hit;
  }
  return null;
};

const normalise = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

// Singular/plural and filler words should not stop a match:
// "standard cards" vs "standard-card".
const loose = (value) =>
  normalise(value)
    .replace(/\b(visiting|card|cards|the)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const singleMatch = (items, predicate) => {
  const hits = items.filter(predicate);
  return hits.length === 1 ? hits[0] : null;
};

async function getProductForMenuEntry(categorySlug, sub) {
  try {
    const res = await fetch(
      `${API}/api/products?category=${categorySlug}&limit=200`,
      { next: { revalidate: 60 } }
    );
    const data = await res.json();
    const products = data?.data?.products || data?.products || [];
    if (!Array.isArray(products) || products.length === 0) return null;

    return (
      singleMatch(products, (p) => normalise(p.name) === normalise(sub.name)) ||
      singleMatch(products, (p) => loose(p.slug) === loose(sub.slug)) ||
      singleMatch(products, (p) => loose(p.name) === loose(sub.name))
    );
  } catch {
    return null;
  }
}

const redirectToLocalized = (locale, targetPath) => {
  redirect(locale && locale !== 'en' ? `/${locale}${targetPath}` : targetPath);
};

const renderProductDetail = (productSlug, categorySlug, categoryName) => (
  <Suspense
    fallback={
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-10 h-10 border-4 border-[#0082CA] border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
          Loading product specifications...
        </p>
      </div>
    }
  >
    <ProductDetailContent
      slug={productSlug}
      fallbackCategorySlug={categorySlug}
      fallbackCategoryName={categoryName}
    />
  </Suspense>
);

export async function generateMetadata({ params }) {
  const { slug, subSlug } = await params;

  const category = await getCategory(slug);

  const sub = findSubcategory(category, subSlug);
  if (sub) {
    return {
      title: `${sub.name} | ${category?.name || 'Products'} | Maza Printwala`,
      description: `Explore ${sub.name} in ${category?.name || ''} at Maza Printwala`,
    };
  }

  const product = await getProduct(subSlug);
  if (product) {
    return {
      title: product.metaTitle || `${product.name} | Maza Printwala`,
      description:
        product.metaDescription ||
        product.shortDescription ||
        `Buy ${product.name} at Maza Printwala`,
      keywords: product.keywords || product.name,
    };
  }

  return { title: 'Category | Maza Printwala', description: 'Explore premium printed products' };
}

export default async function CategoryOrProductPage({ params }) {
  const { locale, slug, subSlug } = await params;

  const category = await getCategory(slug);
  if (!category) notFound();

  // 1. a subcategory of this category, e.g. /visiting-cards/matte-cards
  const sub = findSubcategory(category, subSlug);
  if (sub) {
    const productForEntry = await getProductForMenuEntry(slug, sub);
    if (productForEntry?.slug && productForEntry.slug !== subSlug) {
      redirectToLocalized(locale, `/${slug}/${productForEntry.slug}`);
    }
    if (productForEntry?.slug === subSlug) {
      return renderProductDetail(subSlug, slug, category.name);
    }
    return (
      <Suspense fallback={<PageSkeleton />}>
        <CategoryContent subSlug={subSlug} key={subSlug} />
      </Suspense>
    );
  }

  // 2. a product under this category, e.g. /visiting-cards/diamond-visiting-cards
  const product = await getProduct(subSlug);
  if (product) {
    const productCategorySlug = product?.category?.slug;
    // A stale or hand-typed category in the URL should not 404 - send the visitor
    // to the product's real address instead.
    if (productCategorySlug && productCategorySlug !== slug) {
      redirectToLocalized(locale, `/${productCategorySlug}/${product.slug || subSlug}`);
    }

    return renderProductDetail(subSlug, slug, category.name);
  }

  notFound();
}
