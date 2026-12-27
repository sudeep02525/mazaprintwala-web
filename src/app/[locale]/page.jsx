import { getImageUrl } from '@/utils/getImageUrl.js';
import React from 'react';
import { Link } from '@/i18n/routing.js';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Search, ChevronRight } from 'lucide-react';

import { serverApi } from '@/lib/server-api.js';
import ExploreCategories from '@/components/home/ExploreCategories.jsx';
import VisualCategories from '@/components/home/VisualCategories.jsx';
import FaqAccordion from '@/components/home/FaqAccordion.jsx';
import ProductCard from '@/components/products/ProductCard.jsx';
import HeroBanner from '@/components/home/HeroBanner.jsx';
import CmsBanners from '@/components/home/CmsBanners.jsx';
import TestimonialCarousel from '@/components/home/TestimonialCarousel.jsx';
import { 
  FeaturedSlider, 
  CorporateSection, 
  WeddingSection, 
  CustomMerchSection, 
  TopRatedSection 
} from '@/components/home/HomeSections.jsx';
import FadeIn from '@/components/ui/FadeIn.jsx';

const getPopularSearches = (locale) => {
  if (locale === 'hi') {
    return ['विजिटिंग कार्ड', 'कस्टम टी-शर्ट', 'स्टिकर प्रिंटिंग', 'पैकेजिंग', 'मग प्रिंटिंग', 'स्टैंडी', 'लेटरहेड', 'आईडी कार्ड', 'लैनयार्ड', 'फ्लायर्स', 'ब्रोशर डिज़ाइन', 'कॉर्पोरेट गिफ़्ट्स'];
  }
  if (locale === 'mr') {
    return ['व्हिजिटिंग कार्ड', 'कस्टम टी-शर्ट', 'स्टिकर प्रिंटिंग', 'पॅकेजिंग', 'मग प्रिंटिंग', 'स्टँडी', 'लेटरहेड', 'आयडी कार्ड', 'लॅनयार्ड', 'फ्लायर्स', 'ब्रोशर डिझाईन', 'कॉर्पोरेट गिफ्ट्स'];
  }
  return ['Business Cards', 'Custom Tshirt', 'Sticker Printing', 'Packaging', 'Mug Printing', 'Standee', 'Letterhead', 'ID Cards', 'Lanyards', 'Flyers', 'Brochure Design', 'Corporate Gifts'];
};





// --- HELPER COMPONENT FOR SECTION TITLES ---
const SectionHeader = ({ title, linkText, subtitle, tButtons }) => {
  const text = linkText || (linkText !== null ? tButtons('viewAll') : null);
  
  return (
    <div className="flex justify-between items-end mb-8">
      <div>
        <h2 className="text-2xl sm:text-[28px] font-extrabold text-[var(--text-main)] tracking-tight">{title}</h2>
        {subtitle && <p className="text-sm text-[var(--text-muted)] mt-1">{subtitle}</p>}
      </div>
      {text && (
        <Link href="/products" className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-[#0082CA] hover:underline">
          {text} <ChevronRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
};

export default async function HomePage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const tHome = await getTranslations({ locale, namespace: 'homeSections' });
  const tButtons = await getTranslations({ locale, namespace: 'buttons' });

  const catData = await serverApi.getCategories().catch(() => ({ data: { categories: [] } }));
  const prodData = await serverApi.getProducts(100).catch(() => ({ data: { products: [] } }));
  const cmsData = await serverApi.get('/cms/homepage', 60).catch(() => null);

  const categories = catData?.data?.categories || [];
  const cmsHero = cmsData?.data?.content?.find((c) => c.key === 'homepage_hero')?.content;
  const cmsBanners = cmsData?.data?.content?.find((c) => c.key === 'homepage_banners')?.content?.banners || [];
  const cmsTrust = cmsData?.data?.content?.find((c) => c.key === 'homepage_trust')?.content;
  const cmsCategoryTiles = cmsData?.data?.content?.find((c) => c.key === 'homepage_categories')?.content;
  const cmsHeadings = cmsData?.data?.content?.find((c) => c.key === 'homepage_headings')?.content;
  const cmsFaqDoc = cmsData?.data?.content?.find((c) => c.key === 'homepage_faq');
  const rawCmsFaqs = cmsFaqDoc?.content?.items;
  const cmsFaqs = Array.isArray(rawCmsFaqs)
    ? rawCmsFaqs
        .filter((f) => f && f.active !== false && (f[`question_${locale}`]?.trim() || f.question?.trim()))
        .map((f) => ({
          q: (f[`question_${locale}`] || f.question || '').trim(),
          a: (f[`answer_${locale}`] || f.answer || '').trim(),
        }))
    : [];
  
  // Create product arrays for sections without duplicate repetitions within any single grid
  const baseProducts = prodData?.data?.products || [];
  const featuredProducts = baseProducts.filter((p) => p?.isFeatured || p?.featured);
  const takeSlice = (list, start, length = 8) => {
    if (!Array.isArray(list) || list.length === 0 || length <= 0) return [];
    const count = Math.min(length, list.length);
    const out = [];
    for (let i = 0; i < count; i += 1) {
      out.push(list[(start + i) % list.length]);
    }
    return out;
  };

  const getHeading = (field) => {
    if (!cmsHeadings) return null;
    const localized = locale === 'hi' ? cmsHeadings[`${field}_hi`] : locale === 'mr' ? cmsHeadings[`${field}_mr`] : null;
    return localized?.trim() || cmsHeadings[field]?.trim() || null;
  };

  const getSectionCount = (field, defaultCount = 8) => {
    const val = Number(cmsHeadings?.[field]);
    return val === 4 || val === 8 || val === 12 ? val : defaultCount;
  };

  const bestSellers = takeSlice(baseProducts, 0, getSectionCount('bestSellersCount', 8));
  const topPicks = takeSlice(featuredProducts.length > 0 ? featuredProducts : baseProducts, 0, getSectionCount('topPicksCount', 8));
  const newArrivals = takeSlice(baseProducts, 8, getSectionCount('newArrivalsCount', 8));
  const businessEssentials = takeSlice(baseProducts, 16, 4);
  const customClothing = takeSlice(baseProducts, 20, 6);
  const packaging = takeSlice(baseProducts, 24, 6);
  const marketingMaterials = takeSlice(baseProducts, 26, 6);
  const corporateGifts = takeSlice(baseProducts, 28, 6);
  const trendingProducts = takeSlice(baseProducts, 20, getSectionCount('trendingCount', 8));

  return (
    <div className="bg-[var(--bg-page)] min-h-screen font-sans overflow-x-hidden">
      
      {/* 3. HERO & TRUST STRIP */}
      <HeroBanner cmsHero={cmsHero} cmsTrust={cmsTrust} />

      {/* 3b. PROMOTIONAL BANNERS (admin CMS) - hidden until content exists */}
      <CmsBanners banners={cmsBanners} locale={locale} />

      {/* 4. EXPLORE ALL CATEGORIES (PrintVenue Circular Style) */}
      <ExploreCategories categories={categories} />

      {/* 5. VISUAL CATEGORY BLOCKS (VistaPrint Square Style) */}
      <VisualCategories cmsCategoryTiles={cmsCategoryTiles} />

      <FeaturedSlider products={topPicks} />
      
      {/* BEST SELLING (Standard Grid - 8 items = 2 complete 4-col rows) */}
      <section className="py-14 bg-[var(--bg-page)]">
        <FadeIn className="w-full max-w-[1550px] mx-auto px-4 md:px-8">
          <SectionHeader
            title={getHeading('bestSellersTitle') || tHome('bestSellers')}
            subtitle={getHeading('bestSellersSubtitle')}
            tButtons={tButtons}
          />
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
            {bestSellers.map((p, i) => <FadeIn key={`bs-${p._id || 'x'}-${i}`} delay={i * 0.05}><ProductCard product={p} /></FadeIn>)}
          </div>
        </FadeIn>
      </section>

      <CorporateSection products={businessEssentials} title={getHeading('corporateTitle')} subtitle={getHeading('corporateSubtitle')} />
      <WeddingSection />
      <CustomMerchSection />
      
      {/* RECENTLY ADDED (Standard Grid - 8 items = 2 complete 4-col rows) */}
      <section className="py-14 bg-[var(--bg-page)]">
        <FadeIn className="w-full max-w-[1550px] mx-auto px-4 md:px-8">
          <SectionHeader
            title={getHeading('newArrivalsTitle') || tHome('newArrivals')}
            subtitle={getHeading('newArrivalsSubtitle') || (locale === 'hi' ? 'नए टेम्प्लेट और उत्पाद' : locale === 'mr' ? 'नवीन टेम्पलेट्स आणि उत्पादने' : 'Fresh new templates and products')}
            tButtons={tButtons}
          />
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
            {newArrivals.map((p, i) => <FadeIn key={`new-${p._id || 'x'}-${i}`} delay={i * 0.05}><ProductCard product={p} /></FadeIn>)}
          </div>
        </FadeIn>
      </section>

      <TopRatedSection products={trendingProducts} title={getHeading('trendingTitle')} subtitle={getHeading('trendingSubtitle')} />

      {/* 17. POPULAR SEARCHES (SEO) */}
      <section className="py-10 bg-[var(--bg-subtle)]">
        <FadeIn className="w-full max-w-[1550px] mx-auto px-4 md:px-8">
          <SectionHeader
            title={getHeading('popularSearchesTitle') || tHome('popularSearches')}
            linkText={null}
            tButtons={tButtons}
          />
          <div className="flex flex-wrap gap-3">
            {getPopularSearches(locale).map((search, i) => (
              <FadeIn key={i} delay={i * 0.05} y={10}>
                <Link href={`/products?search=${encodeURIComponent(search)}`} className="px-4 py-2 bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-muted)] font-semibold text-xs sm:text-sm rounded-full hover:border-[#0082CA] hover:text-[#0082CA] hover:shadow-sm transition-all block">
                  <Search className="w-3 h-3 inline-block mr-1.5 -mt-0.5" />
                  {search}
                </Link>
              </FadeIn>
            ))}
          </div>
        </FadeIn>
      </section>



      {/* 19. WHY CHOOSE US & PROCESS (Testimonials) */}
      <TestimonialCarousel />

      {/* 20. FAQ */}
      <section className="py-10 bg-[var(--bg-card)]">
        <FadeIn className="w-full max-w-6xl mx-auto px-4 md:px-8">
          <h2 className="text-[28px] font-bold text-[var(--text-main)] mb-6 text-left">{tHome('faq')} (FAQs)</h2>
          <FaqAccordion faqs={cmsFaqs.length > 0 ? cmsFaqs : [
            { 
              q: locale === 'hi' ? 'Maza Printwala क्या सेवाएँ प्रदान करता है?' : locale === 'mr' ? 'Maza Printwala कोणत्या सेवा देते?' : 'What services does Maza Printwala offer?', 
              a: locale === 'hi' ? 'हम व्यवसाय मुद्रण, कस्टम परिधान, पैकेजिंग और बहुत कुछ प्रदान करते हैं।' : locale === 'mr' ? 'आम्ही व्यवसाय छपाई, सानुकूल पोशाख, पॅकेजिंग आणि बरेच काही प्रदान करतो.' : 'We offer a wide range of services including business printing, custom apparel, packaging, corporate gifts, and personalized items.' 
            },
            { 
              q: locale === 'hi' ? 'क्या मुझे ऑनलाइन कस्टम उत्पाद मिल सकते हैं?' : locale === 'mr' ? 'मी ऑनलाइन कस्टम उत्पादने ऑर्डर करू शकतो का?' : 'Can I order custom printed products online?', 
              a: locale === 'hi' ? 'हाँ, आप सीधे हमारी वेबसाइट से ऑर्डर कर सकते हैं।' : locale === 'mr' ? 'होय, तुम्ही आमच्या वेबसाइटवरून थेट ऑर्डर करू शकता.' : 'Yes, you can browse, customize, and order all our products directly through our website with easy online payment options.' 
            },
            { 
              q: locale === 'hi' ? 'क्या आप एक ही दिन में डिलीवरी प्रदान करते हैं?' : locale === 'mr' ? 'तुम्ही एकाच दिवशी डिलिव्हरी देता का?' : 'Does Maza Printwala provide same-day delivery?', 
              a: locale === 'hi' ? 'मुंबई में एक्सप्रेस डिलीवरी उसी दिन होती है। स्टैंडर्ड डिलीवरी में 5-7 कार्य दिवस और एक्सप्रेस में दूरी के हिसाब से 1-5 दिन लगते हैं।' : locale === 'mr' ? 'मुंबईत एक्स्प्रेस डिलिव्हरी त्याच दिवशी होते. स्टँडर्ड डिलिव्हरीला 5-7 कामकाजाचे दिवस आणि एक्स्प्रेसला अंतरानुसार 1-5 दिवस लागतात.' : 'Express delivery is same-day inside Mumbai. Standard delivery takes 5-7 working days and express takes 1-5 days depending on distance from Mumbai.' 
            },
            { 
              q: locale === 'hi' ? 'सबसे लोकप्रिय उत्पाद कौन से हैं?' : locale === 'mr' ? 'सर्वाधिक लोकप्रिय उत्पादने कोणती आहेत?' : 'What are the most popular products on Maza Printwala?', 
              a: locale === 'hi' ? 'विजिटिंग कार्ड्स, कस्टम टी-शर्ट्स और पैकेजिंग बॉक्स।' : locale === 'mr' ? 'व्हिजिटिंग कार्ड्स, कस्टम टी-शर्ट्स आणि पॅकेजिंग बॉक्स.' : 'Our most popular products include Visiting Cards, Custom T-shirts, Corporate Gift Sets, and Custom Packaging.' 
            },
            { 
              q: locale === 'hi' ? 'क्या मैं कम मात्रा में ऑर्डर कर सकता हूँ?' : locale === 'mr' ? 'मी कमी प्रमाणात ऑर्डर करू शकतो का?' : 'Can I order small quantities or single-piece prints?', 
              a: locale === 'hi' ? 'हाँ, हम बिना किसी न्यूनतम ऑर्डर सीमा के सिंगल पीस प्रिंटिंग की सुविधा भी देते हैं।' : locale === 'mr' ? 'होय, आम्ही कोणत्याही किमान ऑर्डर मर्यादेशिवाय सिंगल पीस प्रिंटिंगची सुविधा देखील देतो.' : 'Yes, we cater to both bulk orders and single-piece custom printing without any strict minimum order quantities.' 
            },
            { 
              q: locale === 'hi' ? 'क्या आप व्यवसायों के लिए समाधान प्रदान करते हैं?' : locale === 'mr' ? 'तुम्ही व्यवसायांसाठी उपाय देता का?' : 'Does Maza Printwala offer printing solutions for businesses?', 
              a: locale === 'hi' ? 'बिल्कुल! हम B2B इनवॉइस के साथ पूर्ण कॉर्पोरेट प्रिंटिंग सेवाएँ प्रदान करते हैं।' : locale === 'mr' ? 'नक्कीच! आम्ही B2B इनव्हॉइससह संपूर्ण कॉर्पोरेट प्रिंटिंग सेवा प्रदान करतो.' : 'Absolutely! We offer dedicated B2B portal access, volume discounts, and GST invoicing for corporate clients.' 
            },
            { 
              q: locale === 'hi' ? 'मैं अपने उत्पाद का डिज़ाइन कैसे करूँ?' : locale === 'mr' ? 'मी माझ्या उत्पादनाची रचना कशी करू?' : 'How can I design my product on Maza Printwala?', 
              a: locale === 'hi' ? 'आप अपना डिज़ाइन अपलोड कर सकते हैं, हमारे टेम्प्लेट का उपयोग कर सकते हैं, या हमारे डिज़ाइनर्स की मदद ले सकते हैं।' : locale === 'mr' ? 'तुम्ही तुमचे डिझाइन अपलोड करू शकता, आमचे टेम्पलेट वापरू शकता किंवा आमच्या डिझायनर्सची मदत घेऊ शकता.' : 'You can upload your own artwork, customize ready-made templates, or hire one of our professional designers.' 
            },
            { 
              q: locale === 'hi' ? 'क्या आप पूरे भारत में डिलीवरी करते हैं?' : locale === 'mr' ? 'तुम्ही संपूर्ण भारतात डिलिव्हरी करता का?' : 'Does Maza Printwala deliver across India?', 
              a: locale === 'hi' ? 'हाँ। हम भारत के हर सर्विसेबल पिन कोड पर डिलीवर करते हैं; किसी भी प्रोडक्ट पेज पर अपना पिन डालें।' : locale === 'mr' ? 'होय. आम्ही भारतातील प्रत्येक सर्व्हिसेबल पिन कोडवर डिलिव्हरी करतो; कोणत्याही प्रॉडक्ट पेजवर तुमचा पिन टाका.' : 'Yes. We ship to every serviceable PIN code in India; enter your PIN on any product page to see the exact options and timeline.' 
            },
            { 
              q: locale === 'hi' ? 'किस प्रकार के दस्तावेज़ छपाई सेवाएँ उपलब्ध हैं?' : locale === 'mr' ? 'कोणत्या प्रकारच्या दस्तऐवज छपाई सेवा उपलब्ध आहेत?' : 'What types of document printing services are available?', 
              a: locale === 'hi' ? 'हम फ़्लायर्स, ब्रोशर, लेटरहेड और बहुत कुछ प्रिंट करते हैं।' : locale === 'mr' ? 'आम्ही फ्लायर्स, ब्रोशर, लेटरहेड आणि बरेच काही प्रिंट करतो.' : 'We provide high-quality printing for flyers, brochures, letterheads, certificates, and training manuals.' 
            },
            { 
              q: locale === 'hi' ? 'ऑनलाइन छपाई के लिए Maza Printwala को क्यों चुनें?' : locale === 'mr' ? 'ऑनलाइन छपाईसाठी Maza Printwala का निवडावे?' : 'Why should I choose Maza Printwala for online printing?', 
              a: locale === 'hi' ? 'हम सर्वोत्तम मूल्य पर प्रीमियम गुणवत्ता, तेज़ डिलीवरी और बेहतरीन ग्राहक सेवा सुनिश्चित करते हैं।' : locale === 'mr' ? 'आम्ही सर्वोत्तम किंमतीत प्रीमियम गुणवत्ता, वेगवान वितरण आणि उत्कृष्ट ग्राहक सेवा सुनिश्चित करतो.' : 'We guarantee premium print quality, affordable pricing, fast nationwide delivery, and a seamless ordering experience.' 
            },
          ]} />
        </FadeIn>
      </section>

    </div>
  );
}
