
import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription, firstValueFrom } from 'rxjs';

import { EventService } from '../../core/services/event.service';
import { AuthService } from '../../core/services/auth.service';
import { TicketService } from '../../core/services/ticket.service';

import { Events } from '../../model/Event';

@Component({
  selector: 'app-event-details',
  standalone: false,
  templateUrl: './event-details.component.html',
  styleUrl: './event-details.component.css',
})
export class EventDetailsComponent implements OnDestroy {

  event: Events | null = null;

  loading = true;
  bookingLoading = false;

  errorMessage = '';
  successMessage = '';

  quantity = 1;
  selectedTicketType = '';

  private eventId = '';
  private subscription?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private eventService: EventService,
    private authService: AuthService,
    private ticketService: TicketService
  ) {

    const eventId = this.route.snapshot.paramMap.get('id');

    if (eventId) {
      this.eventId = eventId;

      this.subscription = this.eventService.getEvent(eventId).subscribe({
        next: (event) => {
          this.event = event ?? null;
          if (this.event?.ticketType?.length) {
  this.selectedTicketType = this.event.ticketType[0].name;
}
          this.loading = false;

          if (!this.event) {
            this.errorMessage = 'Event not found.';
          }
        },
        error: () => {
          this.loading = false;
          this.errorMessage = 'Failed to load event details.';
        }
      });
    } else {
      this.loading = false;
      this.errorMessage = 'Invalid event ID.';
    }
  }

  get selectedTicket() {
  return this.event?.ticketType?.find(
    ticket => ticket.name === this.selectedTicketType
  );
}

get totalPrice(): number {
  return this.selectedTicket
    ? this.selectedTicket.price * this.quantity
    : 0;
}

  async bookTickets(): Promise<void> {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.event) {
      this.errorMessage = 'Event not found.';
      return;
    }

  if (!this.selectedTicket) {
  this.errorMessage = 'Please select a ticket type.';
  return;
}

if (
  !Number.isInteger(this.quantity) ||
  this.quantity <= 0 ||
  this.quantity > this.selectedTicket.availableQuantity
) {
  this.errorMessage = 'Please enter a valid ticket quantity.';
  return;
}

    this.bookingLoading = true;

    try {

      const currentUser = await firstValueFrom(
        this.authService.currentUser$
      );

      if (!currentUser) {
        this.errorMessage = 'Please login first to book tickets.';
        return;
      }

      const attendeeName =
        currentUser.displayName || currentUser.email || '';
      const bookingId = await this.ticketService.createBooking(
        this.eventId,
        currentUser.uid,
        attendeeName,
        this.quantity,
        this.selectedTicketType
      );

      // this.event.availableTickets -= this.quantity;

      this.successMessage =
        `Booking successful! Your booking ID is ${bookingId}`;
        
      this.quantity = 1;
      window.scrollTo({
  top: 0,
  behavior: 'smooth'
});

    } catch (error: any) {

      this.errorMessage =
        error.message || 'Booking failed. Please try again.';

    } finally {
      this.bookingLoading = false;
    }
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
