export type Message = {
  id: string;
  text: string;
  sender: "user" | "ai";
  timestamp: Date;
  // True when the message is a client-side error notice, not a real answer.
  isError?: boolean;
};

export type Chat = {
  id: string;
  preview: string;
  timestamp: Date;
  messages: Message[];
  userName?: string;
};

// Shape of the backend's POST /chat reply (ChatResponse in backend/app/main.py).
export type ChatResponse = {
  response: string;
  success: boolean;
  error?: string | null;
};
