import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { EventService } from '../../core/services/event.service';
import { NewEvent } from '../../model/Event';

@Component({
  selector: 'app-edit-events',
  standalone: false,
  templateUrl: './edit-events.component.html',
  styleUrl: './event-form.component.css',
})
export class EditEventsComponent implements OnInit, OnDestroy {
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

  loading = true;
  saving = false;
  loadError = '';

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

        const eventDate = event.date.toDate();
        this.event = {
          organizerId: event.organizerId,
          title: event.name,
          description: event.description,
          date: this.toDateInputValue(eventDate),
          time: event.time,
          location: event.location,
          imageUrl: event.imageUrl,
          ticketPrice: event.price,
          category: event.category,
          ticketType: event.ticketType,
        };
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

  saveChanges(): void {
    if (!this.eventId || this.saving) {
      return;
    }

    this.saving = true;
    this.eventService.updateEvent(this.eventId, this.event)
      .then(() => {
        alert('Event updated successfully!');
        void this.router.navigate(['/organizer']);
      })
      .catch((error: unknown) => {
        console.error('Error updating event:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        alert(`Could not update event: ${message}`);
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

  ngOnDestroy(): void {
    this.eventSubscription?.unsubscribe();
  }
}
