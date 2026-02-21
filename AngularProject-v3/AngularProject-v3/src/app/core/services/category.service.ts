import { Injectable, signal } from '@angular/core';
import { Category } from '../../shared/models/category';

const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Electronics', description: 'Gadgets, devices & tech accessories', icon: '💻' },
  { id: '2', name: 'Clothing', description: 'Fashion, apparel & accessories', icon: '👕' },
  { id: '3', name: 'Jewelry', description: 'Fine jewelry & accessories', icon: '💎' },
  { id: '4', name: 'Home & Garden', description: 'Furniture, décor & garden supplies', icon: '🏡' },
];

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly KEY = 'shopverse_categories';
  private categoriesSignal = signal<Category[]>(this.load());

  categories = this.categoriesSignal.asReadonly();

  private load(): Category[] {
    const raw = localStorage.getItem(this.KEY);
    if (!raw) {
      localStorage.setItem(this.KEY, JSON.stringify(DEFAULT_CATEGORIES));
      return DEFAULT_CATEGORIES;
    }
    return JSON.parse(raw);
  }

  private save(cats: Category[]): void {
    localStorage.setItem(this.KEY, JSON.stringify(cats));
    this.categoriesSignal.set([...cats]);
  }

  getAll(): Category[] { return this.categoriesSignal(); }
  getById(id: string): Category | undefined { return this.categoriesSignal().find(c => c.id === id); }

  create(cat: Omit<Category, 'id'>): Category {
    const newCat = { ...cat, id: Date.now().toString() };
    this.save([...this.categoriesSignal(), newCat]);
    return newCat;
  }

  update(id: string, data: Partial<Omit<Category, 'id'>>): Category | null {
    const cats = this.categoriesSignal();
    const idx = cats.findIndex(c => c.id === id);
    if (idx === -1) return null;
    const updated = [...cats];
    updated[idx] = { ...updated[idx], ...data };
    this.save(updated);
    return updated[idx];
  }

  delete(id: string): boolean {
    const cats = this.categoriesSignal();
    const filtered = cats.filter(c => c.id !== id);
    if (filtered.length === cats.length) return false;
    this.save(filtered);
    return true;
  }
}
