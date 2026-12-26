import { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import { SEO } from '../components/SEO';
import { BUSINESS_CONFIG } from '../config/business';
import { fetchServices, subscribeToStorefrontChanges } from '../services/dataService';
import type { ServiceItem } from '../types';
import {
  getInstallationEnquiryUrl,
  getRepairEnquiryUrl,
  getServiceEnquiryUrl,
} from '../utils/whatsapp';

function getServiceWhatsAppUrl(service: ServiceItem): string {
  if (service.slug === 'ro-installation') {
    return getInstallationEnquiryUrl();
  }
  if (service.slug === 'ro-repair') {
    return getRepairEnquiryUrl();
  }
  return getServiceEnquiryUrl(service.title);
}

export function ServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = () => {
      fetchServices().then((items) => {
        if (!active) return;
        setServices(items);
        setLoading(false);
      });
    };
    load();
    const unsub = subscribeToStorefrontChanges('services', load);
    return () => {
      active = false;
      unsub();
    };
  }, []);

  return (
    <>
      <SEO
        title="Services | M Treat RO Systems"
        description="Book RO installation, RO repair, filter replacement, water purifier maintenance, water softener installation, and annual maintenance contracts with M Treat RO Systems."
      />

      <section className="bg-[#F4F9FC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
            Service &amp; Support
          </p>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold text-[#102A43]">
            Water Purifier &amp; Softener Services
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl">
            Dependable installation, repair, filter replacement, and preventive maintenance services
            to keep your drinking water safe and your purifier performing smoothly.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-96 rounded-lg border border-slate-200 bg-[#F4F9FC] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {services.map((service) => (
                <article
                  key={service.id}
                  className="flex flex-col bg-white border border-slate-200 rounded-lg overflow-hidden hover:border-[#1769D2]/50 transition-colors"
                >
                  <div className="bg-[#F4F9FC] aspect-[3/2] p-4 flex items-center justify-center border-b border-slate-100">
                    <img
                      src={service.image}
                      alt={service.title}
                      loading="lazy"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h2 className="text-lg font-bold text-[#102A43]">{service.title}</h2>
                      <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                        {service.description}
                      </p>

                      {service.benefits.length > 0 && (
                        <ul className="mt-4 space-y-2">
                          {service.benefits.map((benefit) => (
                            <li
                              key={benefit}
                              className="flex items-start gap-2 text-xs sm:text-sm text-[#172B4D]"
                            >
                              <CheckCircle2 className="w-4 h-4 text-[#1769D2] shrink-0 mt-0.5" />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2.5">
                      <a
                        href={getServiceWhatsAppUrl(service)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Enquire on WhatsApp</span>
                      </a>
                      <a
                        href={BUSINESS_CONFIG.phoneHref}
                        aria-label={`Call for ${service.title}`}
                        className="inline-flex items-center justify-center p-2.5 text-[#102A43] bg-[#F4F9FC] hover:bg-slate-200/70 rounded-md transition-colors"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
