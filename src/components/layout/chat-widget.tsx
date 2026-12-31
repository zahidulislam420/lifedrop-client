"use client";

import { Button } from "@heroui/react";
import { Bot, Droplet, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { apiFetch, errorMessage } from "@/lib/api";
import type { ChatMessage, ChatResponse } from "@/lib/types";

interface ChatItem extends ChatMessage {
  id: number;
  error?: boolean;
}

const GREETING: ChatMessage = {
  role: "assistant",
  content:
    "Hi, I'm the LifeDrop Assistant. Ask me anything about donating blood — eligibility, how often you can donate, what to eat before, or what to expect on the day.",
};

const QUICK_PROMPTS = [
  "Who can donate blood?",
  "How often can I donate?",
  "How should I prepare before donating?",
  "Which blood groups can donate to which?",
];

const PROVIDER_LABELS: Record<ChatResponse["provider"], string> = {
  anthropic: "AI powered",
  openai: "AI powered",
  "knowledge-base": "Quick answers",
};

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<ChatItem[]>([
    { id: 0, ...GREETING },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [provider, setProvider] = useState<ChatResponse["provider"] | null>(null);
  const nextId = useRef(1);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelId = useId();
  const titleId = useId();

  // Scroll to newest message whenever the conversation or typing state changes.
  useEffect(() => {
    const el = listRef.current;
    if (el && open) el.scrollTop = el.scrollHeight;
  }, [items, sending, open]);

  // Focus the input when the panel opens.
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, [open]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || sending) return;

    const history: ChatMessage[] = items
      .filter((item) => !item.error)
      .slice(-10)
      .map(({ role, content }) => ({ role, content }));

    const userItem: ChatItem = {
      id: nextId.current++,
      role: "user",
      content: message,
    };
    setItems((prev) => [...prev, userItem]);
    setInput("");
    setSending(true);

    try {
      const res = await apiFetch<ChatResponse>("/chat", {
        method: "POST",
        body: { message, history },
      });
      setProvider(res.provider);
      setItems((prev) => [
        ...prev,
        { id: nextId.current++, role: "assistant", content: res.reply },
      ]);
    } catch (err) {
      setItems((prev) => [
        ...prev,
        {
          id: nextId.current++,
          role: "assistant",
          content: `${errorMessage(err)} Please try again in a moment.`,
          error: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(input);
  }

  function handleReset() {
    setItems([{ id: nextId.current++, ...GREETING }]);
    setProvider(null);
    inputRef.current?.focus();
  }

  return (
    <>
      {open ? (
        <section
          id={panelId}
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          className="fixed bottom-24 right-4 z-50 flex h-[min(32rem,calc(100dvh-8rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl shadow-black/50 sm:right-6"
        >
          <header className="flex items-center justify-between gap-3 border-b border-border bg-surface-secondary px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand text-accent-foreground">
                <Bot className="size-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="truncate font-display text-sm font-semibold text-foreground"
                >
                  LifeDrop Assistant
                </h2>
                <p className="truncate text-xs text-muted">
                  {provider ? PROVIDER_LABELS[provider] : "Blood donation help"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="inline-flex size-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-tertiary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <X className="size-4" aria-hidden />
            </button>
          </header>

          <div
            ref={listRef}
            aria-live="polite"
            aria-label="Chat messages"
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
          >
            {items.map((item) => (
              <div
                key={item.id}
                className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    item.role === "user"
                      ? "rounded-br-md bg-brand text-accent-foreground"
                      : item.error
                        ? "rounded-bl-md border border-danger/30 bg-danger-soft text-danger"
                        : "rounded-bl-md bg-surface-secondary text-foreground"
                  }`}
                >
                  {item.content}
                </div>
              </div>
            ))}

            {sending ? (
              <div className="flex justify-start">
                <div
                  className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-surface-secondary px-3.5 py-3 text-sm text-muted"
                  role="status"
                >
                  <span className="size-1.5 animate-bounce rounded-full bg-muted [animation-delay:-0.3s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-muted [animation-delay:-0.15s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-muted" />
                  <span className="sr-only">Assistant is typing</span>
                </div>
              </div>
            ) : null}

            {items.length <= 1 && !sending ? (
              <div className="pt-1">
                <p className="flex items-center gap-1.5 px-1 text-xs font-medium text-muted">
                  <Sparkles className="size-3.5 text-brand" aria-hidden />
                  Try asking
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void send(prompt)}
                      className="rounded-full border border-border bg-background px-3 py-1.5 text-left text-xs text-foreground transition-colors hover:border-brand/50 hover:bg-brand-soft hover:text-brand-soft-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-border bg-surface-secondary p-3"
          >
            <div className="flex items-end gap-2">
              <label htmlFor={`${panelId}-input`} className="sr-only">
                Message the LifeDrop Assistant
              </label>
              <input
                id={`${panelId}-input`}
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about blood donation…"
                maxLength={1000}
                autoComplete="off"
                className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-field px-3 text-sm text-foreground placeholder:text-muted focus-visible:border-brand focus-visible:outline-none"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isIconOnly
                isDisabled={!input.trim() || sending}
                aria-label="Send message"
                className="size-10 rounded-xl"
              >
                <Send className="size-4" aria-hidden />
              </Button>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 px-1">
              <p className="text-[11px] leading-snug text-muted">
                General information only — not medical advice.
              </p>
              {items.length > 1 ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="shrink-0 text-[11px] font-medium text-muted underline-offset-2 hover:text-foreground hover:underline"
                >
                  New chat
                </button>
              ) : null}
            </div>
          </form>
        </section>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close LifeDrop Assistant" : "Open LifeDrop Assistant"}
        aria-expanded={open}
        aria-controls={panelId}
        className="fixed bottom-5 right-4 z-50 inline-flex size-14 items-center justify-center rounded-full bg-brand text-accent-foreground shadow-lg shadow-brand/30 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus active:scale-95 sm:right-6"
      >
        {open ? (
          <X className="size-6" aria-hidden />
        ) : (
          <>
            <MessageCircle className="size-6" aria-hidden />
            <span className="pointer-events-none absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full border-2 border-background bg-background text-brand">
              <Droplet className="size-3 fill-brand" aria-hidden />
            </span>
          </>
        )}
      </button>
    </>
  );
}
