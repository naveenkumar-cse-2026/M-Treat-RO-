import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { SEO } from '../components/SEO';
import { ProductCard } from '../components/ProductCard';
import { PRODUCT_CATEGORIES } from '../data/seedData';
import { fetchProducts, subscribeToStorefrontChanges } from '../services/dataService';
import type { Product } from '../types';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const initialCategory = searchParams.get('category') || 'All';
  const initialQuery = searchParams.get('q') || '';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [featuredOnly, setFeaturedOnly] = useState(false);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'All');
    setSearchQuery(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const load = () => {
      fetchProducts().then((items) => {
        if (!active) return;
        setProducts(items);
        setLoading(false);
      });
    };
    load();
    const unsub = subscribeToStorefrontChanges('products', load);
    return () => {
      active = false;
      unsub();
    };
  }, []);

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    const next = new URLSearchParams(searchParams);
    if (category === 'All') {
      next.delete('category');
    } else {
      next.set('category', category);
    }
    setSearchParams(next, { replace: true });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) {
      next.set('q', value);
    } else {
      next.delete('q');
    }
    setSearchParams(next, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = products.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesFeatured = !featuredOnly || item.featured;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.filtrationTechnology.toLowerCase().includes(q);

      return matchesCategory && matchesFeatured && matchesQuery;
    });

    const getEffectivePrice = (p: Product): number => {
      if (typeof p.offerPrice === 'number' && p.offerPrice > 0) return p.offerPrice;
      if (typeof p.price === 'number' && p.price > 0) return p.price;
      return Number.POSITIVE_INFINITY;
    };

    return [...filtered].sort((a, b) => {
      if (sortBy === 'featured') {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'price-asc') {
        return getEffectivePrice(a) - getEffectivePrice(b);
      }
      if (sortBy === 'price-desc') {
        const pa = getEffectivePrice(a);
        const pb = getEffectivePrice(b);
        if (pa === Number.POSITIVE_INFINITY && pb === Number.POSITIVE_INFINITY) return 0;
        if (pa === Number.POSITIVE_INFINITY) return 1;
        if (pb === Number.POSITIVE_INFINITY) return -1;
        return pb - pa;
      }
      return a.name.localeCompare(b.name);
    });
  }, [products, selectedCategory, searchQuery, sortBy, featuredOnly]);

  return (
    <>
      <SEO
        title="Products | M Treat RO Systems"
        description="Explore RO, UV, UF, Alkaline, and Copper water purifiers, water dispensers, water softeners, and replacement filters from M Treat RO Systems."
      />

      <section className="bg-[#F4F9FC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
            Product Catalogue
          </p>
          <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold text-[#102A43]">
            Water Purifiers &amp; Treatment Systems
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-2xl">
            Browse residential and commercial water purification solutions, softeners, dispensers,
            and genuine filter cartridges.
          </p>
        </div>
      </section>

      <section className="py-10 lg:py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search & Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search by product name, technology, or category..."
                className="w-full pl-10 pr-9 py-2.5 text-sm text-[#172B4D] bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1769D2]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#102A43]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3 py-2 text-sm text-[#172B4D] bg-[#F4F9FC] border border-slate-200 rounded-md cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={featuredOnly}
                  onChange={(e) => setFeaturedOnly(e.target.checked)}
                  className="rounded border-slate-300 text-[#1769D2] focus:ring-[#1769D2]"
                />
                <span>Featured Only</span>
              </label>

              <div className="inline-flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-slate-500" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort products"
                  className="px-3 py-2 text-sm text-[#172B4D] bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#1769D2]"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="py-5 flex items-center gap-2 overflow-x-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0 mr-1" />
            <button
              type="button"
              onClick={() => handleCategoryChange('All')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                selectedCategory === 'All'
                  ? 'bg-[#102A43] text-white'
                  : 'bg-[#F4F9FC] text-[#172B4D] hover:bg-slate-200/70'
              }`}
            >
              All Categories
            </button>
            {PRODUCT_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryChange(category)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                  selectedCategory === category
                    ? 'bg-[#102A43] text-white'
                    : 'bg-[#F4F9FC] text-[#172B4D] hover:bg-slate-200/70'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-96 rounded-lg border border-slate-200 bg-[#F4F9FC] animate-pulse"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-[#F4F9FC] rounded-lg border border-slate-200 mt-4">
              <p className="text-base font-semibold text-[#102A43]">
                No matching products found
              </p>
              <p className="mt-1.5 text-sm text-slate-600">
                Try clearing your search or selecting a different product category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFeaturedOnly(false);
                  handleCategoryChange('All');
                  handleSearchChange('');
                }}
                className="mt-5 px-4 py-2 text-sm font-medium text-white bg-[#1769D2] hover:bg-[#1254AA] rounded-md transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
