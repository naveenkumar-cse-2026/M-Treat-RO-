import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ClipboardList,
  Copy,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { BrandLogo } from '../components/BrandLogo';
import { BUSINESS_CONFIG } from '../config/business';
import { useToast } from '../context/ToastContext';
import { PRODUCT_CATEGORIES } from '../data/seedData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  Advertisement,
  CustomerEnquiry,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductCategory,
  ProductSpecification,
  ServiceItem,
  Testimonial,
  WebsiteSettings,
} from '../types';
import { formatINR } from '../utils/whatsapp';

type AdminTab =
  | 'overview'
  | 'products'
  | 'orders'
  | 'enquiries'
  | 'advertisements'
  | 'images'
  | 'services'
  | 'testimonials'
  | 'settings';
type ProductSort = 'newest' | 'name-asc' | 'price-asc' | 'price-desc';
type StorageBucket =
  | 'product-images'
  | 'advertisement-posters'
  | 'service-images'
  | 'website-assets';

interface AdminPageProps {
  mode?: 'login' | 'dashboard';
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

const ORDER_STATUS_BADGE: Record<OrderStatus, string> = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  confirmed: 'bg-blue-50 text-blue-800 border-blue-200',
  processing: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  shipped: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const EMPTY_PRODUCT_FORM = {
  id: '',
  name: '',
  slug: '',
  category: PRODUCT_CATEGORIES[0] as ProductCategory,
  shortDescription: '',
  description: '',
  originalPrice: '',
  sellingPrice: '',
  discountPrice: '',
  variantsText: '',
  images: [] as string[],
  featured: false,
  isNewArrival: false,
  isPublished: true,
  available: true,
  filtrationTechnology: '',
  storageCapacity: '',
  warrantyInfo: '',
  installationInfo: '',
  specifications: [{ label: '', value: '' }] as ProductSpecification[],
};

const EMPTY_AD_FORM = {
  id: '',
  title: '',
  subtitle: '',
  campaignType: 'Premium Water Purifier Advertisement',
  ctaLabel: 'Explore Products',
  ctaLink: '/products',
  imageUrl: '/images/ads/ad-1-kitchen.jpg',
  sortOrder: 1,
  isEnabled: true,
};

const EMPTY_SERVICE_FORM = {
  id: '',
  title: '',
  slug: '',
  description: '',
  benefitsText: '',
  image: '/images/service-installation.svg',
  sortOrder: 0,
  isEnabled: true,
};

const EMPTY_TESTIMONIAL_FORM = {
  id: '',
  customerName: '',
  location: '',
  rating: 5,
  comment: '',
  isPlaceholder: false,
  isApproved: true,
  isPublished: true,
};

const DEFAULT_SETTINGS_FORM: WebsiteSettings = {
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
        : ['/images/ro-purifier.jpg'],
    featured: Boolean(row.featured),
    isNewArrival: Boolean(row.is_new_arrival),
    isPublished: row.is_published !== false,
    available: row.available !== false,
    filtrationTechnology: String(row.filtration_technology ?? ''),
    storageCapacity: String(row.storage_capacity ?? ''),
    warrantyInfo: String(row.warranty_info ?? ''),
    installationInfo: String(row.installation_info ?? ''),
    specifications: Array.isArray(row.specifications)
      ? (row.specifications as ProductSpecification[])
      : [],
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
  };
}

function mapAdRow(row: Record<string, unknown>): Advertisement {
  return {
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

function mapEnquiryRow(row: Record<string, unknown>): CustomerEnquiry {
  return {
    id: String(row.id),
    customerName: String(row.customer_name),
    phone: String(row.phone),
    subject: String(row.subject ?? 'General Enquiry'),
    message: String(row.message ?? ''),
    sourcePage: String(row.source_page ?? 'contact'),
    status: (row.status as CustomerEnquiry['status']) || 'new',
    createdAt: String(row.created_at),
  };
}

export function AdminPage({ mode = 'login' }: AdminPageProps) {
  const configured = isSupabaseConfigured();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [checkingSession, setCheckingSession] = useState(configured);
  const [session, setSession] = useState<Session | null>(null);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [shakeLogin, setShakeLogin] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [enquiries, setEnquiries] = useState<CustomerEnquiry[]>([]);
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [selectedBucket, setSelectedBucket] = useState<StorageBucket>('product-images');
  const [bucketFiles, setBucketFiles] = useState<{ name: string; bucket: string; url: string }[]>([]);
  const [settingsForm, setSettingsForm] = useState<WebsiteSettings>(DEFAULT_SETTINGS_FORM);
  const [loadingData, setLoadingData] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [previewAd, setPreviewAd] = useState<Advertisement | null>(null);

  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('All');
  const [productPublishedFilter, setProductPublishedFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [productSort, setProductSort] = useState<ProductSort>('newest');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');

  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [adForm, setAdForm] = useState(EMPTY_AD_FORM);
  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE_FORM);
  const [testimonialForm, setTestimonialForm] = useState(EMPTY_TESTIMONIAL_FORM);

  const verifyAdminProfile = async (activeSession: Session | null): Promise<boolean> => {
    if (!activeSession || !supabase) return false;
    const { data, error } = await supabase
      .from('admin_profiles')
      .select('user_id, is_active')
      .eq('user_id', activeSession.user.id)
      .eq('is_active', true)
      .maybeSingle();

    if (error || !data) return false;
    return true;
  };

  useEffect(() => {
    if (!configured || !supabase) {
      setCheckingSession(false);
      return;
    }

    let active = true;

    const syncSession = async (nextSession: Session | null) => {
      if (!active) return;
      setSession(nextSession);

      if (!nextSession) {
        setIsAuthorizedAdmin(false);
        setCheckingSession(false);
        if (mode === 'dashboard') {
          navigate('/admin', { replace: true });
        }
        return;
      }

      const authorized = await verifyAdminProfile(nextSession);
      if (!active) return;
      setIsAuthorizedAdmin(authorized);
      setCheckingSession(false);

      if (mode === 'login' && authorized) {
        navigate('/admin/dashboard', { replace: true });
      } else if (mode === 'dashboard' && !authorized) {
        navigate('/admin', { replace: true });
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      syncSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      syncSession(nextSession);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [configured, mode, navigate]);

  const loadAllData = async () => {
    if (!supabase) return;
    setLoadingData(true);
    setDbError(null);

    try {
      const [pRes, oRes, eRes, aRes, sRes, tRes, setRes] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        supabase.from('orders').select('*').order('created_at', { ascending: false }),
        supabase.from('customer_enquiries').select('*').order('created_at', { ascending: false }),
        supabase.from('advertisements').select('*').order('sort_order', { ascending: true }),
        supabase.from('services').select('*').order('sort_order', { ascending: true }),
        supabase.from('testimonials').select('*').order('created_at', { ascending: false }),
        supabase.from('website_settings').select('*').eq('id', 1).maybeSingle(),
      ]);

      const firstError =
        pRes.error ||
        oRes.error ||
        eRes.error ||
        aRes.error ||
        sRes.error ||
        tRes.error ||
        setRes.error;

      if (firstError) {
        setDbError(firstError.message);
      }

      setProducts((pRes.data ?? []).map(mapProductRow));
      setOrders((oRes.data ?? []).map(mapOrderRow));
      setEnquiries((eRes.data ?? []).map(mapEnquiryRow));
      setAdvertisements((aRes.data ?? []).map(mapAdRow));
      setServices((sRes.data ?? []).map(mapServiceRow));
      setTestimonials((tRes.data ?? []).map(mapTestimonialRow));

      if (setRes.data) {
        const d = setRes.data as Record<string, unknown>;
        setSettingsForm({
          businessName: String(d.business_name ?? DEFAULT_SETTINGS_FORM.businessName),
          tagline: String(d.tagline ?? DEFAULT_SETTINGS_FORM.tagline),
          phoneDisplay: String(d.phone_display ?? DEFAULT_SETTINGS_FORM.phoneDisplay),
          whatsappNumber: String(d.whatsapp_number ?? DEFAULT_SETTINGS_FORM.whatsappNumber),
          email: String(d.email ?? DEFAULT_SETTINGS_FORM.email),
          addressFull: String(d.address_full ?? DEFAULT_SETTINGS_FORM.addressFull),
          hoursWeekdays: String(d.hours_weekdays ?? DEFAULT_SETTINGS_FORM.hoursWeekdays),
          hoursSunday: String(d.hours_sunday ?? DEFAULT_SETTINGS_FORM.hoursSunday),
          mapsPlaceUrl: String(d.maps_place_url ?? DEFAULT_SETTINGS_FORM.mapsPlaceUrl),
        });
      }
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Unable to load Supabase data.');
    } finally {
      setLoadingData(false);
    }
  };

  const loadBucketFiles = async (bucket: StorageBucket) => {
    if (!supabase) return;
    const client = supabase;
    const { data, error } = await client.storage.from(bucket).list('', {
      limit: 100,
      sortBy: { column: 'created_at', order: 'desc' },
    });
    if (error || !data) return;
    const files = data
      .filter((f) => f.name && !f.name.endsWith('/'))
      .map((f) => {
        const { data: pub } = client.storage.from(bucket).getPublicUrl(f.name);
        return { name: f.name, bucket, url: pub.publicUrl };
      });
    setBucketFiles(files);
  };

  useEffect(() => {
    if (isAuthorizedAdmin && mode === 'dashboard') {
      loadAllData();
      loadBucketFiles(selectedBucket);
    }
  }, [isAuthorizedAdmin, mode, selectedBucket]);

  const calculatedDiscountPct = useMemo(() => {
    const orig = Number(productForm.originalPrice);
    const disc = Number(productForm.discountPrice || productForm.sellingPrice);
    if (orig > 0 && disc > 0 && disc < orig) {
      return Math.round(((orig - disc) / orig) * 100);
    }
    return 0;
  }, [productForm.originalPrice, productForm.sellingPrice, productForm.discountPrice]);

  const filteredAdminProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchCat = productCategoryFilter === 'All' || p.category === productCategoryFilter;
      const matchPub =
        productPublishedFilter === 'all' ||
        (productPublishedFilter === 'published' && p.isPublished !== false) ||
        (productPublishedFilter === 'draft' && p.isPublished === false);
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q);
      return matchCat && matchPub && matchQ;
    });

    const getEff = (p: Product) =>
      p.discountPrice ?? p.offerPrice ?? p.sellingPrice ?? p.price ?? Number.POSITIVE_INFINITY;

    return [...list].sort((a, b) => {
      if (productSort === 'name-asc') return a.name.localeCompare(b.name);
      if (productSort === 'price-asc') return getEff(a) - getEff(b);
      if (productSort === 'price-desc') {
        const pa = getEff(a);
        const pb = getEff(b);
        if (pa === Number.POSITIVE_INFINITY && pb === Number.POSITIVE_INFINITY) return 0;
        if (pa === Number.POSITIVE_INFINITY) return 1;
        if (pb === Number.POSITIVE_INFINITY) return -1;
        return pb - pa;
      }
      return 0;
    });
  }, [products, productSearch, productCategoryFilter, productPublishedFilter, productSort]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'all') return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError('');
    setSubmitting(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.session) {
      setAuthError(error?.message || 'Invalid administrator email or password.');
      setShakeLogin(false);
      window.requestAnimationFrame(() => setShakeLogin(true));
      setSubmitting(false);
      return;
    }

    const authorized = await verifyAdminProfile(data.session);
    if (!authorized) {
      await supabase.auth.signOut();
      setAuthError(
        'This account is not authorized as an administrator in admin_profiles.'
      );
      setShakeLogin(false);
      window.requestAnimationFrame(() => setShakeLogin(true));
      setSubmitting(false);
      return;
    }

    setPassword('');
    setSubmitting(false);
    showToast('Admin access granted', 'success');
    navigate('/admin/dashboard', { replace: true });
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setIsAuthorizedAdmin(false);
    showToast('Logged out', 'info');
    navigate('/admin', { replace: true });
  };

  const uploadFilesToStorage = async (
    files: FileList | null,
    bucket: StorageBucket
  ): Promise<string[]> => {
    if (!files || files.length === 0 || !supabase) return [];
    setUploadingImage(true);
    const urls: string[] = [];

    try {
      for (const file of Array.from(files)) {
        const ext = file.name.split('.').pop() || 'png';
        const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from(bucket)
          .upload(filePath, file, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: pub } = supabase.storage.from(bucket).getPublicUrl(filePath);
        urls.push(pub.publicUrl);
      }

      await loadBucketFiles(bucket);
      showToast('Image uploaded to Supabase Storage', 'success');
      return urls;
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to upload image.', 'error');
      return [];
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteBucketFile = async (bucket: string, path: string) => {
    if (!supabase) return;
    const { error } = await supabase.storage.from(bucket).remove([path]);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast('Image deleted from Storage', 'success');
      await loadBucketFiles(selectedBucket);
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSubmitting(true);

    const cleanSpecs = productForm.specifications.filter(
      (s) => s.label.trim() && s.value.trim()
    );
    const variants = productForm.variantsText
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);

    const origNum = productForm.originalPrice ? Number(productForm.originalPrice) : null;
    const sellNum = productForm.sellingPrice ? Number(productForm.sellingPrice) : origNum;
    const discNum = productForm.discountPrice ? Number(productForm.discountPrice) : null;

    const payload = {
      name: productForm.name.trim(),
      slug: productForm.slug.trim() || slugify(productForm.name),
      category: productForm.category,
      short_description: productForm.shortDescription.trim(),
      description: productForm.description.trim(),
      price: origNum ?? sellNum,
      offer_price: discNum ?? sellNum,
      original_price: origNum,
      selling_price: sellNum,
      discount_price: discNum,
      variants,
      images: productForm.images.length > 0 ? productForm.images : ['/images/ro-purifier.jpg'],
      featured: productForm.featured,
      is_new_arrival: productForm.isNewArrival,
      is_published: productForm.isPublished,
      available: productForm.available,
      filtration_technology: productForm.filtrationTechnology.trim(),
      storage_capacity: productForm.storageCapacity.trim(),
      warranty_info: productForm.warrantyInfo.trim(),
      installation_info: productForm.installationInfo.trim(),
      specifications: cleanSpecs,
      updated_at: new Date().toISOString(),
    };

    try {
      const { error } = productForm.id
        ? await supabase.from('products').update(payload).eq('id', productForm.id)
        : await supabase.from('products').insert(payload);

      if (error) throw error;
      showToast(productForm.id ? 'Product updated' : 'Product added', 'success');
      setProductForm(EMPTY_PRODUCT_FORM);
      setShowProductForm(false);
      await loadAllData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save product.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast('Product deleted', 'success');
      await loadAllData();
    }
  };

  const handleSaveAd = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSubmitting(true);

    const payload = {
      title: adForm.title.trim(),
      subtitle: adForm.subtitle.trim(),
      campaign_type: adForm.campaignType.trim(),
      cta_label: adForm.ctaLabel.trim() || 'Explore Products',
      cta_link: adForm.ctaLink.trim() || '/products',
      image_url: adForm.imageUrl.trim(),
      sort_order: Number(adForm.sortOrder) || 0,
      is_enabled: adForm.isEnabled,
      updated_at: new Date().toISOString(),
    };

    try {
      const { error } = adForm.id
        ? await supabase.from('advertisements').update(payload).eq('id', adForm.id)
        : await supabase.from('advertisements').insert(payload);

      if (error) throw error;
      showToast(adForm.id ? 'Advertisement updated' : 'Advertisement published', 'success');
      setAdForm(EMPTY_AD_FORM);
      await loadAllData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save advertisement.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleAd = async (ad: Advertisement) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('advertisements')
      .update({ is_enabled: !ad.isEnabled, updated_at: new Date().toISOString() })
      .eq('id', ad.id);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast(`Advertisement ${ad.isEnabled ? 'disabled' : 'enabled'}`, 'success');
      await loadAllData();
    }
  };

  const handleMoveAdOrder = async (ad: Advertisement, delta: number) => {
    if (!supabase) return;
    const nextOrder = Math.max(0, ad.sortOrder + delta);
    const { error } = await supabase
      .from('advertisements')
      .update({ sort_order: nextOrder, updated_at: new Date().toISOString() })
      .eq('id', ad.id);
    if (!error) await loadAllData();
  };

  const handleDeleteAd = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('advertisements').delete().eq('id', id);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast('Advertisement deleted', 'success');
      await loadAllData();
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', orderId);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast(`Order status updated to ${status}`, 'success');
      await loadAllData();
    }
  };

  const handleEnquiryStatusChange = async (
    id: string,
    status: CustomerEnquiry['status']
  ) => {
    if (!supabase) return;
    const { error } = await supabase.from('customer_enquiries').update({ status }).eq('id', id);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast(`Enquiry marked as ${status}`, 'success');
      await loadAllData();
    }
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSubmitting(true);

    const benefits = serviceForm.benefitsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      title: serviceForm.title.trim(),
      slug: serviceForm.slug.trim() || slugify(serviceForm.title),
      description: serviceForm.description.trim(),
      benefits,
      image: serviceForm.image.trim() || '/images/service-installation.svg',
      sort_order: Number(serviceForm.sortOrder) || 0,
      is_enabled: serviceForm.isEnabled,
      updated_at: new Date().toISOString(),
    };

    try {
      const { error } = serviceForm.id
        ? await supabase.from('services').update(payload).eq('id', serviceForm.id)
        : await supabase.from('services').insert(payload);

      if (error) throw error;
      showToast('Service saved', 'success');
      setServiceForm(EMPTY_SERVICE_FORM);
      await loadAllData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save service.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleService = async (srv: ServiceItem) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('services')
      .update({ is_enabled: srv.isEnabled === false, updated_at: new Date().toISOString() })
      .eq('id', srv.id);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast(`Service ${srv.isEnabled === false ? 'enabled' : 'disabled'}`, 'success');
      await loadAllData();
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('services').delete().eq('id', id);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast('Service deleted', 'success');
      await loadAllData();
    }
  };

  const handleSaveTestimonial = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSubmitting(true);

    const payload = {
      customer_name: testimonialForm.customerName.trim(),
      location: testimonialForm.location.trim(),
      rating: Number(testimonialForm.rating) || 5,
      comment: testimonialForm.comment.trim(),
      is_placeholder: testimonialForm.isPlaceholder,
      is_approved: testimonialForm.isApproved,
      is_published: testimonialForm.isPublished,
      updated_at: new Date().toISOString(),
    };

    try {
      const { error } = testimonialForm.id
        ? await supabase.from('testimonials').update(payload).eq('id', testimonialForm.id)
        : await supabase.from('testimonials').insert(payload);

      if (error) throw error;
      showToast('Review saved', 'success');
      setTestimonialForm(EMPTY_TESTIMONIAL_FORM);
      await loadAllData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save review.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleReviewField = async (
    t: Testimonial,
    field: 'is_approved' | 'is_published',
    nextVal: boolean
  ) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('testimonials')
      .update({ [field]: nextVal, updated_at: new Date().toISOString() })
      .eq('id', t.id);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast('Review status updated', 'success');
      await loadAllData();
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast('Review deleted', 'success');
      await loadAllData();
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSubmitting(true);

    try {
      const { error } = await supabase.from('website_settings').upsert(
        {
          id: 1,
          business_name: settingsForm.businessName.trim(),
          tagline: settingsForm.tagline.trim(),
          phone_display: settingsForm.phoneDisplay.trim(),
          whatsapp_number: settingsForm.whatsappNumber.trim(),
          email: settingsForm.email.trim(),
          address_full: settingsForm.addressFull.trim(),
          hours_weekdays: settingsForm.hoursWeekdays.trim(),
          hours_sunday: settingsForm.hoursSunday.trim(),
          maps_place_url: settingsForm.mapsPlaceUrl.trim(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
      if (error) throw error;
      showToast('Website settings saved to Supabase', 'success');
      await loadAllData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save settings.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!configured) {
    return (
      <>
        <SEO
          title="Supabase Configuration Required | M Treat RO Systems"
          description="Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable the Admin Dashboard."
        />
        <div className="min-h-screen flex flex-col bg-[#F4F9FC]">
          <header className="bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between">
            <BrandLogo />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1769D2] hover:text-[#102A43]"
            >
              <span>Back to Storefront</span>
              <ExternalLink className="w-4 h-4" />
            </Link>
          </header>
          <div className="flex-1 flex items-center justify-center p-4">
            <div className="max-w-xl w-full bg-white border border-slate-200 rounded-lg p-8 shadow-xs">
              <div className="flex items-center gap-3 text-[#102A43]">
                <Database className="w-6 h-6 text-[#1769D2]" />
                <h1 className="text-xl font-bold">Supabase Environment Variables Required</h1>
              </div>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> (your
                Supabase Publishable Key) to your <code>.env</code> file or Vercel Environment
                Variables, then reload.
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-600">
        Verifying administrator session...
      </div>
    );
  }

  // ADMIN LOGIN PAGE (/admin)
  if (mode === 'login' || !session || !isAuthorizedAdmin) {
    return (
      <>
        <SEO
          title="Admin Access | M Treat RO Systems"
          description="Secure Administrator Login for M Treat RO Systems."
        />
        <div className="min-h-screen flex flex-col bg-[#F4F9FC]">
          <header className="bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between">
            <BrandLogo />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1769D2] hover:text-[#102A43]"
            >
              <span>Back to Storefront</span>
              <ExternalLink className="w-4 h-4" />
            </Link>
          </header>

          <div className="flex-1 flex items-center justify-center p-4">
            <div
              className={`max-w-md w-full bg-white border border-slate-200 rounded-lg p-8 shadow-sm ${
                shakeLogin ? 'animate-shake' : ''
              }`}
            >
              <div className="w-11 h-11 rounded-md bg-[#F4F9FC] border border-[#39BFD8]/40 flex items-center justify-center text-[#1769D2] mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-bold text-[#102A43]">Admin Access</h1>
              <p className="mt-1 text-sm text-slate-600">Secure Administrator Login</p>

              {authError && (
                <div className="mt-4 p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#102A43] mb-1.5"
                  >
                    Admin Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="naveenkumar2k08@gmail.com"
                    className="w-full px-3.5 py-2.5 text-sm text-[#102A43] bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1769D2]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#102A43] mb-1.5"
                  >
                    Admin Password
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter administrator password"
                      className="w-full pl-3.5 pr-11 py-2.5 text-sm text-[#102A43] bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1769D2]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-[#102A43]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 text-sm font-semibold text-white bg-[#102A43] hover:bg-[#1769D2] rounded-md transition-colors active:scale-[0.98] disabled:opacity-60"
                >
                  {submitting ? 'Signing in...' : 'Login'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </>
    );
  }

  const activeProductsCount = products.filter((p) => p.isPublished !== false && p.available).length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;

  const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'products', label: `Products & Pricing (${products.length})`, icon: Package },
    { id: 'orders', label: `Orders (${orders.length})`, icon: ClipboardList },
    { id: 'enquiries', label: `Enquiries (${enquiries.length})`, icon: MessageSquare },
    { id: 'advertisements', label: `Advertisements (${advertisements.length})`, icon: Megaphone },
    { id: 'images', label: 'Image Management', icon: ImageIcon },
    { id: 'services', label: 'Service Management', icon: Wrench },
    { id: 'testimonials', label: 'Customer Reviews', icon: Star },
    { id: 'settings', label: 'Website Settings', icon: Settings },
  ];

  return (
    <>
      <SEO
        title="Admin Dashboard | M Treat RO Systems"
        description="Manage products, advertisements, images, orders, services, and website content."
      />

      <div className="min-h-screen flex bg-[#F4F9FC]">
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-[#102A43]/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside
          className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#102A43] text-white flex flex-col transition-transform duration-200 lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="h-16 px-4 border-b border-slate-800 flex items-center justify-between">
            <BrandLogo variant="light" />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden p-1.5 text-slate-300 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 flex-1 space-y-1 overflow-y-auto">
            {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium rounded-md transition-colors ${
                  activeTab === id
                    ? 'bg-[#1769D2] text-white'
                    : 'text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>

          <div className="p-4 border-t border-slate-800 space-y-2">
            <p className="text-[11px] text-slate-400 truncate px-1">{session.user.email}</p>
            <Link
              to="/"
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-200 border border-slate-700 hover:border-[#39BFD8] rounded-md transition-colors"
            >
              <span>View Storefront</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#102A43] bg-[#39BFD8] hover:bg-white rounded-md transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
                className="lg:hidden p-2 text-[#102A43] hover:bg-[#F4F9FC] rounded-md"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="text-base sm:text-lg font-bold text-[#102A43]">
                {SIDEBAR_ITEMS.find((item) => item.id === activeTab)?.label}
              </h1>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#102A43] bg-[#F4F9FC] border border-slate-200 hover:border-[#102A43] rounded-md"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
            {dbError && (
              <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Supabase Query Error</p>
                  <p className="text-xs mt-0.5">{dbError}</p>
                </div>
              </div>
            )}

            {/* TAB: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-8 animate-page-enter">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Total Products
                    </p>
                    <p className="mt-2 text-3xl font-bold text-[#102A43]">{products.length}</p>
                  </div>
                  <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Active &amp; Published
                    </p>
                    <p className="mt-2 text-3xl font-bold text-[#1769D2]">{activeProductsCount}</p>
                  </div>
                  <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Advertisements
                    </p>
                    <p className="mt-2 text-3xl font-bold text-[#102A43]">{advertisements.length}</p>
                  </div>
                  <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Pending Orders
                    </p>
                    <p className="mt-2 text-3xl font-bold text-amber-600">{pendingOrdersCount}</p>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-xs">
                  <h2 className="text-base font-bold text-[#102A43]">Quick Actions</h2>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setProductForm(EMPTY_PRODUCT_FORM);
                        setShowProductForm(true);
                        setActiveTab('products');
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md transition-colors active:scale-[0.98]"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Product</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('advertisements')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#102A43] bg-[#F4F9FC] border border-slate-200 hover:border-[#1769D2] rounded-md transition-colors"
                    >
                      <Megaphone className="w-4 h-4 text-[#1769D2]" />
                      <span>Manage Advertisements</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#102A43] bg-[#F4F9FC] border border-slate-200 hover:border-[#1769D2] rounded-md transition-colors"
                    >
                      <ClipboardList className="w-4 h-4 text-[#1769D2]" />
                      <span>Manage Orders</span>
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#102A43]">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-semibold text-[#1769D2] hover:underline"
                    >
                      View All
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <p className="p-6 text-sm text-slate-500">No customer orders placed yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {orders.slice(0, 5).map((ord) => (
                        <div
                          key={ord.id}
                          className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#102A43]">
                              {ord.orderNumber} — {ord.customerName}
                            </p>
                            <p className="text-xs text-slate-500">
                              {ord.customerPhone} • {ord.items.length} item(s)
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-[#102A43]">
                              {ord.totalAmount > 0 ? formatINR(ord.totalAmount) : 'Enquiry'}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 text-xs font-semibold rounded border capitalize ${ORDER_STATUS_BADGE[ord.status]}`}
                            >
                              {ord.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: ADVERTISEMENT MANAGEMENT */}
            {activeTab === 'advertisements' && (
              <div className="space-y-6 animate-page-enter">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-5 bg-white p-6 rounded-lg border border-slate-200 shadow-xs">
                    <h2 className="text-lg font-bold text-[#102A43]">
                      {adForm.id ? 'Edit Advertisement' : 'Add Advertisement Poster'}
                    </h2>
                    <form onSubmit={handleSaveAd} className="mt-4 space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#102A43] mb-1">
                          Campaign Title *
                        </label>
                        <input
                          type="text"
                          required
                          value={adForm.title}
                          onChange={(e) =>
                            setAdForm((prev) => ({ ...prev, title: e.target.value }))
                          }
                          placeholder="e.g. PURE WATER. BETTER LIVING."
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#102A43] mb-1">
                          Campaign Type
                        </label>
                        <input
                          type="text"
                          value={adForm.campaignType}
                          onChange={(e) =>
                            setAdForm((prev) => ({ ...prev, campaignType: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#102A43] mb-1">
                          Subtitle
                        </label>
                        <textarea
                          rows={2}
                          value={adForm.subtitle}
                          onChange={(e) =>
                            setAdForm((prev) => ({ ...prev, subtitle: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#102A43] mb-1">
                            Button Label
                          </label>
                          <input
                            type="text"
                            value={adForm.ctaLabel}
                            onChange={(e) =>
                              setAdForm((prev) => ({ ...prev, ctaLabel: e.target.value }))
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#102A43] mb-1">
                            Button Link
                          </label>
                          <input
                            type="text"
                            value={adForm.ctaLink}
                            onChange={(e) =>
                              setAdForm((prev) => ({ ...prev, ctaLink: e.target.value }))
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#102A43] mb-1">
                          Upload Poster Image (`advertisement-posters`) or Enter URL *
                        </label>
                        <div className="space-y-2">
                          <label className="flex items-center justify-center gap-2 px-4 py-2 border border-dashed border-slate-300 rounded-md text-xs font-semibold text-[#1769D2] hover:bg-[#F4F9FC] cursor-pointer">
                            <Upload className="w-4 h-4" />
                            <span>{uploadingImage ? 'Uploading...' : 'Upload Poster Image'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={async (e) => {
                                const urls = await uploadFilesToStorage(
                                  e.target.files,
                                  'advertisement-posters'
                                );
                                if (urls.length > 0) {
                                  setAdForm((prev) => ({ ...prev, imageUrl: urls[0] }));
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                          <input
                            type="text"
                            required
                            value={adForm.imageUrl}
                            onChange={(e) =>
                              setAdForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                            }
                            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 items-center">
                        <div>
                          <label className="block text-xs font-semibold text-[#102A43] mb-1">
                            Display Order
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={adForm.sortOrder}
                            onChange={(e) =>
                              setAdForm((prev) => ({
                                ...prev,
                                sortOrder: Number(e.target.value),
                              }))
                            }
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                          />
                        </div>
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#102A43] pt-4">
                          <input
                            type="checkbox"
                            checked={adForm.isEnabled}
                            onChange={(e) =>
                              setAdForm((prev) => ({ ...prev, isEnabled: e.target.checked }))
                            }
                          />
                          <span>Enabled on Storefront</span>
                        </label>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex-1 py-2.5 text-sm font-semibold text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md"
                        >
                          {submitting ? 'Saving...' : adForm.id ? 'Update Poster' : 'Publish Poster'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewAd({
                              id: 'preview',
                              title: adForm.title || 'Preview Poster',
                              subtitle: adForm.subtitle,
                              campaignType: adForm.campaignType,
                              ctaLabel: adForm.ctaLabel,
                              ctaLink: adForm.ctaLink,
                              imageUrl: adForm.imageUrl,
                              sortOrder: adForm.sortOrder,
                              isEnabled: adForm.isEnabled,
                            })
                          }
                          className="px-4 py-2.5 text-sm font-medium text-[#102A43] bg-[#F4F9FC] border border-slate-200 rounded-md"
                        >
                          Preview
                        </button>
                        {adForm.id && (
                          <button
                            type="button"
                            onClick={() => setAdForm(EMPTY_AD_FORM)}
                            className="px-3 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 rounded-md"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </form>
                  </div>

                  <div className="lg:col-span-7 space-y-3">
                    {advertisements.length === 0 ? (
                      <div className="bg-white p-8 rounded-lg border border-slate-200 text-center">
                        <p className="text-sm font-semibold text-[#102A43]">
                          No custom advertisements in Supabase yet
                        </p>
                      </div>
                    ) : (
                      advertisements.map((ad) => (
                        <div
                          key={ad.id}
                          className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <img
                              src={ad.imageUrl}
                              alt={ad.title}
                              className="w-24 h-14 object-cover rounded border border-slate-200 bg-[#F4F9FC] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#102A43] truncate">
                                {ad.title}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                Order #{ad.sortOrder} • {ad.campaignType}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleMoveAdOrder(ad, -1)}
                              aria-label="Move up"
                              className="p-1.5 text-slate-600 hover:bg-[#F4F9FC] rounded"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveAdOrder(ad, 1)}
                              aria-label="Move down"
                              className="p-1.5 text-slate-600 hover:bg-[#F4F9FC] rounded"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleAd(ad)}
                              className={`px-2.5 py-1 text-xs font-semibold rounded border ${
                                ad.isEnabled
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                            >
                              {ad.isEnabled ? 'Enabled' : 'Disabled'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewAd(ad)}
                              aria-label="Preview"
                              className="p-1.5 text-[#102A43] hover:bg-[#F4F9FC] rounded"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setAdForm({
                                  id: ad.id,
                                  title: ad.title,
                                  subtitle: ad.subtitle,
                                  campaignType: ad.campaignType,
                                  ctaLabel: ad.ctaLabel,
                                  ctaLink: ad.ctaLink,
                                  imageUrl: ad.imageUrl,
                                  sortOrder: ad.sortOrder,
                                  isEnabled: ad.isEnabled,
                                })
                              }
                              aria-label={`Edit ${ad.title}`}
                              className="p-1.5 text-[#1769D2] hover:bg-[#F4F9FC] rounded"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAd(ad.id)}
                              aria-label={`Delete ${ad.title}`}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {previewAd && (
                  <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#102A43]/60"
                    onClick={() => setPreviewAd(null)}
                  >
                    <div
                      className="max-w-3xl w-full bg-white rounded-xl overflow-hidden border border-slate-200 shadow-2xl"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
                        <span className="text-sm font-bold text-[#102A43]">
                          Advertisement Preview — {previewAd.campaignType}
                        </span>
                        <button
                          type="button"
                          onClick={() => setPreviewAd(null)}
                          className="p-1 text-slate-500 hover:text-[#102A43]"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      <img
                        src={previewAd.imageUrl}
                        alt={previewAd.title}
                        className="w-full max-h-[65vh] object-contain bg-[#F4F9FC]"
                      />
                      <div className="p-4 bg-white border-t border-slate-200">
                        <p className="text-base font-bold text-[#102A43]">{previewAd.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{previewAd.subtitle}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: IMAGE MANAGEMENT */}
            {activeTab === 'images' && (
              <div className="space-y-6 animate-page-enter">
                <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-[#102A43]">Supabase Storage Manager</h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Upload, inspect, copy URLs, or delete images across your storage buckets.
                      </p>
                    </div>
                    <select
                      value={selectedBucket}
                      onChange={(e) => setSelectedBucket(e.target.value as StorageBucket)}
                      className="px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                    >
                      <option value="product-images">Bucket: product-images</option>
                      <option value="advertisement-posters">Bucket: advertisement-posters</option>
                      <option value="service-images">Bucket: service-images</option>
                      <option value="website-assets">Bucket: website-assets</option>
                    </select>
                  </div>
                  <label className="inline-flex items-center gap-2 px-5 py-2.5 border border-dashed border-slate-300 rounded-md text-sm font-semibold text-[#1769D2] hover:bg-[#F4F9FC] cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingImage ? 'Uploading...' : `Upload to ${selectedBucket}`}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => uploadFilesToStorage(e.target.files, selectedBucket)}
                      className="hidden"
                    />
                  </label>
                </div>

                {bucketFiles.length === 0 ? (
                  <div className="bg-white p-10 rounded-lg border border-slate-200 text-center">
                    <p className="text-sm font-semibold text-[#102A43]">
                      No uploaded files in {selectedBucket}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {bucketFiles.map((file) => (
                      <div
                        key={`${file.bucket}-${file.name}`}
                        className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col"
                      >
                        <div className="bg-[#F4F9FC] aspect-[4/3] p-3 flex items-center justify-center">
                          <img
                            src={file.url}
                            alt={file.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="p-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-500 truncate">{file.name}</span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(file.url);
                                showToast('Image URL copied', 'info');
                              }}
                              aria-label="Copy URL"
                              className="p-1 text-[#1769D2] hover:bg-[#F4F9FC] rounded"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteBucketFile(file.bucket, file.name)}
                              aria-label="Delete image"
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: ENQUIRIES */}
            {activeTab === 'enquiries' && (
              <div className="space-y-4 animate-page-enter">
                <div>
                  <h2 className="text-lg font-bold text-[#102A43]">
                    Customer Enquiries &amp; Contact Messages
                  </h2>
                  <p className="text-xs text-slate-500">
                    Enquiries submitted from the Contact Page are stored in Supabase `customer_enquiries`.
                  </p>
                </div>
                {enquiries.length === 0 ? (
                  <div className="bg-white p-10 rounded-lg border border-slate-200 text-center">
                    <p className="text-sm font-semibold text-[#102A43]">No enquiries received yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {enquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#102A43]">
                              {enq.customerName}
                            </span>
                            <span className="text-xs text-slate-500">• {enq.phone}</span>
                          </div>
                          <p className="text-xs font-semibold text-[#1769D2]">{enq.subject}</p>
                          <p className="text-sm text-slate-600">{enq.message}</p>
                          <p className="text-[11px] text-slate-400">
                            {new Date(enq.createdAt).toLocaleString('en-IN')}
                          </p>
                        </div>
                        <select
                          value={enq.status}
                          onChange={(e) =>
                            handleEnquiryStatusChange(
                              enq.id,
                              e.target.value as CustomerEnquiry['status']
                            )
                          }
                          className="px-3 py-1.5 text-xs font-semibold bg-[#F4F9FC] border border-slate-300 rounded-md capitalize self-start"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: PRODUCTS */}
            {activeTab === 'products' && (
              <div className="space-y-6 animate-page-enter">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-[#102A43]">
                      Product &amp; Pricing Management
                    </h2>
                    <p className="text-xs text-slate-500">
                      Add, edit, publish, upload images, and manage pricing for your catalog.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProductForm(EMPTY_PRODUCT_FORM);
                      setShowProductForm((prev) => !prev);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md transition-colors active:scale-[0.98] self-start sm:self-auto"
                  >
                    {showProductForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    <span>{showProductForm ? 'Close Form' : 'Add Product'}</span>
                  </button>
                </div>

                {showProductForm && (
                  <form
                    onSubmit={handleSaveProduct}
                    className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-5"
                  >
                    <h3 className="text-base font-bold text-[#102A43]">
                      {productForm.id ? 'Edit Product' : 'Create New Product'}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#102A43] mb-1">
                          Product Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={productForm.name}
                          onChange={(e) =>
                            setProductForm((prev) => ({
                              ...prev,
                              name: e.target.value,
                              slug: prev.id ? prev.slug : slugify(e.target.value),
                            }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#102A43] mb-1">
                          Category *
                        </label>
                        <select
                          value={productForm.category}
                          onChange={(e) =>
                            setProductForm((prev) => ({
                              ...prev,
                              category: e.target.value as ProductCategory,
                            }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                        >
                          {PRODUCT_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#102A43] mb-1">
                          URL Slug *
                        </label>
                        <input
                          type="text"
                          required
                          value={productForm.slug}
                          onChange={(e) =>
                            setProductForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                        />
                      </div>
                    </div>

                    <div className="p-4 rounded-md bg-[#F4F9FC] border border-slate-200">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#102A43]">
                          Pricing Management (INR)
                        </p>
                        {calculatedDiscountPct > 0 && (
                          <span className="px-2.5 py-0.5 text-xs font-bold rounded bg-[#1769D2] text-white">
                            {calculatedDiscountPct}% Discount
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#102A43] mb-1">
                            Original Price (MRP)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={productForm.originalPrice}
                            onChange={(e) =>
                              setProductForm((prev) => ({ ...prev, originalPrice: e.target.value }))
                            }
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#102A43] mb-1">
                            Selling Price
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={productForm.sellingPrice}
                            onChange={(e) =>
                              setProductForm((prev) => ({ ...prev, sellingPrice: e.target.value }))
                            }
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#102A43] mb-1">
                            Discount / Offer Price
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={productForm.discountPrice}
                            onChange={(e) =>
                              setProductForm((prev) => ({ ...prev, discountPrice: e.target.value }))
                            }
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#102A43] mb-1">
                          Short Description *
                        </label>
                        <input
                          type="text"
                          required
                          value={productForm.shortDescription}
                          onChange={(e) =>
                            setProductForm((prev) => ({ ...prev, shortDescription: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#102A43] mb-1">
                          Sizes / Variants (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={productForm.variantsText}
                          onChange={(e) =>
                            setProductForm((prev) => ({ ...prev, variantsText: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#102A43] mb-1">
                        Full Description *
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={productForm.description}
                        onChange={(e) =>
                          setProductForm((prev) => ({ ...prev, description: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#102A43] mb-1.5">
                        Product Images (`product-images`)
                      </label>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-2 px-4 py-2 border border-dashed border-slate-300 rounded-md text-xs font-semibold text-[#1769D2] hover:bg-[#F4F9FC] cursor-pointer">
                          <Upload className="w-4 h-4" />
                          <span>{uploadingImage ? 'Uploading...' : 'Upload Images'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={async (e) => {
                              const urls = await uploadFilesToStorage(
                                e.target.files,
                                'product-images'
                              );
                              if (urls.length > 0) {
                                setProductForm((prev) => ({
                                  ...prev,
                                  images: [...prev.images, ...urls],
                                }));
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                        {productForm.images.map((img, idx) => (
                          <div
                            key={`${img}-${idx}`}
                            className="relative w-16 h-16 border border-slate-200 rounded-md bg-[#F4F9FC] p-1"
                          >
                            <img src={img} alt="Preview" className="w-full h-full object-contain" />
                            <button
                              type="button"
                              onClick={() =>
                                setProductForm((prev) => ({
                                  ...prev,
                                  images: prev.images.filter((_, i) => i !== idx),
                                }))
                              }
                              aria-label="Remove image"
                              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center text-xs"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-6 pt-2">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#102A43]">
                        <input
                          type="checkbox"
                          checked={productForm.available}
                          onChange={(e) =>
                            setProductForm((prev) => ({ ...prev, available: e.target.checked }))
                          }
                        />
                        <span>Available</span>
                      </label>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#102A43]">
                        <input
                          type="checkbox"
                          checked={productForm.isPublished}
                          onChange={(e) =>
                            setProductForm((prev) => ({ ...prev, isPublished: e.target.checked }))
                          }
                        />
                        <span>Published on Storefront</span>
                      </label>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#102A43]">
                        <input
                          type="checkbox"
                          checked={productForm.featured}
                          onChange={(e) =>
                            setProductForm((prev) => ({ ...prev, featured: e.target.checked }))
                          }
                        />
                        <span>Featured</span>
                      </label>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#102A43]">
                        <input
                          type="checkbox"
                          checked={productForm.isNewArrival}
                          onChange={(e) =>
                            setProductForm((prev) => ({ ...prev, isNewArrival: e.target.checked }))
                          }
                        />
                        <span>New Arrival</span>
                      </label>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-6 py-2.5 text-sm font-semibold text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md active:scale-[0.98] disabled:opacity-60"
                      >
                        {submitting ? 'Saving...' : productForm.id ? 'Update Product' : 'Save Product'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProductForm(EMPTY_PRODUCT_FORM);
                          setShowProductForm(false);
                        }}
                        className="px-4 py-2.5 text-sm font-medium text-[#102A43] bg-slate-100 rounded-md"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col md:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Search products..."
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <select
                    value={productCategoryFilter}
                    onChange={(e) => setProductCategoryFilter(e.target.value)}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-md"
                  >
                    <option value="All">All Categories</option>
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <select
                    value={productPublishedFilter}
                    onChange={(e) =>
                      setProductPublishedFilter(e.target.value as 'all' | 'published' | 'draft')
                    }
                    className="px-3 py-2 text-sm border border-slate-300 rounded-md"
                  >
                    <option value="all">All Status</option>
                    <option value="published">Published</option>
                    <option value="draft">Unpublished</option>
                  </select>
                  <select
                    value={productSort}
                    onChange={(e) => setProductSort(e.target.value as ProductSort)}
                    className="px-3 py-2 text-sm border border-slate-300 rounded-md"
                  >
                    <option value="newest">Newest</option>
                    <option value="name-asc">Name A-Z</option>
                    <option value="price-asc">Price Low-High</option>
                    <option value="price-desc">Price High-Low</option>
                  </select>
                </div>

                {loadingData ? (
                  <div className="h-48 bg-white rounded-lg border border-slate-200 animate-pulse" />
                ) : filteredAdminProducts.length === 0 ? (
                  <div className="bg-white p-10 rounded-lg border border-slate-200 text-center">
                    <p className="text-sm font-semibold text-[#102A43]">No products found</p>
                  </div>
                ) : (
                  <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto shadow-xs">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[#F4F9FC] border-b border-slate-200 text-xs uppercase text-slate-600">
                        <tr>
                          <th className="py-3 px-4">Product</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Price</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredAdminProducts.map((item) => {
                          const eff =
                            item.discountPrice ??
                            item.offerPrice ??
                            item.sellingPrice ??
                            item.price;
                          return (
                            <tr key={item.id} className="hover:bg-[#F4F9FC]/40">
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={item.images[0] || '/images/ro-purifier.jpg'}
                                    alt={item.name}
                                    className="w-11 h-11 object-contain bg-[#F4F9FC] rounded p-1 shrink-0"
                                  />
                                  <span className="font-semibold text-[#102A43]">{item.name}</span>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-slate-600">{item.category}</td>
                              <td className="py-3 px-4 font-semibold text-[#102A43]">
                                {typeof eff === 'number' && eff > 0 ? formatINR(eff) : 'Enquiry'}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`px-2 py-0.5 text-xs rounded ${
                                    item.isPublished !== false
                                      ? 'bg-blue-50 text-[#1769D2]'
                                      : 'bg-amber-50 text-amber-700'
                                  }`}
                                >
                                  {item.isPublished !== false ? 'Published' : 'Draft'}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right space-x-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setProductForm({
                                      id: item.id,
                                      name: item.name,
                                      slug: item.slug,
                                      category: item.category,
                                      shortDescription: item.shortDescription,
                                      description: item.description,
                                      originalPrice:
                                        item.originalPrice !== null &&
                                        item.originalPrice !== undefined
                                          ? String(item.originalPrice)
                                          : item.price !== null
                                            ? String(item.price)
                                            : '',
                                      sellingPrice:
                                        item.sellingPrice !== null &&
                                        item.sellingPrice !== undefined
                                          ? String(item.sellingPrice)
                                          : '',
                                      discountPrice:
                                        item.discountPrice !== null &&
                                        item.discountPrice !== undefined
                                          ? String(item.discountPrice)
                                          : item.offerPrice !== null
                                            ? String(item.offerPrice)
                                            : '',
                                      variantsText: (item.variants || []).join(', '),
                                      images: item.images,
                                      featured: item.featured,
                                      isNewArrival: Boolean(item.isNewArrival),
                                      isPublished: item.isPublished !== false,
                                      available: item.available,
                                      filtrationTechnology: item.filtrationTechnology,
                                      storageCapacity: item.storageCapacity,
                                      warrantyInfo: item.warrantyInfo,
                                      installationInfo: item.installationInfo,
                                      specifications:
                                        item.specifications.length > 0
                                          ? item.specifications
                                          : [{ label: '', value: '' }],
                                    });
                                    setShowProductForm(true);
                                  }}
                                  className="p-2 text-[#1769D2] hover:bg-[#F4F9FC] rounded inline-flex"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProduct(item.id)}
                                  className="p-2 text-red-600 hover:bg-red-50 rounded inline-flex"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB: ORDERS */}
            {activeTab === 'orders' && (
              <div className="space-y-5 animate-page-enter">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#102A43]">Customer Orders</h2>
                    <p className="text-xs text-slate-500">
                      Review customer details, ordered items, and update order status.
                    </p>
                  </div>
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value as 'all' | OrderStatus)}
                    className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-md self-start sm:self-auto"
                  >
                    <option value="all">All Order Statuses</option>
                    {ORDER_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st.charAt(0).toUpperCase() + st.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="bg-white p-10 rounded-lg border border-slate-200 text-center">
                    <p className="text-sm font-semibold text-[#102A43]">No orders found</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="bg-white p-5 rounded-lg border border-slate-200 shadow-xs space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <span className="text-sm font-bold text-[#102A43]">
                                {ord.orderNumber}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 text-xs font-semibold rounded border capitalize ${ORDER_STATUS_BADGE[ord.status]}`}
                              >
                                {ord.status}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              {new Date(ord.createdAt).toLocaleString('en-IN')}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <label className="text-xs font-medium text-slate-600">Status:</label>
                            <select
                              value={ord.status}
                              onChange={(e) =>
                                handleOrderStatusChange(ord.id, e.target.value as OrderStatus)
                              }
                              className="px-3 py-1.5 text-xs font-semibold bg-[#F4F9FC] border border-slate-300 rounded-md capitalize"
                            >
                              {ORDER_STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div className="space-y-1">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Customer Details
                            </p>
                            <p className="font-semibold text-[#102A43]">{ord.customerName}</p>
                            <p className="text-slate-600">{ord.customerPhone}</p>
                            <p className="text-slate-600">{ord.deliveryAddress}</p>
                          </div>

                          <div className="space-y-2">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Ordered Products
                            </p>
                            <ul className="space-y-1.5 text-xs text-[#172B4D]">
                              {ord.items.map((item, idx) => (
                                <li key={idx} className="flex justify-between gap-2">
                                  <span>
                                    {item.productName} × {item.quantity}
                                  </span>
                                  <span className="font-semibold">
                                    {typeof item.unitPrice === 'number' && item.unitPrice > 0
                                      ? formatINR(item.unitPrice * item.quantity)
                                      : 'Enquiry'}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: SERVICES */}
            {activeTab === 'services' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-page-enter">
                <div className="lg:col-span-5 bg-white p-6 rounded-lg border border-slate-200">
                  <h2 className="text-lg font-bold text-[#102A43]">
                    {serviceForm.id ? 'Edit Service' : 'Add Service'}
                  </h2>
                  <form onSubmit={handleSaveService} className="mt-4 space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#102A43] mb-1">
                        Service Title
                      </label>
                      <input
                        type="text"
                        required
                        value={serviceForm.title}
                        onChange={(e) =>
                          setServiceForm((prev) => ({
                            ...prev,
                            title: e.target.value,
                            slug: prev.id ? prev.slug : slugify(e.target.value),
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#102A43] mb-1">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={serviceForm.description}
                        onChange={(e) =>
                          setServiceForm((prev) => ({ ...prev, description: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#102A43] mb-1">
                        Benefits (one per line)
                      </label>
                      <textarea
                        rows={3}
                        value={serviceForm.benefitsText}
                        onChange={(e) =>
                          setServiceForm((prev) => ({ ...prev, benefitsText: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#102A43]">
                      <input
                        type="checkbox"
                        checked={serviceForm.isEnabled}
                        onChange={(e) =>
                          setServiceForm((prev) => ({ ...prev, isEnabled: e.target.checked }))
                        }
                      />
                      <span>Enabled on Storefront</span>
                    </label>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-2.5 text-sm font-semibold text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md"
                    >
                      {submitting ? 'Saving...' : 'Save Service'}
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7 space-y-3">
                  {services.map((srv) => (
                    <div
                      key={srv.id}
                      className="bg-white p-4 rounded-lg border border-slate-200 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#102A43]">{srv.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">
                          {srv.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleService(srv)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded border ${
                            srv.isEnabled !== false
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {srv.isEnabled !== false ? 'Enabled' : 'Disabled'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setServiceForm({
                              id: srv.id,
                              title: srv.title,
                              slug: srv.slug,
                              description: srv.description,
                              benefitsText: srv.benefits.join('\n'),
                              image: srv.image,
                              sortOrder: srv.sortOrder,
                              isEnabled: srv.isEnabled !== false,
                            })
                          }
                          className="p-2 text-[#1769D2] hover:bg-[#F4F9FC] rounded"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteService(srv.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: TESTIMONIALS */}
            {activeTab === 'testimonials' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-page-enter">
                <div className="lg:col-span-5 bg-white p-6 rounded-lg border border-slate-200">
                  <h2 className="text-lg font-bold text-[#102A43]">
                    {testimonialForm.id ? 'Edit Review' : 'Add Verified Customer Review'}
                  </h2>
                  <form onSubmit={handleSaveTestimonial} className="mt-4 space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#102A43] mb-1">
                        Customer Name
                      </label>
                      <input
                        type="text"
                        required
                        value={testimonialForm.customerName}
                        onChange={(e) =>
                          setTestimonialForm((prev) => ({
                            ...prev,
                            customerName: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#102A43] mb-1">
                          Location
                        </label>
                        <input
                          type="text"
                          value={testimonialForm.location}
                          onChange={(e) =>
                            setTestimonialForm((prev) => ({ ...prev, location: e.target.value }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#102A43] mb-1">
                          Rating (1-5)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={testimonialForm.rating}
                          onChange={(e) =>
                            setTestimonialForm((prev) => ({
                              ...prev,
                              rating: Number(e.target.value),
                            }))
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#102A43] mb-1">
                        Review Comment
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={testimonialForm.comment}
                        onChange={(e) =>
                          setTestimonialForm((prev) => ({ ...prev, comment: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                    <div className="flex gap-5">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#102A43]">
                        <input
                          type="checkbox"
                          checked={testimonialForm.isApproved}
                          onChange={(e) =>
                            setTestimonialForm((prev) => ({
                              ...prev,
                              isApproved: e.target.checked,
                            }))
                          }
                        />
                        <span>Approved</span>
                      </label>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#102A43]">
                        <input
                          type="checkbox"
                          checked={testimonialForm.isPublished}
                          onChange={(e) =>
                            setTestimonialForm((prev) => ({
                              ...prev,
                              isPublished: e.target.checked,
                            }))
                          }
                        />
                        <span>Published</span>
                      </label>
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-2.5 text-sm font-semibold text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md"
                    >
                      {submitting ? 'Saving...' : 'Save Review'}
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7 space-y-3">
                  {testimonials.map((t) => (
                    <div
                      key={t.id}
                      className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#102A43]">{t.customerName}</p>
                        <p className="text-xs text-slate-500">{t.location}</p>
                        <p className="text-xs text-slate-600 mt-1.5">{t.comment}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleReviewField(t, 'is_approved', !t.isApproved)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded border ${
                            t.isApproved
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {t.isApproved ? 'Approved' : 'Pending'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleReviewField(t, 'is_published', !t.isPublished)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded border ${
                            t.isPublished
                              ? 'bg-blue-50 text-[#1769D2] border-blue-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {t.isPublished ? 'Published' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setTestimonialForm({
                              id: t.id,
                              customerName: t.customerName,
                              location: t.location,
                              rating: t.rating,
                              comment: t.comment,
                              isPlaceholder: t.isPlaceholder,
                              isApproved: Boolean(t.isApproved),
                              isPublished: Boolean(t.isPublished),
                            })
                          }
                          className="p-2 text-[#1769D2] hover:bg-[#F4F9FC] rounded"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTestimonial(t.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: WEBSITE SETTINGS */}
            {activeTab === 'settings' && (
              <form
                onSubmit={handleSaveSettings}
                className="bg-white p-6 rounded-lg border border-slate-200 shadow-xs space-y-5 animate-page-enter"
              >
                <div>
                  <h2 className="text-lg font-bold text-[#102A43]">
                    Website &amp; Business Settings
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update contact details, WhatsApp number, address, and opening hours in Supabase{' '}
                    <code>website_settings</code>.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-semibold text-[#102A43] mb-1">
                      Business Name
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.businessName}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, businessName: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#102A43] mb-1">
                      Tagline
                    </label>
                    <input
                      type="text"
                      value={settingsForm.tagline}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, tagline: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#102A43] mb-1">
                      Display Phone
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.phoneDisplay}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, phoneDisplay: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#102A43] mb-1">
                      WhatsApp Number (e.g. 919489669650)
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.whatsappNumber}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, whatsappNumber: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#102A43] mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={settingsForm.email}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#102A43] mb-1">
                      Google Maps Place URL
                    </label>
                    <input
                      type="url"
                      value={settingsForm.mapsPlaceUrl}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, mapsPlaceUrl: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-[#102A43] mb-1">
                      Full Business Address
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.addressFull}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, addressFull: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#102A43] mb-1">
                      Weekday Hours
                    </label>
                    <input
                      type="text"
                      value={settingsForm.hoursWeekdays}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, hoursWeekdays: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#102A43] mb-1">
                      Sunday Hours
                    </label>
                    <input
                      type="text"
                      value={settingsForm.hoursSunday}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, hoursSunday: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-md"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md active:scale-[0.98] disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : 'Save Website Settings'}
                </button>
              </form>
            )}
          </main>
        </div>
      </div>
    </>
  );
}
