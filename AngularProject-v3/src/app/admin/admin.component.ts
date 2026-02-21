import { Component, inject, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AdminProductService } from '../core/services/admin-product.service';
import { CategoryService } from '../core/services/category.service';
import { AuthService } from '../core/services/auth.service';
import { FavoritesService } from '../core/services/favorites.service';
import { OrderService } from '../core/services/order.service';
import { Product } from '../shared/models/product';
import { Order, OrderStatus } from '../shared/models/order';
import { User, COUNTRY_CODES } from '../shared/models/user';

type Tab = 'dashboard' | 'products' | 'orders' | 'categories' | 'users';
type ChartFilter = 'all' | '1' | '2' | '3' | '4';
type TimeFilter = 'all' | 'daily' | 'weekly' | 'monthly';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './admin.component.html',
})
export class AdminComponent implements OnInit {
  adminProductService = inject(AdminProductService);
  categoryService = inject(CategoryService);
  authService = inject(AuthService);
  favoritesService = inject(FavoritesService);
  orderService = inject(OrderService);
  private fb: FormBuilder = inject(FormBuilder);

  activeTab = signal<Tab>('dashboard');
  showModal = signal(false);
  editingId = signal<string | null>(null);
  deleteConfirmId = signal<string | null>(null);
  successMsg = signal('');

  categoryFilter = signal<ChartFilter>('all');
  timeFilter = signal<TimeFilter>('all');
  activeChartType = signal<'bar' | 'line' | 'donut'>('bar');

  orderStatusFilter = signal<OrderStatus | 'all'>('all');
  productSearch = signal('');

  showCategoryModal = signal(false);
  editingCategoryId = signal<string | null>(null);
  deleteCategoryConfirmId = signal<string | null>(null);

  // User management
  viewingUser = signal<User | null>(null);
  editingUserId = signal<string | null>(null);
  deleteUserConfirmId = signal<string | null>(null);
  showUserModal = signal(false);
  countryCodes = COUNTRY_CODES;
  selectedUserCountry = COUNTRY_CODES[0];
  showUserCountryDropdown = signal(false);

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: ['', [Validators.required]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    previousPrice: [null as number | null],
    urlImg: ['', [Validators.required]],
    categoryId: ['', [Validators.required]],
  });

  categoryForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: ['', [Validators.required]],
    icon: ['📦', [Validators.required]],
  });

  userForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    role: ['user'],
  });

  // ========== GETTERS ==========
  
  get products() { return this.adminProductService.getAll(); }
  get filteredProductsList(): Product[] {
    const q = this.productSearch().toLowerCase().trim();
    if (!q) return this.products;
    return this.products.filter(p => p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q) || this.getCategoryName(p.categoryId).toLowerCase().includes(q));
  }
  get categories() { return this.categoryService.getAll(); }
  get users() { return this.authService.getAllUsers(); }
  get orders() { return this.orderService.getAll(); }
  get favoritesCount(): number { return this.favoritesService.count(); }
  get orderStats() { return this.orderService.getStats(); }

  get filteredOrders(): Order[] {
    const f = this.orderStatusFilter();
    if (f === 'all') return this.orderService.getAll();
    return this.orderService.getAll().filter(o => o.status === f);
  }

  get stats() {
    const s = this.orderStats;
    const avg = s.avgOrderValue ?? (this.orders.length > 0 ? this.orders.reduce((a, o) => a + o.total, 0) / this.orders.length : 0);
    return [
      { label: 'Total Products', value: this.products.length, icon: '📦', color: 'teal' },
      { label: 'Categories', value: this.categories.length, icon: '🏷️', color: 'gold' },
      { label: 'Total Orders', value: this.orders.length, icon: '🛒', color: 'teal' },
      { label: 'Revenue Delivered', value: '$' + s.revenue.toFixed(0), icon: '💰', color: 'gold' },
      { label: 'Avg Order Value', value: '$' + avg.toFixed(0), icon: '📊', color: 'teal' },
      { label: 'Registered Users', value: this.users.length, icon: '👥', color: 'gold' },
    ];
  }

  get filteredProducts(): Product[] {
    const cf = this.categoryFilter();
    const tf = this.timeFilter();
    let prods = this.products;
    if (cf !== 'all') prods = prods.filter(p => p.categoryId === cf);
    if (tf === 'daily') prods = prods.slice(0, Math.ceil(prods.length * 0.3));
    else if (tf === 'weekly') prods = prods.slice(0, Math.ceil(prods.length * 0.6));
    return prods;
  }

  get categoryChartData(): { name: string; count: number; color: string; pct: number }[] {
    const colors = ['#2dd4bf', '#fbbf24', '#f87171', '#a78bfa', '#34d399'];
    const prods = this.filteredProducts;
    const total = prods.length || 1;
    const cf = this.categoryFilter();
    const cats = cf !== 'all' ? this.categories.filter(c => c.id === cf) : this.categories;
    return cats.map((cat, i) => {
      const count = prods.filter(p => p.categoryId === cat.id).length;
      return { name: cat.name, count, color: colors[i % colors.length], pct: Math.round((count / total) * 100) };
    });
  }

  get maxCategoryCount(): number { return Math.max(...this.categoryChartData.map(c => c.count), 1); }
  get categoryChartStep(): number { return this.categoryChartData.length > 1 ? 280 / (this.categoryChartData.length - 1) : 280; }

  get priceRangeData(): { label: string; count: number; pct: number }[] {
    const ranges = [
      { label: '$0–$50', min: 0, max: 50 }, { label: '$50–$100', min: 50, max: 100 },
      { label: '$100–$200', min: 100, max: 200 }, { label: '$200–$500', min: 200, max: 500 },
      { label: '$500+', min: 500, max: Infinity },
    ];
    const prods = this.filteredProducts;
    const total = prods.length || 1;
    return ranges.map(r => {
      const count = prods.filter(p => p.price >= r.min && p.price < r.max).length;
      return { label: r.label, count, pct: Math.round((count / total) * 100) };
    });
  }

  get maxPriceRangeCount(): number { return Math.max(...this.priceRangeData.map(d => d.count), 1); }

  get revenueOverTime(): { label: string; value: number }[] {
    const tf = this.timeFilter();
    if (tf === 'daily') return ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d, i) => ({ label: d, value: 120 + i * 45 + (i % 2 === 0 ? 80 : 20) }));
    if (tf === 'weekly') return ['Wk 1','Wk 2','Wk 3','Wk 4'].map((w, i) => ({ label: w, value: 800 + i * 250 }));
    if (tf === 'monthly') return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => ({ label: m, value: 1200 + i * 180 }));
    return ['2021','2022','2023','2024'].map((y, i) => ({ label: y, value: 8000 + i * 4000 }));
  }

  get maxRevenueValue(): number { return Math.max(...this.revenueOverTime.map(d => d.value), 1); }
  get revenueChartStep(): number { return this.revenueOverTime.length > 1 ? 280 / (this.revenueOverTime.length - 1) : 280; }

  get donutTotalProducts(): number { return this.filteredProducts.length || 1; }

  get donutSegments(): { name: string; count: number; color: string; dash: number; offset: number }[] {
    const circumference = 2 * Math.PI * 40;
    const total = this.donutTotalProducts;
    let cumDash = 0;
    return this.categoryChartData.map(c => {
      const dash = (c.count / total) * circumference;
      const offset = circumference - cumDash;
      cumDash += dash;
      return { name: c.name, count: c.count, color: c.color, dash, offset };
    });
  }

  get topProducts(): Product[] { return [...this.filteredProducts].sort((a, b) => b.reviews - a.reviews).slice(0, 5); }

  get orderValueBuckets(): { label: string; count: number; color: string }[] {
    const buckets = [
      { label: '<$50',   min: 0,    max: 50,    color: '#2dd4bf' },
      { label: '$50–200', min: 50,   max: 200,   color: '#fbbf24' },
      { label: '$200–500', min: 200, max: 500,   color: '#a78bfa' },
      { label: '$500–1k', min: 500,  max: 1000,  color: '#f87171' },
      { label: '$1k+',   min: 1000,  max: Infinity, color: '#34d399' },
    ];
    const all = this.orders;
    return buckets.map(b => ({ label: b.label, count: all.filter(o => o.total >= b.min && o.total < b.max).length, color: b.color }));
  }

  get maxOrderBucketCount(): number { return Math.max(...this.orderValueBuckets.map(b => b.count), 1); }

  get orderStatusDonut(): { label: string; count: number; color: string; pct: number; dash: number; offset: number }[] {
    const total = this.orders.length || 1;
    const circumference = 2 * Math.PI * 40;
    const items = [
      { label: 'Delivered', count: this.orderStats.delivered, color: '#34d399' },
      { label: 'In Progress', count: this.orderStats.proceeding, color: '#fbbf24' },
      { label: 'Pending', count: this.orderStats.pending, color: '#94a3b8' },
    ];
    let cumDash = 0;
    return items.map(item => {
      const pct = Math.round((item.count / total) * 100);
      const dash = (item.count / total) * circumference;
      const offset = circumference - cumDash;
      cumDash += dash;
      return { ...item, pct, dash, offset };
    });
  }

  get trendLabel(): string {
    const data = this.revenueOverTime;
    if (data.length < 2) return 'flat';
    return data[data.length - 1].value >= data[data.length - 2].value ? '▲ Up' : '▼ Down';
  }

  // Chart path getters
  get categoryChartPath(): string {
    if (!this.categoryChartData.length) return '';
    const pts = this.categoryChartData;
    const mx = this.maxCategoryCount;
    const step = pts.length > 1 ? 280 / (pts.length - 1) : 280;
    return '10,' + (90 - (pts[0].count / mx) * 80) + ' ' + 
      pts.map((c, i) => (10 + i * step) + ',' + (90 - (c.count / mx) * 80)).join(' ') + 
      ' ' + (10 + (pts.length-1)*step) + ',90 10,90';
  }

  get categoryLinePath(): string {
    if (!this.categoryChartData.length) return '';
    const pts = this.categoryChartData;
    const mx = this.maxCategoryCount;
    const step = pts.length > 1 ? 280 / (pts.length - 1) : 280;
    return pts.map((c, i) => (10 + i * step) + ',' + (90 - (c.count / mx) * 80)).join(' ');
  }

  get revenueChartPath(): string {
    if (!this.revenueOverTime.length) return '';
    const rev = this.revenueOverTime;
    const mrv = this.maxRevenueValue;
    const rstep = rev.length > 1 ? 280 / (rev.length - 1) : 280;
    return '10,' + (90 - (rev[0].value / mrv) * 80) + ' ' + 
      rev.map((r, i) => (10 + i * rstep) + ',' + (90 - (r.value / mrv) * 80)).join(' ') + 
      ' ' + (10 + (rev.length-1)*rstep) + ',90 10,90';
  }

  get revenueLinePath(): string {
    if (!this.revenueOverTime.length) return '';
    const rev = this.revenueOverTime;
    const mrv = this.maxRevenueValue;
    const rstep = rev.length > 1 ? 280 / (rev.length - 1) : 280;
    return rev.map((r, i) => (10 + i * rstep) + ',' + (90 - (r.value / mrv) * 80)).join(' ');
  }

  // Form control getters
  get nameControl() { return this.form.get('name'); }
  get categoryControl() { return this.form.get('categoryId'); }
  get descriptionControl() { return this.form.get('description'); }
  get priceControl() { return this.form.get('price'); }
  get urlImgControl() { return this.form.get('urlImg'); }

  get catNameControl() { return this.categoryForm.get('name'); }
  get catDescControl() { return this.categoryForm.get('description'); }
  get catIconControl() { return this.categoryForm.get('icon'); }

  // Modal title getters
  get modalTitle(): string { return this.editingId() ? 'Edit Product' : 'New Product'; }
  get submitLabel(): string { return this.editingId() ? 'Save Changes' : 'Create Product'; }
  get categoryModalTitle(): string { return this.editingCategoryId() ? 'Edit Category' : 'New Category'; }
  get currentUserName(): string { return this.authService.currentUser()?.name ?? ''; }

  // ========== TAB METHODS ==========
  
  setTab(tab: Tab): void { this.activeTab.set(tab); }

  getActiveTabClass(tab: string): string { return this.activeTab() === tab ? 'text-white' : 'text-slate-400 hover:text-white'; }
  getActiveTabStyle(tab: string): string { return this.activeTab() === tab ? 'background: var(--teal-600);' : ''; }

  setCategoryFilter(val: string): void { 
    this.categoryFilter.set(val as ChartFilter); 
  }
  
  setTimeFilter(val: string): void { 
    this.timeFilter.set(val as TimeFilter); 
  }
  
  setChartType(t: 'bar' | 'line' | 'donut'): void { this.activeChartType.set(t); }

  isUserAdmin(role: string): boolean { return role === 'admin'; }

  // ========== PRODUCT METHODS ==========

  openCreate(): void {
    this.editingId.set(null);
    this.form.reset({ price: 0, previousPrice: null, categoryId: '', name: '', description: '', urlImg: '' });
    this.showModal.set(true);
  }

  openEdit(product: Product): void {
    this.editingId.set(product.id);
    this.form.patchValue({ name: product.name, description: product.description, price: product.price, previousPrice: product.previousPrice, urlImg: product.urlImg, categoryId: product.categoryId || '' });
    this.showModal.set(true);
  }

  closeModal(): void { this.showModal.set(false); this.editingId.set(null); }
  closeDeleteConfirm(): void { this.deleteConfirmId.set(null); }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const data = {
      name: this.form.value.name!, description: this.form.value.description!,
      price: Number(this.form.value.price), previousPrice: this.form.value.previousPrice ? Number(this.form.value.previousPrice) : null,
      urlImg: this.form.value.urlImg!, categoryId: this.form.value.categoryId!, reviews: 0,
    };
    if (this.editingId()) { this.adminProductService.update(this.editingId()!, data); this.flash('Product updated!'); }
    else { this.adminProductService.create(data); this.flash('Product created!'); }
    this.closeModal();
  }

  confirmDelete(id: string): void { this.deleteConfirmId.set(id); }
  
  doDelete(): void {
    if (this.deleteConfirmId()) { this.adminProductService.delete(this.deleteConfirmId()!); this.deleteConfirmId.set(null); this.flash('Product deleted.'); }
  }

  getCategoryName(categoryId?: string): string {
    if (!categoryId) return '—';
    return this.categoryService.getById(categoryId)?.name || '—';
  }

  getBarWidth(value: number, max: number): string { return `${Math.round((value / max) * 100)}%`; }

  // ========== ORDER METHODS ==========

  setOrderFilter(s: string): void { 
    this.orderStatusFilter.set(s as OrderStatus | 'all'); 
  }

  getOrderStatusStyle(status: OrderStatus): string {
    if (status === 'delivered') return 'background:rgba(52,211,153,0.15);color:#34d399;border:1px solid rgba(52,211,153,0.3);';
    if (status === 'proceeding') return 'background:rgba(251,191,36,0.15);color:#fbbf24;border:1px solid rgba(251,191,36,0.3);';
    return 'background:rgba(148,163,184,0.1);color:#94a3b8;border:1px solid rgba(148,163,184,0.2);';
  }

  getOrderStatusIcon(status: OrderStatus): string {
    if (status === 'delivered') return '✓';
    if (status === 'proceeding') return '⟳';
    return '○';
  }

  advanceOrderStatus(order: Order): void {
    const next: Record<OrderStatus, OrderStatus> = { pending: 'proceeding', proceeding: 'delivered', delivered: 'delivered' };
    this.orderService.updateStatus(order.id, next[order.status]);
    this.flash('Order ' + order.id + ' updated!');
  }

  // ========== CATEGORY METHODS ==========

  openCreateCategory(): void {
    this.editingCategoryId.set(null);
    this.categoryForm.reset({ name: '', description: '', icon: '📦' });
    this.showCategoryModal.set(true);
  }

  openEditCategory(cat: any): void {
    this.editingCategoryId.set(cat.id);
    this.categoryForm.patchValue({ name: cat.name, description: cat.description, icon: cat.icon });
    this.showCategoryModal.set(true);
  }

  closeCategoryModal(): void { this.showCategoryModal.set(false); this.editingCategoryId.set(null); }

  submitCategory(): void {
    if (this.categoryForm.invalid) { this.categoryForm.markAllAsTouched(); return; }
    const data = { name: this.categoryForm.value.name!, description: this.categoryForm.value.description!, icon: this.categoryForm.value.icon! };
    if (this.editingCategoryId()) { this.categoryService.update(this.editingCategoryId()!, data); this.flash('Category updated!'); }
    else { this.categoryService.create(data); this.flash('Category created!'); }
    this.closeCategoryModal();
  }

  confirmDeleteCategory(id: string): void { this.deleteCategoryConfirmId.set(id); }
  
  closeDeleteCategoryConfirm(): void { this.deleteCategoryConfirmId.set(null); }

  doDeleteCategory(): void {
    const id = this.deleteCategoryConfirmId();
    if (id) { this.categoryService.delete(id); this.deleteCategoryConfirmId.set(null); this.flash('Category deleted.'); }
  }

  getCategoryProductCount(catId: string): number {
    return this.products.filter(p => p.categoryId === catId).length;
  }

  // ========== USER METHODS ==========

  openViewUser(user: User): void { this.viewingUser.set(user); }
  
  closeViewUser(): void { this.viewingUser.set(null); }

  openEditUser(user: User): void {
    this.editingUserId.set(user.id);
    this.viewingUser.set(null);
    const country = this.countryCodes.find(c => c.code === user.countryCode) || this.countryCodes[0];
    this.selectedUserCountry = country;
    this.userForm.patchValue({ name: user.name, email: user.email, phone: user.phone || '', role: user.role });
    this.showUserModal.set(true);
  }

  closeUserModal(): void { this.showUserModal.set(false); this.editingUserId.set(null); }

  selectUserCountry(c: typeof COUNTRY_CODES[0]): void {
    this.selectedUserCountry = c;
    this.showUserCountryDropdown.set(false);
  }

  toggleUserCountryDropdown(): void {
    this.showUserCountryDropdown.update(val => !val);
  }

  submitUser(): void {
    if (this.userForm.invalid) { this.userForm.markAllAsTouched(); return; }
    const id = this.editingUserId();
    if (!id) return;
    this.authService.updateUser(id, {
      name: this.userForm.value.name!,
      email: this.userForm.value.email!,
      phone: this.userForm.value.phone || '',
      countryCode: this.selectedUserCountry.code,
      countryFlag: this.selectedUserCountry.flag,
      role: this.userForm.value.role as any,
    });
    this.flash('User updated!');
    this.closeUserModal();
  }

  confirmDeleteUser(id: string): void {
    this.viewingUser.set(null);
    this.deleteUserConfirmId.set(id);
  }
  
  closeDeleteUserConfirm(): void { this.deleteUserConfirmId.set(null); }

  doDeleteUser(): void {
    const id = this.deleteUserConfirmId();
    if (id) { this.authService.deleteUser(id); this.deleteUserConfirmId.set(null); this.flash('User deleted.'); }
  }

  toggleSuspendUser(user: User): void {
    this.authService.toggleSuspend(user.id);
    this.flash(user.status === 'suspended' ? 'User activated.' : 'User suspended.');
    this.viewingUser.set(null);
  }

  getUserStatusStyle(status?: string): string {
    if (status === 'suspended') return 'background:rgba(239,68,68,0.15);color:#f87171;border:1px solid rgba(239,68,68,0.3);';
    return 'background:rgba(52,211,153,0.15);color:#34d399;border:1px solid rgba(52,211,153,0.3);';
  }

  // ========== UTILITY METHODS ==========

  ngOnInit(): void {}

  private flash(msg: string): void {
    this.successMsg.set(msg);
    setTimeout(() => this.successMsg.set(''), 3000);
  }
}