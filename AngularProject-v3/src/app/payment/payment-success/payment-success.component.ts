import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { PurchaseService } from '../../core/services/purchase.service';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  standalone: true,
  selector: 'app-payment-success',
  imports: [RouterLink],
  templateUrl: './payment-success.component.html',
})
export class PaymentSuccessComponent implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly purchaseService = inject(PurchaseService);

  ngOnInit(): void {
    const cartProducts = this.cartService.cartItems();
    if (cartProducts.length === 0) return;

    const total = this.cartService.total();
    const products = cartProducts.map(({ quantity, product }) => ({ id: product.id, quantity }));

    this.cartService.clear();

    // Best-effort save — fails gracefully when no backend
    this.purchaseService.save({ total, products }).pipe(
      catchError(() => of(null))
    ).subscribe();
  }
}
