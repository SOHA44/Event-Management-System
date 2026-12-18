import { Component } from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';
import { EventService } from '../../core/services/event.service';
import { Event, TicketType } from '../../model/Event';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-event-form',
  standalone: false,
  templateUrl: './event-form.component.html',
  styleUrl: './event-form.component.css',
})
export class EventFormComponent {

  eventDateInput = '';

  event = this.createEmptyEvent();

  saving = false;

  ticketTypes: TicketType[] = [
    {
      name: 'General Admission',
      price: 0,
      availableQuantity: 0
    }
  ];

  constructor(
    private eventService: EventService,
    private authService: AuthService
  ) {}

  addTicketType(): void {
    this.ticketTypes.push({
      name: '',
      price: 0,
      availableQuantity: 0
    });
  }

  removeTicketType(index: number): void {
    if (this.ticketTypes.length > 1) {
      this.ticketTypes.splice(index, 1);
    }
  }

  async createEvent(): Promise<void> {

    if (this.saving) {
      return;
    }

    const date = new Date(`${this.eventDateInput}T${this.event.time}`);

    if (Number.isNaN(date.getTime())) {
      alert('Please enter a valid event date and time.');
      return;
    }

    // Validate ticket types
    if (
      this.ticketTypes.length === 0 ||
      this.ticketTypes.some(ticket =>
        !ticket.name.trim() ||
        !Number.isFinite(Number(ticket.price)) ||
        Number(ticket.price) < 0||
        !Number.isInteger(Number(ticket.availableQuantity)) ||
    Number(ticket.availableQuantity) < 0
      )
    ) {
      alert('Please enter valid ticket names and prices.');
      return;
    }

    this.event.date = Timestamp.fromDate(date);

    // Save all ticket types and their prices
    this.event.ticketType = this.ticketTypes.map(ticket => ({
      name: ticket.name.trim(),
      price: Number(ticket.price),
       availableQuantity: Number(ticket.availableQuantity)
    }));
    // Calculate total available tickets
this.event.availableTickets = this.event.ticketType.reduce(
  (total, ticket) => total + ticket.availableQuantity,
  0
);

    // Keep the first ticket price for old code compatibility
    this.event.price = this.event.ticketType[0].price;

    // the event belongs to the logged-in organizer
    const currentUser = await firstValueFrom(this.authService.currentUser$);

    if (!currentUser) {
      alert('Please log in as an organizer first.');
      return;
    }

    this.event.organizerId = currentUser.uid;

    this.saving = true;

    this.eventService.createEvent(this.event).subscribe({

      next: () => {

        this.saving = false;

        alert('Event created successfully!');

        this.resetForm();

      },

      error: (error: unknown) => {

        this.saving = false;

        console.error('Error creating event:', error);

        const message = error instanceof Error
          ? error.message
          : 'Unknown error';

        alert(`Could not create event: ${message}`);

      }

    });
  }

  private resetForm(): void {

    this.eventDateInput = '';

    this.ticketTypes = [
      {
        name: 'General Admission',
        price: 0,
        availableQuantity: 0
      }
    ];

    this.event = this.createEmptyEvent();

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

}