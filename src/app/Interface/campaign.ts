export interface Campaign {
  id?: string;
  organizerId: string;
  eventId: string;
  eventName: string;
  name: string;
  category: string;
  subject: string;
  body: string;
  targetCount: number;
  sentCount: number;
  failedCount: number;
  sentAt: string;
}