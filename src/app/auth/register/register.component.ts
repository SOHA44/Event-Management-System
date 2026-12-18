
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
import { EmailService } from '../../core/services/email.service';
import { organizerConfig } from '../../core/organizer.config';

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

// send email 
  organizerDomain: string = organizerConfig.emailDomain;
  codeSent: boolean = false;
  sendingCode: boolean = false;
  codeMessage: string = '';
  codeError: string = '';

  private sentCode: string = '';
  private codeEmail: string = '';
  private codeExpiresAt: number = 0;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private userService: UserService,
    private emailService: EmailService,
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

        organizerCode: [''],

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


  isUniversityEmail(email: string): boolean {
    return email.trim().toLowerCase().endsWith(this.organizerDomain);
  }

  // sends a 6-digit code
  async sendCode(): Promise<void> {
    this.codeError = '';
    this.codeMessage = '';

    const emailControl = this.registerForm.get('email');
    const email = (emailControl?.value || '').trim().toLowerCase();

    if (emailControl?.invalid || !this.isUniversityEmail(email)) {
      emailControl?.markAsTouched();
      this.codeError = 'Organizers must use an email that ends with ' + this.organizerDomain;
      return;
    }

    // random number
    const randomNumber = crypto.getRandomValues(new Uint32Array(1))[0];
    this.sentCode = String(100000 + (randomNumber % 900000));
    this.codeEmail = email;
    this.codeExpiresAt = Date.now() + organizerConfig.codeMinutes * 60 * 1000;

    this.sendingCode = true;

    try {
      await this.emailService.sendEmail({
        to_email: email,
        to_name: this.registerForm.value.fullName || 'there',
        from_name: 'Eventify Team',
        subject: 'Your Eventify organizer code',
        message:
          'Your verification code is ' + this.sentCode +
          '. It expires in ' + organizerConfig.codeMinutes + ' minutes.',
        event_name: 'Organizer registration',
      });

      this.codeSent = true;
      this.codeMessage = 'We sent a code to ' + email;
    } catch (error) {
      console.error('Could not send the code', error);
      this.sentCode = '';
      this.codeError = 'Could not send the code, please try again.';
    } finally {
      this.sendingCode = false;
    }
  }

  verifyOrganizer(email: string, code: string): boolean {
    const cleanEmail = email.trim().toLowerCase();

    if (!this.isUniversityEmail(cleanEmail)) {
      this.errorMessage = 'Organizers must register with an email that ends with ' + this.organizerDomain;
      return false;
    }

    if (!this.sentCode || cleanEmail !== this.codeEmail) {
      this.errorMessage = 'Please request a verification code for this email first.';
      return false;
    }

    if (Date.now() > this.codeExpiresAt) {
      this.errorMessage = 'The code has expired, please request a new one.';
      return false;
    }

    if (code.trim() !== this.sentCode) {
      this.errorMessage = 'The verification code is not correct.';
      return false;
    }

    return true;
  }

  // Register a new account
  async onSubmit(): Promise<void> {

    this.errorMessage = '';

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    
    if (this.registerForm.value.role === 'Organizer') {
      const organizerEmail = this.registerForm.value.email || '';
      const organizerCode = this.registerForm.value.organizerCode || '';

      if (!this.verifyOrganizer(organizerEmail, organizerCode)) {
        return;
      }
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
