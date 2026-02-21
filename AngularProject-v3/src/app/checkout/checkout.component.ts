import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CartProduct } from '../shared/models/cart-product';
import { OrderService } from '../core/services/order.service';
import { AuthService } from '../core/services/auth.service';
import { ToastService } from '../core/services/toast.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, ReactiveFormsModule],
  templateUrl: './checkout.component.html',
})
export class CheckoutComponent implements OnInit {
  private fb: FormBuilder = inject(FormBuilder);
  private router = inject(Router);
  private orderService = inject(OrderService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);

  cartProducts: CartProduct[] = [];
  total = 0;
  step = 1;
  submitting = false;

  shippingForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    address: ['', Validators.required],
    city: ['', Validators.required],
    zip: ['', Validators.required],
  });

  paymentForm = this.fb.group({
    cardName: ['', Validators.required],
    cardNumber: ['', [Validators.required, Validators.minLength(16)]],
    expiry: ['', Validators.required],
    cvv: ['', [Validators.required, Validators.minLength(3)]],
  });

  ngOnInit(): void {
    this.cartProducts = JSON.parse(localStorage.getItem('cart-products') || '[]');
    this.total = this.cartProducts.reduce((acc, p) => acc + p.product.price * p.quantity, 0);
    if (this.cartProducts.length === 0) this.router.navigate(['/cart']);
  }

  nextStep(): void { if (this.step < 3) this.step++; }
  prevStep(): void { if (this.step > 1) this.step--; }

  placeOrder(): void {
    this.submitting = true;
    setTimeout(() => {
      const user = this.authService.currentUser();
      // Save order to OrderService (admin dashboard)
      this.orderService.addOrder({
        userId: user?.id ?? 'guest',
        userName: user?.name ?? (this.shippingForm.value.firstName + ' ' + this.shippingForm.value.lastName),
        userEmail: user?.email ?? this.shippingForm.value.email ?? '',
        items: this.cartProducts.map(cp => ({
          productId: cp.product.id,
          productName: cp.product.name,
          productImg: cp.product.urlImg,
          quantity: cp.quantity,
          price: cp.product.price,
        })),
        total: this.total,
        status: 'pending',
      });
      this.toastService.success('Order placed successfully! 🎉', '✓');
      localStorage.removeItem('cart-products');
      this.router.navigate(['/PaymentSuccess']);
    }, 1500);
  }
}
