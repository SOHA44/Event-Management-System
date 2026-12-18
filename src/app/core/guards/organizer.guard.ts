import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { UserService } from '../services/user.service';


export const organizerGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const userService = inject(UserService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);


  if (isPlatformServer(platformId)) {
    return true;
  }

  const firebaseUser = await firstValueFrom(authService.currentUser$);


  if (!firebaseUser) {
    return router.createUrlTree(['/signpage']);
  }

  const profile = await userService.getUserProfile(firebaseUser.uid);


  if (profile && profile.role === 'Organizer') {
    return true;
  }


  return router.createUrlTree(['/events']);
};