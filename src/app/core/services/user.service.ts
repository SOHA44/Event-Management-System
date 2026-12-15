
import { Injectable, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import {
  Firestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  Timestamp
} from '@angular/fire/firestore';

import { User } from '../../model/User';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  constructor(
    private firestore: Firestore,
    private injector: EnvironmentInjector
  ) {}

  // 1. Create a user profile in Firestore
  createUserProfile(user: Omit<User, 'createdAt' | 'updatedAt'>) {
    return runInInjectionContext(this.injector, () => {
      const userDocument = doc(this.firestore, 'Users', user.uid);

      const now = Timestamp.now();

      return setDoc(userDocument, {
        ...user,
        createdAt: now,
        updatedAt: now
      });
    });
  }

  // 2. Get a user profile from Firestore
  getUserProfile(uid: string): Promise<User | null> {
    return runInInjectionContext(this.injector, async () => {
      const userDocument = doc(this.firestore, 'Users', uid);

      const documentSnapshot = await getDoc(userDocument);

      if (documentSnapshot.exists()) {
        return documentSnapshot.data() as User;
      }

      return null;
    });
  }

  // 3. Update editable profile information
  updateUserProfile(
    uid: string,
    updates: Partial<Pick<User, 'fullName' | 'phone' | 'photoURL' | 'interests'>>
  ) {
    return runInInjectionContext(this.injector, () => {
      const userDocument = doc(this.firestore, 'Users', uid);

      return updateDoc(userDocument, {
        ...updates,
        updatedAt: Timestamp.now()
      });
    });
  }
getUserById(uid: string): Promise<string | null> {
  return runInInjectionContext(this.injector, async () => {

    const userDocument = doc(this.firestore, 'Users', uid);
    const documentSnapshot = await getDoc(userDocument);

    if (documentSnapshot.exists()) {
      const user = documentSnapshot.data() as User;
      return user.fullName;
    }

    return null;
  });
}
}
