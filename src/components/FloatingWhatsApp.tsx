import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { getGeneralEnquiryUrl } from '../utils/whatsapp';

export function FloatingWhatsApp() {
  return (
    <motion.a
      href={getGeneralEnquiryUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with M Treat RO Systems on WhatsApp"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#102A43] text-white shadow-lg border border-[#39BFD8]/40 hover:bg-[#1769D2] transition-colors focus:outline-none focus:ring-2 focus:ring-[#39BFD8]"
    >
      <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#39BFD8] opacity-75" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#39BFD8]" />
      </span>
      <MessageCircle className="w-5 h-5 text-[#39BFD8]" />
      <span className="hidden sm:inline text-sm font-medium">Talk on WhatsApp</span>
    </motion.a>
  );
}
