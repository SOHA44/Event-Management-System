import { Timestamp } from '@angular/fire/firestore';

export interface TicketType {
    name: string;
    price: number;
    availableQuantity: number;
}

export class Event {
    constructor(
        public id: string,
        public organizerId: string,
        public name: string,
        public description: string,
        public date: Timestamp,
        public time: string,
        public location: string,
        public imageUrl: string,
        public price: number,
        public availableTickets: number,
        public category: string,
        public ticketType: TicketType[],
        public status: string,
        public ticketsSold: number,
        public totalRevenue: number,
        public updatedAt?: Timestamp
    ) { }
}

export type Events = Event;