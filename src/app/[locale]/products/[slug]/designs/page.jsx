'use client';

import React, { use, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Heart, CloudUpload, ArrowLeft, LayoutTemplate } from 'lucide-react';
import { Link, useRouter } from '@/i18n/routing.js';
import { useSearchParams } from 'next/navigation';
import axiosInstance from '@/services/axiosInstance.js';
import { getImageUrl } from '@/utils/getImageUrl.js';
import { productUrl } from '@/lib/productUrl.js';

function TemplateCard({ template, slug, unitPrice, quantity, onOpen }) {
  const [activeVariant, setActiveVariant] = useState(0);
  const [liked, setLiked] = useState(false);

  const variants =
    template.colorVariants?.length > 0
      ? template.colorVariants
      : [{ name: 'Default', colorCode: '#cccccc', previewFront: template.previewFront || template.thumbnail, _id: 'default' }];

  const variant = variants[activeVariant] || variants[0];
  const image = getImageUrl(variant.previewFront) || getImageUrl(template.thumbnail);

  return (
    <div className="group rounded-xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden hover:border-[var(--border-strong)] hover:shadow-md transition-all flex flex-col">
      <div className="relative">
        <button
          type="button"
          onClick={() => onOpen(template, variant)}
          className="block w-full aspect-[1.75/1] bg-[var(--bg-subtle)] p-3 cursor-pointer"
          aria-label={`Open ${template.name}`}
        >
          {image ? (
            <img src={image} alt={template.name} className="w-full h-full object-contain" loading="lazy" />
          ) : (
            <span className="w-full h-full flex items-center justify-center text-[var(--text-faint)]">
              <LayoutTemplate className="w-8 h-8" />
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setLiked((v) => !v)}
          aria-label="Favourite"
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 border border-[var(--border)] flex items-center justify-center hover:bg-white transition-colors"
        >
          <Heart className={`w-4 h-4 ${liked ? 'fill-rose-500 text-rose-500' : 'text-[var(--text-muted)]'}`} />
        </button>
      </div>

      <div className="p-3 space-y-2 flex-1 flex flex-col">
        <p className="text-xs font-bold text-[var(--text-main)] truncate" title={template.name}>
          {template.name}
        </p>

        {variants.length > 1 && (
          <div className="flex items-center gap-1">
            {variants.slice(0, 7).map((v, i) => (
              <button
                key={v._id || i}
                type="button"
                onClick={() => setActiveVariant(i)}
                title={v.name}
                className={`w-3.5 h-3.5 rounded-full border transition-transform ${
                  i === activeVariant ? 'ring-2 ring-[#0082CA] ring-offset-1 scale-110' : 'border-black/10'
                }`}
                style={{ backgroundColor: v.colorCode || '#cccccc' }}
              />
            ))}
            {variants.length > 7 && (
              <span className="text-[10px] font-semibold text-[var(--text-muted)]">+{variants.length - 7}</span>
            )}
          </div>
        )}

        <div className="mt-auto pt-1">
          {unitPrice > 0 ? (
            <>
              <span className="block text-sm font-black text-[var(--text-main)]">
                ₹{(unitPrice * quantity).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </span>
              <span className="block text-[10px] font-semibold text-[var(--text-muted)]">
                ₹{unitPrice.toFixed(2)} each / {Number(quantity).toLocaleString('en-IN')} units
              </span>
            </>
          ) : (
            <span className="block text-[10px] font-semibold text-[var(--text-muted)]">Price on the product page</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DesignGalleryPage({ params }) {
  const { slug } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const quantity = Number(searchParams.get('qty')) || 100;
  const [search, setSearch] = useState('');

  const { data: product } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      const res = await axiosInstance.get(`/products/${slug}`);
      return res.data?.product || res.product || null;
    },
    retry: false,
  });

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ['product-templates', slug],
    queryFn: async () => {
      const res = await axiosInstance.get(`/templates/product/${slug}`);
      const list = res.data?.templates || res.templates || [];
      return Array.isArray(list) ? list : [];
    },
    retry: false,
  });

  const { data: price } = useQuery({
    queryKey: ['gallery-price', product?._id, quantity],
    enabled: Boolean(product?._id),
    queryFn: async () => {
      const res = await axiosInstance.post(`/products/${product._id}/price`, { configuration: {}, quantity });
      return res.data || null;
    },
    retry: false,
  });

  const unitPrice = Number(price?.finalUnitPrice || price?.unitPrice || 0);

  const safeTemplates = Array.isArray(templates) ? templates : [];
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return safeTemplates;
    return safeTemplates.filter((t) => String(t.name || '').toLowerCase().includes(q));
  }, [safeTemplates, search]);

  const openTemplate = (template, variant) => {
    let url = `/products/${slug}/design?templateId=${template._id}`;
    if (variant?._id && variant._id !== 'default') url += `&variantId=${variant._id}`;
    router.push(url);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-subtle)] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1400px] mx-auto space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)]">
          <Link href="/" className="hover:text-[var(--text-main)]">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[var(--text-main)]">Products</Link>
          <span>/</span>
          <Link href={productUrl(product)} className="hover:text-[var(--text-main)]">{product?.name || slug}</Link>
          <span>/</span>
          <span className="text-[var(--text-main)] font-extrabold">Designs</span>
        </div>

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-main)]">
              Design Gallery: {product?.name || 'Templates'}
            </h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Pick a template to customise, or upload your own artwork.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-faint)]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search templates"
                className="pl-9 pr-3 py-2.5 w-56 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] text-sm text-[var(--text-main)]"
              />
            </div>
            <Link
              href={productUrl(product)}
              className="px-4 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] text-xs font-bold text-[var(--text-main)] flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to product
            </Link>
          </div>
        </div>

        <p className="text-xs font-semibold text-[var(--text-muted)]">
          {filtered.length} template{filtered.length === 1 ? '' : 's'}
          {unitPrice > 0 ? ` · ₹${unitPrice.toFixed(2)} each at ${Number(quantity).toLocaleString('en-IN')} units` : ''}
        </p>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-64 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {/* Upload entry, first card like VistaPrint */}
            <Link
              href={productUrl(product)}
              className="rounded-xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-card)] flex flex-col items-center justify-center gap-2 p-4 min-h-[240px] hover:border-[#0082CA] transition-colors"
            >
              <CloudUpload className="w-8 h-8 text-[#0082CA]" />
              <span className="text-xs font-bold text-[var(--text-main)] text-center">Upload your own design</span>
              {unitPrice > 0 && (
                <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                  ₹{(unitPrice * quantity).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </span>
              )}
            </Link>

            {filtered.map((template) => (
              <TemplateCard
                key={template._id}
                template={template}
                slug={slug}
                unitPrice={unitPrice}
                quantity={quantity}
                onOpen={openTemplate}
              />
            ))}
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-16 rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-card)]">
            <LayoutTemplate className="w-10 h-10 text-[var(--text-faint)] mx-auto mb-3" />
            <p className="text-sm font-bold text-[var(--text-main)]">
              {safeTemplates.length === 0 ? 'No templates for this product yet' : 'No templates match that search'}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              You can still upload your own artwork from the product page.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
