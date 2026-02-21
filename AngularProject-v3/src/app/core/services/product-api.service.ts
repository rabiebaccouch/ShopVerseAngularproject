import { inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { Product } from '../../shared/models/product';
import { BackendApiService } from './backend-api.service';

@Injectable({ providedIn: 'root' })
export class ProductApiService {
  private api = inject(BackendApiService);
  private readonly KEY = 'shopverse_admin_products';

  /** Try real backend first, fall back to localStorage */
  getProducts(): Observable<Product[]> {
    return this.api.getProducts({ pageSize: 100 }).pipe(
      map(resp => resp.data.map(p => this.mapApiProduct(p))),
      tap(products => localStorage.setItem(this.KEY, JSON.stringify(products))),
      catchError(() => {
        console.warn('[ProductApiService] Backend unavailable — using localStorage.');
        const stored = localStorage.getItem(this.KEY);
        if (stored) { try { return of(JSON.parse(stored)); } catch {} }
        return of([]);
      })
    );
  }

  getProduct(id: string): Observable<Product | undefined> {
    return this.api.getProduct(Number(id)).pipe(
      map(p => this.mapApiProduct(p)),
      catchError(() => {
        const stored = localStorage.getItem(this.KEY);
        if (stored) {
          try {
            const products: Product[] = JSON.parse(stored);
            return of(products.find(p => p.id === id));
          } catch {}
        }
        return of(undefined);
      })
    );
  }

  private mapApiProduct(p: any): Product {
    return {
      id: p.id.toString(),
      name: p.name,
      description: p.description,
      urlImg: p.urlImg,
      price: p.price,
      previousPrice: p.previousPrice ?? null,
      reviews: p.reviews,
      categoryId: p.categoryId?.toString(),
    };
  }
}
