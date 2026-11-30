export const runtime = 'edge';
export const dynamic = 'force-dynamic';
import { supabase } from '../lib/supabaseClient';
import { getLang } from '../lib/getLang';
import { categoryLabels } from '../lib/categoryLabels';
import LanguageToggle from '../components/LanguageToggle';
import AuthButton from '../components/AuthButton';
import BottomNav from '../components/BottomNav';
import HeaderBell from '../components/HeaderBell';
import HeroIntro from '../components/HeroIntro';
import HeroSearch from '../components/HeroSearch';
import AnnouncementBar from '../components/AnnouncementBar';
import HomeJsonLd from '../components/HomeJsonLd';
import AmarSherpurBanner from '../components/AmarSherpurBanner';
import SherpurGameBanner from '../components/SherpurGameBanner';
import InstallButton from '../components/InstallButton';
import { formatBloodDate } from '../lib/bloodFormat';
import { formatPrice, timeAgo as timeAgoFmt, toBn } from '../lib/format';
import { getServicesFor, providerHref } from '../lib/services';
import { SITE_NAME, DEFAULT_OG_IMAGE } from '../lib/site';

const text = {
  bn: {
    tagline1: 'শেরপুরে যা খুঁজছেন', tagline2: 'এক জায়গায় খুঁজুন',
    heroTitle: 'শেরপুরে যা খুঁজছেন, এক জায়গায় খুঁজুন',
    heroSubtitle: 'বাসা ভাড়া, চাকরি, নাকি বিশ্বস্ত মিস্ত্রি — যা দরকার সবই পাবেন এখানে।',
    liveCount: (n) => `শেরপুরে এখন ${n}টি সক্রিয় পোস্ট ও প্রোফাইল`,
    searchPlaceholder: 'নাম, এলাকা, ক্যাটাগরি দিয়ে খুঁজুন...',
    whatLooking: 'কী খুঁজছেন?',postButton: 'পোস্ট দিন',
    recentTitle: 'সাম্প্রতিক পোস্ট', seeAll: 'সব দেখুন →',
    providersTitle: 'সাম্প্রতিক সেবাদাতা',
    howTitle: 'কীভাবে কাজ করে',
    step1Title: 'খুঁজুন', step1Desc: 'ক্যাটাগরি বা সার্চ দিয়ে প্রয়োজন খুঁজে নিন',
    step2Title: 'যোগাযোগ করুন', step2Desc: 'বিস্তারিত দেখে সরাসরি কল করুন',
    step3Title: 'পান/সেবা নিন', step3Desc: 'আপনার প্রয়োজন সহজেই পূরণ করুন',
    reviews: 'রিভিউ',
    terms: 'শর্তাবলি', privacy: 'প্রাইভেসি পলিসি', disclaimer: 'দায়বদ্ধতা',
    footer: '© ২০২৬ খুঁজি শেরপুর', credit: 'Developed by ASRAFUL',
  },
  en: {
    tagline1: 'What you\u2019re looking for in Sherpur', tagline2: 'find it all in one place',
    heroTitle: 'Find what you\u2019re looking for in Sherpur, all in one place',
    heroSubtitle: 'House rent, jobs, or a trusted repairman — find everything here.',
    liveCount: (n) => `${n} active posts & profiles in Sherpur right now`,
    searchPlaceholder: 'Search by name, area, category...',
    whatLooking: 'What are you looking for?',postButton: 'Post Ad',
    recentTitle: 'Recent Posts', seeAll: 'See all →',
    providersTitle: 'Recent Providers',
    howTitle: 'How It Works',
    step1Title: 'Search', step1Desc: 'Use categories or search to find what you need',
    step2Title: 'Contact', step2Desc: 'Call directly after checking details',
    step3Title: 'Get It Done', step3Desc: 'Easily fulfill your need',
    reviews: 'reviews',
    terms: 'Terms', privacy: 'Privacy Policy', disclaimer: 'Disclaimer',
    footer: '© 2026 Khuji Sherpur', credit: 'Developed by ASRAFUL',
  },
};

export async function generateMetadata() {
  const lang = getLang();
  const title =
    lang === 'bn'
      ? 'শেরপুরে বাসা ভাড়া, চাকরি, মিস্ত্রি ও জরুরি নম্বর | খুঁজি শেরপুর'
      : 'Sherpur House Rent, Jobs, Repairmen & Emergency Numbers | Khuji Sherpur';
  const description =
    lang === 'bn'
      ? 'শেরপুর জেলার বাসা-মেস ভাড়া, চাকরির খবর, ইলেকট্রিশিয়ান-প্লাম্বার, রক্তদাতা ও জরুরি ফোন নম্বর — রিভিউ দেখে সরাসরি কল করুন।'
      : 'House and mess rent, job listings, electricians, plumbers, blood donors and emergency phone numbers in Sherpur district. Check reviews and call directly.';

  return {
    title,
    description,
    alternates: { canonical: '/' },
    openGraph: {
      title,
      description,
      url: '/',
      siteName: SITE_NAME,
      type: 'website',
      locale: lang === 'bn' ? 'bn_BD' : 'en_US',
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: { card: 'summary_large_image', title, description, images: [DEFAULT_OG_IMAGE] },
  };
}

function categoryHref(cat) {
  if (cat.type === 'external') return cat.external_url;
  if (cat.type === 'blood') return '/blood';
  if (cat.type === 'info') return '/emergency';
  return `/category/${cat.slug}`;
}

export default async function HomePage() {
  const lang = getLang();
  const t = text[lang];
  const num = (n) => (lang === 'bn' ? toBn(n) : n);

  const { data: settingsRows } = await supabase.from('site_settings').select('key, value');
  const settings = Object.fromEntries((settingsRows || []).map((r) => [r.key, r.value]));

  const { data: banners } = await supabase
    .from('homepage_banners')
    .select('id, image_url')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });
  const validBanners = (banners || []).filter((b) => b.image_url);

  const { data: dbCategories } = await supabase
    .from('categories')
    .select('id, slug, type, external_url, is_active');
  const categories = (dbCategories || []).filter((c) => categoryLabels[c.slug] && c.is_active !== false);

  const countable = categories.filter((c) => c.type === 'service' || c.type === 'listing');
  const counts = await Promise.all(
    countable.map(async (c) => {
      const table = c.type === 'service' ? 'providers' : 'listings';
      const statusValue = c.type === 'service' ? 'approved' : 'active';
      const { count } = await supabase
        .from(table)
        .select('id', { count: 'exact', head: true })
        .eq('category_id', c.id)
        .eq('status', statusValue);
      return { slug: c.slug, count: count || 0 };
    })
  );
  const countMap = Object.fromEntries(counts.map((c) => [c.slug, c.count]));

  const [{ count: activeListingsCount }, { count: approvedProvidersCount }] = await Promise.all([
    supabase.from('listings').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('providers').select('id', { count: 'exact', head: true }).eq('status', 'approved'),
  ]);
  const totalActiveCount = (activeListingsCount || 0) + (approvedProvidersCount || 0);
    const { data: bloodRows, count: bloodCount } = await supabase
    .from('blood_requests')
    .select('id, blood_group, bags_needed, hospital_or_area, hemoglobin, donation_date, created_at', { count: 'exact' })
    .eq('status', 'active')
    .gte('created_at', new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString())
    .order('created_at', { ascending: false })
    .limit(4);

  const [{ data: recentProviders }, { data: recentListings }] = await Promise.all([
    supabase
      .from('providers')
      .select('id, name, slug, area, photo_url, created_at, primary_subcategory_id, is_verified, categories(slug)')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(16),
    supabase
      .from('listings')
      .select('id, title, area, upazila, owner_name, price_or_salary, photos, posted_at, categories(slug)')
      .eq('status', 'active')
      .gt('expiry_date', new Date().toISOString())
      .order('posted_at', { ascending: false })
      .limit(40),
  ]);

  // সেবাদাতার আসল সেবার নাম (ইলেকট্রিশিয়ান, প্লাম্বার...)
  const svc = await getServicesFor(recentProviders || [], lang);
  const providerBadge = (p) => {
    const s = svc[p.id]?.[0];
    return s ? `${s.icon} ${s.label}` : categoryLabels[p.categories?.slug]?.[lang].name || '';
  };

  // সাম্প্রতিক পোস্ট: পোস্ট ও নতুন সেবাদাতা একসঙ্গে, নতুন আগে; সর্বোচ্চ ৪০টা
  const listingItems = (recentListings || []).map((l) => ({
    id: l.id, type: 'listing', title: l.title, area: l.area, upazila: l.upazila,
    price: l.price_or_salary, image: l.photos?.[0] || null, date: l.posted_at,
    slug: l.categories?.slug,
    // চাকরির পোস্টে প্রতিষ্ঠানের নাম দেখানো হয়, ছবি না থাকলেও কার্ড ভরা দেখায়
    owner: l.categories?.slug === 'job' ? l.owner_name : null,
    badge: categoryLabels[l.categories?.slug]?.[lang].name || '', href: `/listing/${l.id}`,
  }));
  const providerItems = (recentProviders || []).map((p) => ({
    id: p.id, type: 'provider', title: p.name, area: p.area, upazila: null,
    price: null, image: p.photo_url || null, date: p.created_at,
    slug: p.categories?.slug, owner: null, verified: !!p.is_verified,
    badge: providerBadge(p), href: providerHref(p, svc[p.id]),
  }));
  const recentItems = [...listingItems, ...providerItems]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 40);

    const bloodItems = (bloodRows || []).map((r) => ({
    id: r.id, type: 'blood', group: r.blood_group, bags: r.bags_needed,
    hb: r.hemoglobin, place: r.hospital_or_area, donationDate: r.donation_date,
    date: r.created_at, href: `/blood/${r.id}`,
  }));
  recentItems.unshift(...bloodItems);
  const providersWithRating = await Promise.all(
    (recentProviders || []).slice(0, 6).map(async (p) => {
      const { data: reviews } = await supabase
        .from('reviews')
        .select('rating')
        .eq('provider_id', p.id);
      const count = reviews?.length || 0;
      const avg = count > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0;
      return { ...p, avgRating: avg, reviewCount: count };
    })
  );

  const steps = [
    { icon: '🔍', title: t.step1Title, desc: t.step1Desc },
    { icon: '📞', title: t.step2Title, desc: t.step2Desc },
    { icon: '✅', title: t.step3Title, desc: t.step3Desc },
  ];

  return (
    <div className="min-h-screen">
      <HomeJsonLd />
      {settings.announcement_enabled === 'true' && settings.announcement_text && (
        <AnnouncementBar text={settings.announcement_text} link={settings.announcement_link} />
      )}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-green-dark to-green shadow-md">
        <div className="max-w-4xl mx-auto px-3 py-2 flex items-center justify-between gap-2">
          <a href="/" className="flex items-center gap-2 min-w-0 flex-shrink">
            <span className="flex items-center bg-white rounded-md px-2 py-1 flex-shrink-0">
              <img src="/logo-header.png" alt="খুঁজি শেরপুর" className="h-7 w-auto" />
            </span>
            <span className="min-w-0 hidden sm:block">
              <span className="block text-white text-[11px] font-medium leading-tight truncate">{t.tagline1}</span>
              <span className="block text-white/80 text-[10px] leading-tight truncate">{t.tagline2}</span>
            </span>
          </a>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <LanguageToggle lang={lang} variant="light" />
            <HeaderBell />
            <AuthButton lang={lang} variant="light" />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto">
        {/* Hero */}
        <section className="bg-gradient-to-b from-[#0F4D3A] to-[#0A3527] px-4 pt-4 pb-10 rounded-b-[28px] shadow-[0_8px_24px_-12px_rgba(10,53,39,0.6)]">
          <div className="relative rounded-2xl overflow-hidden border-4 border-white/50 shadow-md aspect-[12/5] bg-[#0F4D3A]/60">
            {validBanners.length > 0 &&
              validBanners.map((b, i) => (
                <img
                  key={b.id}
                  src={b.image_url}
                  alt=""
                  className={
                    validBanners.length > 1
                      ? 'hero-banner-slide absolute inset-0 w-full h-full object-cover'
                      : 'absolute inset-0 w-full h-full object-cover'
                  }
                  style={validBanners.length > 1 ? { animationDelay: `${i * 4}s` } : undefined}
                />
              ))}

            <HeroIntro title={t.heroTitle} subtitle={settings.tagline || t.heroSubtitle} />

            {validBanners.length > 1 && (
              <div className="absolute bottom-2 inset-x-0 flex justify-center gap-1.5 z-20">
                {validBanners.map((b, i) => (
                  <span
                    key={b.id}
                    className="hero-banner-dot h-1.5 rounded-full bg-white/50"
                    style={{ animationDelay: `${i * 4}s` }}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="mt-4">
            <HeroSearch lang={lang} placeholder={t.searchPlaceholder} />
          </div>

          <div className="flex items-center gap-2 mt-3 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 w-fit">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green" />
            </span>
            <span className="text-xs text-ink/70 font-medium">{t.liveCount(num(totalActiveCount))}</span>
          </div>
        </section>

        {validBanners.length > 1 && (
          <style>{`
            .hero-banner-slide {
              opacity: 0;
              animation: heroFade ${validBanners.length * 4}s infinite;
            }
            @keyframes heroFade {
              0% { opacity: 0; }
              5% { opacity: 1; }
              ${Math.round(100 / validBanners.length) - 5}% { opacity: 1; }
              ${Math.round(100 / validBanners.length)}% { opacity: 0; }
              100% { opacity: 0; }
            }
            .hero-banner-dot {
              width: 1.5rem;
              animation: heroDot ${validBanners.length * 4}s infinite;
            }
            @keyframes heroDot {
              0% { background-color: rgba(255,255,255,0.9); width: 1.5rem; }
              ${Math.round(100 / validBanners.length) - 2}% { background-color: rgba(255,255,255,0.9); width: 1.5rem; }
              ${Math.round(100 / validBanners.length)}% { background-color: rgba(255,255,255,0.4); width: 0.375rem; }
              100% { background-color: rgba(255,255,255,0.4); width: 0.375rem; }
            }
          `}</style>
        )}

        <AmarSherpurBanner />
        <SherpurGameBanner />
        
        {/* Category Grid */}
        <section id="categories" className="px-4 pt-4 pb-10 scroll-mt-20">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">{t.whatLooking}</h2>
            <a
              href="/post/new"
              className="bg-marigold text-ink text-sm font-semibold px-4 py-2 rounded-full flex-shrink-0 whitespace-nowrap"
            >
              + {t.postButton}
            </a>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {categories.map((c) => {
              const label = categoryLabels[c.slug];
              const count = c.type === 'blood' ? (bloodCount || 0) : (countMap[c.slug] || 0);
              const isExternal = c.type === 'external';
              return (
                <a
                  key={c.slug}
                  href={categoryHref(c)}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                   className={`relative bg-white rounded-xl border-l-4 ${label.color} border-t border-r border-b border-ink/10 p-2 shadow-sm hover:shadow-md transition-shadow overflow-hidden`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0 ${label.iconBg}`}>
                      {label.icon}
                    </span>
                    {isExternal ? (
                      <span className="text-[10px] text-ink/30 flex-shrink-0">↗</span>
                    ) : count > 0 ? (
                      <span className="text-[9px] bg-paper text-ink/50 px-1 py-0.5 rounded-full font-numeric flex-shrink-0">{num(count)}</span>
                    ) : null}
                  </div>
                  <p className="font-semibold text-[11px] mt-1.5 leading-tight line-clamp-1">{label[lang].name}</p>
                  <p className="text-[10px] text-ink/70 mt-0.5 leading-snug line-clamp-2">{label[lang].desc}</p>
                </a>
              );
            })}
          </div>
        </section>

        {/* Recent Service Providers */}
        {providersWithRating.length > 0 && (
          <section className="pb-10">
            <div className="flex items-center justify-between px-4 mb-3">
              <h2 className="text-lg font-semibold">{t.providersTitle}</h2>
              <a href="/category/service-provider" className="text-sm text-green font-medium">{t.seeAll}</a>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 px-4 snap-x snap-mandatory scrollbar-hide">
              {providersWithRating.map((p) => (
                <a
                  key={p.id}
                  href={providerHref(p, svc[p.id])}
                  className="flex-shrink-0 w-44 snap-start bg-white rounded-xl border border-ink/10 p-3 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-2">
                    {p.photo_url ? (
                      <img src={p.photo_url} alt={p.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-paper flex items-center justify-center text-sm text-ink/30 flex-shrink-0">
                        {p.name?.charAt(0)}
                      </div>
                    )}
                    {p.is_verified && <span className="text-blue-500 text-xs flex-shrink-0" title="Verified">✓</span>}
                  </div>
                  <p className="text-sm font-medium mt-2 line-clamp-1">{p.name}</p>
                  <p className="text-[10px] text-ink/50 mt-0.5 line-clamp-1">
                    {providerBadge(p)} · {p.area}
                  </p>
                  {p.reviewCount > 0 && (
                    <p className="text-[10px] text-marigold mt-1 font-numeric">
                      ⭐ {num(p.avgRating.toFixed(1))} ({num(p.reviewCount)} {t.reviews})
                    </p>
                  )}
                </a>
              ))}
            </div>
          </section>
        )}

        {/* How It Works */}
        <section className="px-4 pb-10">
          <div className="bg-green/5 border border-green/10 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{t.howTitle}</h2>
            </div>
            <div className="flex items-start justify-between gap-1">
              {steps.map((step, i) => (
                <div key={i} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center text-center flex-1">
                    <div className="relative">
                      <span className="w-12 h-12 rounded-full bg-green text-white flex items-center justify-center text-lg">
                        {step.icon}
                      </span>
                      <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-marigold text-ink text-[10px] font-bold flex items-center justify-center font-numeric">
                        {num(i + 1)}
                      </span>
                    </div>
                    <p className="font-medium text-xs mt-2">{step.title}</p>
                    <p className="text-[10px] text-ink/60 mt-1 leading-snug px-1">{step.desc}</p>
                  </div>
                  {i < steps.length - 1 && <span className="text-ink/20 text-lg px-0.5">›</span>}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Recent Posts */}
        {recentItems.length > 0 && (
          <section className="px-4 pb-10">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">🔥 {t.recentTitle}</h2>
              <a href="/search" className="text-sm text-green font-medium">{t.seeAll}</a>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {recentItems.map((item) => {
                  if (item.type === 'blood') {
                  return (
                    <a
                      key={`blood-${item.id}`}
                      href={item.href}
                      className="block bg-white rounded-xl border-2 border-red-200 overflow-hidden hover:shadow-md transition-shadow"
                    >
                      <div className="bg-red-50 px-3 py-1.5">
                        <span className="text-[11px] font-semibold text-red-600">
                          🩸 {lang === 'bn' ? 'জরুরি রক্তের অনুরোধ' : 'Urgent Blood Request'}
                        </span>
                      </div>
                      <div className="p-3">
                        <p className="text-3xl font-bold text-red-500 leading-none">{item.group}</p>
                        <p className="text-xs text-ink/70 mt-2">
                          {lang === 'bn' ? 'ব্যাগ' : 'Bags'}: <span className="font-semibold">{num(item.bags)}</span>
                        </p>
                        {item.hb && (
                          <p className="text-xs text-ink/70 mt-0.5">
                            {lang === 'bn' ? 'হিমোগ্লোবিন' : 'Hb'}: <span className="font-semibold">{item.hb}</span>
                          </p>
                        )}
                        <p className="text-xs text-ink/70 mt-0.5 line-clamp-1">📍 {item.place}</p>
                        {item.donationDate && (
                          <p className="text-xs text-ink/70 mt-0.5">📅 {formatBloodDate(item.donationDate, lang)}</p>
                        )}
                        <p className="text-[10px] text-ink/30 mt-1.5">{timeAgoFmt(item.date, lang)}</p>
                      </div>
                    </a>
                  );
                }
                const label = categoryLabels[item.slug];
                const place = [item.upazila, item.area].filter(Boolean).join(', ');
                return (
                  <a
                    key={`${item.type}-${item.id}`}
                    href={item.href}
                    className="block bg-white rounded-xl border border-ink/10 overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="relative aspect-[4/3] bg-paper flex items-center justify-center overflow-hidden">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-4xl opacity-30">{label?.icon || '📍'}</span>
                      )}
                      {item.badge && (
                        <span className="absolute top-2 left-2 text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/90 text-ink/70">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <div className="p-3">
                      {item.price && (
                        <p className="text-base text-green font-numeric font-bold leading-tight">
                          {formatPrice(item.price, lang)}
                        </p>
                      )}
                      <p className="text-sm font-medium leading-snug line-clamp-2 mt-1">
                        {item.title}
                        {item.verified && <span className="text-blue-500 text-xs ml-1" title="Verified">✓</span>}
                      </p>
                      {item.owner && (
                        <p className="text-[11px] text-ink/60 mt-1 line-clamp-1">🏢 {item.owner}</p>
                      )}
                      {place && <p className="text-[11px] text-ink/50 mt-1.5 line-clamp-1">📍 {place}</p>}
                      <p className="text-[10px] text-ink/30 mt-1">{timeAgoFmt(item.date, lang)}</p>
                    </div>
                  </a>
                );
              })}
            </div>
            <a
              href="/search"
              className="mt-4 block text-center border border-green/30 text-green font-medium text-sm py-2.5 rounded-xl hover:bg-green/5"
            >
              {t.seeAll}
            </a>
          </section>
        )}

        <footer className="border-t border-ink/10 py-6 px-4 text-sm text-ink/60 flex flex-col items-center gap-2 mb-16 md:mb-0">
          <div className="flex gap-4 flex-wrap justify-center">
  <a href="/about" className="hover:text-ink">আমাদের সম্পর্কে</a>
  <a href="/verification" className="hover:text-ink">ভেরিফিকেশন নীতি</a>
  <a href="/terms" className="hover:text-ink">{t.terms}</a>
  <a href="/privacy" className="hover:text-ink">{t.privacy}</a>
  <a href="/disclaimer" className="hover:text-ink">{t.disclaimer}</a>
</div>
          <InstallButton />
          {(settings.contact_phone || settings.contact_email || settings.facebook_url) && (
            <div className="flex gap-4 flex-wrap justify-center text-xs">
              {settings.contact_phone && (
                <a href={`tel:${settings.contact_phone}`} className="hover:text-ink">📞 {settings.contact_phone}</a>
              )}
              {settings.contact_email && (
                <a href={`mailto:${settings.contact_email}`} className="hover:text-ink">✉️ {settings.contact_email}</a>
              )}
              {settings.facebook_url && (
                <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
                  📘 {lang === 'bn' ? 'ফেসবুক পেজ' : 'Facebook'}
                </a>
              )}
            </div>
          )}
          <p>{settings.footer_text || t.footer}</p>
          <a
            href="https://www.facebook.com/share/1CDYwoqn57/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-ink/40 hover:text-ink"
          >
            {t.credit}
          </a>
        </footer>
      </main>

      <BottomNav activeTab="home" />
    </div>
  );
}
