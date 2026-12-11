
import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';

import { EventService } from '../../core/services/event.service';
import { Events } from '../../model/Event';

@Component({
  selector: 'app-event-details',
  standalone: false,
  templateUrl: './event-details.component.html',
  styleUrl: './event-details.component.css',
})
export class EventDetailsComponent implements OnDestroy {

  event: Events | null = null;
    loading: boolean = false;
  errorMessage = '';

  quantity = 1;

  private subscription?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private eventService: EventService
  ) {

    const eventId = this.route.snapshot.paramMap.get('id');

    if (eventId) {
      this.subscription = this.eventService.getEvent(eventId).subscribe({
        next: (event) => {
          this.event = event ?? null;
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

  get totalPrice(): number {
    return this.event ? this.event.price * this.quantity : 0;
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
