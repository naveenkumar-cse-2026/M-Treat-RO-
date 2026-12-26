import { BUSINESS_CONFIG } from '../config/business';
import type { OrderItem } from '../types';

export type WhatsAppEnquiryType =
  | 'general'
  | 'product'
  | 'service'
  | 'installation'
  | 'repair'
  | 'contact';

export interface ProductEnquiryPayload {
  name: string;
  price?: number | null;
  offerPrice?: number | null;
  url: string;
}

export interface ContactEnquiryPayload {
  customerName: string;
  phone: string;
  subject: string;
  message: string;
}

export interface OrderEnquiryPayload {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  notes?: string;
  items: OrderItem[];
  totalAmount: number;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsAppUrl(message: string): string {
  return `${BUSINESS_CONFIG.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}

export function getGeneralEnquiryUrl(): string {
  const message = `Hello M Treat RO Systems!
I would like to enquire about your water purification products and services.
Please share more details.`;
  return buildWhatsAppUrl(message);
}

export function getProductEnquiryUrl(product: ProductEnquiryPayload): string {
  const effectivePrice = product.offerPrice ?? product.price;
  const priceLine =
    typeof effectivePrice === 'number' && effectivePrice > 0
      ? `Price: ${formatINR(effectivePrice)}`
      : 'Price: Please share current pricing';

  const message = `Hello M Treat RO Systems!
I am interested in purchasing the following product.
Product: ${product.name}
${priceLine}
Product Link: ${product.url}
Please share more details.`;

  return buildWhatsAppUrl(message);
}

export function getServiceEnquiryUrl(serviceName: string): string {
  const message = `Hello M Treat RO Systems!
I would like to enquire about your service.
Service: ${serviceName}
Please share the details and availability.`;
  return buildWhatsAppUrl(message);
}

export function getInstallationEnquiryUrl(productOrType?: string): string {
  const detail = productOrType ? ` for ${productOrType}` : '';
  const message = `Hello M Treat RO Systems!
I would like to book an RO / Water Purifier Installation${detail}.
Please share your available slots and charges.`;
  return buildWhatsAppUrl(message);
}

export function getRepairEnquiryUrl(issueSummary?: string): string {
  const detail = issueSummary ? `\nIssue: ${issueSummary}` : '';
  const message = `Hello M Treat RO Systems!
I need assistance with a water purifier repair / service.${detail}
Please share technician availability.`;
  return buildWhatsAppUrl(message);
}

export function getContactEnquiryUrl(payload: ContactEnquiryPayload): string {
  const message = `Hello M Treat RO Systems!
New website enquiry from Contact Page:
Name: ${payload.customerName}
Phone: ${payload.phone}
Subject: ${payload.subject}
Message: ${payload.message}`;
  return buildWhatsAppUrl(message);
}

export function getOrderEnquiryUrl(payload: OrderEnquiryPayload): string {
  const itemLines = payload.items
    .map((item, idx) => {
      const variantText = item.variant ? ` (${item.variant})` : '';
      const priceText =
        typeof item.unitPrice === 'number' && item.unitPrice > 0
          ? formatINR(item.unitPrice * item.quantity)
          : 'Enquire Price';
      return `${idx + 1}. ${item.productName}${variantText} x ${item.quantity} — ${priceText}`;
    })
    .join('\n');

  const totalText =
    payload.totalAmount > 0 ? formatINR(payload.totalAmount) : 'To be confirmed on call';

  const message = `Hello M Treat RO Systems!
New Order Request (${payload.orderNumber}):
Name: ${payload.customerName}
Phone: ${payload.customerPhone}
Address: ${payload.deliveryAddress}${payload.notes ? `\nNotes: ${payload.notes}` : ''}

Ordered Items:
${itemLines}

Estimated Total: ${totalText}
Please confirm my order.`;

  return buildWhatsAppUrl(message);
}
