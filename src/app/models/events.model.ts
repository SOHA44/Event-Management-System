export interface Event {
  id?: string;
  organizerId: string;
  title: string;
  description: string;
  category: string;
  date: string;
  time: string;
  location: string;
  ticketType: string;
  ticketPrice: number;
  imageUrl: string;
  image?: string;
  status?: string;
  createdAt: Date | string;
}