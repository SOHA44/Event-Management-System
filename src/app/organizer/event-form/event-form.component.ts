import { Component } from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';

import {
  FormBuilder,
  FormGroup,
  FormArray,
  Validators
} from '@angular/forms';

import { EventService } from '../../core/services/event.service';
import { Event, TicketType } from '../../model/Event';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-event-form',
  standalone: false,
  templateUrl: './event-form.component.html',
  styleUrl: './event-form.component.css',
})
export class EventFormComponent {

  eventForm: FormGroup;

  saving = false;

  constructor(
    private fb: FormBuilder,
    private eventService: EventService,
    private authService: AuthService
  ) {

    this.eventForm = this.fb.group({

      name: ['', Validators.required],

      description: ['', Validators.required],

      date: ['', Validators.required],

      time: ['', Validators.required],

      location: ['', Validators.required],

      imageUrl: ['', Validators.required],

      category: ['', Validators.required],

      ticketTypes: this.fb.array([
        this.createTicketGroup()
      ])

    });

  }

  // CREATE TICKET GROUP
  createTicketGroup(): FormGroup {

    return this.fb.group({

      name: ['General Admission', Validators.required],

      price: [
        0,
        [
          Validators.required,
          Validators.min(0)
        ]
      ],

      availableQuantity: [
        0,
        [
          Validators.required,
          Validators.min(0)
        ]
      ]

    });

  }

  // GET TICKET TYPES
  get ticketTypes(): FormArray {

    return this.eventForm.get('ticketTypes') as FormArray;

  }

  // ADD TICKET TYPE
  addTicketType(): void {

    this.ticketTypes.push(

      this.fb.group({

        name: ['', Validators.required],

        price: [
          0,
          [
            Validators.required,
            Validators.min(0)
          ]
        ],

        availableQuantity: [
          0,
          [
            Validators.required,
            Validators.min(0)
          ]
        ]

      })

    );

  }

  // REMOVE TICKET TYPE
  removeTicketType(index: number): void {

    if (this.ticketTypes.length > 1) {

      this.ticketTypes.removeAt(index);

    }

  }

  // CREATE EVENT
  async createEvent(): Promise<void> {

    if (this.saving) {
      return;
    }

    // CHECK FORM VALIDATION
    if (this.eventForm.invalid) {

      this.eventForm.markAllAsTouched();

      alert('Please complete all required fields.');

      return;

    }

    // GET FORM DATA
    const formValue = this.eventForm.getRawValue();

    // CONVERT DATE
    const date = new Date(
      `${formValue.date}T${formValue.time}`
    );

    if (Number.isNaN(date.getTime())) {

      alert('Please enter a valid event date and time.');

      return;

    }

    // VALIDATE TICKET TYPES
    if (
      this.ticketTypes.length === 0 ||
      formValue.ticketTypes.some((ticket: any) =>
        !ticket.name.trim() ||
        !Number.isFinite(Number(ticket.price)) ||
        Number(ticket.price) < 0 ||
        !Number.isInteger(Number(ticket.availableQuantity)) ||
        Number(ticket.availableQuantity) < 0
      )
    ) {

      alert('Please enter valid ticket names, prices and quantities.');

      return;

    }

    // GET CURRENT ORGANIZER
    this.saving = true;

    try {

      const currentUser = await firstValueFrom(
        this.authService.currentUser$
      );

      if (!currentUser) {

        alert('Please log in as an organizer first.');

        return;

      }

      // CONVERT TICKET TYPES
      const tickets: TicketType[] = formValue.ticketTypes.map(
        (ticket: any) => ({

          name: ticket.name.trim(),

          price: Number(ticket.price),

          availableQuantity: Number(ticket.availableQuantity)

        })
      );

      // CREATE EVENT OBJECT
      const event: Event = {

        id: '',

        organizerId: currentUser.uid,

        name: formValue.name,

        description: formValue.description,

        date: Timestamp.fromDate(date),

        time: formValue.time,

        location: formValue.location,

        imageUrl: formValue.imageUrl,

        price: tickets[0].price,

        availableTickets: tickets.reduce(
          (total, ticket) => total + ticket.availableQuantity,
          0
        ),

        category: formValue.category,

        ticketType: tickets,

        status: 'Pending',

        ticketsSold: 0,

        totalRevenue: 0

      };

      // SAVE EVENT IN FIRESTORE
      await firstValueFrom(
        this.eventService.createEvent(event)
      );

      alert('Event created successfully!');

      this.resetForm();

    } catch (error: unknown) {

      console.error('Error creating event:', error);

      const message = error instanceof Error
        ? error.message
        : 'Unknown error';

      alert(`Could not create event: ${message}`);

    } finally {

      this.saving = false;

    }

  }

  // RESET FORM
  private resetForm(): void {

    this.eventForm.reset({

      name: '',
      description: '',
      date: '',
      time: '',
      location: '',
      imageUrl: '',
      category: ''

    });

    this.ticketTypes.clear();

    this.ticketTypes.push(this.createTicketGroup());

  }

}