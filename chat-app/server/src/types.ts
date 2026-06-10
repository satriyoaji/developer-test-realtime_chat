export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  avatar: string;
  color?: string;
}

export interface User {
  id: string;
  username: string;
  avatar: string;
  color?: string;
  joinedAt?: number;
}
