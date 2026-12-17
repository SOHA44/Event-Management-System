import {
  Injectable,
  EnvironmentInjector,
  runInInjectionContext
} from '@angular/core';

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
    quantity: number,
    selectedTicketType: string
  ): Promise<string> {

    // Validate booking information
    if (
      !eventId ||
      !attendeeId ||
      !attendeeName.trim() 
      ||
      !selectedTicketType
    ) {
      return Promise.reject(
        new Error('Missing booking information.')
      );
    }

    // Validate quantity
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return Promise.reject(
        new Error('Invalid ticket quantity.')
      );
    }

    return runInInjectionContext(this.injector, () => {

      const eventRef = doc(this.firestore, 'Events', eventId);

      const bookingsCollection = collection(
        this.firestore,
        'Bookings'
      );

      const bookingRef = doc(bookingsCollection);

      return runTransaction(this.firestore, async (transaction) => {

        //  Get event information
        const eventSnapshot = await transaction.get(eventRef);

        if (!eventSnapshot.exists()) {
          throw new Error('Event not found.');
        }

        const eventData = eventSnapshot.data();

       
// Check total available tickets
const availableTickets = eventData['availableTickets'];

if (
  typeof availableTickets !== 'number' ||
  availableTickets < quantity
) {
  throw new Error('Not enough tickets available.');
}

// Find selected ticket type
const ticketTypes = eventData['ticketType'] || [];

const selectedTicketIndex = ticketTypes.findIndex(
  (ticket: any) => ticket.name === selectedTicketType
);

if (selectedTicketIndex === -1) {
  throw new Error('Selected ticket type not found.');
}

const selectedTicket = ticketTypes[selectedTicketIndex];

// Check quantity available for selected ticket type
const selectedAvailableQuantity = Number(
  selectedTicket.availableQuantity
);

if (
  !Number.isInteger(selectedAvailableQuantity) ||
  selectedAvailableQuantity < quantity
) {
  throw new Error('Not enough tickets available for this ticket type.');
}

// Get selected ticket price
const price = Number(selectedTicket.price);

if (!Number.isFinite(price) || price < 0) {
  throw new Error('Invalid ticket price.');
}

// Calculate total price
const totalPrice = price * quantity;

// Update selected ticket type quantity only
const updatedTicketTypes = ticketTypes.map(
  (ticket: any, index: number) =>
    index === selectedTicketIndex
      ? {
          ...ticket,
          availableQuantity: selectedAvailableQuantity - quantity
        }
      : ticket
);


        //  Create booking
        const booking: Ticket = {
          eventId: eventId,
          attendeeId: attendeeId,
          attendeeName: attendeeName,
          eventName: eventData['name'],
          ticketType: selectedTicketType,
          quantity: quantity,
          price: price,
          totalPrice: totalPrice,
          bookingDate: Timestamp.now(),
          status: 'confirmed'
        };

        //  Get current statistics
        const currentTicketsSold =
          Number(eventData['ticketsSold']) || 0;

        const currentRevenue =
          Number(eventData['totalRevenue']) || 0;

        //  Save booking
        transaction.set(bookingRef, booking);

        //  Update event statistics
       transaction.update(eventRef, {

  ticketType: updatedTicketTypes,

  availableTickets: availableTickets - quantity,

  ticketsSold: currentTicketsSold + quantity,

  totalRevenue: currentRevenue + totalPrice

});

        return bookingRef.id;

      });

    });
  }

  getBookingsByAttendee(attendeeId: string): Observable<Ticket[]> {

    return runInInjectionContext(this.injector, () => {

      const bookingsCollection = collection(
        this.firestore,
        'Bookings'
      );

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