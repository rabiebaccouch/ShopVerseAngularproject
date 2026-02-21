import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface ApiProduct {
  id: number; name: string; description: string; urlImg: string;
  price: number; previousPrice: number | null; reviews: number;
  isActive: boolean; categoryId: number; categoryName: string; categoryIcon: string;
}
export interface ApiCategory { id: number; name: string; description: string; icon: string; }
export interface ApiOrderItem { id: number; productId: number; productName: string; productImg: string; quantity: number; price: number; }
export interface ApiOrder { id: number; userId: number; userName: string; userEmail: string; status: string; total: number; createdAt: string; updatedAt: string; items: ApiOrderItem[]; }
export interface ApiUser { id: number; name: string; email: string; role: string; phone?: string; countryCode?: string; countryFlag?: string; status: string; createdAt: string; }
export interface AuthResponse { id: number; name: string; email: string; role: string; phone?: string; countryCode?: string; countryFlag?: string; status: string; token: string; }
export interface DashboardStats { totalProducts: number; totalUsers: number; totalOrders: number; pendingOrders: number; proceedingOrders: number; deliveredOrders: number; totalRevenue: number; avgOrderValue: number; productsByCategory: { category: string; count: number; revenue: number }[]; }
export interface PaginatedResponse<T> { data: T[]; total: number; page: number; pageSize: number; }
export interface ProductFilters { search?: string; categoryId?: number; minPrice?: number; maxPrice?: number; sortBy?: string; page?: number; pageSize?: number; }

@Injectable({ providedIn: 'root' })
export class BackendApiService {
  private http = inject(HttpClient);
  private readonly BASE_URL = 'http://localhost:5050/api';
  private readonly TOKEN_KEY = 'shopverse_jwt';

  private get token(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private get headers(): HttpHeaders {
    const token = this.token;
    return token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : new HttpHeaders();
  }

  // ── Auth ──────────────────────────────────────────────────────────────────
  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.BASE_URL}/auth/login`, { email, password }).pipe(catchError(this.handleError));
  }

  register(data: { name: string; email: string; password: string; phone?: string; countryCode?: string; countryFlag?: string; }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.BASE_URL}/auth/register`, data).pipe(catchError(this.handleError));
  }

  // ── Products ──────────────────────────────────────────────────────────────
  getProducts(filters?: ProductFilters): Observable<PaginatedResponse<ApiProduct>> {
    let params = new HttpParams();
    if (filters?.search)     params = params.set('search', filters.search);
    if (filters?.categoryId) params = params.set('categoryId', filters.categoryId.toString());
    if (filters?.minPrice)   params = params.set('minPrice', filters.minPrice.toString());
    if (filters?.maxPrice)   params = params.set('maxPrice', filters.maxPrice.toString());
    if (filters?.sortBy)     params = params.set('sortBy', filters.sortBy);
    if (filters?.page)       params = params.set('page', filters.page.toString());
    if (filters?.pageSize)   params = params.set('pageSize', (filters.pageSize ?? 50).toString());
    return this.http.get<PaginatedResponse<ApiProduct>>(`${this.BASE_URL}/products`, { params }).pipe(catchError(this.handleError));
  }

  getProduct(id: number): Observable<ApiProduct> {
    return this.http.get<ApiProduct>(`${this.BASE_URL}/products/${id}`).pipe(catchError(this.handleError));
  }

  createProduct(data: { name: string; description: string; urlImg: string; price: number; previousPrice?: number; reviews: number; categoryId: number; }): Observable<ApiProduct> {
    return this.http.post<ApiProduct>(`${this.BASE_URL}/products`, data, { headers: this.headers }).pipe(catchError(this.handleError));
  }

  updateProduct(id: number, data: { name: string; description: string; urlImg: string; price: number; previousPrice?: number; reviews: number; categoryId: number; isActive: boolean; }): Observable<ApiProduct> {
    return this.http.put<ApiProduct>(`${this.BASE_URL}/products/${id}`, data, { headers: this.headers }).pipe(catchError(this.handleError));
  }

  deleteProduct(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.BASE_URL}/products/${id}`, { headers: this.headers }).pipe(catchError(this.handleError));
  }

  // ── Categories ────────────────────────────────────────────────────────────
  getCategories(): Observable<ApiCategory[]> {
    return this.http.get<ApiCategory[]>(`${this.BASE_URL}/categories`).pipe(catchError(this.handleError));
  }

  // ── Orders ────────────────────────────────────────────────────────────────
  getOrders(): Observable<ApiOrder[]> {
    return this.http.get<ApiOrder[]>(`${this.BASE_URL}/orders`, { headers: this.headers }).pipe(catchError(this.handleError));
  }

  getOrder(id: number): Observable<ApiOrder> {
    return this.http.get<ApiOrder>(`${this.BASE_URL}/orders/${id}`, { headers: this.headers }).pipe(catchError(this.handleError));
  }

  createOrder(items: { productId: number; quantity: number; price: number }[]): Observable<ApiOrder> {
    return this.http.post<ApiOrder>(`${this.BASE_URL}/orders`, { items }, { headers: this.headers }).pipe(catchError(this.handleError));
  }

  updateOrderStatus(id: number, status: string): Observable<ApiOrder> {
    return this.http.patch<ApiOrder>(`${this.BASE_URL}/orders/${id}/status`, { status }, { headers: this.headers }).pipe(catchError(this.handleError));
  }

  deleteOrder(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.BASE_URL}/orders/${id}`, { headers: this.headers }).pipe(catchError(this.handleError));
  }

  // ── Users ─────────────────────────────────────────────────────────────────
  getUsers(): Observable<ApiUser[]> {
    return this.http.get<ApiUser[]>(`${this.BASE_URL}/users`, { headers: this.headers }).pipe(catchError(this.handleError));
  }

  updateUserStatus(id: number, status: string): Observable<ApiUser> {
    return this.http.patch<ApiUser>(`${this.BASE_URL}/users/${id}/status`, { status }, { headers: this.headers }).pipe(catchError(this.handleError));
  }

  deleteUser(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.BASE_URL}/users/${id}`, { headers: this.headers }).pipe(catchError(this.handleError));
  }

  // ── Dashboard ─────────────────────────────────────────────────────────────
  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.BASE_URL}/dashboard/stats`, { headers: this.headers }).pipe(catchError(this.handleError));
  }

  private handleError(error: any): Observable<never> {
    const msg = error?.error?.message ?? error?.message ?? 'Unknown API error';
    console.error('[BackendApiService]', error.status, msg);
    return throwError(() => new Error(msg));
  }
}
