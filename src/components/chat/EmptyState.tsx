import { EXAMPLE_QUESTIONS } from "@/lib/chat-utils";

type EmptyStateProps = {
  userName: string;
  onPickQuestion: (question: string) => void;
};

export default function EmptyState({ userName, onPickQuestion }: EmptyStateProps) {
  return (
    <div className="mx-auto flex min-h-full max-w-reading flex-col justify-center px-5 py-12 sm:px-8">
      <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
        {userName ? `${userName}, what` : "What"} do you want to know about your operations?
      </h1>
      <p className="mt-5 max-w-lg text-lg text-slate">
        Ask in plain language. OpsAI writes the SQL, runs it on your operations database and
        answers with the numbers.
      </p>

      <ul className="mt-10 border-t border-line">
        {EXAMPLE_QUESTIONS.map((question) => (
          <li key={question} className="border-b border-line">
            <button
              onClick={() => onPickQuestion(question)}
              className="group flex w-full items-baseline justify-between gap-4 py-4 text-left text-ink hover:text-ink"
            >
              <span className="decoration-signal decoration-2 underline-offset-4 group-hover:underline">
                {question}
              </span>
              <span className="shrink-0 text-sm text-slate opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                Ask
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
