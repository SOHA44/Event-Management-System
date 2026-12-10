import { Timestamp } from '@angular/fire/firestore';

export interface NewEvent {
    organizerId: string;
    title: string;
    description: string;
    date: string;
    time: string;
    location: string;
    imageUrl: string;
    ticketPrice: number;
    category: string;
    ticketType: string;
}

export class Events {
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
    ) { }
}