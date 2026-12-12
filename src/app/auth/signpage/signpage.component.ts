
import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-signpage',
  standalone: false,
  templateUrl: './signpage.component.html',
  styleUrl: './signpage.component.css',
})
export class SignpageComponent {

  loginForm;

  loading = false;
  errorMessage = '';
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private userService: UserService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [
        Validators.required,
        Validators.email
      ]],
      password: ['', [
        Validators.required
      ]],
      rememberMe: [false]
    });
  }

async onLogin(): Promise<void> {

  this.errorMessage = '';

  // Check if the form is valid
  if (this.loginForm.invalid) {
    this.loginForm.markAllAsTouched();
    return;
  }

  this.loading = true;

  try {
    const formValue = this.loginForm.getRawValue();

    // Sign in using Firebase Authentication
    const credential = await this.authService.login(
  formValue.email!,
  formValue.password!,
  formValue.rememberMe!
);
    // Check if the user has a profile in Firestore
    const userProfile = await this.userService.getUserProfile(
      credential.user.uid
    );

    if (!userProfile) {
      this.errorMessage = 'User profile not found.';
      return;
    }

    // Navigate based on user role
    if (userProfile.role === 'Organizer') {
      await this.router.navigate(['/organizer']);
    } else if (userProfile.role === 'Attendee') {
      await this.router.navigate(['/events']);
    } else {
      this.errorMessage = 'Invalid user role.';
      return;
    }

  } catch (error: any) {

    switch (error.code) {

      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        this.errorMessage = 'Incorrect email or password.';
        break;

      case 'auth/invalid-email':
        this.errorMessage = 'Please enter a valid email address.';
        break;

      case 'auth/too-many-requests':
        this.errorMessage = 'Too many attempts. Please try again later.';
        break;

      case 'auth/network-request-failed':
        this.errorMessage = 'Network error. Please check your connection.';
        break;

      default:
        this.errorMessage = error.message || 'Login failed.';
    }

  } finally {
    this.loading = false;
  }
}

}

