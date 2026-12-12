
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { User } from '../../model/User';

@Component({
  selector: 'app-edit-profile',
  standalone: false,
  templateUrl: './edit-profile.html',
  styleUrl: './edit-profile.css',
})
export class EditProfileComponent implements OnInit {

  userProfile: User | null = null;

  fullName = '';
  phone = '';

  loading = true;
  saving = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    try {
      const firebaseUser = await firstValueFrom(
        this.authService.currentUser$
      );

      if (!firebaseUser) {
        await this.router.navigate(['/signpage']);
        return;
      }

      this.userProfile = await this.userService.getUserProfile(
        firebaseUser.uid
      );

      if (!this.userProfile) {
        this.errorMessage = 'User profile not found.';
        return;
      }

      this.fullName = this.userProfile.fullName;
      this.phone = this.userProfile.phone;

    } catch (error: any) {
      this.errorMessage = error.message || 'Failed to load profile.';
    } finally {
      this.loading = false;
    }
  }

  async onSave(): Promise<void> {
    if (!this.userProfile) return;

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.fullName.trim()) {
      this.errorMessage = 'Full name is required.';
      return;
    }

    if (!this.phone.trim()) {
      this.errorMessage = 'Phone number is required.';
      return;
    }

    this.saving = true;

    try {
      await this.userService.updateUserProfile(
        this.userProfile!.uid,
        {
          fullName: this.fullName.trim(),
          phone: this.phone.trim()
        }
      );

      this.successMessage = 'Profile updated successfully!';

      await this.router.navigate(['/profile']);

    } catch (error: any) {
      this.errorMessage = error.message || 'Failed to update profile.';
    } finally {
      this.saving = false;
    }
  }

  onCancel(): void {
    this.router.navigate(['/profile']);
  }
}
