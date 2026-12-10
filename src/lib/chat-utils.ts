import type { Chat } from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// Example questions shown on the empty screen. They match the seeded dataset.
export const EXAMPLE_QUESTIONS = [
  "What was the total cost of failed operations in the last 30 days?",
  "Which vendor has the highest average cost per operation?",
  "How many operations are still in progress per business unit?",
  "Which assets are currently in maintenance?",
];

export const generateId = (() => {
  let counter = 0;
  return () => `${Date.now().toString(36)}-${(counter++).toString(36)}`;
})();

export const createChat = (userName?: string): Chat => ({
  id: generateId(),
  preview: "New chat",
  timestamp: new Date(),
  messages: [],
  userName,
});

export const formatTime = (date: Date) =>
  date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });

// "Today", "Yesterday" or a short date, for the chat list.
export const formatDay = (date: Date) => {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

// Detects the user's name when they introduce themselves (English or Portuguese).
export const extractUserName = (message: string): string | null => {
  const patterns = [
    /(?:my\s+name\s+is|call\s+me)\s+([A-Z][a-zÀ-ú]+)/i,
    /(?:me\s+chamo|meu\s+nome\s+(?:é|e)|sou\s+(?:o|a))\s+([A-Z][a-zÀ-ú]+)/i,
    /(?:pode\s+me\s+chamar\s+de)\s+([A-Z][a-zÀ-ú]+)/i,
  ];

  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
};
