import { Timestamp } from '@angular/fire/firestore';

export interface TicketType {
    name: string;
    price: number;
    availableQuantity: number;
}




export interface Event {
    id: string,
    organizerId: string,
    name: string,
    description: string,
    date: Timestamp,
    time: string,
    location: string,
    imageUrl: string,
    price: number,
    availableTickets: number,
    category: string,
    ticketType: TicketType[],
    status: string,
    ticketsSold: number,
    totalRevenue: number,
    updatedAt?: Timestamp
}
