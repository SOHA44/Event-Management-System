import { Component } from '@angular/core';
import { Events } from '../../model/Event';
import { Subscription } from 'rxjs';
import { EventService } from '../../core/services/event.service';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {

  events: Events[] = [];
  subscription: Subscription;

  constructor(private eventService: EventService) {

    this.subscription = this.eventService.getEvents().subscribe(events => {
      this.events = events;
    });

  }

  searchname = '';

  get latestEvents(): Events[] {
    return [...this.events]
      .sort((a, b) => b.date.toDate().getTime() - a.date.toDate().getTime())
      .slice(0, 4);
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

}
