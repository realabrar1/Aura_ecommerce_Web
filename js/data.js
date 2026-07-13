// Mock database for the e-commerce application

const CATEGORIES_DATA = [
  { id: 'electronics', name: 'Electronics', count: 18, image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=600&q=80' },
  { id: 'fashion', name: 'Fashion', count: 24, image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80' },
  { id: 'furniture', name: 'Furniture', count: 12, image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=600&q=80' },
  { id: 'gaming', name: 'Gaming', count: 15, image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80' },
  { id: 'beauty', name: 'Beauty', count: 20, image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80' },
  { id: 'sports', name: 'Sports', count: 14, image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=600&q=80' },
  { id: 'accessories', name: 'Accessories', count: 32, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80' },
  { id: 'home', name: 'Home', count: 9, image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80' }
];

const PRODUCTS_DATA = [
  {
    id: 1,
    name: 'Aura Studio Wireless',
    brand: 'Aura Audio',
    category: 'electronics',
    price: 249.00,
    originalPrice: 349.00,
    rating: 4.9,
    reviews: 2405,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    badge: 'Sale',
    discount: '28%',
    description: 'Experience absolute sensory clarity with our flagship Studio Wireless headphones. Precision-engineered materials meet studio-grade audio drivers.',
    specifications: {
      'Driver Size': '40 mm',
      'Battery Life': 'Up to 30 hours',
      'Connectivity': 'Bluetooth 5.2 / 3.5mm Jack',
      'Weight': '250g'
    }
  },
  {
    id: 2,
    name: 'Chrono Gold Minimalist',
    brand: 'Aura Horology',
    category: 'accessories',
    price: 189.00,
    originalPrice: 220.00,
    rating: 4.8,
    reviews: 184,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
    badge: 'Trending',
    discount: '14%',
    description: 'A timeless timepiece engineered for the modern aesthetic. Features a solid stainless steel gold plated body with genuine black leather straps.',
    specifications: {
      'Case Diameter': '40 mm',
      'Movement': 'Japanese Quartz',
      'Water Resistance': '5 ATM',
      'Strap Material': 'Italian Full-Grain Leather'
    }
  },
  {
    id: 3,
    name: 'Aura Swift Run',
    brand: 'Nike Inspiration',
    category: 'sports',
    price: 135.00,
    rating: 4.7,
    reviews: 512,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
    description: 'Dynamic lightweight running shoe designed for responsive energy return. Breathable knit upper combined with high-grade traction outsoles.',
    specifications: {
      'Cushioning': 'Responsive foam',
      'Upper': 'Flyknit mesh',
      'Drop': '8 mm',
      'Arch Support': 'Neutral'
    }
  },
  {
    id: 4,
    name: 'Ergonomic Desk Chair',
    brand: 'Aura Office',
    category: 'furniture',
    price: 399.00,
    originalPrice: 499.00,
    rating: 4.9,
    reviews: 84,
    image: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=600&q=80',
    badge: 'Popular',
    discount: '20%',
    description: 'Fully adjustable premium desk chair. Perfect lumbar configuration to maintain comfortable ergonomics during long work sessions.',
    specifications: {
      'Material': 'Breathable Mesh & Aluminum',
      'Adjustable Armrests': '4D Adjustability',
      'Max Capacity': '136 kg (300 lbs)',
      'Gas Lift Class': 'Class 4'
    }
  },
  {
    id: 5,
    name: 'Mechanical Tactile Keyboard',
    brand: 'Aura Keys',
    category: 'gaming',
    price: 159.00,
    rating: 4.8,
    reviews: 340,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
    description: 'Compact 75% mechanical keyboard featuring hot-swappable switches, double-shot PBT keycaps, and customizable white backlighting.',
    specifications: {
      'Layout': '75% ANSI',
      'Switches': 'Aura Tactile Brown',
      'Hot-Swappable': 'Yes, 3/5-pin',
      'Battery Capacity': '4000 mAh'
    }
  },
  {
    id: 6,
    name: 'Organic Cotton Hoodie',
    brand: 'Aura Wear',
    category: 'fashion',
    price: 79.00,
    rating: 4.6,
    reviews: 209,
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=80',
    badge: 'New',
    description: 'Heavyweight organic cotton loopback hoodie. Preshrunk with a relaxed, dropped-shoulder fit, finished with flatlock stitch details.',
    specifications: {
      'Fabric': '100% Organic Cotton',
      'Weight': '450 GSM',
      'Origin': 'Made in Portugal',
      'Fit': 'Relaxed Unisex'
    }
  },
  {
    id: 7,
    name: 'Full-Grain Leather Wallet',
    brand: 'Aura Leather',
    category: 'accessories',
    price: 65.00,
    originalPrice: 85.00,
    rating: 4.7,
    reviews: 1205,
    image: 'https://images.unsplash.com/photo-1627124089670-1422d5639f59?auto=format&fit=crop&w=600&q=80',
    badge: 'Sale',
    discount: '23%',
    description: 'A bifold wallet hand-stitched from vegetable-tanned full-grain leather. Compact pocket profile featuring RFID protection.',
    specifications: {
      'Card Slots': '6 slots',
      'Bill Compartments': '1 large compartment',
      'Dimensions': '11 x 8.5 x 1.5 cm',
      'RFID Protection': 'Yes'
    }
  },
  {
    id: 8,
    name: 'Travel Leather Backpack',
    brand: 'Aura Leather',
    category: 'home',
    price: 199.00,
    rating: 4.9,
    reviews: 428,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
    badge: 'Top Rated',
    description: 'Premium everyday travel bag with structured layouts. Features a dedicated laptop sleeve and weather-resistant leather closures.',
    specifications: {
      'Capacity': '22 Liters',
      'Laptop Sleeve': 'Up to 16" MacBook Pro',
      'Material': 'Water-Repellent Canvas & Leather',
      'Zippers': 'YKK Aquaguard'
    }
  }
];
