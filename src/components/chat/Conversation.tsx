import { useEffect, useRef } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Message } from "@/lib/types";
import { formatTime } from "@/lib/chat-utils";

// Wrap every Markdown table in a scrollable box so wide results
// don't break the layout on small screens.
const markdownComponents: Components = {
  table: ({ children }) => (
    <div className="table-wrap">
      <table>{children}</table>
    </div>
  ),
};

function Question({ message }: { message: Message }) {
  return (
    <div className="animate-rise pt-10 first:pt-0">
      <time className="text-sm text-slate" dateTime={message.timestamp.toISOString()}>
        You asked at {formatTime(message.timestamp)}
      </time>
      <h2 className="mt-1 whitespace-pre-wrap font-display text-2xl font-semibold leading-tight tracking-tight sm:text-[1.75rem]">
        {message.text}
      </h2>
    </div>
  );
}

function Answer({ message }: { message: Message }) {
  if (message.isError) {
    return (
      <div role="alert" className="animate-rise mt-4 border-l-2 border-alert pl-4 text-alert">
        {message.text}
      </div>
    );
  }

  return (
    <div className="animate-rise mt-4 border-l-2 border-line pl-4 sm:pl-5">
      <div className="answer">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
          {message.text}
        </ReactMarkdown>
      </div>
    </div>
  );
}

function Working() {
  return (
    <div className="mt-4 border-l-2 border-signal pl-4 sm:pl-5" aria-live="polite">
      <p className="text-slate">Querying your operations data…</p>
      <div className="mt-3 h-0.5 w-48 overflow-hidden rounded-full bg-line">
        <div className="animate-scan h-full w-1/4 rounded-full bg-signal" />
      </div>
    </div>
  );
}

type ConversationProps = {
  messages: Message[];
  isLoading: boolean;
};

export default function Conversation({ messages, isLoading }: ConversationProps) {
  const endRef = useRef<HTMLDivElement>(null);

  // Keep the latest question and answer in view.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  return (
    <div className="mx-auto max-w-reading px-5 py-10 sm:px-8">
      {messages.map((message) =>
        message.sender === "user" ? (
          <Question key={message.id} message={message} />
        ) : (
          <Answer key={message.id} message={message} />
        ),
      )}
      {isLoading && <Working />}
      <div ref={endRef} />
    </div>
  );
}
