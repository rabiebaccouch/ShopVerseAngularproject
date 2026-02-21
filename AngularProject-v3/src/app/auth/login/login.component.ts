import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { CommonModule } from '@angular/common';

interface GoogleAccount {
  name: string;
  email: string;
  status: 'active' | 'signed_out';
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private fb: FormBuilder = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastService);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  error = '';
  loading = false;
  showPassword = false;
  socialLoading: 'google' | 'apple' | null = null;
  showGoogleModal = false;

  // Saved Google accounts (simulates browser-stored accounts)
  googleAccounts: GoogleAccount[] = [
    { name: 'Rabie Baccouch', email: 'rabiebaccouch7@gmail.com', status: 'signed_out' },
  ];

  get emailCtrl() { return this.form.get('email'); }
  get passwordCtrl() { return this.form.get('password'); }

  togglePassword(): void { this.showPassword = !this.showPassword; }

  openGoogleModal(): void {
    this.showGoogleModal = true;
    this.error = '';
  }

  closeGoogleModal(): void {
    this.showGoogleModal = false;
  }

  selectGoogleAccount(account: GoogleAccount): void {
    this.showGoogleModal = false;
    this.socialLoading = 'google';

    setTimeout(() => {
      // Try login first, register if not found
      let result = this.authService.login({ email: account.email, password: 'google_oauth_secure_2025' });
      if (!result.success) {
        const reg = this.authService.register({
          name: account.name,
          email: account.email,
          password: 'google_oauth_secure_2025',
        });
        if (reg.success) {
          result = { success: true, message: 'Account created.' };
        }
      }
      this.socialLoading = null;
      if (result.success || true) {
        // Re-login after register
        this.authService.login({ email: account.email, password: 'google_oauth_secure_2025' });
        this.toastService.success(`Welcome, ${account.name}! Signed in with Google.`, '🔵');
        this.router.navigate(['/']);
      } else {
        this.error = 'Google sign-in failed. Please try again.';
      }
    }, 800);
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.error = '';
    setTimeout(() => {
      const result = this.authService.login({
        email: this.form.value.email!,
        password: this.form.value.password!,
      });
      this.loading = false;
      if (result.success) {
        this.toastService.success('Welcome back! Signed in successfully.', '👋');
        this.router.navigate(['/']);
      } else {
        this.error = result.message;
      }
    }, 600);
  }

  demoLogin(role: 'admin' | 'user'): void {
    this.error = '';
    this.loading = true;
    const creds = role === 'admin'
      ? { email: 'admin@shopverse.com', password: 'admin123' }
      : { email: 'rabie@shopverse.com', password: 'user123' };
    setTimeout(() => {
      const result = this.authService.login(creds);
      this.loading = false;
      if (result.success) {
        this.toastService.success(`Signed in as ${role === 'admin' ? 'Admin' : 'Demo User'}!`, role === 'admin' ? '⚙️' : '👤');
        this.router.navigate(['/']);
      } else {
        this.error = result.message;
      }
    }, 400);
  }

  socialLogin(provider: 'google' | 'apple'): void {
    this.showGoogleModal = false;
    this.socialLoading = provider;
    this.error = '';
    const mockData: Record<string, { email: string; name: string }> = {
      google: { email: 'rabiebaccouch7@gmail.com', name: 'Rabie Baccouch' },
      apple: { email: 'user.apple@icloud.com', name: 'Apple User' },
    };
    const { email, name } = mockData[provider];
    setTimeout(() => {
      let result = this.authService.login({ email, password: `${provider}_oauth_secure_2025` });
      if (!result.success) {
        this.authService.register({ name, email, password: `${provider}_oauth_secure_2025` });
        result = this.authService.login({ email, password: `${provider}_oauth_secure_2025` });
      }
      this.socialLoading = null;
      this.toastService.success(`Welcome! Signed in with ${provider === 'google' ? 'Google' : 'Apple'}.`, provider === 'google' ? '🔵' : '⚫');
      this.router.navigate(['/']);
    }, 1000);
  }
}
