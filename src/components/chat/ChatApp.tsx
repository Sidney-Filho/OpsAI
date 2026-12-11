"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import type { Chat, ChatResponse, Message } from "@/lib/types";
import { API_URL, createChat, extractUserName, generateId } from "@/lib/chat-utils";
import { useAgentStatus } from "@/hooks/useAgentStatus";
import Sidebar from "./Sidebar";
import Conversation from "./Conversation";
import EmptyState from "./EmptyState";
import Composer from "./Composer";
import DeleteDialog from "./DeleteDialog";
import { MenuIcon } from "./Icons";

/**
 * The container component: it owns all the state (chats, input, loading)
 * and passes data and callbacks down. The child components only render.
 */
export default function ChatApp() {
  const [currentChat, setCurrentChat] = useState<Chat>(() => createChat());
  const [pastChats, setPastChats] = useState<Chat[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [chatToDelete, setChatToDelete] = useState<Chat | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [userName, setUserName] = useState("");
  const agentStatus = useAgentStatus();

  // Load the user's name from localStorage when the app mounts.
  useEffect(() => {
    const savedName = localStorage.getItem("userName");
    if (savedName) setUserName(savedName);
  }, []);

  // Close the mobile drawer when the screen becomes wide enough for the fixed sidebar.
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Move the current chat into the history (if it has messages and isn't there yet).
  const archiveCurrentChat = () => {
    if (currentChat.messages.length === 0) return;
    setPastChats((prev) =>
      prev.some((c) => c.id === currentChat.id) ? prev : [currentChat, ...prev],
    );
  };

  const startNewChat = () => {
    archiveCurrentChat();
    setCurrentChat(createChat(userName));
    setIsSidebarOpen(false);
  };

  const loadChat = (chat: Chat) => {
    archiveCurrentChat();
    // Keep the history list in sync with the latest version of the chat we're leaving.
    setPastChats((prev) => prev.map((c) => (c.id === currentChat.id ? currentChat : c)));
    setCurrentChat(chat);
    setIsSidebarOpen(false);
  };

  const confirmDelete = () => {
    if (!chatToDelete) return;
    setPastChats((prev) => prev.filter((c) => c.id !== chatToDelete.id));
    setChatToDelete(null);
  };

  const cancelDelete = useCallback(() => setChatToDelete(null), []);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isLoading) return;

    // If the user introduces themselves, remember their name.
    const detectedName = extractUserName(text);
    if (detectedName) {
      setUserName(detectedName);
      localStorage.setItem("userName", detectedName);
    }

    const userMessage: Message = {
      id: generateId(),
      text,
      sender: "user",
      timestamp: new Date(),
    };

    setCurrentChat((prev) => ({
      ...prev,
      // The first question becomes the chat's title in the sidebar.
      preview:
        prev.messages.length === 0
          ? text.slice(0, 50) + (text.length > 50 ? "…" : "")
          : prev.preview,
      messages: [...prev.messages, userMessage],
      userName: detectedName || userName,
    }));
    setInputText("");
    setIsLoading(true);

    try {
      // The backend replies with { response: string, success: boolean, error?: string }
      const { data } = await axios.post<ChatResponse>(`${API_URL}/chat`, { message: text });
      if (!data.response) throw new Error("Invalid response from server");

      // success: false means the server was reached but failed to answer
      // (LLM or database error). Its response is a fallback notice, not an
      // answer, so show it in the error style.
      if (!data.success && data.error) console.error("Server error:", data.error);

      const aiMessage: Message = {
        id: generateId(),
        text: data.response,
        sender: "ai",
        timestamp: new Date(),
        isError: !data.success,
      };
      setCurrentChat((prev) => ({ ...prev, messages: [...prev.messages, aiMessage] }));
    } catch (error) {
      console.error("Error sending message:", error);
      // A response with an HTTP status (e.g. 503 while the agent starts up)
      // means the server is running; no response at all means it's unreachable.
      const reachedServer = axios.isAxiosError(error) && error.response !== undefined;
      const errorMessage: Message = {
        id: generateId(),
        text: reachedServer
          ? "The OpsAI server couldn't answer right now. Wait a moment, then ask again."
          : `Couldn't reach the OpsAI server at ${API_URL}. Check that the backend is running, then ask again.`,
        sender: "ai",
        timestamp: new Date(),
        isError: true,
      };
      setCurrentChat((prev) => ({ ...prev, messages: [...prev.messages, errorMessage] }));
    } finally {
      setIsLoading(false);
    }
  };

  const hasMessages = currentChat.messages.length > 0;

  return (
    <div className="flex h-dvh overflow-hidden">
      <DeleteDialog chat={chatToDelete} onConfirm={confirmDelete} onCancel={cancelDelete} />

      <Sidebar
        chats={[currentChat, ...pastChats.filter((c) => c.id !== currentChat.id)]}
        currentChatId={currentChat.id}
        userName={userName}
        isOpen={isSidebarOpen}
        agentStatus={agentStatus}
        onNewChat={startNewChat}
        onSelectChat={loadChat}
        onDeleteChat={setChatToDelete}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        {/* Mobile-only top bar: the sidebar is a drawer below 1024px */}
        <header className="flex items-center gap-3 border-b border-line px-4 py-3 lg:hidden">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="rounded-md p-1.5 text-ink hover:bg-paper"
            aria-label="Open chat list"
          >
            <MenuIcon />
          </button>
          <span className="font-display text-lg font-bold">
            OpsAI<span className="text-signal">.</span>
          </span>
        </header>

        <div className="flex-1 overflow-y-auto">
          {hasMessages ? (
            <Conversation messages={currentChat.messages} isLoading={isLoading} />
          ) : (
            <EmptyState userName={userName} onPickQuestion={sendMessage} />
          )}
        </div>

        <Composer
          value={inputText}
          onChange={setInputText}
          onSubmit={() => sendMessage(inputText)}
          isLoading={isLoading}
          placeholder={
            userName
              ? "Ask about costs, vendors, assets or operations…"
              : "Ask a question, or tell me your name…"
          }
        />
      </main>
    </div>
  );
}
