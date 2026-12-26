import type {
  Advertisement,
  CategoryInfo,
  Product,
  ProductCategory,
  ServiceItem,
  Testimonial,
} from '../types';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'RO Water Purifiers',
  'UV Water Purifiers',
  'UF Water Purifiers',
  'Alkaline Water Purifiers',
  'Copper Water Purifiers',
  'Water Dispensers',
  'Water Softeners',
  'Filters and Accessories',
];

export const CATEGORY_INFO_LIST: CategoryInfo[] = [
  {
    name: 'RO Water Purifiers',
    slug: 'ro-water-purifiers',
    description: 'Multi-stage reverse osmosis systems designed for borewell, tanker, and municipal water.',
    image: '/images/ro-purifier.jpg',
  },
  {
    name: 'UV Water Purifiers',
    slug: 'uv-water-purifiers',
    description: 'Ultraviolet disinfection purifiers for low-TDS municipal water supplies.',
    image: '/images/uv-purifier.jpg',
  },
  {
    name: 'UF Water Purifiers',
    slug: 'uf-water-purifiers',
    description: 'Ultrafiltration systems that operate without electricity to remove suspended particles.',
    image: '/images/hero-purifier.jpg',
  },
  {
    name: 'Alkaline Water Purifiers',
    slug: 'alkaline-water-purifiers',
    description: 'Balanced pH mineral-enriched purification for smooth, refreshing drinking water.',
    image: '/images/ads/ad-1-kitchen.jpg',
  },
  {
    name: 'Copper Water Purifiers',
    slug: 'copper-water-purifiers',
    description: 'RO purification paired with active copper infusion for everyday hydration.',
    image: '/images/copper-purifier.jpg',
  },
  {
    name: 'Water Dispensers',
    slug: 'water-dispensers',
    description: 'Hot, cold, and normal water dispensers for homes, clinics, and offices.',
    image: '/images/water-dispenser.jpg',
  },
  {
    name: 'Water Softeners',
    slug: 'water-softeners',
    description: 'Whole-home and appliance water softening systems to reduce hard-water scaling.',
    image: '/images/water-softener.jpg',
  },
  {
    name: 'Filters and Accessories',
    slug: 'filters-and-accessories',
    description: 'Replacement sediment, carbon, RO membrane cartridges, and genuine spare parts.',
    image: '/images/filters-accessories.jpg',
  },
];

/**
 * Editable starter product catalog.
 * Prices are intentionally left null ("Enquire for Price") so no unverified pricing is invented.
 * Update prices, offer prices, images, and specifications from the Admin Dashboard (/admin) once Supabase is connected.
 */
export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-ro-domestic',
    slug: 'domestic-ro-uv-uf-purifier',
    name: 'Domestic RO + UV + UF Water Purifier',
    category: 'RO Water Purifiers',
    shortDescription:
      'Multi-stage residential RO purifier designed for safe, clean everyday drinking water.',
    description:
      'A reliable wall-mountable and countertop-compatible domestic RO system engineered to reduce dissolved impurities, sediment, rust, bacteria, and viruses. Ideal for households using borewell, tanker, or mixed water sources.',
    price: null,
    offerPrice: null,
    images: ['/images/ro-purifier.jpg', '/images/hero-purifier.jpg'],
    featured: true,
    available: true,
    filtrationTechnology: 'RO + UV + UF + TDS Control (Contact for exact stage configuration)',
    storageCapacity: 'Configurable based on model (Enquire for available tank capacities)',
    warrantyInfo: 'Standard manufacturer & service support terms apply. Contact M Treat RO Systems for details.',
    installationInfo: 'Professional wall-mount or countertop installation available by M Treat RO technicians.',
    specifications: [
      { label: 'Purification Type', value: 'RO + UV + UF' },
      { label: 'Application', value: 'Home & Kitchen' },
      { label: 'Mounting', value: 'Wall-Mount / Countertop' },
      { label: 'Pricing', value: 'Enquire on WhatsApp for current model pricing' },
    ],
  },
  {
    id: 'prod-alkaline-ro',
    slug: 'alkaline-mineral-ro-purifier',
    name: 'Alkaline Mineral RO Water Purifier',
    category: 'Alkaline Water Purifiers',
    shortDescription:
      'RO purification paired with alkaline mineral cartridge for balanced pH drinking water.',
    description:
      'Combines thorough reverse osmosis filtration with an alkaline mineral enhancement stage to support balanced pH levels and clean taste for daily family consumption.',
    price: null,
    offerPrice: null,
    images: ['/images/ads/ad-1-kitchen.jpg', '/images/hero-purifier.jpg'],
    featured: true,
    available: true,
    filtrationTechnology: 'RO + UV + Alkaline Mineral Cartridge',
    storageCapacity: 'Available in standard residential capacities',
    warrantyInfo: 'Covered under M Treat RO Systems service & warranty support.',
    installationInfo: 'Includes inlet connection check and TDS calibration during installation.',
    specifications: [
      { label: 'Purification Type', value: 'RO + Alkaline Enhancement' },
      { label: 'Application', value: 'Residential Drinking Water' },
      { label: 'Mounting', value: 'Wall-Mount' },
      { label: 'Pricing', value: 'Enquire on WhatsApp for current model pricing' },
    ],
  },
  {
    id: 'prod-copper-ro',
    slug: 'copper-active-ro-purifier',
    name: 'Copper Active RO Water Purifier',
    category: 'Copper Water Purifiers',
    shortDescription:
      'Multi-stage RO purifier featuring active copper infusion for everyday household hydration.',
    description:
      'Designed for families seeking modern RO water purification combined with controlled copper enrichment. Built with food-grade storage and easy-to-service filter cartridges.',
    price: null,
    offerPrice: null,
    images: ['/images/copper-purifier.jpg', '/images/ro-purifier.jpg'],
    featured: true,
    available: true,
    filtrationTechnology: 'RO + UV + Active Copper Cartridge',
    storageCapacity: 'Available in standard residential capacities',
    warrantyInfo: 'Supported with genuine spare parts and scheduled maintenance by M Treat RO Systems.',
    installationInfo: 'Complete installation and water quality check provided.',
    specifications: [
      { label: 'Purification Type', value: 'RO + Copper Enrichment' },
      { label: 'Application', value: 'Home & Kitchen' },
      { label: 'Mounting', value: 'Wall-Mount' },
      { label: 'Pricing', value: 'Enquire on WhatsApp for current model pricing' },
    ],
  },
  {
    id: 'prod-uv-purifier',
    slug: 'uv-drinking-water-purifier',
    name: 'UV Drinking Water Purifier',
    category: 'UV Water Purifiers',
    shortDescription:
      'Ultraviolet purification system tailored for low-TDS municipal water supplies.',
    description:
      'Uses UV disinfection alongside sediment and activated carbon pre-filtration to address dust, dirt, rust, bacteria, and viruses without altering natural mineral levels in low-TDS water.',
    price: null,
    offerPrice: null,
    images: ['/images/uv-purifier.jpg'],
    featured: false,
    available: true,
    filtrationTechnology: 'Sediment + Carbon + UV Disinfection',
    storageCapacity: 'Online / Storage variants available',
    warrantyInfo: 'Standard warranty and UV lamp replacement support available.',
    installationInfo: 'Quick wall-mount installation for municipal water lines.',
    specifications: [
      { label: 'Purification Type', value: 'UV + Pre-Filtration' },
      { label: 'Recommended Source', value: 'Low-TDS Municipal Water' },
      { label: 'Mounting', value: 'Wall-Mount' },
    ],
  },
  {
    id: 'prod-uf-purifier',
    slug: 'uf-non-electric-water-purifier',
    name: 'UF Gravity / Inline Water Purifier',
    category: 'UF Water Purifiers',
    shortDescription:
      'Hollow-fiber ultrafiltration purifier suitable for areas with low-TDS water.',
    description:
      'Provides dependable physical filtration against sand, dust, dirt, and microbial contaminants using ultrafiltration membrane technology.',
    price: null,
    offerPrice: null,
    images: ['/images/hero-purifier.jpg'],
    featured: false,
    available: true,
    filtrationTechnology: 'Sediment + Activated Carbon + UF Membrane',
    storageCapacity: 'Available in compact countertop & wall-mount models',
    warrantyInfo: 'Genuine cartridge replacements stocked at M Treat RO Systems.',
    installationInfo: 'Simple installation with minimal plumbing requirements.',
    specifications: [
      { label: 'Purification Type', value: 'Ultrafiltration (UF)' },
      { label: 'Application', value: 'Home & Small Offices' },
    ],
  },
  {
    id: 'prod-water-dispenser',
    slug: 'hot-and-cold-water-dispenser',
    name: 'Hot & Cold Water Dispenser',
    category: 'Water Dispensers',
    shortDescription:
      'Convenient floor-standing and tabletop water dispensers for homes, offices, and clinics.',
    description:
      'Reliable hot, normal, and cold water dispensing units designed for clean, hygienic water access in workplaces, waiting areas, and residential spaces.',
    price: null,
    offerPrice: null,
    images: ['/images/water-dispenser.jpg'],
    featured: true,
    available: true,
    filtrationTechnology: 'Compatible with bottled or RO-connected supply',
    storageCapacity: 'Available in tabletop and floor-standing models',
    warrantyInfo: 'Service and spare support available through M Treat RO Systems.',
    installationInfo: 'Delivery, setup, and optional RO line integration available.',
    specifications: [
      { label: 'Dispensing Modes', value: 'Hot / Normal / Cold' },
      { label: 'Application', value: 'Homes, Offices, Clinics, Institutions' },
    ],
  },
  {
    id: 'prod-water-softener',
    slug: 'residential-water-softener-system',
    name: 'Residential & Utility Water Softener',
    category: 'Water Softeners',
    shortDescription:
      'Ion-exchange water softening solution to help protect plumbing, tiles, and appliances.',
    description:
      'Reduces hardness-causing minerals in borewell and hard water supplies, helping prevent scale buildup in geysers, washing machines, bathroom fittings, and pipelines.',
    price: null,
    offerPrice: null,
    images: ['/images/water-softener.jpg', '/images/ro-purifier.jpg'],
    featured: false,
    available: true,
    filtrationTechnology: 'Ion-Exchange Resin Softening',
    storageCapacity: 'Sized to household or utility flow requirements',
    warrantyInfo: 'Supported with resin maintenance and salt regeneration guidance.',
    installationInfo: 'Site assessment and plumbing integration by M Treat RO technicians.',
    specifications: [
      { label: 'Treatment Type', value: 'Water Softening' },
      { label: 'Application', value: 'Whole-Home / Bathroom / Appliance Protection' },
    ],
  },
  {
    id: 'prod-filter-kit',
    slug: 'ro-filter-cartridge-and-membrane-kit',
    name: 'RO Filter Cartridge & Membrane Kit',
    category: 'Filters and Accessories',
    shortDescription:
      'Replacement sediment, pre-carbon, post-carbon, and RO membrane cartridges.',
    description:
      'Genuine replacement filter cartridges and accessories to keep your domestic or commercial water purifier performing consistently.',
    price: null,
    offerPrice: null,
    images: ['/images/filters-accessories.jpg'],
    featured: false,
    available: true,
    filtrationTechnology: 'Sediment, Carbon Block, RO Membrane, Inline Filters',
    storageCapacity: 'Compatible with standard domestic RO housings',
    warrantyInfo: 'Tested replacement consumables supplied by M Treat RO Systems.',
    installationInfo: 'Technician replacement service available across Edappadi and nearby areas.',
    specifications: [
      { label: 'Components', value: 'Sediment, Carbon, Membrane & Spares' },
      { label: 'Compatibility', value: 'Standard Domestic & Commercial RO Units' },
    ],
  },
];

export const SEED_SERVICES: ServiceItem[] = [
  {
    id: 'srv-installation',
    slug: 'ro-installation',
    title: 'RO Installation',
    description:
      'Professional installation for domestic and commercial RO water purifiers, ensuring proper inlet pressure, clean plumbing connections, and TDS verification.',
    benefits: [
      'Clean wall-mount or countertop setup',
      'Inlet water pressure and connection check',
      'TDS check and initial system flushing',
    ],
    image: '/images/service-installation.svg',
    sortOrder: 1,
  },
  {
    id: 'srv-repair',
    slug: 'ro-repair',
    title: 'RO Repair',
    description:
      'Prompt diagnostic and repair service for water purifiers experiencing low flow, leakage, unusual noise, pump issues, or electrical faults.',
    benefits: [
      'Accurate fault diagnosis by trained technicians',
      'Genuine spare parts replacement when required',
      'Post-repair water flow and quality check',
    ],
    image: '/images/service-repair.svg',
    sortOrder: 2,
  },
  {
    id: 'srv-filter-replacement',
    slug: 'filter-replacement',
    title: 'Filter Replacement',
    description:
      'Timely replacement of sediment filters, activated carbon cartridges, post-carbon filters, UV lamps, and RO membranes to maintain safe drinking water.',
    benefits: [
      'Restores water taste and output flow',
      'Protects the RO membrane from premature fouling',
      'Complete housing sanitization during cartridge change',
    ],
    image: '/images/service-filter.svg',
    sortOrder: 3,
  },
  {
    id: 'srv-maintenance',
    slug: 'water-purifier-maintenance',
    title: 'Water Purifier Maintenance',
    description:
      'Preventive periodic servicing including storage tank cleaning, membrane inspection, pipe sanitization, and TDS calibration.',
    benefits: [
      'Hygienic tank and internal line cleaning',
      'Early detection of wear on pumps and valves',
      'Consistent purification performance year-round',
    ],
    image: '/images/service-maintenance.svg',
    sortOrder: 4,
  },
  {
    id: 'srv-softener-installation',
    slug: 'water-softener-installation',
    title: 'Water Softener Installation',
    description:
      'Site inspection and installation of residential and utility water softeners to help protect bathroom fittings, pipelines, and appliances from hard water.',
    benefits: [
      'Tailored sizing based on water hardness and usage',
      'Clean bypass and plumbing integration',
      'Clear guidance on regeneration and upkeep',
    ],
    image: '/images/service-softener.svg',
    sortOrder: 5,
  },
  {
    id: 'srv-amc',
    slug: 'annual-maintenance-contract',
    title: 'Annual Maintenance Contract',
    description:
      'Scheduled annual care plans for homes, offices, and commercial establishments to keep your water purification systems running without interruption.',
    benefits: [
      'Planned periodic preventive service visits',
      'Priority technician support for breakdowns',
      'Predictable upkeep for domestic and commercial units',
    ],
    image: '/images/service-amc.svg',
    sortOrder: 6,
  },
];

/**
 * Editable placeholder testimonials.
 * Per requirements, no customer names or reviews are fabricated.
 */
export const SEED_TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-placeholder-1',
    customerName: 'Verified Customer Review (Editable Placeholder)',
    location: 'Edappadi, Salem',
    rating: 5,
    comment:
      'Customer review placeholder. Verified customer feedback can be added and published here directly from the M Treat RO Admin Dashboard.',
    isPlaceholder: true,
  },
  {
    id: 'test-placeholder-2',
    customerName: 'Verified Customer Review (Editable Placeholder)',
    location: 'Salem District',
    rating: 5,
    comment:
      'Customer review placeholder. Use the Admin Dashboard (/admin) to replace this slot with genuine customer feedback on installation or service.',
    isPlaceholder: true,
  },
  {
    id: 'test-placeholder-3',
    customerName: 'Verified Customer Review (Editable Placeholder)',
    location: 'Tamil Nadu',
    rating: 5,
    comment:
      'Customer review placeholder. Genuine reviews from M Treat RO Systems customers will appear here once updated by the administrator.',
    isPlaceholder: true,
  },
];

export const WATER_CONTAMINANTS = [
  {
    name: 'Sand',
    description: 'Coarse mineral particles that cause cloudiness and settle in storage vessels.',
  },
  {
    name: 'Dust',
    description: 'Fine airborne and environmental particulates entering open tanks and supply lines.',
  },
  {
    name: 'Dirt',
    description: 'Suspended soil and organic matter affecting water clarity, taste, and odor.',
  },
  {
    name: 'Rust',
    description: 'Iron oxide flakes from aging pipelines that discolor water and stain fixtures.',
  },
  {
    name: 'Viruses',
    description: 'Microscopic pathogens that require fine membrane or UV barriers for safe drinking.',
  },
  {
    name: 'Bacteria',
    description: 'Waterborne microorganisms addressed through multi-stage RO, UV, and UF purification.',
  },
];

export const SEED_ADVERTISEMENTS: Advertisement[] = [
  {
    id: 'ad-1',
    title: 'PURE WATER. BETTER LIVING.',
    subtitle: 'Modern RO water purification designed for clean, safe everyday drinking water in your kitchen.',
    campaignType: 'Premium Water Purifier Advertisement',
    ctaLabel: 'Explore Products',
    ctaLink: '/products?category=RO%20Water%20Purifiers',
    imageUrl: '/images/ads/ad-1-kitchen.jpg',
    sortOrder: 1,
    isEnabled: true,
  },
  {
    id: 'ad-2',
    title: 'EVERY DROP MATTERS.',
    subtitle: 'Crystal-clear drinking water built to address sand, dust, dirt, rust, bacteria, and viruses.',
    campaignType: 'Pure Drinking Water Campaign',
    ctaLabel: 'Explore Products',
    ctaLink: '/products',
    imageUrl: '/images/hero-purifier.jpg',
    sortOrder: 2,
    isEnabled: true,
  },
  {
    id: 'ad-3',
    title: 'ADVANCED RO + UV PURIFICATION.',
    subtitle: 'Multi-stage RO, UV, and UF systems paired with professional installation and care.',
    campaignType: 'Technical Purification Showcase',
    ctaLabel: 'Explore Products',
    ctaLink: '/products?category=UV%20Water%20Purifiers',
    imageUrl: '/images/ro-purifier.jpg',
    sortOrder: 3,
    isEnabled: true,
  },
  {
    id: 'ad-4',
    title: 'CLEAN WATER FOR YOUR FAMILY.',
    subtitle: 'Alkaline and Copper water purification solutions for everyday family hydration.',
    campaignType: 'Family Health & Clean Water Campaign',
    ctaLabel: 'Explore Products',
    ctaLink: '/products?category=Copper%20Water%20Purifiers',
    imageUrl: '/images/copper-purifier.jpg',
    sortOrder: 4,
    isEnabled: true,
  },
  {
    id: 'ad-5',
    title: 'SMART WATER PURIFICATION SOLUTIONS.',
    subtitle: 'Complete residential and commercial RO purifiers, water softeners, and dispensers.',
    campaignType: 'Water Purifier Product Showcase',
    ctaLabel: 'Explore Products',
    ctaLink: '/products',
    imageUrl: '/images/water-softener.jpg',
    sortOrder: 5,
    isEnabled: true,
  },
];
