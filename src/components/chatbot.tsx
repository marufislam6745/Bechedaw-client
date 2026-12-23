
"use client";

import { useEffect, useRef, useState, FormEvent } from "react";
import {
  Bot,
  X,
  Send,
  MessageCircle,
  Sparkles,
  User,
  Minimize2,
  ShoppingBag,
  ShieldCheck,
  Loader2,
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const INITIAL_MESSAGE: Message = {
  role: "assistant",
  content:
    "হ্যালো! 👋 Bechedaw AI Assistant-এ আপনাকে স্বাগতম।\n\nআপনি কি কোনো পণ্য খুঁজছেন, বিক্রি করতে চান, নাকি আমাদের প্ল্যাটফর্ম সম্পর্কে কিছু জানতে চান? আমি আপনাকে সাহায্য করতে প্রস্তুত!",
};

const SUGGESTED_QUESTIONS = [
  "কীভাবে পণ্য কিনব?",
  "কীভাবে পণ্য বিক্রি করব?",
  "Bechedaw কীভাবে কাজ করে?",
];

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    INITIAL_MESSAGE,
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const handleSubmit = async (
    event?: FormEvent<HTMLFormElement>,
    suggestedText?: string
  ) => {
    event?.preventDefault();

    const text = (suggestedText ?? input).trim();

    if (!text || isLoading) return;

    const nextMessages: Message[] = [
      ...messages,
      { role: "user", content: text },
    ];

    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: nextMessages,
        }),
      });

      const data: { reply?: string; error?: string } =
        await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Request failed");
      }

      if (!data.reply) {
        throw new Error("AI থেকে কোনো উত্তর পাওয়া যায়নি।");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply!,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "দুঃখিত! আবার চেষ্টা করুন।"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open AI Assistant"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-full bg-purple-600 p-3 text-white shadow-xl shadow-purple-600/25 transition-all duration-300 hover:-translate-y-1 hover:bg-purple-700 sm:px-5 sm:py-4"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
            <MessageCircle size={21} />

            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-purple-600 bg-green-400" />
          </span>

          <span className="hidden text-sm font-semibold sm:inline">
            Ask Bechedaw
          </span>
        </button>
      )}

      {/* Chatbot Window */}
      {isOpen && (
        <section
          className="fixed bottom-5 right-5 z-50 flex h-[min(620px,85vh)] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-2xl shadow-purple-900/15"
          aria-label="Bechedaw AI Chat"
        >
          {/* Header */}
          <div className="relative overflow-hidden bg-linear-to-r from-purple-700 to-violet-600 px-5 py-5 text-white">
            <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10" />
            <div className="absolute -bottom-12 right-20 h-28 w-28 rounded-full bg-white/10" />

            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-white/15">
                  <Bot size={28} />
                </div>

                <div>
                  <h3 className="font-bold">
                    Bechedaw AI
                  </h3>

                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-green-400" />
                    <p className="text-xs text-purple-100">
                      Your Marketplace Assistant
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Minimize chatbot"
                  className="rounded-lg p-2 transition hover:bg-white/20"
                >
                  <Minimize2 size={19} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chatbot"
                  className="rounded-lg p-2 transition hover:bg-white/20"
                >
                  <X size={21} />
                </button>
              </div>
            </div>
          </div>

          {/* Information Bar */}
          <div className="flex items-center gap-2 border-b border-purple-100 bg-purple-50 px-4 py-2.5">
            <ShieldCheck
              size={16}
              className="text-purple-600"
            />

            <p className="text-xs text-purple-800">
              Your smart assistant for buying and selling.
            </p>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-5 overflow-y-auto bg-[#faf9ff] p-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex items-end gap-2 ${message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                  }`}
              >
                {message.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-100 text-purple-700">
                    <Bot size={18} />
                  </div>
                )}

                <div
                  className={`max-w-[82%] whitespace-pre-wrap wrap-break-words rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === "user"
                      ? "rounded-br-sm bg-linear-to-r from-purple-600 to-violet-600 text-white shadow-md shadow-purple-600/15"
                      : "rounded-bl-sm border border-purple-100 bg-white text-slate-700 shadow-sm"
                    }`}
                >
                  {message.content}
                </div>

                {message.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                    <User size={17} />
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex items-end gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-purple-700">
                  <Bot size={18} />
                </div>

                <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-purple-100 bg-white px-4 py-3 shadow-sm">
                  <Loader2
                    size={16}
                    className="animate-spin text-purple-600"
                  />

                  <span className="text-xs text-purple-500">
                    Bechedaw AI is thinking...
                  </span>
                </div>
              </div>
            )}

            {/* Suggested Questions */}
            {messages.length === 1 && !isLoading && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-purple-700">
                  <Sparkles
                    size={15}
                    className="text-violet-600"
                  />
                  QUICK QUESTIONS
                </div>

                {SUGGESTED_QUESTIONS.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() =>
                      handleSubmit(undefined, question)
                    }
                    className="block w-full rounded-xl border border-purple-100 bg-white px-4 py-3 text-left text-sm text-slate-700 transition hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700"
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {error}

                <button
                  type="button"
                  onClick={() => setError("")}
                  className="ml-2 font-semibold underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="border-t border-purple-100 bg-white p-4">
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 rounded-xl border border-purple-200 bg-purple-50/50 p-2 transition focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-100"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(event) =>
                  setInput(event.target.value)
                }
                placeholder="আপনার প্রশ্ন লিখুন..."
                disabled={isLoading}
                className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-600 text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send size={18} />
              </button>
            </form>

            <div className="mt-3 flex items-center justify-center gap-1.5">
              <ShoppingBag
                size={13}
                className="text-purple-600"
              />

              <p className="text-[11px] text-slate-400">
                Powered by Bechedaw AI
              </p>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
