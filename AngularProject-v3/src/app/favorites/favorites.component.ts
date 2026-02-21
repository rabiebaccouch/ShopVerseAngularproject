import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { FavoritesService } from '../core/services/favorites.service';
import { ProductService } from '../core/services/product.service';
import { Product } from '../shared/models/product';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './favorites.component.html',
})
export class FavoritesComponent {
  private favService = inject(FavoritesService);
  private productService = inject(ProductService);

  get favoriteProducts(): Product[] {
    const ids = this.favService.getAll();
    let products: Product[] = [];
    this.productService.getAll().subscribe(p => products = p).unsubscribe();
    return products.filter(p => ids.includes(p.id));
  }

  removeFavorite(id: string): void { this.favService.remove(id); }
  get count(): number { return this.favService.count(); }

  getDiscount(product: Product): number | null {
    const pp = product.previousPrice;
    const p = product.price;
    if (!pp || pp <= p) return null;
    return Math.round((1 - p / pp) * 100);
  }
}