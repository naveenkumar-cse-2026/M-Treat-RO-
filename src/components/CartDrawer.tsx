import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { createOrder } from '../services/dataService';
import { formatINR, getOrderEnquiryUrl } from '../utils/whatsapp';

export function CartDrawer() {
  const { items, isOpen, subtotal, closeCart, updateQuantity, removeItem, clearCart } = useCart();
  const { showToast } = useToast();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [invalidShake, setInvalidShake] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<{
    orderNumber: string;
    whatsappUrl: string;
    persistedToDb: boolean;
  } | null>(null);

  if (!isOpen) return null;

  const triggerShake = () => {
    setInvalidShake(false);
    window.requestAnimationFrame(() => setInvalidShake(true));
  };

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!customerName.trim() || customerPhone.trim().length < 8 || !deliveryAddress.trim()) {
      triggerShake();
      showToast('Please enter your name, valid phone number, and delivery address.', 'error');
      return;
    }

    setSubmitting(true);
    const result = await createOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      notes: notes.trim(),
      items,
      totalAmount: subtotal,
    });
    setSubmitting(false);

    if (result.error) {
      showToast(`Order note: ${result.error}. Opening WhatsApp checkout.`, 'info');
    }

    const whatsappUrl = getOrderEnquiryUrl({
      orderNumber: result.orderNumber,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      notes: notes.trim(),
      items,
      totalAmount: subtotal,
    });

    setCompletedOrder({
      orderNumber: result.orderNumber,
      whatsappUrl,
      persistedToDb: result.persistedToDb,
    });

    clearCart();
    showToast(`Order ${result.orderNumber} prepared!`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Cart">
      <div
        className="fixed inset-0 bg-[#102A43]/40 backdrop-blur-[1px] transition-opacity"
        onClick={closeCart}
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 animate-page-enter">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#1769D2]" />
            <h2 className="text-base font-bold text-[#102A43]">Your Order Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setCompletedOrder(null);
              closeCart();
            }}
            aria-label="Close order bag"
            className="p-1.5 text-slate-500 hover:text-[#102A43] hover:bg-[#F4F9FC] rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {completedOrder ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#E6F7FA] text-[#1769D2] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#102A43]">
                Order Request Ready ({completedOrder.orderNumber})
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {completedOrder.persistedToDb
                  ? 'Your order has been saved to our system. Confirm it on WhatsApp for priority scheduling.'
                  : 'Click below to send your order details directly to M Treat RO Systems on WhatsApp.'}
              </p>
              <div className="pt-2 space-y-2.5">
                <a
                  href={completedOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md transition-colors active:scale-[0.98]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Confirm Order on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setCompletedOrder(null);
                    closeCart();
                  }}
                  className="w-full py-2.5 text-sm font-medium text-[#102A43] bg-[#F4F9FC] hover:bg-slate-200/70 rounded-md transition-colors"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="mt-3 text-sm font-semibold text-[#102A43]">Your order bag is empty</p>
              <p className="mt-1 text-xs text-slate-500">
                Add water purifiers, softeners, or filters to place an order or request a quote.
              </p>
              <Link
                to="/products"
                onClick={closeCart}
                className="mt-5 inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md transition-colors"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="space-y-3.5">
                {items.map((item) => (
                  <li
                    key={`${item.productId}-${item.variant || ''}`}
                    className="flex gap-3.5 p-3 rounded-lg border border-slate-200 bg-[#F4F9FC]/50"
                  >
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="w-16 h-16 object-contain bg-white rounded-md border border-slate-100 p-1 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#102A43] truncate">
                        {item.productName}
                      </p>
                      {item.variant && (
                        <p className="text-xs text-slate-500 mt-0.5">Option: {item.variant}</p>
                      )}
                      <p className="text-xs font-medium text-[#1769D2] mt-1">
                        {typeof item.unitPrice === 'number' && item.unitPrice > 0
                          ? formatINR(item.unitPrice * item.quantity)
                          : 'Price on Enquiry'}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center border border-slate-300 rounded-md bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.variant, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="p-1.5 text-slate-600 hover:text-[#102A43]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold text-[#102A43]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.variant, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="p-1.5 text-slate-600 hover:text-[#102A43]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.variant)}
                          aria-label={`Remove ${item.productName}`}
                          className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Checkout Form */}
              <form
                onSubmit={handlePlaceOrder}
                className={`pt-5 border-t border-slate-200 space-y-3.5 ${
                  invalidShake ? 'animate-shake' : ''
                }`}
                noValidate
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-600">Estimated Total</span>
                  <span className="text-base font-bold text-[#102A43]">
                    {subtotal > 0 ? formatINR(subtotal) : 'Confirmed on Enquiry'}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#102A43] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1769D2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#102A43] mb-1">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 9XXXXXXXXX"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1769D2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#102A43] mb-1">
                    Delivery / Installation Address *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="House/Street, Area, City, Pincode"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1769D2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#102A43] mb-1">
                    Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred installation time or water source"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#1769D2]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 text-sm font-semibold text-white bg-[#102A43] hover:bg-[#1769D2] rounded-md transition-colors active:scale-[0.98] disabled:opacity-60"
                >
                  {submitting ? 'Submitting Order...' : 'Place Order'}
                </button>
              </form>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
