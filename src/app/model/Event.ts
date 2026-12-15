import { Timestamp } from '@angular/fire/firestore';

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
        public ticketType: string,
        public status: string,
        public ticketsSold: number,
        public totalRevenue: number
    ) { }
}

export type Events = Event;