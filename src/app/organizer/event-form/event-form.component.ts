import { Component } from '@angular/core';
import { EventService } from '../../../services/event.service';
import { Event } from '../../models/events.model';

@Component({
  selector: 'app-event-form',
  standalone: false,
  templateUrl: './event-form.component.html',
  styleUrl: './event-form.component.css',
})
export class EventFormComponent {

  event: Event = {
    organizerId: '',
    title: '',
    description: '',
    category: '',
    date: '',
    time: '',
    location: '',
    ticketType: 'General Admission',
    ticketPrice: 0,
    imageUrl: '',
    createdAt: new Date()
  };

  constructor(private eventService: EventService) {}

  createEvent() {

    this.eventService.createEvent(this.event).subscribe({
      next: () => {
        alert('Event created successfully!');
        this.resetForm();
      },
      error: (error: unknown) => {
        console.error('Error creating event:', error);
        alert('Something went wrong!');
      }
    });

  }

  resetForm() {

    this.event = {
      organizerId: '',
      title: '',
      description: '',
      category: '',
      date: '',
      time: '',
      location: '',
      ticketType: 'General Admission',
      ticketPrice: 0,
      imageUrl: '',
      createdAt: new Date()
    };

  }

}