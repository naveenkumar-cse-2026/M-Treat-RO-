import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Droplets,
  Headphones,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { AdvertisementShowcase } from '../components/AdvertisementShowcase';
import { CATEGORY_INFO_LIST } from '../data/seedData';
import {
  fetchProducts,
  fetchTestimonials,
  subscribeToStorefrontChanges,
} from '../services/dataService';
import type { Product, Testimonial } from '../types';
import { getGeneralEnquiryUrl, getServiceEnquiryUrl } from '../utils/whatsapp';

const TRUST_INDICATORS = [
  { label: 'Advanced Water Purification', icon: Droplets },
  { label: 'Reliable Products', icon: ShieldCheck },
  { label: 'Professional Assistance', icon: Wrench },
  { label: 'Customer Support', icon: Headphones },
];

const WHY_CHOOSE_ITEMS = [
  {
    title: 'Quality Water Solutions',
    description:
      'Purification systems tailored to address local water quality conditions, from borewell to municipal supplies.',
    icon: Droplets,
  },
  {
    title: 'Reliable Products',
    description:
      'Dependable residential and commercial purifiers, water softeners, and genuine replacement cartridges.',
    icon: ShieldCheck,
  },
  {
    title: 'Professional Service',
    description:
      'Trained technical support for clean installation, timely filter replacement, and thorough maintenance.',
    icon: Wrench,
  },
  {
    title: 'Customer-Focused Support',
    description:
      'Direct assistance via phone and WhatsApp so you get clear guidance before and after purchase.',
    icon: Headphones,
  },
];

const HOME_SERVICES = [
  {
    title: 'RO Installation',
    description: 'Clean wall-mount or countertop setup with inlet pressure and TDS checks.',
  },
  {
    title: 'RO Repair',
    description: 'Prompt troubleshooting and repair for flow, pump, or leakage issues.',
  },
  {
    title: 'Filter Replacement',
    description: 'Scheduled sediment, carbon, and RO membrane replacement for consistent purity.',
  },
  {
    title: 'Water Purifier Maintenance',
    description: 'Periodic tank sanitization, line cleaning, and performance calibration.',
  },
  {
    title: 'Water Softener Solutions',
    description: 'Whole-home and utility softening systems to reduce hard-water scaling.',
  },
];

export function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  useEffect(() => {
    let active = true;
    const loadProducts = () => {
      fetchProducts().then((items) => {
        if (!active) return;
        const featured = items.filter((p) => p.featured);
        setFeaturedProducts((featured.length > 0 ? featured : items).slice(0, 4));
        setLoadingProducts(false);
      });
    };
    const loadReviews = () => {
      fetchTestimonials().then((items) => {
        if (!active) return;
        setTestimonials(items.slice(0, 3));
      });
    };
    loadProducts();
    loadReviews();
    const unsubProducts = subscribeToStorefrontChanges('products', loadProducts);
    const unsubReviews = subscribeToStorefrontChanges('testimonials', loadReviews);
    return () => {
      active = false;
      unsubProducts();
      unsubReviews();
    };
  }, []);

  return (
    <>
      <SEO
        title="M Treat RO Systems | Pure Water. Better Living."
        description="Discover reliable water purification solutions, RO, UV, UF, Alkaline, and Copper water purifiers, dispensers, water softeners, and professional RO service from M Treat RO Systems."
      />

      {/* SECTION 1: HERO */}
      <section className="bg-white border-b border-slate-100 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F9FC] border border-[#39BFD8]/40 text-xs font-medium text-[#102A43]">
                <span className="w-2 h-2 rounded-full bg-[#39BFD8]" aria-hidden="true" />
                <span>M TREAT RO SYSTEMS</span>
              </div>
              <h1 className="mt-5 text-4xl sm:text-5xl font-bold tracking-tight text-[#102A43] leading-[1.12]">
                Pure Water. Better Living.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Discover reliable water purification solutions designed to bring cleaner, safer
                drinking water to your everyday life.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md shadow-xs transition-colors"
                  >
                    <span>Explore Products</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#102A43] bg-white border border-slate-300 hover:border-[#102A43] rounded-md transition-colors"
                  >
                    <span>Contact Us</span>
                  </Link>
                </motion.div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative bg-[#F4F9FC] border border-slate-200/80 rounded-xl overflow-hidden shadow-sm"
              >
                <img
                  src="/images/hero-purifier.jpg"
                  alt="M Treat RO Water Purifier System"
                  className="w-full h-auto max-h-[440px] object-cover mx-auto"
                />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 2: TRUST INDICATORS */}
      <section className="bg-[#F4F9FC] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {TRUST_INDICATORS.map(({ label, icon: Icon }) => (
                <div
                  key={label}
                  className="flex items-center gap-3.5 bg-white px-4 py-3.5 rounded-lg border border-slate-200/80 shadow-xs"
                >
                  <div className="p-2 rounded-md bg-[#F4F9FC] text-[#1769D2] shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-semibold text-[#102A43]">{label}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ADVERTISEMENT SHOWCASE */}
      <AdvertisementShowcase />

      {/* SECTION 3: FEATURED PRODUCTS */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
                  Featured Solutions
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#102A43]">
                  Water Purifiers &amp; Systems
                </h2>
              </div>
              <Link
                to="/products"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1769D2] hover:text-[#102A43] transition-colors"
              >
                <span>View All Products</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {loadingProducts ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-96 rounded-lg border border-slate-200 bg-[#F4F9FC] animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredProducts.map((product, idx) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.4, delay: idx * 0.06 }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* SECTION 4: WHY CHOOSE M TREAT RO? */}
      <section className="py-16 lg:py-20 bg-[#F4F9FC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
                Why M Treat RO
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#102A43]">
                Why Choose M Treat RO?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600">
                We provide purifier and treatment solutions focused on safe, clean drinking water and
                dependable after-sales support.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {WHY_CHOOSE_ITEMS.map(({ title, description, icon: Icon }) => (
                <div
                  key={title}
                  className="bg-white p-6 rounded-lg border border-slate-200 shadow-xs hover:shadow-sm transition-shadow flex flex-col"
                >
                  <div className="w-10 h-10 rounded-md bg-[#F4F9FC] border border-[#39BFD8]/30 flex items-center justify-center text-[#1769D2]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#102A43]">{title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 5: OUR SERVICES */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
                  Service &amp; Maintenance
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#102A43]">
                  Our Services
                </h2>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1769D2] hover:text-[#102A43] transition-colors"
              >
                <span>Explore All Services</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {HOME_SERVICES.map((service) => (
                <div
                  key={service.title}
                  className="p-6 rounded-lg border border-slate-200 bg-white shadow-xs hover:shadow-sm hover:border-[#1769D2]/50 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2.5 text-[#1769D2]">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <h3 className="text-base font-semibold text-[#102A43]">{service.title}</h3>
                    </div>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      to="/services"
                      className="text-xs font-medium text-[#102A43] hover:text-[#1769D2]"
                    >
                      Service Details
                    </Link>
                    <a
                      href={getServiceEnquiryUrl(service.title)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1769D2] hover:text-[#1254AA]"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Book on WhatsApp</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 6: PRODUCT CATEGORIES */}
      <section className="py-16 lg:py-20 bg-[#F4F9FC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
                Complete Range
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#102A43]">
                Product Categories
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {CATEGORY_INFO_LIST.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/products?category=${encodeURIComponent(cat.name)}`}
                  className="group bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 hover:border-[#1769D2]/60 transition-all duration-200 flex flex-col"
                >
                  <div className="bg-[#F4F9FC] aspect-[16/10] p-4 flex items-center justify-center overflow-hidden">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-[#102A43] group-hover:text-[#1769D2] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 line-clamp-2">{cat.description}</p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#1769D2]">
                      <span>Browse</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 7: CUSTOMER REVIEWS */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
                Customer Feedback
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#102A43]">
                Customer Reviews
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Editable review slots ready for verified customer feedback managed from the Admin
                Dashboard.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((item) => (
                <div
                  key={item.id}
                  className="p-6 rounded-lg border border-slate-200 bg-[#F4F9FC]/60 flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="flex items-center gap-1 text-[#1769D2]"
                      aria-label={`${item.rating} out of 5 stars`}
                    >
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="mt-4 text-sm text-[#172B4D] leading-relaxed">{item.comment}</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-200/80 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#102A43]">{item.customerName}</p>
                      <p className="text-xs text-slate-500">{item.location}</p>
                    </div>
                    {item.isPlaceholder && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium bg-white border border-slate-200 text-slate-500 rounded">
                        <Sparkles className="w-3 h-3 text-[#39BFD8]" />
                        <span>Placeholder</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 8: FINAL CALL TO ACTION */}
      <section className="bg-[#102A43] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#39BFD8] uppercase tracking-wider">
                <Award className="w-4 h-4" />
                <span>M Treat RO Systems</span>
              </div>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-white">
                Your Search for Better Water Starts Here.
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-slate-300">
                Speak directly with our team for purifier recommendations, installation, or service
                support.
              </p>
            </div>
            <div className="shrink-0">
              <a
                href={getGeneralEnquiryUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-[#102A43] bg-[#39BFD8] hover:bg-white rounded-md transition-all active:scale-[0.98]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Talk to M Treat RO</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
