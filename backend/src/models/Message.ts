export interface Message {
  id: string;
  user: string;
  content: string;
  createdAt: string;
}

export let messages: Message[] = [];
