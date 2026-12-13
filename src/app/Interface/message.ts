export interface Message {
  id?: string;
  topic: string;
  userId: string;
  userName: string;
  text: string;
  sentAt: string;
  parentId?: string;
}


export interface Thread {
  message: Message;
  replies: Message[];
}