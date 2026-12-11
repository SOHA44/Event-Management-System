
import { Injectable } from '@angular/core';
import {
  Auth,
  authState,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  browserLocalPersistence,
  browserSessionPersistence,
  setPersistence,
  User as FirebaseUser
} from '@angular/fire/auth';

import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  // Observable that tracks the currently logged-in user
  currentUser$: Observable<FirebaseUser | null>;

  constructor(private auth: Auth) {
    this.currentUser$ = authState(this.auth);
  }

  // 1. Register a new user
  register(email: string, password: string) {
    return createUserWithEmailAndPassword(
      this.auth,
      email,
      password
    );
  }

  // 2. Login an existing user
  login(email: string, password: string, rememberMe: boolean) {

  const persistence = rememberMe
    ? browserLocalPersistence
    : browserSessionPersistence;

  return setPersistence(this.auth, persistence).then(() => {
    return signInWithEmailAndPassword(
      this.auth,
      email,
      password
    );
  });
}

  // 3. Logout the current user
  logout() {
    return signOut(this.auth);
  }

  // 4. Send password reset email
  resetPassword(email: string) {
    return sendPasswordResetEmail(
      this.auth,
      email
    );
  }
}
