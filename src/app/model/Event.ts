import { Timestamp } from '@angular/fire/firestore';

export class Events {
    constructor(
        public id: string,
        public name: string,
        public description: string,
        public date: Timestamp,
        public location: string,
        public imageUrl: string,
        public price: number,
        public availableTickets: number,
        public category: string
    ) { }
}