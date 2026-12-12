
import { Component } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: false,
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css',
})
export class ForgotPasswordComponent {

  email = '';

  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(private authService: AuthService) {}

  async onSubmit(): Promise<void> {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.email.trim()) {
      this.errorMessage = 'Please enter your email address.';
      return;
    }

    this.loading = true;

    try {
      await this.authService.resetPassword(this.email.trim());

      this.successMessage =
        'Password reset email sent! Please check your inbox.';

      this.email = '';

    } catch (error: any) {

      switch (error.code) {
        case 'auth/user-not-found':
          this.errorMessage = 'No account found with this email address.';
          break;

        case 'auth/invalid-email':
          this.errorMessage = 'Please enter a valid email address.';
          break;

        case 'auth/too-many-requests':
          this.errorMessage = 'Too many attempts. Please try again later.';
          break;

        default:
          this.errorMessage =
            error.message || 'Something went wrong. Please try again.';
      }

    } finally {
      this.loading = false;
    }
  }
}
