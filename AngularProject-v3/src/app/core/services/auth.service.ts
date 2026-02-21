import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { User, LoginDto, RegisterDto } from '../../shared/models/user';

const API = 'http://localhost:5050/api';
const TOKEN_KEY = 'shopverse_jwt';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly STORAGE_KEY = 'shopverse_user';
  private readonly USERS_KEY = 'shopverse_users';
  private http = inject(HttpClient);

  private currentUserSignal = signal<User | null>(this.loadFromStorage());
  currentUser = this.currentUserSignal.asReadonly();
  isLoggedIn = computed(() => this.currentUserSignal() !== null);
  isAdmin = computed(() => this.currentUserSignal()?.role === 'admin');

  constructor(private router: Router) {
    this.initDefaultUsers();
  }

  private initDefaultUsers(): void {
    const existing = this.getUsers();
    const demoUsers: (User & { password: string })[] = [
      { id: '1', name: 'Admin User', email: 'admin@shopverse.com', role: 'admin', password: 'admin123', createdAt: new Date().toISOString(), phone: '71234567', countryCode: '+216', countryFlag: '🇹🇳', status: 'active' },
      { id: '2', name: 'Rabie Baccouch', email: 'rabie@shopverse.com', role: 'user', password: 'user123', createdAt: new Date().toISOString(), phone: '98765432', countryCode: '+216', countryFlag: '🇹🇳', status: 'active' },
    ];
    const merged = [...demoUsers];
    for (const u of existing) {
      if (!merged.find(d => d.email === u.email)) merged.push(u);
    }
    localStorage.setItem(this.USERS_KEY, JSON.stringify(merged));
  }

  private getUsers(): (User & { password: string })[] {
    return JSON.parse(localStorage.getItem(this.USERS_KEY) || '[]');
  }

  private loadFromStorage(): User | null {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  /** Get the saved JWT token for backend API calls */
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  login(dto: LoginDto): { success: boolean; message: string } {
    // 1. Authenticate locally first (works even if backend is offline)
    const users = this.getUsers();
    const match = users.find(u => u.email === dto.email && u.password === dto.password);
    if (!match) return { success: false, message: 'Invalid email or password.' };
    if (match.status === 'suspended') return { success: false, message: 'This account has been suspended.' };

    const { password, ...user } = match;
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    this.currentUserSignal.set(user);

    // 2. Also call backend to get a real JWT token (fire-and-forget, won't block login)
    this.http.post<{ token: string }>(`${API}/auth/login`, dto)
      .subscribe({
        next: (res) => {
          // Save JWT token — backend-api.service will use this for all API calls
          localStorage.setItem(TOKEN_KEY, res.token);
          console.log('[AuthService] JWT token obtained from backend ✅');
        },
        error: () => {
          console.warn('[AuthService] Backend offline — JWT token not obtained. API calls will fail until backend is running.');
        }
      });

    return { success: true, message: 'Welcome back!' };
  }

  register(dto: RegisterDto): { success: boolean; message: string } {
    const users = this.getUsers();
    if (users.find(u => u.email === dto.email)) {
      return { success: false, message: 'An account with this email already exists.' };
    }
    const newUser: User & { password: string } = {
      id: Date.now().toString(),
      name: dto.name, email: dto.email, role: 'user',
      password: dto.password, createdAt: new Date().toISOString(),
      phone: dto.phone || '', countryCode: dto.countryCode || '+1',
      countryFlag: dto.countryFlag || '🌍', status: 'active',
    };
    users.push(newUser);
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    const { password, ...user } = newUser;
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    this.currentUserSignal.set(user);

    // Also register in backend
    this.http.post<{ token: string }>(`${API}/auth/register`, dto)
      .subscribe({
        next: (res) => localStorage.setItem(TOKEN_KEY, res.token),
        error: () => {}
      });

    return { success: true, message: 'Account created!' };
  }

  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    localStorage.removeItem(TOKEN_KEY); // clear JWT on logout
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }

  getAllUsers(): User[] {
    return this.getUsers().map(({ password, ...u }) => u);
  }

  updateUser(id: string, data: Partial<Omit<User, 'id'>>): User | null {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    users[idx] = { ...users[idx], ...data };
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    if (this.currentUserSignal()?.id === id) {
      const { password, ...updated } = users[idx];
      this.currentUserSignal.set(updated);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
    }
    const { password, ...result } = users[idx];
    return result;
  }

  deleteUser(id: string): boolean {
    const users = this.getUsers();
    const filtered = users.filter(u => u.id !== id);
    if (filtered.length === users.length) return false;
    localStorage.setItem(this.USERS_KEY, JSON.stringify(filtered));
    return true;
  }

  toggleSuspend(id: string): void {
    const users = this.getUsers();
    const u = users.find(u => u.id === id);
    if (!u) return;
    u.status = u.status === 'suspended' ? 'active' : 'suspended';
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  }
}
