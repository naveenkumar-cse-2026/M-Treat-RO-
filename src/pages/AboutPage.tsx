import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Droplets,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { BUSINESS_CONFIG } from '../config/business';
import { CATEGORY_INFO_LIST, WATER_CONTAMINANTS } from '../data/seedData';
import { getGeneralEnquiryUrl } from '../utils/whatsapp';

const SOLUTION_SHOWCASE = [
  {
    title: 'RO Water Purifiers',
    description: 'Residential reverse osmosis systems for clean, safe daily drinking water.',
    image: '/images/ro-purifier.jpg',
  },
  {
    title: 'Commercial Water Purification Systems',
    description: 'High-capacity purification plants for offices, schools, clinics, and businesses.',
    image: '/images/uv-purifier.jpg',
  },
  {
    title: 'Water Softeners',
    description: 'Hard-water treatment units to protect plumbing, fittings, and household appliances.',
    image: '/images/water-softener.jpg',
  },
  {
    title: 'Water Dispensers',
    description: 'Hygienic hot, cold, and normal water dispensers for homes and workplaces.',
    image: '/images/water-dispenser.jpg',
  },
  {
    title: 'Water Filters',
    description: 'Sediment, activated carbon, and membrane cartridges for ongoing system performance.',
    image: '/images/filters-accessories.jpg',
  },
];

export function AboutPage() {
  return (
    <>
      <SEO
        title="About Us | M Treat RO Systems"
        description="M Treat RO Systems provides water purification products and solutions designed to support safe and clean drinking water in Edappadi, Salem, Tamil Nadu."
      />

      {/* Section 1: About M Treat RO Systems */}
      <section className="bg-[#F4F9FC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
                {BUSINESS_CONFIG.officialName}
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-[#102A43] leading-tight">
                {BUSINESS_CONFIG.tagline}
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                M Treat RO Systems provides water purification products and solutions designed to
                support safe and clean drinking water. Serving households and businesses from
                Edappadi, Salem, we focus on dependable purification systems, genuine replacement
                filters, and responsive technical service.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md transition-colors"
                >
                  <span>Explore Products</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={getGeneralEnquiryUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#102A43] bg-white border border-slate-300 hover:border-[#102A43] rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#1769D2]" />
                  <span>Talk to Our Team</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white border border-slate-200 rounded-lg p-6">
                <img
                  src="/images/hero-purifier.svg"
                  alt="M Treat RO Water Purification System"
                  className="w-full h-64 object-contain mx-auto"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Our Water Purification Solutions */}
      <section className="py-14 lg:py-18 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
              Complete Solutions
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#102A43]">
              Our Water Purification Solutions
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600">
              From compact home purifiers to commercial treatment systems and water softeners, we
              offer practical solutions matched to your water source.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SOLUTION_SHOWCASE.map((item) => (
              <div
                key={item.title}
                className="border border-slate-200 rounded-lg overflow-hidden bg-white flex flex-col"
              >
                <div className="bg-[#F4F9FC] aspect-[16/10] p-4 flex items-center justify-center border-b border-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-base font-semibold text-[#102A43]">{item.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: What Can Be Present in Your Water? */}
      <section className="py-14 lg:py-18 bg-[#F4F9FC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
              <AlertTriangle className="w-4 h-4" />
              <span>Water Quality Awareness</span>
            </div>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#102A43]">
              What Can Be Present in Your Water?
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600">
              Even clear-looking tap or borewell water can carry physical and microbial impurities
              from pipelines and storage tanks. Multi-stage purification is designed to address:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {WATER_CONTAMINANTS.map((item) => (
              <div
                key={item.name}
                className="bg-white p-5 rounded-lg border border-slate-200 flex items-start gap-3.5"
              >
                <div className="p-2 rounded-md bg-[#F4F9FC] text-[#1769D2] shrink-0">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#102A43]">{item.name}</h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Our Product Categories */}
      <section className="py-14 lg:py-18 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
                Catalogue Overview
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#102A43]">
                Our Product Categories
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1769D2] hover:text-[#102A43]"
            >
              <span>Browse Full Catalogue</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CATEGORY_INFO_LIST.map((cat) => (
              <Link
                key={cat.slug}
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                className="p-4 rounded-lg border border-slate-200 bg-[#F4F9FC]/50 hover:border-[#1769D2] transition-colors flex items-center justify-between gap-3"
              >
                <span className="text-sm font-semibold text-[#102A43]">{cat.name}</span>
                <ArrowRight className="w-4 h-4 text-[#1769D2] shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Our Commitment to Customers */}
      <section className="py-14 lg:py-18 bg-[#F4F9FC] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
                <ShieldCheck className="w-4 h-4" />
                <span>Our Approach</span>
              </div>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#102A43]">
                Our Commitment to Customers
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                At {BUSINESS_CONFIG.officialName}, we focus on honest product guidance, proper
                installation, and timely maintenance so your family or workplace can rely on clean
                drinking water every day.
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Clear guidance matched to your water source',
                'Genuine filters and replacement membranes',
                'Prompt local installation and repair support',
                'Direct communication via phone and WhatsApp',
              ].map((point) => (
                <div
                  key={point}
                  className="bg-white p-4 rounded-lg border border-slate-200 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#1769D2] shrink-0 mt-0.5" />
                  <span className="text-sm font-medium text-[#102A43]">{point}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Contact Our Team */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#102A43] text-white rounded-lg p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold text-white">Contact Our Team</h2>
              <p className="mt-2 text-sm text-slate-300">
                Visit our store in Edappadi, call us directly, or message us on WhatsApp for
                product recommendations and service bookings.
              </p>
              <div className="mt-5 space-y-2 text-sm text-slate-200">
                <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#39BFD8] shrink-0" />
                  <span>{BUSINESS_CONFIG.address.full}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#39BFD8] shrink-0" />
                  <a href={BUSINESS_CONFIG.phoneHref} className="hover:text-[#39BFD8]">
                    {BUSINESS_CONFIG.phoneDisplay}
                  </a>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#39BFD8] shrink-0" />
                  <a href={BUSINESS_CONFIG.emailHref} className="hover:text-[#39BFD8]">
                    {BUSINESS_CONFIG.email}
                  </a>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={getGeneralEnquiryUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#102A43] bg-[#39BFD8] hover:bg-white rounded-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Enquiry</span>
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white border border-slate-500 hover:border-white rounded-md transition-colors"
              >
                <span>View Location &amp; Hours</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
