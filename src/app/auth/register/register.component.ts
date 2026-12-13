
import { Component } from '@angular/core';
import {
  FormBuilder,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { UserRole } from '../../model/User';
import { categories } from '../../core/categories';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {

  registerForm;

  loading = false;
  errorMessage = '';
  showPassword = false;
  categoryOptions: string[] = categories;
  showConfirmPassword = false;
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private userService: UserService,
    private router: Router
  ) {

    this.registerForm = this.fb.group(
      {
        fullName: ['', [
          Validators.required,
          Validators.minLength(3)
        ]],

        email: ['', [
          Validators.required,
          Validators.email
        ]],

        phone: ['', [
          Validators.required,
          Validators.pattern(/^[+]?[0-9\s()-]{7,20}$/)
        ]],

        role: ['Attendee' as UserRole, Validators.required],

        interests: [[] as string[]],

        password: ['', [
          Validators.required,
          Validators.minLength(8)
        ]],

        confirmPassword: ['', Validators.required],

        terms: [false, Validators.requiredTrue]
      },
      {
        validators: this.passwordMatchValidator
      }
    );
  }

  // Check whether both passwords match
  passwordMatchValidator(
    control: AbstractControl
  ): ValidationErrors | null {

    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;

    if (!confirmPassword) {
      return null;
    }

    return password === confirmPassword
      ? null
      : { passwordMismatch: true };
  }

    // check if a category is selected
  isInterestSelected(category: string): boolean {
    const selected: string[] = this.registerForm.value.interests || [];
    return selected.includes(category);
  }

  // add or remove a category from the interests
  toggleInterest(category: string): void {
    const selected: string[] = this.registerForm.value.interests || [];

    const updated = selected.includes(category)
      ? selected.filter((item) => item !== category)
      : [...selected, category];

    this.registerForm.patchValue({ interests: updated });
  }

  // Register a new account
  async onSubmit(): Promise<void> {

    this.errorMessage = '';

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading = true;

    try {

      const formValue = this.registerForm.getRawValue();

      // Step 1: Create Firebase Authentication account
      const credential = await this.authService.register(
        formValue.email!,
        formValue.password!
      );

      // Step 2: Save user profile in Firestore
      await this.userService.createUserProfile({
        uid: credential.user.uid,
        fullName: formValue.fullName!,
        email: formValue.email!,
        phone: formValue.phone!,
        role: formValue.role as UserRole,
        photoURL: null,
        interests: formValue.role === 'Attendee' ? (formValue.interests ?? []) : []
      });

      // Step 3: Navigate to profile page
      await this.router.navigate(['/profile']);

    } catch (error: any) {

      switch (error.code) {
        case 'auth/email-already-in-use':
          this.errorMessage = 'This email is already registered.';
          break;

        case 'auth/invalid-email':
          this.errorMessage = 'Please enter a valid email address.';
          break;

        case 'auth/weak-password':
          this.errorMessage = 'Password must be stronger.';
          break;

        case 'auth/network-request-failed':
          this.errorMessage = 'Network error. Please try again.';
          break;

        default:
          this.errorMessage = error.message || 'Registration failed.';
      }

    } finally {
      this.loading = false;
    }
  }
}
