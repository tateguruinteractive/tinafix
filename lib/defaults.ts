import type { PublicSettings, ServiceItem } from './types';

export const DEFAULT_SETTINGS: PublicSettings = {
  businessName: 'Tinafix Electronics & Electricals',
  phone: '+263779506561',
  whatsapp: '+263779506561',
  address: 'S Garage near Bakers Inn, Masvingo, Zimbabwe',
  landmark: 'Near Bakers Inn, Masvingo. Look for Tinashe Chipenzi.',
  contactPerson: 'Tinashe Chipenzi',
  tagline: 'Repairs, solar and gadgets you can trust.',
  heroHeadline: 'Repairs, solar and gadgets you can trust.',
  heroSubheading:
    'Trusted electronics repair, solar installations, and inspected pre-owned devices in Masvingo. Free assessment, free collection, home service, and international repairs.',
  hours: 'Mon – Sat: 08:00 – 17:30 · Sun: By appointment',
  internationalNote:
    'Living abroad or sending a unit from outside Masvingo? You can ship your amplifier, inverter, control board, or personal electronics to our workshop. We provide a clear digital assessment, photo updates, and secure return dispatch.',
  warrantyNote: '',
  faq: [
    {
      question: 'Do you charge for diagnostics or quotations?',
      answer:
        'No. Every assessment and quotation is completely free, with no obligation to proceed.',
    },
    {
      question: 'How do free collection and delivery work in Masvingo?',
      answer:
        'When you book a repair or offer a device for sale, choose Free collection and share your address. We arrange collection and return delivery once your repair or purchase is complete.',
    },
    {
      question: 'Do you offer home visits for large appliances or solar setups?',
      answer:
        'Yes. For solar installations, air conditioners, inverters, and heavy home appliances, select Home service and our technician will visit your premises.',
    },
    {
      question: 'Can I send electronics from outside Zimbabwe for repair?',
      answer:
        'Yes. We regularly handle international repairs. Submit a repair request with Shipping from abroad selected and we will share packaging and courier guidance on WhatsApp.',
    },
    {
      question: 'How do I check my repair progress?',
      answer:
        'After submitting your request or dropping off a device, you receive a private tracking code. Enter it on the Track repair page anytime to see the current stage and approve or decline quotes.',
    },
  ],
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'tv-repairs',
    name: 'TV Repairs',
    slug: 'tv-repairs',
    category: 'Home Entertainment',
    description:
      'Diagnostic and component-level repair for LED, OLED, QLED, and Smart TVs including power supply boards, backlights, mainboards, and display faults.',
    pricingType: 'free_quote',
    fromPriceUsd: null,
    homeServiceAvailable: true,
    visible: true,
    sortOrder: 1,
  },
  {
    id: 'radio-stereo-repairs',
    name: 'Radio & Stereo Repairs',
    slug: 'radio-stereo-repairs',
    category: 'Audio Systems',
    description:
      'Careful restoration and fault repair for home hi-fi stereos, receivers, car radios, and soundbars with clean acoustic testing.',
    pricingType: 'free_quote',
    fromPriceUsd: null,
    homeServiceAvailable: false,
    visible: true,
    sortOrder: 2,
  },
  {
    id: 'amplifier-repairs',
    name: 'Amplifier Repairs',
    slug: 'amplifier-repairs',
    category: 'Audio Systems',
    description:
      'Output stage, power rail, distortion, and thermal protection repairs for home hi-fi, PA, studio, and vehicle amplifiers.',
    pricingType: 'free_quote',
    fromPriceUsd: null,
    homeServiceAvailable: false,
    visible: true,
    sortOrder: 3,
  },
  {
    id: 'inverter-repairs',
    name: 'Inverter Repairs',
    slug: 'inverter-repairs',
    category: 'Solar & Power',
    description:
      'Board-level diagnostics and repair for hybrid, off-grid, and sine-wave inverters including MOSFETs, MPPT controllers, and charging circuits.',
    pricingType: 'free_quote',
    fromPriceUsd: null,
    homeServiceAvailable: true,
    visible: true,
    sortOrder: 4,
  },
  {
    id: 'air-conditioner-repairs',
    name: 'Air Conditioner Repairs',
    slug: 'air-conditioner-repairs',
    category: 'Climate & Appliances',
    description:
      'Electrical fault finding, control PCB repairs, capacitor replacements, regassing coordination, and preventive servicing for split and portable AC units.',
    pricingType: 'free_quote',
    fromPriceUsd: null,
    homeServiceAvailable: true,
    visible: true,
    sortOrder: 5,
  },
  {
    id: 'home-appliance-repairs',
    name: 'Home Appliance Repairs',
    slug: 'home-appliance-repairs',
    category: 'Climate & Appliances',
    description:
      'Dependable electrical and control board repairs for microwaves, refrigerators, washing machines, kettles, and everyday domestic appliances.',
    pricingType: 'free_quote',
    fromPriceUsd: null,
    homeServiceAvailable: true,
    visible: true,
    sortOrder: 6,
  },
  {
    id: 'solar-installations',
    name: 'Solar Installations',
    slug: 'solar-installations',
    category: 'Solar & Power',
    description:
      'Clean, safe sizing and installation of solar panels, hybrid inverters, lithium or gel battery banks, surge protection, and changeover wiring.',
    pricingType: 'free_quote',
    fromPriceUsd: null,
    homeServiceAvailable: true,
    visible: true,
    sortOrder: 7,
  },
];

export const DEVICE_TYPE_OPTIONS = [
  'TV',
  'Radio / Stereo',
  'Amplifier',
  'Inverter',
  'Air Conditioner',
  'Home Appliance',
  'Solar System',
  'Laptop / Computer',
  'Phone / Tablet',
  'Other Electronics',
];

export const PRODUCT_CATEGORIES = [
  'TVs',
  'Audio & Amplifiers',
  'Solar & Inverters',
  'Home Appliances',
  'Phones & Tablets',
  'Laptops & Computing',
  'Accessories',
];

export const PRODUCT_CONDITIONS = [
  'Brand New',
  'Like New',
  'Good — Inspected',
  'Fair — Fully Working',
];

export const ADMIN_USERNAME_MAP: Record<string, string> = {
  admin0707: 'admin0707@example.com',
};
