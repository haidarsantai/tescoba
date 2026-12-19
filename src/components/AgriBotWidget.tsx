"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { MessageCircle, Send, Sparkles, X } from "lucide-react";
import { useAgrilinc } from "@/context/AgrilincContext";
import { DEMO_SESSION_RESET_EVENT } from "@/context/AuthContext";

const prompts = [
  "What is Agrilinc?",
  "How does escrow work?",
  "Current rice straw price?",
  "How do farmers list waste?",
];

const WELCOME_MESSAGE = {
  from: "bot" as const,
  text: "Hi! I’m AgriBot. What can I help you find today?",
};

function inlineMarkdown(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    return <Fragment key={index}>{part.replace(/\*/g, "")}</Fragment>;
  });
}

function MessageContent({ text }: { text: string }) {
  const blocks = text.trim().split(/\n\s*\n/);
  return (
    <div className="space-y-2">
      {blocks.map((block, blockIndex) => {
        const lines = block.split(/\r?\n/);
        const bulletItems = lines.map((line) => line.match(/^\s*[-*]\s+(.+)$/)?.[1]);
        if (bulletItems.every(Boolean)) {
          return <ul key={blockIndex} className="list-disc space-y-1 pl-5">{bulletItems.map((item, index) => <li key={index}>{inlineMarkdown(item || "")}</li>)}</ul>;
        }
        const numberedItems = lines.map((line) => line.match(/^\s*\d+[.)]\s+(.+)$/)?.[1]);
        if (numberedItems.every(Boolean)) {
          return <ol key={blockIndex} className="list-decimal space-y-1 pl-5">{numberedItems.map((item, index) => <li key={index}>{inlineMarkdown(item || "")}</li>)}</ol>;
        }
        return (
          <p key={blockIndex}>
            {lines.map((line, index) => (
              <Fragment key={index}>
                {line.replace(/^#{1,4}\s+/, "") ? inlineMarkdown(line.replace(/^#{1,4}\s+/, "")) : null}
                {index < lines.length - 1 && <br />}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

export function AgriBotWidget() {
  const { products } = useAgrilinc();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<{ from: "bot" | "user"; text: string }[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const latestMessageRef = useRef<HTMLDivElement>(null);
  const requestControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    latestMessageRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  useEffect(() => {
    const resetSession = () => {
      requestControllerRef.current?.abort();
      requestControllerRef.current = null;
      setMessages([WELCOME_MESSAGE]);
      setInput("");
      setSending(false);
      setOpen(false);
    };
    window.addEventListener(DEMO_SESSION_RESET_EVENT, resetSession);
    return () => window.removeEventListener(DEMO_SESSION_RESET_EVENT, resetSession);
  }, []);

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || sending) return;

    const conversation = [...messages, { from: "user" as const, text: message }];
    setMessages(conversation);
    setInput("");
    setSending(true);
    const controller = new AbortController();
    requestControllerRef.current = controller;

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: conversation.slice(-20).map((item) => ({
            role: item.from === "bot" ? "model" : "user",
            text: item.text,
          })),
          listings: products.slice(0, 30).map(({ name, category, location, price, stock }) => ({
            name, category, location, price, stock,
          })),
        }),
      });
      const result = await response.json() as { text?: string; error?: string };
      if (controller.signal.aborted) return;
      const answer = result.text;
      if (!response.ok || !answer) {
        throw new Error(result.error || "AgriBot could not answer right now.");
      }
      setMessages((current) => [...current, { from: "bot", text: answer }]);
    } catch (error) {
      if (controller.signal.aborted) return;
      setMessages((current) => [
        ...current,
        {
          from: "bot",
          text: error instanceof Error ? error.message : "AgriBot could not answer right now.",
        },
      ]);
    } finally {
      if (requestControllerRef.current === controller) {
        requestControllerRef.current = null;
        setSending(false);
      }
    }
  };
  return (
    <>
      {open && <section className="fixed bottom-24 right-5 z-50 w-[calc(100%-40px)] max-w-sm overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-2xl">
        <header className="flex items-center justify-between bg-[#0F2E12] px-5 py-4 text-white">
          <div className="flex items-center gap-2 font-bold"><Sparkles size={18} /> AgriBot</div>
          <button onClick={() => setOpen(false)}><X size={20} /></button>
        </header>
        <div className="h-72 overflow-y-auto p-4" aria-live="polite">
          {messages.map((message, index) => <div key={index} className={`mb-3 max-w-[85%] rounded-2xl px-4 py-3 text-sm ${message.from === "bot" ? "bg-[#F0F5EC] text-[#0F2E12]" : "ml-auto bg-[#245A1F] text-white"}`}><MessageContent text={message.text}/></div>)}
          {sending && <p className="mb-3 max-w-[85%] rounded-2xl bg-[#F0F5EC] px-4 py-3 text-sm text-[#0F2E12]">AgriBot is thinking...</p>}
          <div ref={latestMessageRef} />
        </div>
        <div className="flex flex-wrap gap-2 border-t p-3">
          {prompts.map((prompt) => <button key={prompt} disabled={sending} onClick={() => void send(prompt)} className="rounded-full border border-[#A9C78B] px-3 py-1.5 text-xs font-semibold text-[#245A1F] disabled:opacity-50">{prompt}</button>)}
          <form onSubmit={(event) => { event.preventDefault(); void send(input); }} className="mt-1 flex w-full gap-2">
            <input value={input} onChange={(event) => setInput(event.target.value)} maxLength={2000} placeholder="Ask AgriBot..." className="field min-w-0 flex-1" />
            <button type="submit" disabled={sending || !input.trim()} aria-label="Send message" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#245A1F] text-white disabled:opacity-50"><Send size={17}/></button>
          </form>
        </div>
      </section>}
      <div className="group fixed bottom-5 right-5 z-50 flex items-center gap-3">
        {!open && (
          <span aria-hidden="true" className="flex items-center gap-2 whitespace-nowrap rounded-full border border-[#DCE9D3] bg-white px-4 py-3 text-sm font-bold text-[#0F2E12] shadow-lg group-hover:hidden group-focus-within:hidden">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#6E9A47]" />
            Chat with AgriBot
            <Sparkles size={15} className="text-[#6E9A47]" />
          </span>
        )}
        <button
          onClick={() => setOpen(!open)}
          className="grid h-14 w-14 place-items-center rounded-full bg-[#245A1F] text-white shadow-xl transition-transform hover:scale-105"
          aria-label={open ? "Close AgriBot" : "Open AgriBot"}
          aria-expanded={open}
        >
          {open ? <X /> : <MessageCircle />}
        </button>
      </div>
    </>
  );
}
