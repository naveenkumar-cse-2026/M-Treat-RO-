import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { BUSINESS_CONFIG } from '../config/business';
import {
  SEED_ADVERTISEMENTS,
  SEED_PRODUCTS,
  SEED_SERVICES,
  SEED_TESTIMONIALS,
} from '../data/seedData';
import type {
  Advertisement,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ServiceItem,
  Testimonial,
  WebsiteSettings,
} from '../types';

function mapProductRow(row: Record<string, unknown>): Product {
  const originalPrice =
    typeof row.original_price === 'number'
      ? row.original_price
      : typeof row.price === 'number'
        ? row.price
        : null;
  const sellingPrice =
    typeof row.selling_price === 'number'
      ? row.selling_price
      : typeof row.price === 'number'
        ? row.price
        : null;
  const discountPrice =
    typeof row.discount_price === 'number'
      ? row.discount_price
      : typeof row.offer_price === 'number'
        ? row.offer_price
        : null;

  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    category: row.category as Product['category'],
    shortDescription: String(row.short_description ?? ''),
    description: String(row.description ?? ''),
    price: originalPrice ?? sellingPrice,
    offerPrice: discountPrice ?? sellingPrice,
    originalPrice,
    sellingPrice,
    discountPrice,
    variants: Array.isArray(row.variants) ? (row.variants as string[]) : [],
    images:
      Array.isArray(row.images) && row.images.length > 0
        ? (row.images as string[])
        : ['/images/ro-purifier.svg'],
    featured: Boolean(row.featured),
    isNewArrival: Boolean(row.is_new_arrival),
    isPublished: row.is_published !== false,
    available: row.available !== false,
    filtrationTechnology: String(row.filtration_technology ?? ''),
    storageCapacity: String(row.storage_capacity ?? ''),
    warrantyInfo: String(row.warranty_info ?? ''),
    installationInfo: String(row.installation_info ?? ''),
    specifications: Array.isArray(row.specifications)
      ? (row.specifications as Product['specifications'])
      : [],
    createdAt: row.created_at ? String(row.created_at) : undefined,
  };
}

function mapServiceRow(row: Record<string, unknown>): ServiceItem {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    description: String(row.description ?? ''),
    benefits: Array.isArray(row.benefits) ? (row.benefits as string[]) : [],
    image: String(row.image ?? '/images/service-installation.svg'),
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
    isEnabled: row.is_enabled !== false,
  };
}

function mapTestimonialRow(row: Record<string, unknown>): Testimonial {
  return {
    id: String(row.id),
    customerName: String(row.customer_name),
    location: String(row.location ?? ''),
    rating: typeof row.rating === 'number' ? row.rating : 5,
    comment: String(row.comment ?? ''),
    isPlaceholder: Boolean(row.is_placeholder),
    isApproved: Boolean(row.is_approved),
    isPublished: Boolean(row.is_published),
    createdAt: row.created_at ? String(row.created_at) : undefined,
  };
}

function mapOrderRow(row: Record<string, unknown>): Order {
  return {
    id: String(row.id),
    orderNumber: String(row.order_number),
    customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone),
    deliveryAddress: String(row.delivery_address),
    notes: String(row.notes ?? ''),
    items: Array.isArray(row.items) ? (row.items as OrderItem[]) : [],
    totalAmount: typeof row.total_amount === 'number' ? row.total_amount : 0,
    status: (row.status as OrderStatus) || 'pending',
    createdAt: String(row.created_at),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured() || !supabase) {
    return SEED_PRODUCTS;
  }

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map(mapProductRow);
}

export async function fetchAllProductsForAdmin(): Promise<Product[]> {
  if (!isSupabaseConfigured() || !supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map(mapProductRow);
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured() || !supabase) {
    return SEED_PRODUCTS.find((p) => p.slug === slug) ?? null;
  }

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return mapProductRow(data);
}

export async function fetchServices(): Promise<ServiceItem[]> {
  if (!isSupabaseConfigured() || !supabase) {
    return SEED_SERVICES;
  }

  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('is_enabled', true)
    .order('sort_order', { ascending: true });

  if (error || !data || data.length === 0) {
    return SEED_SERVICES;
  }

  return data.map(mapServiceRow);
}

export async function fetchTestimonials(): Promise<Testimonial[]> {
  if (!isSupabaseConfigured() || !supabase) {
    return SEED_TESTIMONIALS;
  }

  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_approved', true)
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error || !data || data.length === 0) {
    return SEED_TESTIMONIALS;
  }

  return data.map(mapTestimonialRow);
}

export async function fetchWebsiteSettings(): Promise<WebsiteSettings> {
  const fallback: WebsiteSettings = {
    businessName: BUSINESS_CONFIG.officialName,
    tagline: BUSINESS_CONFIG.tagline,
    phoneDisplay: BUSINESS_CONFIG.phoneDisplay,
    whatsappNumber: BUSINESS_CONFIG.whatsappNumber,
    email: BUSINESS_CONFIG.email,
    addressFull: BUSINESS_CONFIG.address.full,
    hoursWeekdays: BUSINESS_CONFIG.hours.weekdays,
    hoursSunday: BUSINESS_CONFIG.hours.sunday,
    mapsPlaceUrl: BUSINESS_CONFIG.maps.placeUrl,
  };

  if (!isSupabaseConfigured() || !supabase) {
    return fallback;
  }

  const { data, error } = await supabase
    .from('website_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error || !data) {
    return fallback;
  }

  return {
    businessName: String(data.business_name ?? fallback.businessName),
    tagline: String(data.tagline ?? fallback.tagline),
    phoneDisplay: String(data.phone_display ?? fallback.phoneDisplay),
    whatsappNumber: String(data.whatsapp_number ?? fallback.whatsappNumber),
    email: String(data.email ?? fallback.email),
    addressFull: String(data.address_full ?? fallback.addressFull),
    hoursWeekdays: String(data.hours_weekdays ?? fallback.hoursWeekdays),
    hoursSunday: String(data.hours_sunday ?? fallback.hoursSunday),
    mapsPlaceUrl: String(data.maps_place_url ?? fallback.mapsPlaceUrl),
  };
}

export async function submitCustomerEnquiry(input: {
  customerName: string;
  phone: string;
  subject: string;
  message: string;
  sourcePage?: string;
}): Promise<{ persistedToDb: boolean; error?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return { persistedToDb: false };
  }

  const { error } = await supabase.from('customer_enquiries').insert({
    customer_name: input.customerName,
    phone: input.phone,
    subject: input.subject,
    message: input.message,
    source_page: input.sourcePage || 'contact',
  });

  if (error) {
    return { persistedToDb: false, error: error.message };
  }

  return { persistedToDb: true };
}

export function subscribeToStorefrontChanges(
  table: 'products' | 'advertisements' | 'services' | 'testimonials' | 'website_settings',
  onUpdate: () => void
): () => void {
  if (!isSupabaseConfigured() || !supabase) {
    return () => {};
  }

  const client = supabase;
  const channel = client
    .channel(`public-${table}-changes`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table },
      () => {
        onUpdate();
      }
    )
    .subscribe();

  return () => {
    client.removeChannel(channel);
  };
}

export async function fetchAdvertisements(): Promise<Advertisement[]> {
  if (!isSupabaseConfigured() || !supabase) {
    return SEED_ADVERTISEMENTS.filter((a) => a.isEnabled);
  }

  const { data, error } = await supabase
    .from('advertisements')
    .select('*')
    .eq('is_enabled', true)
    .order('sort_order', { ascending: true });

  if (error || !data || data.length === 0) {
    return SEED_ADVERTISEMENTS.filter((a) => a.isEnabled);
  }

  return data.map((row: Record<string, unknown>) => ({
    id: String(row.id),
    title: String(row.title),
    subtitle: String(row.subtitle ?? ''),
    campaignType: String(row.campaign_type ?? 'Product Showcase'),
    ctaLabel: String(row.cta_label ?? 'Explore Products'),
    ctaLink: String(row.cta_link ?? '/products'),
    imageUrl: String(row.image_url),
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
    isEnabled: row.is_enabled !== false,
    createdAt: row.created_at ? String(row.created_at) : undefined,
  }));
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  notes: string;
  items: OrderItem[];
  totalAmount: number;
}

export async function createOrder(
  input: CreateOrderInput
): Promise<{ orderNumber: string; persistedToDb: boolean; error?: string }> {
  const orderNumber = `MTR-${Date.now().toString().slice(-6)}`;

  if (!isSupabaseConfigured() || !supabase) {
    return { orderNumber, persistedToDb: false };
  }

  const { error } = await supabase.from('orders').insert({
    order_number: orderNumber,
    customer_name: input.customerName,
    customer_phone: input.customerPhone,
    delivery_address: input.deliveryAddress,
    notes: input.notes,
    items: input.items,
    total_amount: input.totalAmount,
    status: 'pending',
  });

  if (error) {
    return { orderNumber, persistedToDb: false, error: error.message };
  }

  return { orderNumber, persistedToDb: true };
}

export async function fetchOrders(): Promise<Order[]> {
  if (!isSupabaseConfigured() || !supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map(mapOrderRow);
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<{ error?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return { error: 'Supabase is not configured.' };
  }

  const { error } = await supabase
    .from('orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', orderId);

  if (error) {
    return { error: error.message };
  }

  return {};
}
