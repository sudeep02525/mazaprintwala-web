/**
 * A product page lives under its category, the way the storefront's navigation
 * reads:  /visiting-cards/diamond-visiting-cards
 *
 * There is no flat /products/<slug> page - that route was removed on purpose, so a
 * product without a resolvable category falls back to the catalogue listing rather
 * than to a URL that 404s.
 */
export const productUrl = (product, fallbackCategorySlug) => {
  const slug = product?.slug || product?._id;
  if (!slug) return '/products';

  const categorySlug =
    product?.category?.slug ||
    product?.categorySlug ||
    fallbackCategorySlug ||
    null;
  return categorySlug ? `/${categorySlug}/${slug}` : '/products';
};

export default productUrl;
