import { Component } from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';
import { EventService } from '../../core/services/event.service';
import { Event } from '../../model/Event';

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

  constructor(private eventService: EventService) {}

  createEvent(): void {
    const date = new Date(`${this.eventDateInput}T${this.event.time}`);
    if (Number.isNaN(date.getTime())) {
      alert('Please enter a valid event date and time.');
      return;
    }

    this.event.date = Timestamp.fromDate(date);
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
    this.eventDateInput = '';
    this.event = this.createEmptyEvent();
  }

  private createEmptyEvent(): Event {
    return new Event(
      '',
      '',
      '',
      '',
      Timestamp.fromDate(new Date()),
      '',
      '',
      '',
      0,
      0,
      '',
      'General Admission',
      'Pending',
      0,
      0
    );
  }

}
