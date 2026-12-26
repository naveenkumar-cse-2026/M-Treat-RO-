export type ProductCategory =
  | 'RO Water Purifiers'
  | 'UV Water Purifiers'
  | 'UF Water Purifiers'
  | 'Alkaline Water Purifiers'
  | 'Copper Water Purifiers'
  | 'Water Dispensers'
  | 'Water Softeners'
  | 'Filters and Accessories';

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  shortDescription: string;
  description: string;
  price: number | null;
  offerPrice: number | null;
  originalPrice?: number | null;
  sellingPrice?: number | null;
  discountPrice?: number | null;
  variants?: string[];
  images: string[];
  featured: boolean;
  isNewArrival?: boolean;
  isPublished?: boolean;
  available: boolean;
  filtrationTechnology: string;
  storageCapacity: string;
  warrantyInfo: string;
  installationInfo: string;
  specifications: ProductSpecification[];
  createdAt?: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  productId: string;
  productSlug: string;
  productName: string;
  variant?: string;
  quantity: number;
  unitPrice: number | null;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  notes: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  benefits: string[];
  image: string;
  sortOrder: number;
  isEnabled?: boolean;
}

export interface Testimonial {
  id: string;
  customerName: string;
  location: string;
  rating: number;
  comment: string;
  isPlaceholder: boolean;
  isApproved?: boolean;
  isPublished?: boolean;
  createdAt?: string;
}

export interface CustomerEnquiry {
  id: string;
  customerName: string;
  phone: string;
  subject: string;
  message: string;
  sourcePage: string;
  status: 'new' | 'contacted' | 'resolved';
  createdAt: string;
}

export interface WebsiteSettings {
  businessName: string;
  tagline: string;
  phoneDisplay: string;
  whatsappNumber: string;
  email: string;
  addressFull: string;
  hoursWeekdays: string;
  hoursSunday: string;
  mapsPlaceUrl: string;
}

export interface CategoryInfo {
  name: ProductCategory;
  slug: string;
  description: string;
  image: string;
}

export interface Advertisement {
  id: string;
  title: string;
  subtitle: string;
  campaignType: string;
  ctaLabel: string;
  ctaLink: string;
  imageUrl: string;
  sortOrder: number;
  isEnabled: boolean;
  createdAt?: string;
}
