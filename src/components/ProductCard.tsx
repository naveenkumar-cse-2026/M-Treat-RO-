import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, MessageCircle, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import type { Product } from '../types';
import { formatINR, getProductEnquiryUrl } from '../utils/whatsapp';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();
  const [justAdded, setJustAdded] = useState(false);

  const productUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/products/${product.slug}`
      : `/products/${product.slug}`;

  const original = product.originalPrice ?? product.price;
  const effective = product.discountPrice ?? product.offerPrice ?? product.sellingPrice ?? product.price;

  const hasDiscount =
    typeof original === 'number' &&
    typeof effective === 'number' &&
    original > 0 &&
    effective > 0 &&
    effective < original;

  const discountPct = hasDiscount
    ? Math.round(((original! - effective!) / original!) * 100)
    : 0;

  const whatsappHref = getProductEnquiryUrl({
    name: product.name,
    price: original,
    offerPrice: effective,
    url: productUrl,
  });

  const handleAddToCart = () => {
    addItem(product, 1, product.variants?.[0]);
    setJustAdded(true);
    showToast(`${product.name} added to order bag`, 'success');
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs hover:shadow-lg hover:border-[#1769D2]/50 transition-shadow duration-200"
    >
      <Link
        to={`/products/${product.slug}`}
        className="relative block bg-[#F4F9FC] aspect-[4/3] overflow-hidden"
      >
        <img
          src={product.images[0] || '/images/ro-purifier.svg'}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-contain p-4 transition-transform duration-300 ease-out group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span
            className={`px-2.5 py-1 text-[11px] font-medium rounded ${
              product.available
                ? 'bg-white/95 text-[#102A43] border border-slate-200'
                : 'bg-slate-100 text-slate-500 border border-slate-200'
            }`}
          >
            {product.available ? 'Available' : 'Unavailable'}
          </span>
          {product.isNewArrival && (
            <span className="px-2 py-1 text-[11px] font-semibold rounded bg-[#102A43] text-[#39BFD8]">
              New
            </span>
          )}
          {hasDiscount && discountPct > 0 && (
            <span className="px-2 py-1 text-[11px] font-semibold rounded bg-[#1769D2] text-white">
              {discountPct}% OFF
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-col flex-1 p-5">
        <p className="text-xs font-medium text-[#1769D2]">{product.category}</p>
        <h3 className="mt-1.5 text-base font-semibold text-[#102A43] leading-snug">
          <Link to={`/products/${product.slug}`} className="hover:text-[#1769D2] transition-colors">
            {product.name}
          </Link>
        </h3>
        <p className="mt-2 text-sm text-slate-600 line-clamp-2 flex-1">
          {product.shortDescription}
        </p>

        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="mb-4 flex items-center justify-between gap-2">
            {hasDiscount ? (
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-[#102A43]">
                  {formatINR(effective!)}
                </span>
                <span className="text-sm text-slate-400 line-through">
                  {formatINR(original!)}
                </span>
              </div>
            ) : typeof effective === 'number' && effective > 0 ? (
              <span className="text-lg font-bold text-[#102A43]">
                {formatINR(effective)}
              </span>
            ) : (
              <span className="text-sm font-medium text-[#102A43]">
                Enquire for Price
              </span>
            )}

            <button
              type="button"
              onClick={justAdded ? openCart : handleAddToCart}
              disabled={!product.available}
              title={justAdded ? 'View Order Bag' : 'Add to Order Bag'}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-all active:scale-95 disabled:opacity-50 ${
                justAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#F4F9FC] text-[#102A43] hover:bg-[#102A43] hover:text-white border border-slate-200'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to={`/products/${product.slug}`}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#102A43] bg-[#F4F9FC] hover:bg-slate-200/70 rounded-md transition-colors active:scale-[0.98]"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md transition-colors active:scale-[0.98]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
