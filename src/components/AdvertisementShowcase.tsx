import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { fetchAdvertisements, subscribeToStorefrontChanges } from '../services/dataService';
import type { Advertisement } from '../types';

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? '100%' : '-100%',
    opacity: 0.4,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? '100%' : '-100%',
    opacity: 0.4,
  }),
};

export function AdvertisementShowcase() {
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let active = true;
    const loadAds = () => {
      fetchAdvertisements().then((items) => {
        if (!active) return;
        setAds(items.filter((a) => a.isEnabled));
      });
    };
    loadAds();
    const unsub = subscribeToStorefrontChanges('advertisements', loadAds);
    return () => {
      active = false;
      unsub();
    };
  }, []);

  const paginate = useCallback(
    (nextDir: number) => {
      if (ads.length <= 1) return;
      setDirection(nextDir);
      setActiveIndex((prev) => (prev + nextDir + ads.length) % ads.length);
    },
    [ads.length]
  );

  useEffect(() => {
    if (ads.length <= 1 || isPaused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      paginate(1);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [ads.length, isPaused, paginate]);

  if (ads.length === 0) return null;

  const current = ads[activeIndex] || ads[0];

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -50) {
      paginate(1);
    } else if (info.offset.x > 50) {
      paginate(-1);
    }
  };

  return (
    <section
      className="py-12 lg:py-16 bg-white border-b border-slate-100"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
              Featured Campaigns
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#102A43]">
              Purification Highlights
            </h2>
          </div>

          {ads.length > 1 && (
            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => paginate(-1)}
                aria-label="Previous advertisement"
                className="p-2.5 rounded-md border border-slate-200 text-[#102A43] hover:border-[#1769D2] hover:bg-[#F4F9FC] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => paginate(1)}
                aria-label="Next advertisement"
                className="p-2.5 rounded-md border border-slate-200 text-[#102A43] hover:border-[#1769D2] hover:bg-[#F4F9FC] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>
          )}
        </div>

        {/* Full-Width Horizontal Sliding Commercial Poster Carousel */}
        <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-[#102A43] shadow-md">
          <div className="relative w-full min-h-[380px] sm:min-h-[440px] lg:min-h-[480px] overflow-hidden">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={current.id}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { type: 'spring', stiffness: 260, damping: 30 },
                  opacity: { duration: 0.25 },
                }}
                drag={ads.length > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={handleDragEnd}
                className="absolute inset-0 grid grid-cols-1 lg:grid-cols-12 cursor-grab active:cursor-grabbing"
              >
                {/* Commercial Editorial Copy */}
                <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center bg-[#102A43] text-white z-10">
                  <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#39BFD8]">
                    <span className="w-6 h-0.5 bg-[#39BFD8]" aria-hidden="true" />
                    {current.campaignType}
                  </span>
                  <h3 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
                    {current.title}
                  </h3>
                  {current.subtitle && (
                    <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-md">
                      {current.subtitle}
                    </p>
                  )}
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link
                      to={current.ctaLink || '/products'}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#102A43] bg-[#39BFD8] hover:bg-white rounded-md transition-all active:scale-[0.98]"
                    >
                      <span>{current.ctaLabel || 'Explore Products'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                {/* Realistic Product / Kitchen Photography */}
                <div className="lg:col-span-6 relative bg-white overflow-hidden min-h-[220px] lg:min-h-full">
                  <img
                    src={current.imageUrl}
                    alt={current.title}
                    className="w-full h-full object-cover select-none pointer-events-none"
                  />
                  <div
                    className="hidden lg:block absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#102A43] to-transparent pointer-events-none"
                    aria-hidden="true"
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Clickable Pagination Indicators */}
        {ads.length > 1 && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {ads.map((ad, idx) => (
              <button
                key={ad.id}
                type="button"
                onClick={() => {
                  setDirection(idx > activeIndex ? 1 : -1);
                  setActiveIndex(idx);
                }}
                aria-label={`View ${ad.title}`}
                className={`h-2 rounded-full transition-all duration-200 ${
                  idx === activeIndex ? 'w-8 bg-[#1769D2]' : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
