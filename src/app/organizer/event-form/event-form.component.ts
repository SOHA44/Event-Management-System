import { Component } from '@angular/core';
import { EventService } from '../../core/services/event.service';
import { NewEvent } from '../../model/Event';

@Component({
  selector: 'app-event-form',
  standalone: false,
  templateUrl: './event-form.component.html',
  styleUrl: './event-form.component.css',
})
export class EventFormComponent {

  event: NewEvent = {
    organizerId: '',
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    imageUrl: '',
    ticketPrice: 0,
    category: '',
    ticketType: 'General Admission',
  };

  saving = false;

  constructor(private eventService: EventService) {}

  createEvent(): void {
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
        const message = error instanceof Error ? error.message : 'Unknown error';
        alert(`Could not create event: ${message}`);
      }
    });
  }

  private resetForm(): void {
    this.event = {
      organizerId: '',
      title: '',
      description: '',
      date: '',
      time: '',
      location: '',
      imageUrl: '',
      ticketPrice: 0,
      category: '',
      ticketType: 'General Admission',
    };
  }
}
