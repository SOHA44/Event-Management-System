import { Timestamp } from '@angular/fire/firestore';
export interface Ticket {
      id?: string;
  eventId: string;
  attendeeId: string;
  attendeeName: string;
  eventName: string;
  ticketType: string;
  quantity: number;
  price: number;
  totalPrice: number;
  bookingDate: Timestamp;
  status: 'confirmed' | 'cancelled';
}
