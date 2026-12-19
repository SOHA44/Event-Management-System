import { Injectable } from '@angular/core';

import {
  Firestore,
  collection,
  collectionData,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  query,
  where,
  Timestamp
} from '@angular/fire/firestore';

import { Observable } from 'rxjs';
import { Ticket } from '../../Interface/ticket';

@Injectable({
  providedIn: 'root'
})
export class TicketService {

  constructor(private firestore: Firestore) {}

  async createBooking(
    eventId: string,
    attendeeId: string,
    attendeeName: string,
    quantity: number,
    selectedTicketType: string
  ): Promise<string> {

    // Validate booking information
    if (!eventId || !attendeeId || !attendeeName.trim() || !selectedTicketType) {
      throw new Error('Missing booking information.');
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error('Invalid ticket quantity.');
    }

    // Get event document
    const eventRef = doc(this.firestore, 'Events', eventId);
    const eventSnapshot = await getDoc(eventRef);

    if (!eventSnapshot.exists()) {
      throw new Error('Event not found.');
    }

    const eventData = eventSnapshot.data();

    // Check available tickets
    const availableTickets = eventData['availableTickets'];

    if (availableTickets < quantity) {
      throw new Error('Not enough tickets available.');
    }

    // Find selected ticket type
    const ticketTypes = eventData['ticketType'] || [];

    const selectedTicket = ticketTypes.find(
      (ticket: any) => ticket.name === selectedTicketType
    );

    if (!selectedTicket) {
      throw new Error('Selected ticket type not found.');
    }

    // Check ticket type quantity
    const selectedQuantity = Number(selectedTicket.availableQuantity);

    if (selectedQuantity < quantity) {
      throw new Error('Not enough tickets available for this type.');
    }

    // Get ticket price
    const price = Number(selectedTicket.price);

    if (!Number.isFinite(price) || price < 0) {
      throw new Error('Invalid ticket price.');
    }

    // Calculate total price
    const totalPrice = price * quantity;

    // Create booking object
    const booking: Ticket = {
      eventId,
      attendeeId,
      attendeeName,
      eventName: eventData['name'],
      ticketType: selectedTicketType,
      quantity,
      price,
      totalPrice,
      bookingDate: Timestamp.now(),
      status: 'confirmed'
    };

    // Save booking using addDoc
    const bookingRef = await addDoc(
      collection(this.firestore, 'Bookings'),
      booking
    );

    // Update selected ticket quantity
    const updatedTicketTypes = ticketTypes.map((ticket: any) =>
      ticket.name === selectedTicketType
        ? {
            ...ticket,
            availableQuantity: selectedQuantity - quantity
          }
        : ticket
    );

    // Update event statistics
    await updateDoc(eventRef, {
      ticketType: updatedTicketTypes,
      availableTickets: availableTickets - quantity,
      ticketsSold: (Number(eventData['ticketsSold']) || 0) + quantity,
      totalRevenue: (Number(eventData['totalRevenue']) || 0) + totalPrice
    });

    return bookingRef.id;
  }


  // Get all bookings for a specific attendee
  getBookingsByAttendee(attendeeId: string): Observable<Ticket[]> {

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
  }

}