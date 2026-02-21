import { Injectable, signal } from '@angular/core';
import { Product } from '../../shared/models/product';
import { CategoryService } from './category.service';

const MOCK_PRODUCTS: Product[] = [
  // Electronics
  { id: '101', name: 'Pro Laptop X1 Ultra',
    description: 'High-performance ultrabook with 16GB RAM, Intel Core i7, 512GB SSD',
    urlImg: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=85',
    reviews: 214, price: 1299.99, previousPrice: 1499.99, categoryId: '1' },
  { id: '102', name: 'Wireless Noise-Cancelling Headphones',
    description: 'Premium 40-hour battery life, adaptive noise cancellation, Hi-Res audio certified',
    urlImg: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=85',
    reviews: 98, price: 249.99, previousPrice: 299.99, categoryId: '1' },
  { id: '105', name: 'Smart 4K OLED Monitor 27"',
    description: 'Ultra-wide color gamut, 144Hz refresh rate, USB-C 90W charging',
    urlImg: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=85',
    reviews: 156, price: 599.99, previousPrice: 749.99, categoryId: '1' },
  { id: '106', name: 'Mechanical Gaming Keyboard',
    description: 'Cherry MX switches, per-key RGB, aluminum frame, USB passthrough',
    urlImg: 'https://images.unsplash.com/photo-1601445638532-1d0de48b47ff?w=600&q=85',
    reviews: 87, price: 129.99, previousPrice: null, categoryId: '1' },
  { id: '107', name: 'Wireless Ergonomic Mouse',
    description: 'Bluetooth 5.0, 90-day battery life, 6 programmable buttons, quiet click',
    urlImg: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=85',
    reviews: 203, price: 79.99, previousPrice: 99.99, categoryId: '1' },
  { id: '108', name: 'USB-C Hub 10-in-1',
    description: '4K HDMI, SD card reader, 100W PD, Gigabit Ethernet, 3x USB 3.0',
    urlImg: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600&q=85',
    reviews: 312, price: 49.99, previousPrice: 69.99, categoryId: '1' },
  { id: '109', name: 'Portable SSD 1TB',
    description: 'NVMe speeds up to 1050 MB/s, USB-C, shock & water resistant',
    urlImg: 'https://images.unsplash.com/photo-1597138804456-e7dca7f59d54?w=600&q=85',
    reviews: 445, price: 89.99, previousPrice: 119.99, categoryId: '1' },
  { id: '121', name: 'Smartphone Pro Max 15',
    description: '6.7" Super AMOLED, 200MP camera, 5000mAh battery, 5G ready',
    urlImg: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=85',
    reviews: 892, price: 999.99, previousPrice: 1199.99, categoryId: '1' },
  { id: '122', name: 'True Wireless Earbuds',
    description: 'Active noise cancellation, 30hr total battery, IPX5 waterproof, spatial audio',
    urlImg: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=85',
    reviews: 567, price: 149.99, previousPrice: 199.99, categoryId: '1' },
  { id: '123', name: 'Smart Watch Series 9',
    description: 'Health tracking, GPS, AMOLED always-on display, 7-day battery life',
    urlImg: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=85',
    reviews: 743, price: 299.99, previousPrice: 379.99, categoryId: '1' },
  { id: '124', name: '4K Action Camera',
    description: 'Waterproof 10m, 4K/60fps, HyperSmooth stabilization, voice control',
    urlImg: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600&q=85',
    reviews: 328, price: 349.99, previousPrice: null, categoryId: '1' },
  { id: '125', name: 'Wireless Charging Pad',
    description: '15W fast charge, compatible with Qi devices, LED indicator, non-slip base',
    urlImg: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600&q=85',
    reviews: 214, price: 39.99, previousPrice: 59.99, categoryId: '1' },
  // Fashion
  { id: '103', name: 'Slim-Fit Premium Blazer',
    description: 'Italian wool blend, slim-fit cut, single button, notch lapel',
    urlImg: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=85',
    reviews: 45, price: 189.99, previousPrice: 220.00, categoryId: '2' },
  { id: '110', name: 'Classic Denim Jacket',
    description: 'Stone-washed 100% cotton, oversized fit, chest pockets',
    urlImg: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=600&q=85',
    reviews: 67, price: 79.99, previousPrice: null, categoryId: '2' },
  { id: '111', name: 'Essential White T-Shirt 3-Pack',
    description: 'Premium Pima cotton, crew neck, pre-shrunk, tagless',
    urlImg: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=85',
    reviews: 523, price: 34.99, previousPrice: 44.99, categoryId: '2' },
  { id: '112', name: "Women's Floral Summer Dress",
    description: 'Breathable chiffon fabric, adjustable straps, midi length',
    urlImg: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=85',
    reviews: 189, price: 54.99, previousPrice: 74.99, categoryId: '2' },
  { id: '113', name: "Women's Rain Jacket",
    description: 'Waterproof 3-layer shell, packable, reflective details',
    urlImg: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=85',
    reviews: 92, price: 99.99, previousPrice: 129.99, categoryId: '2' },
  { id: '126', name: "Men's Chino Pants",
    description: 'Stretch twill fabric, slim-tapered fit, 5-pocket styling, machine washable',
    urlImg: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=85',
    reviews: 156, price: 69.99, previousPrice: 89.99, categoryId: '2' },
  // Jewelry
  { id: '104', name: '18K Gold Pendant Necklace',
    description: 'Delicate 18K gold plated chain, minimalist teardrop pendant, hypoallergenic',
    urlImg: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&q=85',
    reviews: 76, price: 89.99, previousPrice: null, categoryId: '3' },
  { id: '114', name: 'Diamond Stud Earrings',
    description: '0.5 carat total weight, SI1 clarity, H color, 14K white gold setting',
    urlImg: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=85',
    reviews: 134, price: 349.99, previousPrice: 449.99, categoryId: '3' },
  { id: '115', name: 'Rose Gold Bangle Set',
    description: 'Set of 3, rose gold plated brass, adjustable, stackable design',
    urlImg: 'https://images.unsplash.com/photo-1573408301185-9519f94be0b4?w=600&q=85',
    reviews: 58, price: 49.99, previousPrice: 64.99, categoryId: '3' },
  { id: '116', name: 'Silver Chain Bracelet',
    description: '925 sterling silver, lobster clasp, 7.5 inch length, Italian craftsmanship',
    urlImg: 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=600&q=85',
    reviews: 203, price: 69.99, previousPrice: null, categoryId: '3' },
  // Home & Living
  { id: '117', name: 'Scented Soy Candle Set',
    description: '3-pack, lavender, vanilla & cedar, 40-hour burn time each, hand-poured',
    urlImg: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600&q=85',
    reviews: 287, price: 34.99, previousPrice: 44.99, categoryId: '4' },
  { id: '118', name: 'Bamboo Cutting Board Set',
    description: 'Set of 3 sizes, sustainably sourced bamboo, juice groove, easy-grip handle',
    urlImg: 'https://images.unsplash.com/photo-1584990347449-a2d4ef45c2b7?w=600&q=85',
    reviews: 412, price: 29.99, previousPrice: 39.99, categoryId: '4' },
  { id: '119', name: 'Smart LED Strip Lights 5m',
    description: 'WiFi controlled, 16 million colors, music sync, app & voice compatible',
    urlImg: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=600&q=85',
    reviews: 634, price: 24.99, previousPrice: null, categoryId: '4' },
  { id: '120', name: 'Ceramic Plant Pot Set',
    description: 'Set of 4 minimalist matte white pots with bamboo saucers, drainage holes',
    urlImg: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&q=85',
    reviews: 156, price: 42.99, previousPrice: 54.99, categoryId: '4' },
  { id: '127', name: 'French Press Coffee Maker',
    description: '1L borosilicate glass, stainless steel plunger, heat-resistant handle, double filter',
    urlImg: 'https://images.unsplash.com/photo-1545665225-b23b99e4d45e?w=600&q=85',
    reviews: 398, price: 44.99, previousPrice: 59.99, categoryId: '4' },
  { id: '128', name: 'Yoga Mat Premium',
    description: 'Non-slip natural rubber, 6mm thickness, alignment lines, carry strap included',
    urlImg: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&q=85',
    reviews: 521, price: 79.99, previousPrice: 99.99, categoryId: '4' },
];

@Injectable({ providedIn: 'root' })
export class AdminProductService {
  private readonly KEY = 'shopverse_admin_products';
  private productsSignal = signal<Product[]>(this.load());

  products = this.productsSignal.asReadonly();

  constructor(private categoryService: CategoryService) {}

  private load(): Product[] {
    const raw = localStorage.getItem(this.KEY);
    // First time only — seed with mock products
    if (!raw) {
      localStorage.setItem(this.KEY, JSON.stringify(MOCK_PRODUCTS));
      return MOCK_PRODUCTS;
    }
    // Return exactly what's saved — never overwrite admin changes
    try {
      return JSON.parse(raw);
    } catch {
      return MOCK_PRODUCTS;
    }
  }

  private save(products: Product[]): void {
    localStorage.setItem(this.KEY, JSON.stringify(products));
    this.productsSignal.set([...products]);
  }

  getAll(): Product[] {
    return this.productsSignal().map(p => ({
      ...p,
      category: p.categoryId ? this.categoryService.getById(p.categoryId) : undefined
    }));
  }

  getById(id: string): Product | undefined {
    return this.productsSignal().find(p => p.id === id);
  }

  create(product: Omit<Product, 'id'>): Product {
    const newProduct = { ...product, id: Date.now().toString() };
    this.save([...this.productsSignal(), newProduct]);
    return newProduct;
  }

  update(id: string, data: Partial<Omit<Product, 'id'>>): Product | null {
    const products = this.productsSignal();
    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) return null;
    const updated = { ...products[idx], ...data };
    const newProducts = [...products];
    newProducts[idx] = updated;
    this.save(newProducts);
    return updated;
  }

  delete(id: string): boolean {
    const products = this.productsSignal();
    const filtered = products.filter(p => p.id !== id);
    if (filtered.length === products.length) return false;
    this.save(filtered);
    return true;
  }

  resetToDefaults(): void {
    this.save(MOCK_PRODUCTS);
  }
}
