import { Component, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { EventService } from '../../core/services/event.service';
import type { Event, TicketType } from '../../model/Event';
import { ActivatedRoute } from '@angular/router';
import { categories } from '../../core/categories';

@Component({
  selector: 'app-event-list',
  standalone: false,
  templateUrl: './event-list.component.html',
  styleUrl: './event-list.component.css',
})
export class EventListComponent implements OnDestroy {

  events: Event[] = [];
  subscription: Subscription;

  searchname = '';
  selectedCategory = '';
  selectedDate = '';
  selectedLocation = '';

  constructor(private eventService: EventService, private route: ActivatedRoute) {

    this.subscription = this.eventService.getEvents().subscribe(events => {
      this.events = events;
    });

    this.route.queryParams.subscribe(params => {
      this.selectedCategory = params['Category'] || '';
    });
    this.route.queryParams.subscribe(params => {
      this.searchname = params['search'] || '';
    });
  }

  get categories(): string[] {
    return [...new Set(
      this.events.map(event => event.category)
    )].sort();
  }


  get filteredEvents(): Event[] {

    const name = this.searchname.trim().toLowerCase();
    const location = this.selectedLocation.trim().toLowerCase();

    return this.events.filter(event => {

      const matchesSearch = !name || event.name.toLowerCase().includes(name);

      const matchesCategory = !this.selectedCategory || event.category === this.selectedCategory;

      const matchesLocation = !location || event.location.toLowerCase().includes(location);

      const eventDate = event.date.toDate();

      const localDate = [eventDate.getFullYear(), String(eventDate.getMonth() + 1).padStart(2, '0'), String(eventDate.getDate()).padStart(2, '0')].join('-');

      const matchesDate = !this.selectedDate || localDate === this.selectedDate;


      return (
        event.status !== 'Past' &&
        matchesSearch &&
        matchesCategory &&
        matchesLocation &&
        matchesDate
      );

    });

  }


  clearFilters(): void {
    this.searchname = '';
    this.selectedCategory = '';
    this.selectedDate = '';
    this.selectedLocation = '';
  }




  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

}
