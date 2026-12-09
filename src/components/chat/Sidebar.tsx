import type { Chat } from "@/lib/types";
import type { AgentStatus } from "@/hooks/useAgentStatus";
import { formatDay } from "@/lib/chat-utils";
import { CloseIcon, PlusIcon, TrashIcon } from "./Icons";
import StatusIndicator from "./StatusIndicator";

type SidebarProps = {
  chats: Chat[];
  currentChatId: string;
  userName: string;
  isOpen: boolean;
  agentStatus: AgentStatus;
  onNewChat: () => void;
  onSelectChat: (chat: Chat) => void;
  onDeleteChat: (chat: Chat) => void;
  onClose: () => void;
};

export default function Sidebar({
  chats,
  currentChatId,
  userName,
  isOpen,
  agentStatus,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onClose,
}: SidebarProps) {
  return (
    <>
      {/* Mobile backdrop: clicking outside closes the drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={onClose} aria-hidden />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-ink text-paper transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 pb-6 pt-6">
          <span className="font-display text-2xl font-bold tracking-tight">
            OpsAI<span className="text-signal">.</span>
          </span>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-paper/70 hover:bg-ink-soft hover:text-paper lg:hidden"
            aria-label="Close chat list"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="px-3">
          <button
            onClick={onNewChat}
            className="flex w-full items-center gap-2 rounded-lg border border-ink-line px-3 py-2.5 text-sm font-medium hover:border-signal hover:bg-ink-soft"
          >
            <PlusIcon />
            New chat
          </button>
        </div>

        <nav aria-label="Chats" className="mt-6 flex-1 overflow-y-auto px-3">
          <ul className="space-y-0.5">
            {chats.map((chat) => {
              const isActive = chat.id === currentChatId;
              return (
                <li key={chat.id} className="group relative">
                  <button
                    onClick={() => !isActive && onSelectChat(chat)}
                    aria-current={isActive ? "page" : undefined}
                    className={`w-full rounded-lg border-l-2 py-2.5 pl-3 pr-10 text-left ${
                      isActive
                        ? "border-signal bg-ink-soft"
                        : "border-transparent hover:bg-ink-soft"
                    }`}
                  >
                    <span className="block truncate text-sm">{chat.preview}</span>
                    <span className="block text-xs text-paper/50">{formatDay(chat.timestamp)}</span>
                  </button>
                  {!isActive && (
                    <button
                      onClick={() => onDeleteChat(chat)}
                      aria-label={`Delete chat "${chat.preview}"`}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-paper/50 opacity-0 hover:text-alert focus-visible:opacity-100 group-hover:opacity-100"
                    >
                      <TrashIcon />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="space-y-1 border-t border-ink-line px-5 py-4">
          {userName && <p className="text-sm">Signed in as {userName}</p>}
          <StatusIndicator status={agentStatus} />
        </div>
      </aside>
    </>
  );
}
