import { Component, inject, input } from '@angular/core';
import { ProductService } from '../core/services/product.service';
import { FavoritesService } from '../core/services/favorites.service';
import { ToastService } from '../core/services/toast.service';
import { CartService } from '../core/services/cart.service';
import { Product } from '../shared/models/product';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { Observable } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-product',
  imports: [CurrencyPipe, RouterLink, AsyncPipe],
  templateUrl: './product.component.html',
})
export class ProductComponent {
  private productService = inject(ProductService);
  private favoritesService = inject(FavoritesService);
  private toastService = inject(ToastService);
  private cartService = inject(CartService);
  id = input.required<string>();

  get product$(): Observable<Product | undefined> {
    return this.productService.getById(this.id());
  }

  isFavorite(productId: string): boolean { return this.favoritesService.isFavorite(productId); }
  toggleFavorite(productId: string): void { this.favoritesService.toggle(productId); }

  addToCart(product: Product): void {
    const wasInCart = this.cartService.cartItems().some(p => p.product.id === product.id);
    this.cartService.addToCart(product);
    this.toastService.success(
      wasInCart ? `${product.name} quantity updated in cart!` : `${product.name} added to cart!`,
      '🛒'
    );
  }
}
