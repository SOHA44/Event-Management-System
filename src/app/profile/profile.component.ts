
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../core/services/auth.service';
import { UserService } from '../core/services/user.service';
import { User } from '../model/User';

@Component({
  selector: 'app-profile',
  standalone: false,
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent implements OnInit {

  userProfile: User | null = null;

  loading = true;
  loggingOut = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    try {
      // Get the currently logged-in Firebase user
      const firebaseUser = await firstValueFrom(
        this.authService.currentUser$
      );

      // If no user is logged in, redirect to Login
      if (!firebaseUser) {
        await this.router.navigate(['/signpage']);
        return;
      }

      // Get the user's profile from Firestore
      this.userProfile = await this.userService.getUserProfile(
        firebaseUser.uid
      );

      if (!this.userProfile) {
        this.errorMessage = 'User profile not found.';
      }

    } catch (error: any) {
      this.errorMessage = error.message || 'Failed to load profile.';
    } finally {
      this.loading = false;
    }
  }

  // Logout
  async onLogout(): Promise<void> {
    this.loggingOut = true;

    try {
      await this.authService.logout();

      // Redirect to Login after successful logout
      await this.router.navigate(['/signpage']);

    } catch (error: any) {
      this.errorMessage = error.message || 'Logout failed.';
      this.loggingOut = false;
    }
  }
}
