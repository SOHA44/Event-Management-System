import { Timestamp } from '@angular/fire/firestore';

export interface Review {
  id?: string;
  eventId: string;
  eventName: string;
  attendeeId: string;
  attendeeName: string;
  rating: number; // 1 - 5
  comment: string;
  suggestions: string; // suggestions for improvement
  createdAt: Timestamp;
}
