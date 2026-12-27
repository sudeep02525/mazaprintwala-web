'use client';

import React from 'react';
import { Link } from '@/i18n/routing.js';
import { getImageUrl } from '@/utils/getImageUrl.js';
import { pickLocalized } from '@/utils/localizedCms.js';
import { ShieldCheck, Star, Zap, CreditCard, Truck, CheckCircle2, Clock, Headphones, Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { motion } from 'framer-motion';

const TRUST_ICON_MAP = {
  ShieldCheck,
  Zap,
  Star,
  CreditCard,
  Truck,
  CheckCircle2,
  CheckCircle: CheckCircle2,
  Clock,
  Headphones,
  Sparkles,
};

const HERO_BANNER_MAIN = 'https://res.cloudinary.com/kz2pddnr/image/upload/v1795262687/maaza-printwala/images/hero_banner_main.jpg';
const CORP_GIFTING_BANNER = 'https://res.cloudinary.com/kz2pddnr/image/upload/v1795262681/maaza-printwala/images/corp_gifting_banner.jpg';
const VISITING_CARDS_BANNER = 'https://res.cloudinary.com/kz2pddnr/image/upload/v1795262734/maaza-printwala/images/visiting_cards_banner.jpg';

export default function HeroBanner({ cmsHero, cmsTrust }) {
  const locale = useLocale();
  const tHero = useTranslations('hero');
  const tTrust = useTranslations('trustStrip');

  const slides = Array.isArray(cmsHero?.slides) ? cmsHero.slides : [];
  const slide1 = slides[0] || {};
  const slide2 = slides[1] || {};
  const slide3 = slides[2] || {};

  const leftBanner = {
    image: getImageUrl(pickLocalized(slide1, 'image', 'en', HERO_BANNER_MAIN), 'f_auto,q_auto,w_1400,c_limit'),
    title: pickLocalized(slide1, 'title', locale, tHero('heading1')),
    subtitle: pickLocalized(slide1, 'subtitle', locale, tHero('subheading1')),
    ctaText: pickLocalized(slide1, 'ctaText', locale, tHero('explore')),
    ctaLink: pickLocalized(slide1, 'ctaLink', 'en', '/products'),
  };

  const topRightBanner = {
    image: getImageUrl(pickLocalized(slide2, 'image', 'en', CORP_GIFTING_BANNER), 'f_auto,q_auto,w_900,c_limit'),
    title: pickLocalized(slide2, 'title', locale, tHero('corpGifting')),
    subtitle: pickLocalized(slide2, 'subtitle', locale, tHero('corpDiscount')),
    ctaText: pickLocalized(slide2, 'ctaText', locale, tHero('explore')),
    ctaLink: pickLocalized(slide2, 'ctaLink', 'en', '/products?search=corporate'),
  };

  const bottomRightBanner = {
    image: getImageUrl(pickLocalized(slide3, 'image', 'en', VISITING_CARDS_BANNER), 'f_auto,q_auto,w_900,c_limit'),
    title: pickLocalized(slide3, 'title', locale, tHero('visitingCards')),
    subtitle: pickLocalized(slide3, 'subtitle', locale, tHero('cardsPrice')),
    ctaText: pickLocalized(slide3, 'ctaText', locale, tHero('explore')),
    ctaLink: pickLocalized(slide3, 'ctaLink', 'en', '/visiting-cards'),
  };

  const activeTrustItems = Array.isArray(cmsTrust?.items)
    ? cmsTrust.items.filter((item) => item && item.isActive !== false)
    : [];

  const trustFallbacks = [
    { title: tTrust('qualityTitle'), description: tTrust('qualityDesc') },
    { title: tTrust('fastTitle'), description: tTrust('fastDesc') },
    { title: tTrust('satisfactionTitle'), description: tTrust('satisfactionDesc') },
    { title: tTrust('secureTitle'), description: tTrust('secureDesc') },
  ];

  return (
    <>
      {/* Visual Banners Section */}
      <section className="bg-[var(--bg-card)] pt-6 pb-8">
        <div className="w-full max-w-[1550px] mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            
            {/* Left Large Banner (65%) - Slide 1 */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-2 relative block rounded-lg overflow-hidden group aspect-[2/1] lg:aspect-auto h-[250px] sm:h-[350px] lg:h-[420px]"
            >
              <Link href={leftBanner.ctaLink} className="relative w-full h-full block">
                <img
                  src={leftBanner.image}
                  alt={leftBanner.title || 'Main Promotion'}
                  fetchPriority="high"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-900/60 via-slate-900/10 to-transparent p-5 sm:p-12 flex flex-col justify-center">
                  <h2 className="text-xl sm:text-2xl lg:text-[34px] font-bold text-white leading-tight mb-2 max-w-[270px] sm:max-w-md drop-shadow-md">
                    {leftBanner.title}
                  </h2>
                  <p className="text-white text-xs sm:text-sm font-medium mb-4 sm:mb-6 drop-shadow-sm max-w-[270px] sm:max-w-md">
                    {leftBanner.subtitle}
                  </p>
                  <span className="inline-block bg-[var(--bg-card)] text-[var(--text-main)] font-bold px-5 sm:px-6 py-2 sm:py-2.5 rounded-md text-xs sm:text-sm w-fit shadow-md hover:bg-[var(--hover)] transition-colors cursor-pointer">
                    {leftBanner.ctaText}
                  </span>
                </div>
              </Link>
            </motion.div>

            {/* Right Stacked Banners (35%) */}
            <div className="lg:col-span-1 flex flex-col gap-4 h-[320px] sm:h-[350px] lg:h-[420px]">
              {/* Top Right Banner - Slide 2 */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="relative flex-1 rounded-lg overflow-hidden group block"
              >
                <Link href={topRightBanner.ctaLink} className="relative w-full h-full block">
                  <img
                    src={topRightBanner.image}
                    alt={topRightBanner.title || 'Corporate Gifting'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent p-6 flex flex-col justify-end items-center text-center">
                    <h3 className="text-white font-bold text-xl mb-1 drop-shadow-md">{topRightBanner.title}</h3>
                    <p className="text-white/85 text-[13px] font-semibold drop-shadow-md mb-2">{topRightBanner.subtitle}</p>
                    <span className="text-white text-sm font-semibold flex items-center gap-1 drop-shadow-md">
                      {topRightBanner.ctaText} <span className="text-lg leading-none">&rarr;</span>
                    </span>
                  </div>
                </Link>
              </motion.div>
              
              {/* Bottom Right Banner - Slide 3 */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="relative flex-1 rounded-lg overflow-hidden group block"
              >
                <Link href={bottomRightBanner.ctaLink} className="relative w-full h-full block">
                  <img
                    src={bottomRightBanner.image}
                    alt={bottomRightBanner.title || 'Business Cards'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-6 flex flex-col justify-end items-center text-center">
                    <h3 className="text-white font-bold text-xl mb-1 drop-shadow-md">{bottomRightBanner.title}</h3>
                    <p className="text-white/85 text-[13px] font-semibold drop-shadow-md mb-2">{bottomRightBanner.subtitle}</p>
                    <span className="text-white text-sm font-semibold flex items-center gap-1 drop-shadow-md">
                      {bottomRightBanner.ctaText} <span className="text-lg leading-none">&rarr;</span>
                    </span>
                  </div>
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip (PrintVenue Style) */}
      <div className="bg-[var(--bg-subtle)] border-y border-[var(--border)] py-8">
        <div className="w-full max-w-[1550px] mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-4 divide-x-0 md:divide-x md:divide-[var(--border)]">
            {activeTrustItems.length > 0 ? (
              activeTrustItems.map((item, idx) => {
                const IconComp = TRUST_ICON_MAP[item.icon] || ShieldCheck;
                const fb = trustFallbacks[idx] || {};
                const title = pickLocalized(item, 'title', locale, fb.title || '');
                const description = pickLocalized(item, 'description', locale, fb.description || '');
                const iconSrc = getImageUrl(item.iconUrl, 'f_auto,q_auto,w_128,c_limit');
                return (
                    <motion.div
                      key={`trust-${idx}`}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: 0.1 * (idx + 1) }}
                      className="flex flex-col items-center text-center px-4"
                    >
                      {iconSrc ? (
                        <img
                          src={iconSrc}
                          alt={title || 'Trust icon'}
                          className="w-8 h-8 object-contain mb-3"
                        />
                      ) : (
                        <IconComp className="w-8 h-8 text-[var(--text-main)] mb-3" />
                      )}
                      <h4 className="font-bold text-[var(--text-main)] text-sm mb-1">{title}</h4>
                      <p className="text-xs text-[var(--text-muted)] font-medium">{description}</p>
                    </motion.div>
                );
              })
            ) : (
              <>
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: 0.1 }} className="flex flex-col items-center text-center px-4">
                  <ShieldCheck className="w-8 h-8 text-[var(--text-main)] mb-3" />
                  <h4 className="font-bold text-[var(--text-main)] text-sm mb-1">{tTrust('qualityTitle')}</h4>
                  <p className="text-xs text-[var(--text-muted)] font-medium">{tTrust('qualityDesc')}</p>
                </motion.div>
                
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: 0.2 }} className="flex flex-col items-center text-center px-4">
                  <Zap className="w-8 h-8 text-[var(--text-main)] mb-3" />
                  <h4 className="font-bold text-[var(--text-main)] text-sm mb-1">{tTrust('fastTitle')}</h4>
                  <p className="text-xs text-[var(--text-muted)] font-medium">{tTrust('fastDesc')}</p>
                </motion.div>
                
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: 0.3 }} className="flex flex-col items-center text-center px-4">
                  <Star className="w-8 h-8 text-[var(--text-main)] mb-3" />
                  <h4 className="font-bold text-[var(--text-main)] text-sm mb-1">{tTrust('satisfactionTitle')}</h4>
                  <p className="text-xs text-[var(--text-muted)] font-medium">{tTrust('satisfactionDesc')}</p>
                </motion.div>
                
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: 0.4 }} className="flex flex-col items-center text-center px-4">
                  <CreditCard className="w-8 h-8 text-[var(--text-main)] mb-3" />
                  <h4 className="font-bold text-[var(--text-main)] text-sm mb-1">{tTrust('secureTitle')}</h4>
                  <p className="text-xs text-[var(--text-muted)] font-medium">{tTrust('secureDesc')}</p>
                </motion.div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
