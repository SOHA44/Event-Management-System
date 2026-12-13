
import { Timestamp } from '@angular/fire/firestore';

export type UserRole = 'Organizer' | 'Attendee';

export interface User {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  photoURL: string | null;
  interests?: string[];
  createdAt: Timestamp;
  updatedAt?: Timestamp;
}
