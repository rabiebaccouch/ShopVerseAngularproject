import { Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { Product } from '../shared/models/product';
import { HomeProductComponent } from './components/home-product/home-product.component';
import { ProductService } from '../core/services/product.service';
import { FavoritesService } from '../core/services/favorites.service';
import { CartService } from '../core/services/cart.service';
import { CategoryService } from '../core/services/category.service';
import { ToastService } from '../core/services/toast.service';
import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { FormsModule } from '@angular/forms';

type SortOption = 'default' | 'price-asc' | 'price-desc' | 'alpha-asc' | 'alpha-desc';

@Component({
  standalone: true,
  selector: 'app-home',
  imports: [HomeProductComponent, AsyncPipe, CurrencyPipe, RouterLink, FormsModule],
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit, OnDestroy {
  productService = inject(ProductService);
  favoritesService = inject(FavoritesService);
  cartService = inject(CartService);
  categoryService = inject(CategoryService);
  toastService = inject(ToastService);

  productOffers$: Observable<Product[]>;
  private allProducts: Product[] = [];

  // Filter state
  searchQuery = signal('');
  selectedCategory = signal('');
  sortBy = signal<SortOption>('default');
  priceMin = signal<number | null>(null);
  priceMax = signal<number | null>(null);

  // Sidebar
  sidebarOpen = signal(true);
  toggleSidebar(): void { this.sidebarOpen.update(v => !v); }
  readonly sidebarStats = [
    { label: 'Orders today', value: '1,284', color: '#2dd4bf' },
    { label: 'Happy customers', value: '98.7%', color: '#fbbf24' },
    { label: 'Free shipping over', value: '$50', color: '#2dd4bf' },
  ];

  // Carousel
  activeSlide = signal(0);
  private slideCount = 0;
  private carouselInterval: ReturnType<typeof setInterval> | null = null;

  // Filtered products
  filteredProducts = signal<Product[]>([]);

  get categories() { return this.categoryService.getAll(); }

  constructor() {
    this.productOffers$ = this.productService.getOffers().pipe(
      tap((offers) => {
        if (offers?.length > 0) {
          this.slideCount = offers.length;
          this.startCarousel();
        }
      })
    );
  }

  ngOnInit(): void {
    this.productService.getAll().subscribe(products => {
      this.allProducts = products;
      this.applyFilters();
    });
  }

  onSearchChange(val: string): void { this.searchQuery.set(val); this.applyFilters(); }
  onCategoryChange(val: string): void { this.selectedCategory.set(val); this.applyFilters(); }
  onSortChange(val: SortOption): void { this.sortBy.set(val); this.applyFilters(); }
  onPriceMinChange(val: string): void { this.priceMin.set(val ? +val : null); this.applyFilters(); }
  onPriceMaxChange(val: string): void { this.priceMax.set(val ? +val : null); this.applyFilters(); }

  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedCategory.set('');
    this.sortBy.set('default');
    this.priceMin.set(null);
    this.priceMax.set(null);
    this.applyFilters();
  }

  get hasActiveFilters(): boolean {
    return !!this.searchQuery() || !!this.selectedCategory() ||
           this.sortBy() !== 'default' || this.priceMin() !== null || this.priceMax() !== null;
  }

  private applyFilters(): void {
    let result = [...this.allProducts];
    const q = this.searchQuery().toLowerCase().trim();
    if (q) result = result.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    if (this.selectedCategory()) result = result.filter(p => p.categoryId === this.selectedCategory());
    if (this.priceMin() !== null) result = result.filter(p => p.price >= this.priceMin()!);
    if (this.priceMax() !== null) result = result.filter(p => p.price <= this.priceMax()!);
    switch (this.sortBy()) {
      case 'price-asc': result.sort((a, b) => a.price - b.price); break;
      case 'price-desc': result.sort((a, b) => b.price - a.price); break;
      case 'alpha-asc': result.sort((a, b) => a.name.localeCompare(b.name)); break;
      case 'alpha-desc': result.sort((a, b) => b.name.localeCompare(a.name)); break;
    }
    this.filteredProducts.set(result);
  }

  toggleFavorite(productId: string, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.favoritesService.toggle(productId);
  }

  addToCart(product: Product, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const wasInCart = this.cartService.cartItems().some(p => p.product.id === product.id);
    this.cartService.addToCart(product);
    this.toastService.success(
      wasInCart ? `${product.name} quantity updated!` : `${product.name} added to cart!`,
      '🛒'
    );
  }

  isFavorite(productId: string): boolean { return this.favoritesService.isFavorite(productId); }
  get favCount(): number { return this.favoritesService.count(); }
  get cartCount(): number { return this.cartService.count(); }

  private startCarousel(): void {
    this.stopCarousel();
    this.carouselInterval = setInterval(() => {
      if (this.slideCount > 1) {
        this.activeSlide.update(s => (s + 1) % this.slideCount);
      }
    }, 3500);
  }

  private stopCarousel(): void {
    if (this.carouselInterval) { clearInterval(this.carouselInterval); this.carouselInterval = null; }
  }

  nextSlide(): void {
    if (this.slideCount > 1) this.activeSlide.update(s => (s + 1) % this.slideCount);
    this.startCarousel();
  }

  prevSlide(): void {
    if (this.slideCount > 1) this.activeSlide.update(s => (s - 1 + this.slideCount) % this.slideCount);
    this.startCarousel();
  }

  ngOnDestroy(): void { this.stopCarousel(); }
}
