import { Component } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {

  currentUser$;

  accountMenuOpen = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.currentUser$ = this.authService.currentUser$;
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
}
