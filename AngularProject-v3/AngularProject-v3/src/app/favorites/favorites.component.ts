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
    // Access the public productsCache via getAll (sync path if cached, else empty initially)
    let products: Product[] = [];
    this.productService.getAll().subscribe(p => products = p).unsubscribe();
    return products.filter(p => ids.includes(p.id));
  }

  isFavorite(id: string): boolean { return this.favService.isFavorite(id); }
  removeFavorite(id: string): void { this.favService.remove(id); }
  get count(): number { return this.favService.count(); }
}
