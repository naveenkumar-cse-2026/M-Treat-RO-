import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, MessageCircle, Phone, ExternalLink } from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { BrandLogo } from './BrandLogo';
import { getGeneralEnquiryUrl } from '../utils/whatsapp';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#102A43] text-slate-200 border-t border-[#172B4D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <BrandLogo variant="light" showSubtitle />
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {BUSINESS_CONFIG.tagline}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={getGeneralEnquiryUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#102A43] bg-[#39BFD8] hover:bg-white rounded-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Us</span>
              </a>
              <a
                href={BUSINESS_CONFIG.maps.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white border border-slate-600 hover:border-[#39BFD8] rounded-md transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#39BFD8]" />
                <span>Directions</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-slate-300 hover:text-[#39BFD8] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="text-slate-300 hover:text-[#39BFD8] transition-colors">
                  Products
                </Link>
              </li>
              <li>
                <Link to="/services" className="text-slate-300 hover:text-[#39BFD8] transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-300 hover:text-[#39BFD8] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-300 hover:text-[#39BFD8] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-slate-300 hover:text-[#39BFD8] transition-colors">
                  Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Contact Details
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li>
                <a
                  href={BUSINESS_CONFIG.phoneHref}
                  className="inline-flex items-center gap-2.5 hover:text-[#39BFD8] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#39BFD8] shrink-0" />
                  <span>{BUSINESS_CONFIG.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={BUSINESS_CONFIG.emailHref}
                  className="inline-flex items-center gap-2.5 hover:text-[#39BFD8] transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-[#39BFD8] shrink-0" />
                  <span>{BUSINESS_CONFIG.email}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#39BFD8] shrink-0 mt-0.5" />
                <span>
                  {BUSINESS_CONFIG.address.line1}
                  <br />
                  {BUSINESS_CONFIG.address.line2}
                  <br />
                  {BUSINESS_CONFIG.address.line3}
                </span>
              </li>
            </ul>
          </div>

          {/* Business Hours */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Business Hours
            </h3>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#39BFD8] shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <p>{BUSINESS_CONFIG.hours.weekdays}</p>
                  <p>{BUSINESS_CONFIG.hours.sunday}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-700/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; {currentYear} {BUSINESS_CONFIG.officialName}. All rights reserved.
          </p>
          <p>Water Purification &amp; Water Treatment Solutions — Edappadi, Salem</p>
        </div>
      </div>
    </footer>
  );
}
