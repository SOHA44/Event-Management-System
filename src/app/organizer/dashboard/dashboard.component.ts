
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { EventService } from '../../core/services/event.service';
import { Events } from '../../model/Event';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent  implements OnInit, OnDestroy {

  organizerName = 'Soha';
  events: Events[] = [];

  totalEvents = 0;
  upcomingEvents = 0;
  ticketsSold = 0;
  totalRevenue = 0;

  loading = true;
  errorMessage = '';

  private eventsSubscription?: Subscription;

  constructor(
    private eventService: EventService,
    private router: Router
  ) {}

  // Initialize dashboard
  ngOnInit(): void {
    this.loadEvents();
  }

  // Load events from Firebase
  loadEvents(): void {

    this.loading = true;
    this.errorMessage = '';

    this.eventsSubscription = this.eventService
      .getEvents()
      .subscribe({

        next: (data) => {

          this.events = data;

          this.calculateStatistics();

          this.loading = false;
        },

        error: (error) => {

          console.error('Error loading events:', error);

          this.errorMessage =
            'Unable to load events. Please try again.';

          this.loading = false;
        }

      });
  }

  // Calculate dashboard statistics
  calculateStatistics(): void {

    this.totalEvents = this.events.length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    this.upcomingEvents = this.events.filter(event => {
      const eventDate = event.date.toDate();
      eventDate.setHours(0, 0, 0, 0);

      return eventDate >= today;

    }).length;


    this.ticketsSold = 0;
    this.totalRevenue = 0;
  }

 
  createNewEvent(): void {

    this.router.navigate(['/organizer/newevent']);

  }

  // Navigate to edit event page
  editEvent(id: string): void {

    this.router.navigate(['/organizer/edit', id]);

  }

  // Delete event
  deleteEvent(id: string): void {

    const confirmDelete = confirm(
      'Are you sure you want to delete this event?'
    );

    if (!confirmDelete) {
      return;
    }

    this.eventService.deleteEvent(id)

      .then(() => {

        alert('Event deleted successfully!');

      })

      .catch(error => {

        console.error('Error deleting event:', error);

        alert('Unable to delete event.');

      });

  }

  // Get event status
  getEventStatus(event: Events): string {

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const eventDate = event.date.toDate();
    eventDate.setHours(0, 0, 0, 0);

    if (eventDate < today) {
      return 'Completed';
    }

    return 'Upcoming';
  }

  // Unsubscribe when component is destroyed
  ngOnDestroy(): void {

    this.eventsSubscription?.unsubscribe();

  }

}