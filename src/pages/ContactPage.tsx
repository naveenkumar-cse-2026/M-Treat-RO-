import { useState, type FormEvent } from 'react';
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { BUSINESS_CONFIG } from '../config/business';
import { useToast } from '../context/ToastContext';
import { submitCustomerEnquiry } from '../services/dataService';
import { getContactEnquiryUrl, getGeneralEnquiryUrl } from '../utils/whatsapp';

export function ContactPage() {
  const { showToast } = useToast();
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Product Enquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await submitCustomerEnquiry({
      customerName: customerName.trim(),
      phone: phone.trim(),
      subject,
      message: message.trim(),
      sourcePage: 'contact',
    });
    setSubmitting(false);

    if (res.persistedToDb) {
      showToast('Enquiry saved. Opening WhatsApp...', 'success');
    } else if (res.error) {
      showToast('Opening WhatsApp to send your enquiry.', 'info');
    }

    const url = getContactEnquiryUrl({
      customerName: customerName.trim(),
      phone: phone.trim(),
      subject,
      message: message.trim(),
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <SEO
        title="Contact Us | M Treat RO Systems"
        description="Contact M Treat RO Systems at 91B/1, Poolampatti Rd, Edappadi, Salem, Tamil Nadu 637101. Call +91 9489669650, email servicemtreat@gmail.com, or chat on WhatsApp."
      />

      <section className="bg-[#F4F9FC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
            Get in Touch
          </p>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold text-[#102A43]">
            Contact {BUSINESS_CONFIG.officialName}
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-2xl">
            Reach out for new water purifier enquiries, RO installation, service support, or visit
            our store in Edappadi, Salem.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Business Contact Information */}
            <div className="lg:col-span-5 space-y-6">
              <div className="p-6 rounded-lg border border-slate-200 bg-white space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-[#102A43]">
                    {BUSINESS_CONFIG.officialName}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{BUSINESS_CONFIG.industry}</p>
                </div>

                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-[#1769D2] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Phone Number
                      </p>
                      <a
                        href={BUSINESS_CONFIG.phoneHref}
                        className="mt-0.5 inline-block text-base font-semibold text-[#102A43] hover:text-[#1769D2]"
                      >
                        {BUSINESS_CONFIG.phoneDisplay}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-[#1769D2] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Email Address
                      </p>
                      <a
                        href={BUSINESS_CONFIG.emailHref}
                        className="mt-0.5 inline-block text-sm font-medium text-[#102A43] hover:text-[#1769D2] break-all"
                      >
                        {BUSINESS_CONFIG.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#1769D2] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Official Address
                      </p>
                      <p className="mt-0.5 text-sm text-[#172B4D] leading-relaxed">
                        {BUSINESS_CONFIG.address.line1}
                        <br />
                        {BUSINESS_CONFIG.address.line2}
                        <br />
                        {BUSINESS_CONFIG.address.line3}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-[#1769D2] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Business Hours
                      </p>
                      <div className="mt-0.5 text-sm text-[#172B4D] space-y-1">
                        <p>{BUSINESS_CONFIG.hours.weekdays}</p>
                        <p>{BUSINESS_CONFIG.hours.sunday}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
                  <a
                    href={getGeneralEnquiryUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Enquiry</span>
                  </a>
                  <a
                    href={BUSINESS_CONFIG.phoneHref}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#102A43] bg-[#F4F9FC] hover:bg-slate-200/70 rounded-md transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call Now</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp Enquiry Form */}
            <div className="lg:col-span-7">
              <div className="p-6 sm:p-8 rounded-lg border border-slate-200 bg-[#F4F9FC]/60">
                <h2 className="text-xl font-bold text-[#102A43]">Send an Enquiry</h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Fill in your details below to start a pre-filled WhatsApp conversation directly
                  with M Treat RO Systems.
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#102A43] mb-1.5"
                      >
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1769D2]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#102A43] mb-1.5"
                      >
                        Phone Number
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Enter your phone number"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1769D2]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#102A43] mb-1.5"
                    >
                      Enquiry Type
                    </label>
                    <select
                      id="contact-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1769D2]"
                    >
                      <option value="Product Enquiry">Product Enquiry</option>
                      <option value="RO Installation">RO Installation</option>
                      <option value="RO Repair / Service">RO Repair / Service</option>
                      <option value="Filter Replacement">Filter Replacement</option>
                      <option value="Water Softener Solutions">Water Softener Solutions</option>
                      <option value="General Enquiry">General Enquiry</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#102A43] mb-1.5"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your requirement, water source, or preferred service time..."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1769D2]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#102A43] hover:bg-[#1769D2] rounded-md transition-colors disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Sending...' : 'Send via WhatsApp'}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Embedded Google Map */}
          <div className="mt-14 pt-12 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#102A43]">
                  Visit Our Store Location
                </h2>
                <p className="mt-1 text-sm text-slate-600">{BUSINESS_CONFIG.address.full}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <a
                  href={BUSINESS_CONFIG.maps.placeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#102A43] bg-[#F4F9FC] border border-slate-300 hover:border-[#1769D2] rounded-md transition-colors"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={BUSINESS_CONFIG.maps.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md transition-colors"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Get Directions</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="relative w-full rounded-lg overflow-hidden border border-slate-200 bg-[#F4F9FC] shadow-xs">
              <iframe
                title="M Treat RO Systems Location Map - Edappadi, Salem"
                src={BUSINESS_CONFIG.maps.embedUrl}
                className="w-full h-[340px] sm:h-[420px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <a
                href={BUSINESS_CONFIG.maps.placeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#102A43] bg-white/95 hover:bg-white border border-slate-200 rounded-md shadow-sm transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#1769D2]" />
                <span>M TREAT RO SYSTEMS — Open Exact Location</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
