
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { User } from '../../model/User';
import { categories } from '../../core/categories';
import { CloudinaryService } from '../../core/services/cloudinary';
@Component({
  selector: 'app-edit-profile',
  standalone: false,
  templateUrl: './edit-profile.html',
  styleUrl: './edit-profile.css',
})
export class EditProfileComponent implements OnInit {
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  userProfile: User | null = null;

  fullName = '';
  phone = '';
  categoryOptions: string[] = categories;
  interests: string[] = [];

  loading = true;
  saving = false;
  errorMessage = '';
  successMessage = '';

  constructor(
  private authService: AuthService,
  private userService: UserService,
  private cloudinaryService: CloudinaryService,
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
      this.interests = this.userProfile.interests || [];

    } catch (error: any) {
      this.errorMessage = error.message || 'Failed to load profile.';
    } finally {
      this.loading = false;
    }
  }

    // add or remove a category from the interests
  toggleInterest(category: string): void {
    this.interests = this.interests.includes(category)
      ? this.interests.filter((item) => item !== category)
      : [...this.interests, category];
  }

  onFileSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) return;

  this.errorMessage = '';

  // Validate image type
  if (!file.type.startsWith('image/')) {
    this.errorMessage = 'Please select a valid image.';
    input.value = '';
    return;
  }

  // Maximum size: 2 MB
  if (file.size > 2 * 1024 * 1024) {
    this.errorMessage = 'Image size must not exceed 2 MB.';
    input.value = '';
    return;
  }

  this.selectedFile = file;
  this.previewUrl = URL.createObjectURL(file);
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
    let photoURL = this.userProfile.photoURL;

    // Upload new photo if the user selected one
    if (this.selectedFile) {
      const uploadResult = await firstValueFrom(
        this.cloudinaryService.uploadProfilePhoto(this.selectedFile)
      );

      photoURL = uploadResult.secure_url;
    }

    // Update Firestore profile
    await this.userService.updateUserProfile(this.userProfile.uid, {
      fullName: this.fullName.trim(),
      phone: this.phone.trim(),
      photoURL: photoURL,
      interests: this.interests
    });

    this.successMessage = 'Profile updated successfully!';

    await this.router.navigate(['/profile']);

  } catch (error: any) {
    console.error('Profile update error:', error);

    this.errorMessage =
      error.error?.error?.message ||
      error.message ||
      'Failed to update profile. Please try again.';

  } finally {
    this.saving = false;
  }
}


  onCancel(): void {
    this.router.navigate(['/profile']);
  }
}
