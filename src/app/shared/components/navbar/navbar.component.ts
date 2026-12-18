import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent implements OnDestroy {

  currentUser$;

  accountMenuOpen = false;

  isAttendee = false;
  isOrganizer = false;

  private userSubscription?: Subscription;

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private router: Router
  ) {
    this.currentUser$ = this.authService.currentUser$;

    this.userSubscription = this.currentUser$.subscribe(async (user) => {
  if (!user) {
    this.isAttendee = false;
    this.isOrganizer = false;
    return;
  }

  try {
    const profile = await this.userService.getUserProfile(user.uid);
    this.isAttendee = profile?.role === 'Attendee';
    this.isOrganizer = profile?.role === 'Organizer';
  } catch (error) {
    console.error('Could not load user role:', error);
    this.isAttendee = false;
    this.isOrganizer = false;
  }
});
  }

  toggleAccountMenu(): void {
    this.accountMenuOpen = !this.accountMenuOpen;
  }

  async onLogout(): Promise<void> {
    try {
      await this.authService.logout();
      this.accountMenuOpen = false;
      await this.router.navigate(['/signpage']);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }

  ngOnDestroy(): void {
    this.userSubscription?.unsubscribe();
  }
}