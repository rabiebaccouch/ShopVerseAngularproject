import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../core/services/auth.service';
import { ToastService } from '../core/services/toast.service';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { COUNTRY_CODES } from '../shared/models/user';

@Component({
  standalone: true,
  selector: 'app-profile',
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  templateUrl: './profile.component.html',
})
export class ProfileComponent {
  authService = inject(AuthService);
  toastService = inject(ToastService);
  private fb: FormBuilder = inject(FormBuilder);

  user = this.authService.currentUser;
  editMode = signal(false);
  loading = signal(false);
  showPassword = signal(false);
  countryCodes = COUNTRY_CODES;
  selectedCountry = signal(COUNTRY_CODES.find(c => c.code === (this.authService.currentUser()?.countryCode ?? '+216')) ?? COUNTRY_CODES[0]);
  showCountryDropdown = signal(false);

  form = this.fb.group({
    name: [this.user()?.name ?? '', [Validators.required, Validators.minLength(2)]],
    email: [this.user()?.email ?? '', [Validators.required, Validators.email]],
    phone: [this.user()?.phone ?? '', [Validators.pattern(/^[0-9]{6,15}$/)]],
    newPassword: ['', [Validators.minLength(6)]],
  });

  get nameCtrl() { return this.form.get('name'); }
  get emailCtrl() { return this.form.get('email'); }
  get phoneCtrl() { return this.form.get('phone'); }
  get passwordCtrl() { return this.form.get('newPassword'); }

  toggleShowPassword(): void { this.showPassword.update(v => !v); }
  toggleCountryDropdownMenu(): void { this.showCountryDropdown.update(v => !v); }

  toggleEdit(): void {    this.editMode.update(v => !v);
    if (!this.editMode()) {
      this.form.patchValue({
        name: this.user()?.name ?? '',
        email: this.user()?.email ?? '',
        phone: this.user()?.phone ?? '',
        newPassword: '',
      });
    }
  }

  selectCountry(c: typeof COUNTRY_CODES[0]): void {
    this.selectedCountry.set(c);
    this.showCountryDropdown.set(false);
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    setTimeout(() => {
      const uid = this.user()?.id;
      if (!uid) return;
      const updateData: any = {
        name: this.form.value.name!,
        email: this.form.value.email!,
        phone: this.form.value.phone ?? '',
        countryCode: this.selectedCountry().code,
        countryFlag: this.selectedCountry().flag,
      };
      this.authService.updateUser(uid, updateData);
      this.loading.set(false);
      this.editMode.set(false);
      this.toastService.success('Profile updated successfully!', '✓');
    }, 600);
  }

  getMemberSince(): string {
    const d = this.user()?.createdAt;
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  getRoleBadge(): string {
    return this.user()?.role === 'admin' ? '⚙ Admin' : '👤 User';
  }
}
