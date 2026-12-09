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
