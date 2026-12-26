import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Droplets,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Wrench,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { ProductCard } from '../components/ProductCard';
import { BUSINESS_CONFIG } from '../config/business';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { fetchProductBySlug, fetchProducts } from '../services/dataService';
import type { Product } from '../types';
import { formatINR, getProductEnquiryUrl } from '../utils/whatsapp';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedImageIdx(0);
    setQuantity(1);
    setJustAdded(false);

    if (!slug) {
      setLoading(false);
      return;
    }

    Promise.all([fetchProductBySlug(slug), fetchProducts()]).then(([found, all]) => {
      if (!active) return;
      setProduct(found);
      setSelectedVariant(found?.variants?.[0]);
      if (found) {
        const related = all
          .filter((p) => p.slug !== found.slug)
          .sort((a, b) => (a.category === found.category ? -1 : b.category === found.category ? 1 : 0))
          .slice(0, 4);
        setRelatedProducts(related);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 h-96 bg-[#F4F9FC] rounded-lg animate-pulse" />
          <div className="lg:col-span-6 space-y-4">
            <div className="h-6 w-1/3 bg-[#F4F9FC] rounded animate-pulse" />
            <div className="h-10 w-3/4 bg-[#F4F9FC] rounded animate-pulse" />
            <div className="h-24 w-full bg-[#F4F9FC] rounded animate-pulse" />
            <div className="h-12 w-full bg-[#F4F9FC] rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <SEO
          title="Product Not Found | M Treat RO Systems"
          description="The requested water purification product could not be found."
        />
        <h1 className="text-2xl font-bold text-[#102A43]">Product Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The product you are looking for may have been updated or moved.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1769D2] rounded-md"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Products</span>
        </Link>
      </div>
    );
  }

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

  const whatsappUrl = getProductEnquiryUrl({
    name: product.name,
    price: original,
    offerPrice: effective,
    url: productUrl,
  });

  const images = product.images.length > 0 ? product.images : ['/images/ro-purifier.svg'];

  const handleAddToBag = () => {
    addItem(product, quantity, selectedVariant);
    setJustAdded(true);
    showToast(`${product.name} added to your order bag`, 'success');
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <>
      <SEO
        title={`${product.name} | M Treat RO Systems`}
        description={product.shortDescription || product.description}
      />

      <section className="bg-white py-10 lg:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1769D2] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Products</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Image Gallery */}
            <div className="lg:col-span-6">
              <div className="bg-[#F4F9FC] border border-slate-200 rounded-lg p-6 aspect-[4/3] flex items-center justify-center overflow-hidden">
                <img
                  key={images[selectedImageIdx] || images[0]}
                  src={images[selectedImageIdx] || images[0]}
                  alt={product.name}
                  className="w-full h-full object-contain animate-page-enter"
                />
              </div>

              {images.length > 1 && (
                <div className="mt-4 grid grid-cols-4 gap-3">
                  {images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImageIdx(idx)}
                      className={`bg-[#F4F9FC] border rounded-md p-2 aspect-square flex items-center justify-center transition-all active:scale-95 ${
                        selectedImageIdx === idx
                          ? 'border-[#1769D2] ring-1 ring-[#1769D2]'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} view ${idx + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
                  {product.category}
                </span>
                <span className="text-slate-300">|</span>
                <span
                  className={`text-xs font-medium px-2.5 py-0.5 rounded ${
                    product.available
                      ? 'bg-[#F4F9FC] text-[#102A43] border border-[#39BFD8]/40'
                      : 'bg-slate-100 text-slate-500 border border-slate-200'
                  }`}
                >
                  {product.available ? 'Available' : 'Currently Unavailable'}
                </span>
                {product.isNewArrival && (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-[#102A43] text-[#39BFD8]">
                    New Arrival
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-[#102A43]">
                {product.name}
              </h1>

              {/* Price Block */}
              <div className="mt-5 pb-5 border-b border-slate-200">
                {hasDiscount ? (
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="text-2xl font-bold text-[#102A43]">
                      {formatINR(effective!)}
                    </span>
                    <span className="text-base text-slate-400 line-through">
                      {formatINR(original!)}
                    </span>
                    <span className="px-2 py-0.5 text-xs font-semibold rounded bg-[#E6F7FA] text-[#1769D2]">
                      Save {discountPct}%
                    </span>
                  </div>
                ) : typeof effective === 'number' && effective > 0 ? (
                  <span className="text-2xl font-bold text-[#102A43]">
                    {formatINR(effective)}
                  </span>
                ) : (
                  <p className="text-base font-medium text-[#102A43]">
                    Price on Enquiry — Add to your bag or message us on WhatsApp for current pricing.
                  </p>
                )}
              </div>

              <p className="mt-5 text-sm sm:text-base text-slate-600 leading-relaxed">
                {product.description}
              </p>

              {/* Variants Selector */}
              {product.variants && product.variants.length > 0 && (
                <div className="mt-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#102A43] mb-2">
                    Select Variant / Capacity
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((variant) => (
                      <button
                        key={variant}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`px-3.5 py-1.5 text-xs font-medium rounded-md border transition-all active:scale-95 ${
                          selectedVariant === variant
                            ? 'bg-[#102A43] text-white border-[#102A43]'
                            : 'bg-white text-[#172B4D] border-slate-300 hover:border-[#1769D2]'
                        }`}
                      >
                        {variant}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity & Add to Bag */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center border border-slate-300 rounded-md bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-3 text-slate-600 hover:text-[#102A43] active:scale-90"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-semibold text-[#102A43]">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="p-3 text-slate-600 hover:text-[#102A43] active:scale-90"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={justAdded ? openCart : handleAddToBag}
                  disabled={!product.available}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-md transition-all active:scale-[0.98] disabled:opacity-50 ${
                    justAdded
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#102A43] hover:bg-[#1769D2] text-white'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added — View Order Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4 text-[#39BFD8]" />
                      <span>Add to Order Bag</span>
                    </>
                  )}
                </button>
              </div>

              {/* Action Buttons */}
              <div className="mt-3 flex flex-col sm:flex-row gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md transition-colors active:scale-[0.98]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enquire on WhatsApp</span>
                </a>
                <a
                  href={BUSINESS_CONFIG.phoneHref}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#102A43] bg-white border border-slate-300 hover:border-[#102A43] rounded-md transition-colors active:scale-[0.98]"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Now</span>
                </a>
              </div>

              {/* Key Highlights */}
              <div className="mt-7 space-y-3 bg-[#F4F9FC] p-5 rounded-lg border border-slate-200/80">
                {product.filtrationTechnology && (
                  <div className="flex items-start gap-3">
                    <Droplets className="w-4 h-4 text-[#1769D2] shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <span className="font-semibold text-[#102A43]">Filtration Technology: </span>
                      <span className="text-slate-600">{product.filtrationTechnology}</span>
                    </div>
                  </div>
                )}
                {product.storageCapacity && (
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#1769D2] shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <span className="font-semibold text-[#102A43]">Storage Capacity: </span>
                      <span className="text-slate-600">{product.storageCapacity}</span>
                    </div>
                  </div>
                )}
                {product.warrantyInfo && (
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-4 h-4 text-[#1769D2] shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <span className="font-semibold text-[#102A43]">Warranty Information: </span>
                      <span className="text-slate-600">{product.warrantyInfo}</span>
                    </div>
                  </div>
                )}
                {product.installationInfo && (
                  <div className="flex items-start gap-3">
                    <Wrench className="w-4 h-4 text-[#1769D2] shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <span className="font-semibold text-[#102A43]">Installation: </span>
                      <span className="text-slate-600">{product.installationInfo}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Specifications Table */}
              {product.specifications.length > 0 && (
                <div className="mt-8">
                  <h2 className="text-base font-semibold text-[#102A43] mb-3">
                    Product Specifications
                  </h2>
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <table className="w-full text-sm text-left">
                      <tbody>
                        {product.specifications.map((spec, idx) => (
                          <tr
                            key={`${spec.label}-${idx}`}
                            className={idx % 2 === 0 ? 'bg-[#F4F9FC]/60' : 'bg-white'}
                          >
                            <th className="py-2.5 px-4 font-medium text-[#102A43] w-2/5 border-b border-slate-200/70">
                              {spec.label}
                            </th>
                            <td className="py-2.5 px-4 text-slate-600 border-b border-slate-200/70">
                              {spec.value}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="mt-16 pt-12 border-t border-slate-200">
              <h2 className="text-xl sm:text-2xl font-bold text-[#102A43] mb-6">
                Related Products
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((rel) => (
                  <ProductCard key={rel.id} product={rel} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
