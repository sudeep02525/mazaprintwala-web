import { serverApi } from '@/lib/server-api.js';

export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mazaprintwala.com';
  
  // Create language alternates helper
  const getAlternates = (path) => ({
    languages: {
      en: `${baseUrl}${path}`,
      hi: `${baseUrl}/hi${path}`,
      mr: `${baseUrl}/mr${path}`
    }
  });

  // Base routes
  const routes = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
      alternates: getAlternates('')
    },
    {
      url: `${baseUrl}/products`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
      alternates: getAlternates("/products")
    }
  ];

  try {
    const res = await serverApi.getCategories();
    const categories = res?.data?.categories || [];

    // Category Routes
    categories.forEach((cat) => {
      routes.push({
        url: `${baseUrl}/${cat.slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
        alternates: getAlternates(`/${cat.slug}`)
      });

      // Subcategory Routes
      const allSubs = cat.subcategoryGroups?.flatMap(g => g.items) || [];
      allSubs.forEach((sub) => {
        routes.push({
          url: `${baseUrl}/${cat.slug}/${sub.slug}`,
          lastModified: new Date(),
          changeFrequency: 'weekly',
          priority: 0.7,
          alternates: getAlternates(`/${cat.slug}/${sub.slug}`)
        });
      });
    });
    // Product Routes
    try {
      const prodRes = await serverApi.get('/products?limit=500', 86400);
      const products = prodRes?.data?.products || prodRes?.products || [];
      products.forEach((prod) => {
        const prodSlug = prod.slug || prod._id;
        const catSlug = prod?.category?.slug;
        // A product page only exists under its category now.
        if (!prodSlug || !catSlug) return;
        const path = `/${catSlug}/${prodSlug}`;
        routes.push({
          url: `${baseUrl}${path}`,
          lastModified: prod.updatedAt ? new Date(prod.updatedAt) : new Date(),
          changeFrequency: 'weekly',
          priority: 0.9,
          alternates: getAlternates(path)
        });
      });
    } catch (e) {
      console.warn('Could not fetch products for sitemap:', e.message);
    }
  } catch (error) {
    console.error('Failed to fetch categories for sitemap:', error);
  }

  return routes;
}
