import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, map, of, switchMap } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { EventService } from '../../core/services/event.service';
import { Event } from '../../model/Event';
import { UserService } from '../../core/services/user.service';
import { ReviewService } from '../../core/services/review.service';
import { Review } from '../../Interface/review';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit, OnDestroy {

  organizerName = '';
  events: Event[] = [];

  totalEvents = 0;
  upcomingEvents = 0;
  ticketsSold = 0;
  totalRevenue = 0;

  loading = true;
  errorMessage = '';
// reviews 
  reviews: Review[] = [];
  expandedReviewEvents: Record<string, boolean> = {};
  averageRating = 0;

  private eventsSubscription?: Subscription;
  private reviewsSubscription?: Subscription;

  constructor(
    private eventService: EventService,
    private router: Router,
    private authService: AuthService,
    private userService: UserService,
    private reviewService: ReviewService
  ) {}

  // Initialize dashboard
  ngOnInit(): void {
    this.loadEvents();
    this.loadOrganizerName();
  }

  // Load events from Firebase
  loadEvents(): void {

    this.loading = true;
    this.errorMessage = '';

    this.eventsSubscription = this.authService.currentUser$
      .pipe(
        switchMap((user) =>
          user
            ? this.eventService
                .getEvents()
                .pipe(map((data) => data.filter((e) => e.organizerId === user.uid)))
            : of([])
        )
      )
      .subscribe({

        next: (data) => {

          this.events = data;

          this.calculateStatistics();
          this.loadReviews();
          this.syncPastEvents();

          this.loading = false;
        },

        error: (error) => {

          console.error('Error loading events:', error);

          this.errorMessage = 'Unable to load events. Please try again.';

          this.loading = false;
        }

      });
  }
  // Load organizer name from Firebase
  loadOrganizerName(): void {

    this.authService.currentUser$.subscribe(async (user) => {

      if (user) {

        const name = await this.userService.getUserById(user.uid);

        this.organizerName = name || 'Organizer';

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

    // Total Tickets Sold
    this.ticketsSold = this.events.reduce((total, event) => {

      return total + (Number(event.ticketsSold) || 0);

    }, 0);

    // Total Revenue
    this.totalRevenue = this.events.reduce((total, event) => {

      return total + (Number(event.totalRevenue) || 0);

    }, 0);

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
  getEventStatus(event: Event): string {

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const eventDate = event.date.toDate();
    eventDate.setHours(0, 0, 0, 0);

    if (eventDate < today) {
      return 'Past';
    }

    return 'Upcoming';
  }
  // Load attendee reviews for this organizer's events
  loadReviews(): void {
    this.reviewsSubscription?.unsubscribe();

    const ids = this.events.map((e) => e.id);

    this.reviewsSubscription = this.reviewService
      .getReviewsByEvents(ids)
      .subscribe({
        next: (reviews) => {
          this.reviews = reviews;
          this.averageRating = reviews.length
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            : 0;
        },
        error: (error) => console.error('Error loading reviews:', error),
      });
  }
// event reviews for a specific event
  getEventReviews(eventId: string): Review[] {
    return this.reviews.filter((r) => r.eventId === eventId);
  }

  toggleEventReviews(eventId: string): void {
    this.expandedReviewEvents[eventId] = !this.expandedReviewEvents[eventId];
  }

  // Average rating / count for one event (shown in the events table)
  getEventRating(eventId: string): { avg: number; count: number } {
    const list = this.reviews.filter((r) => r.eventId === eventId);
    const avg = list.length
      ? list.reduce((sum, r) => sum + r.rating, 0) / list.length
      : 0;
    return { avg, count: list.length };
  }



  // Saves "Past" in Firestore for events whose date has passed
  private syncPastEvents(): void {
    for (const event of this.events) {
      const status = (event.status || '').toLowerCase();

      const isPastDate = this.getEventStatus(event) === 'Past';
      const needsUpdate = status !== 'past' && status !== 'cancelled';

      if (isPastDate && needsUpdate) {
        this.eventService
          .updateEventStatus(event.id, 'Past')
          .catch((error) => console.error('Status update failed:', error));
      }
    }
  }

  // Unsubscribe when component is destroyed
  ngOnDestroy(): void {

    this.eventsSubscription?.unsubscribe();
    this.reviewsSubscription?.unsubscribe();

  }

}