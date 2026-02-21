import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Product } from '../../shared/models/product';

interface FakeApiProduct {
  id: number; title: string; price: number; description: string;
  category: string; image: string; rating: { rate: number; count: number; };
}

const CATEGORY_MAP: Record<string, string> = {
  "electronics": "1",
  "men's clothing": "2",
  "women's clothing": "2",
  "jewelery": "3",
};

@Injectable({ providedIn: 'root' })
export class ProductApiService {
  private http = inject(HttpClient);
  private readonly KEY = 'shopverse_admin_products';

  getProducts(): Observable<Product[]> {
    // Always use localStorage products (includes admin-managed ones)
    const stored = localStorage.getItem(this.KEY);
    if (stored) {
      try { return of(JSON.parse(stored)); } catch {}
    }
    return this.http.get<FakeApiProduct[]>('https://fakestoreapi.com/products').pipe(
      map(items => items.map(this.mapProduct)),
      catchError(() => of([]))
    );
  }

  getProduct(id: string): Observable<Product | undefined> {
    const stored = localStorage.getItem(this.KEY);
    if (stored) {
      try {
        const products: Product[] = JSON.parse(stored);
        const found = products.find(p => p.id === id);
        if (found) return of(found);
      } catch {}
    }
    return this.http.get<FakeApiProduct>(`https://fakestoreapi.com/products/${id}`).pipe(
      map(p => p ? this.mapProduct(p) : undefined),
      catchError(() => of(undefined))
    );
  }

  private mapProduct(p: FakeApiProduct): Product {
    return {
      id: p.id.toString(), name: p.title, description: p.description,
      urlImg: p.image, reviews: p.rating.count, price: p.price,
      previousPrice: null, categoryId: CATEGORY_MAP[p.category] || '1',
    };
  }
}
