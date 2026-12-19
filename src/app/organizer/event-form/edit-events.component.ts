import { Component, OnDestroy, OnInit } from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

import {
  FormArray,
  FormBuilder,
  FormGroup,
  Validators
} from '@angular/forms';

import { EventService } from '../../core/services/event.service';
import { Event, TicketType } from '../../model/Event';

@Component({
  selector: 'app-edit-events',
  standalone: false,
  templateUrl: './edit-events.component.html',
  styleUrl: './event-form.component.css',
})

export class EditEventsComponent implements OnInit, OnDestroy {

  eventForm!: FormGroup;

  loading = true;
  saving = false;

  loadError = '';
  saveError = '';

  private eventId: string | null = null;

  private eventSubscription?: Subscription;

  private currentEvent!: Event;


  constructor(
    private fb: FormBuilder,
    private eventService: EventService,
    private route: ActivatedRoute,
    private router: Router
  ) {}


  // Initialize the form

  ngOnInit(): void {

    this.initializeForm();

    this.eventId = this.route.snapshot.paramMap.get('id');

    if (!this.eventId) {

      this.loading = false;

      this.loadError = 'Event ID is missing.';

      return;
    }

    this.loadEvent();

  }


  // Create the main FormGroup

  private initializeForm(): void {

    this.eventForm = this.fb.group({

      name: ['', Validators.required],

      description: ['', Validators.required],

      imageUrl: [''],

      category: ['', Validators.required],

      location: ['', Validators.required],

      date: ['', Validators.required],

      time: ['', Validators.required],

      ticketTypes: this.fb.array([
        this.createTicketGroup()
      ])

    });

  }


  // Create one ticket FormGroup

  private createTicketGroup(ticket?: TicketType): FormGroup {

    return this.fb.group({

      name: [
        ticket?.name || '',
        Validators.required
      ],

      price: [
        ticket?.price ?? 0,
        [
          Validators.required,
          Validators.min(0)
        ]
      ],

      availableQuantity: [
        ticket?.availableQuantity ?? 0,
        [
          Validators.required,
          Validators.min(0)
        ]
      ]

    });

  }


  // Get the Ticket FormArray

  get ticketTypes(): FormArray {

    return this.eventForm.get('ticketTypes') as FormArray;

  }


  // Load event from Firestore

  private loadEvent(): void {

    this.eventSubscription = this.eventService
      .getEvent(this.eventId!)
      .subscribe({

        next: (event) => {

          this.loading = false;

          if (!event) {

            this.loadError = 'Event not found.';

            return;
          }

          this.currentEvent = event;

          // Convert Firestore date to HTML date format

          const eventDate = this.toDateInputValue(
            event.date.toDate()
          );


          // Fill the basic form fields

          this.eventForm.patchValue({

            name: event.name,

            description: event.description,

            imageUrl: event.imageUrl,

            category: event.category,

            location: event.location,

            date: eventDate,

            time: event.time

          });


          // Clear default ticket

          this.ticketTypes.clear();


          // Load existing ticket types

          const existingTickets = event.ticketType?.length
            ? event.ticketType
            : [
                {
                  name: 'General Admission',
                  price: event.price || 0,
                  availableQuantity: event.availableTickets || 0
                }
              ];


          existingTickets.forEach(ticket => {

            this.ticketTypes.push(
              this.createTicketGroup(ticket)
            );

          });

        },


        error: (error: unknown) => {

          this.loading = false;

          console.error('Error loading event:', error);

          this.loadError = error instanceof Error
            ? `Could not load event: ${error.message}`
            : 'Could not load event.';

        }

      });

  }


  // Add another ticket

  addTicketType(): void {

    this.ticketTypes.push(
      this.createTicketGroup()
    );

  }


  // Remove a ticket

  removeTicketType(index: number): void {

    if (this.ticketTypes.length > 1) {

      this.ticketTypes.removeAt(index);

    }

  }


  // Save changes

  async saveChanges(): Promise<void> {

    if (!this.eventId || this.saving) {

      return;

    }


    this.saveError = '';


    // Check form validation

    if (this.eventForm.invalid) {

      this.eventForm.markAllAsTouched();

      return;

    }


    const formValue = this.eventForm.getRawValue();


    // Validate date and time

    const date = new Date(
      `${formValue.date}T${formValue.time}`
    );

    if (Number.isNaN(date.getTime())) {

      this.saveError = 'Please enter a valid date and time.';

      return;

    }


    // Validate ticket quantities

    const invalidQuantity = formValue.ticketTypes.some(
      (ticket: any) =>
        !Number.isInteger(Number(ticket.availableQuantity)) ||
        Number(ticket.availableQuantity) < 0
    );


    if (invalidQuantity) {

      this.saveError = 'Ticket quantities must be valid non-negative integers.';

      return;

    }


    // Validate ticket names and prices

    if (
      formValue.ticketTypes.length === 0 ||
      formValue.ticketTypes.some((ticket: any) =>
        !ticket.name.trim() ||
        !Number.isFinite(Number(ticket.price)) ||
        Number(ticket.price) < 0
      )
    ) {

      this.saveError = 'Please enter valid ticket names and prices.';

      return;

    }


    this.saving = true;


    try {

      // Convert ticket form values into TicketType objects

      const updatedTickets: TicketType[] =
        formValue.ticketTypes.map((ticket: any) => ({

          name: ticket.name.trim(),

          price: Number(ticket.price),

          availableQuantity: Number(ticket.availableQuantity)

        }));


      // Calculate total available tickets

      const totalAvailableTickets = updatedTickets.reduce(
        (total, ticket) => total + ticket.availableQuantity,
        0
      );


      // Update the existing event

      const updatedEvent: Event = {

        ...this.currentEvent,

        name: formValue.name,

        description: formValue.description,

        imageUrl: formValue.imageUrl,

        category: formValue.category,

        location: formValue.location,

        time: formValue.time,

        date: Timestamp.fromDate(date),

        ticketType: updatedTickets,

        availableTickets: totalAvailableTickets,

        // Keep the first ticket price for compatibility

        price: updatedTickets[0].price

      };


      // Update Firestore

      await this.eventService.updateEvent(
        this.eventId,
        updatedEvent
      );


      alert('Event updated successfully!');

      this.router.navigate(['/organizer']);

    }


    catch (error: unknown) {

      console.error('Error updating event:', error);

      this.saveError = error instanceof Error
        ? `Could not update event: ${error.message}`
        : 'Could not update event. Please try again.';

    }


    finally {

      this.saving = false;

    }

  }


  // Navigate to dashboard

  goToDashboard(): void {

    void this.router.navigate(['/organizer']);

  }


  // Convert Date to YYYY-MM-DD

  private toDateInputValue(date: Date): string {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, '0');

    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;

  }


  // Unsubscribe when component is destroyed

  ngOnDestroy(): void {

    this.eventSubscription?.unsubscribe();

  }

}