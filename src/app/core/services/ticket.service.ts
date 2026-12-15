import { Injectable, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  runTransaction,
  query,
  where,
  Timestamp
} from '@angular/fire/firestore';

import { Observable } from 'rxjs';
import { Ticket } from '../../Interface/ticket';

@Injectable({
  providedIn: 'root',
})
export class TicketService {

  constructor(
    private firestore: Firestore,
    private injector: EnvironmentInjector
  ) {}

  createBooking(
    eventId: string,
    attendeeId: string,
    attendeeName: string,
    quantity: number
  ): Promise<string> {

    if (!eventId || !attendeeId || !attendeeName.trim()) {
      return Promise.reject(new Error('Missing booking information.'));
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return Promise.reject(new Error('Invalid ticket quantity.'));
    }

    return runInInjectionContext(this.injector, () => {

      const eventRef = doc(this.firestore, 'Events', eventId);

      const bookingsCollection = collection(this.firestore, 'Bookings');

      const bookingRef = doc(bookingsCollection);

      return runTransaction(this.firestore, async (transaction) => {

        const eventSnapshot = await transaction.get(eventRef);

        if (!eventSnapshot.exists()) {
          throw new Error('Event not found.');
        }

        const eventData = eventSnapshot.data();

        const availableTickets = eventData['availableTickets'];

        if (
          typeof availableTickets !== 'number' ||
          availableTickets < quantity
        ) {
          throw new Error('Not enough tickets available.');
        }

        const price = eventData['price'];

        if (typeof price !== 'number' || price < 0) {
          throw new Error('Invalid event price.');
        }

        const totalPrice = price * quantity;

const booking: Ticket = {
  eventId: eventId,
  attendeeId: attendeeId,
  attendeeName: attendeeName,
  eventName: eventData['name'],
  ticketType: eventData['ticketType'] || 'General Admission',
  quantity: quantity,
  price: price,
  totalPrice: totalPrice,
  bookingDate: Timestamp.now(),
  status: 'confirmed'
};
       transaction.set(bookingRef, booking);
const currentTicketsSold = eventData['ticketsSold'] || 0;

transaction.update(eventRef, {
  availableTickets: availableTickets - quantity,
  ticketsSold: currentTicketsSold + quantity
});

        return bookingRef.id;

      });

    });
  }

  getBookingsByAttendee(attendeeId: string): Observable<Ticket[]> {

    return runInInjectionContext(this.injector, () => {

      const bookingsCollection = collection(this.firestore, 'Bookings');

      const attendeeQuery = query(
        bookingsCollection,
        where('attendeeId', '==', attendeeId)
      );

      return collectionData(attendeeQuery, {
        idField: 'id'
      }) as Observable<Ticket[]>;

    });
  }

}
