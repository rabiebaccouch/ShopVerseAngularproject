import { Injectable, inject } from '@angular/core';
import { Product } from '../../shared/models/product';
import { BehaviorSubject, Observable, map, of, tap } from 'rxjs';
import { ProductApiService } from './product-api.service';
import { AdminProductService } from './admin-product.service';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private productApiService = inject(ProductApiService);
  private adminProductService = inject(AdminProductService);

  // No persistent cache — always read fresh from AdminProductService
  // so admin changes (edit/delete) are immediately visible on home page
  productsCache: Product[] = [];
  private productsSubject = new BehaviorSubject<Product[]>([]);
  products$ = this.productsSubject.asObservable();

  getAll(): Observable<Product[]> {
    // Always read from AdminProductService (source of truth for localStorage)
    const products = this.adminProductService.getAll();
    this.productsCache = products;
    this.productsSubject.next(products);
    return of(products);
  }

  getOffers(): Observable<Product[]> {
    const numberOfOffers = 5;
    return this.getAll().pipe(
      map((products) => products.slice(0, numberOfOffers))
    );
  }

  getById(id: string): Observable<Product | undefined> {
    // First check AdminProductService directly
    const product = this.adminProductService.getById(id);
    if (product) return of(product);

    // Fallback to API
    return this.productApiService.getProduct(id);
  }
}
