import { Component, OnDestroy, OnInit } from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { EventService } from '../../core/services/event.service';
import { Event } from '../../model/Event';

@Component({
  selector: 'app-edit-events',
  standalone: false,
  templateUrl: './edit-events.component.html',
  styleUrl: './event-form.component.css',
})
export class EditEventsComponent implements OnInit, OnDestroy {
  eventDateInput = '';
  event = this.createEmptyEvent();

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

  this.event.date = Timestamp.fromDate(date);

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

  ngOnDestroy(): void {
    this.eventSubscription?.unsubscribe();
  }
}
