"use client";

import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { BotMessageSquare, Send, Sparkles, X } from "lucide-react";

import { Isotipo } from "@/components/brand/Isotipo";
import { site } from "@/config/site";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

// Chat con Marti, el asesor de n8n. Habla con el webhook del canal web; la respuesta llega completa (JSON con output).
// La conversación vive en sessionStorage: sobrevive a cambiar de página, no a cerrar la pestaña.

type Message = { role: "user" | "bot"; text: string };

const STORAGE_KEY = "valmarti-chat";
const GREETING: Message = {
  role: "bot",
  text: "Hola, soy Marti, asesor de VALMARTI. ¿Qué producto busca o qué quiere preparar?",
};
const ERROR_TEXT = `No pude responder en este momento. Inténtelo de nuevo o escríbanos por WhatsApp al ${site.whatsappDisplay}.`;

function loadState(): { sessionId: string; messages: Message[] } {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved?.sessionId && Array.isArray(saved.messages)) return saved;
  } catch {}
  return { sessionId: crypto.randomUUID(), messages: [GREETING] };
}

/** Lee la respuesta del webhook: NDJSON en streaming ({type:"item",content}) o JSON con output. */
async function readReply(res: Response, onText: (text: string) => void): Promise<string> {
  if (!res.body) throw new Error("Sin respuesta");
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let raw = "";
  let buffer = "";
  let text = "";
  let streamed = false;

  const handleLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const chunk = JSON.parse(trimmed);
      if (chunk?.type === "item" && typeof chunk.content === "string") {
        streamed = true;
        text += chunk.content;
        onText(text);
      } else if (chunk?.type === "begin" && text && !text.endsWith("\n")) {
        streamed = true;
        text += "\n\n";
      } else if (chunk?.type === "error") {
        throw new Error(String(chunk.content ?? "Error"));
      } else if (chunk?.type) {
        streamed = true;
      }
    } catch (error) {
      if (error instanceof SyntaxError) return;
      throw error;
    }
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    const piece = decoder.decode(value, { stream: true });
    raw += piece;
    buffer += piece;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    lines.forEach(handleLine);
  }
  handleLine(buffer);

  if (!streamed) {
    const data = JSON.parse(raw);
    text = String((Array.isArray(data) ? data[0] : data)?.output ?? "");
  }
  return text.trim();
}

/** Convierte las URLs del texto en enlaces, sin interpretar HTML. */
function linkify(line: string): ReactNode[] {
  return line.split(/(https?:\/\/[^\s)]+)/g).map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="break-all font-semibold underline underline-offset-2">
        {part}
      </a>
    ) : (
      <Fragment key={i}>{part.replace(/\*\*/g, "")}</Fragment>
    ),
  );
}

function MessageText({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => {
        const bullet = /^\s*[-•*]\s+/.test(line);
        const content = linkify(line.replace(/^\s*[-•*]\s+/, ""));
        if (!line.trim()) return <div key={i} className="h-2" />;
        return bullet ? (
          <div key={i} className="flex gap-2 pl-1">
            <span aria-hidden="true">•</span>
            <span>{content}</span>
          </div>
        ) : (
          <p key={i}>{content}</p>
        );
      })}
    </>
  );
}

export function ChatAdvisor() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<{ sessionId: string; messages: Message[] } | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (state) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [state]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const setLastBot = (text: string) =>
    setState((s) => (s ? { ...s, messages: [...s.messages.slice(0, -1), { role: "bot", text }] } : s));

  async function send(e?: FormEvent) {
    e?.preventDefault();
    const text = input.trim();
    if (!text || busy || !state) return;
    setInput("");
    setBusy(true);
    setState({ ...state, messages: [...state.messages, { role: "user", text }, { role: "bot", text: "" }] });
    try {
      const res = await fetch(site.chatWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sendMessage", sessionId: state.sessionId, chatInput: text }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const reply = await readReply(res, setLastBot);
      setLastBot(reply || ERROR_TEXT);
    } catch {
      setLastBot(ERROR_TEXT);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  return (
    <>
      {open && state && (
        <div
          role="dialog"
          aria-label="Chat con Marti, asesor de VALMARTI"
          className="fixed inset-x-0 bottom-0 z-60 flex h-[85dvh] flex-col overflow-hidden rounded-t-2xl bg-card text-card-foreground shadow-2xl ring-1 ring-black/5 sm:inset-x-auto sm:right-6 sm:bottom-40 sm:h-[min(600px,calc(100dvh-12rem))] sm:w-[380px] sm:rounded-2xl"
        >
          <div className="flex items-center gap-3 bg-primary px-4 py-3 text-primary-foreground">
            <span className="flex size-9 items-center justify-center rounded-full bg-primary-foreground">
              <Isotipo className="size-6 text-accent" />
            </span>
            <div className="flex-1 leading-tight">
              <p className="font-display text-sm font-semibold">Marti · VALMARTI</p>
              <p className="text-xs text-primary-foreground/80">Asesor de ventas en línea</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="flex size-9 items-center justify-center rounded-full hover:bg-primary-foreground/10"
            >
              <X className="size-5" />
            </button>
          </div>

          <div ref={listRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto bg-mist px-4 py-4 text-sm leading-relaxed">
            {state.messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={
                    m.role === "user"
                      ? "max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-primary-foreground"
                      : "max-w-[85%] rounded-2xl rounded-bl-sm bg-card px-3.5 py-2 shadow-sm"
                  }
                >
                  {m.text ? (
                    <MessageText text={m.text} />
                  ) : (
                    <span className="flex gap-1 py-1.5" aria-label="Marti está escribiendo">
                      <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
                      <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:150ms]" />
                      <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:300ms]" />
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={send} className="flex items-end gap-2 border-t border-border bg-card p-3">
            <label htmlFor="chat-input" className="sr-only">
              Escriba su mensaje
            </label>
            <textarea
              id="chat-input"
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={1000}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
              placeholder="Escriba su mensaje…"
              className="max-h-32 min-h-10 flex-1 resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Enviar"
              className="flex size-10 items-center justify-center rounded-full bg-accent text-primary-deep transition-colors hover:bg-accent-hover disabled:opacity-50"
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          if (!state) setState(loadState());
          if (!open) track("chat_marti_abierto");
          setOpen((v) => !v);
        }}
        aria-label={open ? "Cerrar chat con Marti" : "Abrir chat con Marti, asesor con inteligencia artificial"}
        aria-expanded={open}
        className="group fixed right-4 bottom-22 z-50 flex items-center gap-3 sm:right-6 sm:bottom-24"
      >
        <span
          role="tooltip"
          className="pointer-events-none hidden rounded-full bg-primary px-4 py-2 font-display text-sm font-medium text-primary-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block"
        >
          Pregúntale a Marti, asesor con IA
        </span>
        <span
          className={cn(
            "relative isolate flex size-14 items-center justify-center rounded-full bg-accent text-primary-deep shadow-lg transition-transform duration-200 group-hover:scale-105",
            // Misma onda que WhatsApp, en naranja y a destiempo para que se alternen.
            !open && "fab-pulse [--fab-pulse-color:var(--accent)] [--fab-pulse-delay:1.2s]",
          )}
        >
          {open ? (
            <X className="size-7" />
          ) : (
            <>
              <BotMessageSquare className="size-7" strokeWidth={1.8} />
              <span
                aria-hidden="true"
                className="absolute -top-1.5 -right-1.5 flex h-6 items-center gap-0.5 rounded-full border-2 border-background bg-primary pr-1.5 pl-1 font-display text-[10px] font-bold text-primary-foreground"
              >
                <Sparkles className="size-3 text-accent" strokeWidth={2.2} />
                IA
              </span>
            </>
          )}
        </span>
      </button>
    </>
  );
}
