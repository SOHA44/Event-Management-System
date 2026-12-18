import { Component, OnDestroy, OnInit } from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { EventService } from '../../core/services/event.service';
import { Event, TicketType } from '../../model/Event';

@Component({
  selector: 'app-edit-events',
  standalone: false,
  templateUrl: './edit-events.component.html',
  styleUrl: './event-form.component.css',
})
export class EditEventsComponent implements OnInit, OnDestroy {

  eventDateInput = '';

  event = this.createEmptyEvent();

  ticketTypes: TicketType[] = [];

  loading = true;
  saving = false;

  loadError = '';
  saveError = '';

  private eventId: string | null = null;

  private eventSubscription?: Subscription;

  constructor(
    private eventService: EventService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {

    this.eventId = this.route.snapshot.paramMap.get('id');

    if (!this.eventId) {

      this.loading = false;

      this.loadError = 'Event ID is missing.';

      return;
    }

    this.eventSubscription = this.eventService.getEvent(this.eventId).subscribe({

      next: (event) => {

        this.loading = false;

        if (!event) {

          this.loadError = 'Event not found.';

          return;
        }

        this.event = event;

        // Load existing ticket types

        this.ticketTypes = event.ticketType?.length
  ? event.ticketType.map(ticket => ({
      ...ticket,
      availableQuantity: ticket.availableQuantity ?? 0
    }))
  : [
      {
        name: 'General Admission',
        price: event.price || 0,
        availableQuantity: event.availableTickets || 0
      }
    ];

        this.eventDateInput = this.toDateInputValue(event.date.toDate());

      },

      error: (error: unknown) => {

        this.loading = false;

        console.error('Error loading event:', error);

        this.loadError = error instanceof Error
          ? `Could not load event: ${error.message}`
          : 'Could not load event.';

      },

    });

  }

  // Add new ticket type

  addTicketType(): void {

    this.ticketTypes.push({

      name: '',

      price: 0,
      availableQuantity: 0

    });

  }

  // Remove ticket type

  removeTicketType(index: number): void {

    if (this.ticketTypes.length > 1) {

      this.ticketTypes.splice(index, 1);

    }

  }

  // Save changes

  saveChanges(): void {

    if (!this.eventId || this.saving) {

      return;

    }

    this.saveError = '';

    const date = new Date(
      this.eventDateInput + 'T' + this.event.time
    );

    if (isNaN(date.getTime())) {

      this.saveError = 'Please enter a valid date and time.';

      return;

    }

    // Validate ticket types

    if (
      this.ticketTypes.length === 0 ||
      this.ticketTypes.some(ticket =>
        !ticket.name.trim() ||
        !Number.isFinite(Number(ticket.price)) ||
        Number(ticket.price) < 0
      )
    ) {

      this.saveError = 'Please enter valid ticket names and prices.';

      return;

    }

    this.event.date = Timestamp.fromDate(date);

    // Update ticket types and prices

 this.event.ticketType = this.ticketTypes.map(ticket => ({
  name: ticket.name,
  price: Number(ticket.price),
  availableQuantity: Number(ticket.availableQuantity)
}));

    // Keep old price property for compatibility

    this.event.price = this.event.ticketType[0].price;

    this.saving = true;

    this.eventService.updateEvent(this.eventId, this.event)

      .then(() => {

        alert('Event updated successfully!');

        this.router.navigate(['/organizer']);

      })

      .catch((error: unknown) => {

        console.error('Error updating event:', error);

        this.saveError = error instanceof Error
          ? `Could not update event: ${error.message}`
          : 'Could not update event. Please try again.';

      })

      .finally(() => {

        this.saving = false;

      });

  }

  goToDashboard(): void {

    void this.router.navigate(['/organizer']);

  }

  private toDateInputValue(date: Date): string {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, '0');

    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;

  }

  private createEmptyEvent(): Event {

    return {
    id: '',
    organizerId: '',
    name: '',
    description: '',
    date: Timestamp.fromDate(new Date()),
    time: '',
    location: '',
    imageUrl: '',
   price: 0,
   availableTickets: 0,
   category: '',
   ticketType: [],
   status: 'Pending',
   ticketsSold: 0,
   totalRevenue: 0,
};

  }

  ngOnDestroy(): void {

    this.eventSubscription?.unsubscribe();

  }

}