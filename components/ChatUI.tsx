"use client";
import { useChat } from "@ai-sdk/react";
import { TextStreamChatTransport } from "ai";
type Message = { id: string; role: "assistant" | "user"; content: string };
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Send, Plus, Sparkles } from "lucide-react";
import Markdown from "react-markdown";
export default function ChatUI({
  session,
  sessions,
  initial,
  extra,
  prompt,
  historyEnabled,
  blockedExtra,
  provider,
}: {
  session: string;
  sessions: { id: string; title: string }[];
  initial: Message[];
  extra?: string;
  prompt?: string;
  historyEnabled: boolean;
  blockedExtra: boolean;
  provider?: string;
}) {
  const [offline, update] = useState(false);
  useEffect(() => {
    function status() {
      update(!navigator.onLine);
    }
    status();
    window.addEventListener("offline", status);
    window.addEventListener("online", status);
    return () => {
      window.removeEventListener("offline", status);
      window.removeEventListener("online", status);
    };
  }, []);
  const router = useRouter(),
    end = useRef<HTMLDivElement>(null);
  const [stopped, setStopped] = useState(false);
  const [input, setInput] = useState(prompt || "");
  const {
    messages: history,
    sendMessage,
    status,
    error,
    stop,
  } = useChat({
    id: session,
    messages: initial.map((m) => ({
      id: m.id,
      role: m.role,
      parts: [{ type: "text" as const, text: m.content }],
    })),
    transport: new TextStreamChatTransport({
      api: "/api/chat",
      prepareSendMessagesRequest: ({ messages }) => ({
        body: {
          session,
          extra,
          messages: messages.slice(-1).map((m) => ({
            role: m.role,
            content: m.parts
              .map((p) => (p.type === "text" ? p.text : ""))
              .join(""),
          })),
        },
      }),
    }),
    onFinish: ({ isAbort }) => {
      if (isAbort) setStopped(true);
      router.replace(
        "/chat?id=" +
          session +
          (extra ? "&extra=" + encodeURIComponent(extra) : ""),
      );
      router.refresh();
    },
  });
  const isLoading = status === "streaming" || status === "submitted";
  const messages = history.map((m) => ({
    id: m.id,
    role: m.role,
    content: m.parts.map((p) => (p.type === "text" ? p.text : "")).join(""),
  }));
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [history]);
  return (
    <div className="grid lg:grid-cols-[210px_1fr] gap-4">
      <Card className="p-3 stack max-h-40 lg:max-h-[75vh] overflow-auto">
        <Button asChild>
          <Link href="/chat" prefetch={false}>
            <Plus />
            New chat
          </Link>
        </Button>
        {sessions.map((s) => (
          <Link
            className={
              "truncate p-2 rounded-md hover:bg-muted " +
              (session === s.id ? "bg-secondary" : "")
            }
            href={"/chat?id=" + s.id}
            key={s.id}
          >
            {s.title}
          </Link>
        ))}
      </Card>
      <Card className="panel flex flex-col h-[69vh] lg:h-[78vh]">
        <div className="row border-b pb-4">
          <Sparkles className="text-primary" />
          <h2>Chat with Chitti</h2>
          <small>{provider}</small>
          {offline && (
            <p role="status">
              Offline · Local Ollama remains available. Remote questions stay
              here for you to edit and send manually.
            </p>
          )}
        </div>
        <div className="text-sm text-muted-foreground">
          {blockedExtra
            ? "Requested workspace details are off. Only enabled context will be sent. "
            : ""}
          {historyEnabled
            ? "Earlier conversation included. "
            : "Earlier messages excluded. "}
          <Link className="underline" href="/settings/providers#privacy">
            Review AI privacy
          </Link>
        </div>
        <div className="flex-1 overflow-auto space-y-4">
          {!messages.length && (
            <p className="text-center mt-16 text-muted-foreground">
              What’s on your mind?
            </p>
          )}
          {messages.map((m) => (
            <div
              key={m.id}
              className={
                "rich break-words p-4 pb-1 rounded-lg max-w-[90%] " +
                (m.role === "user"
                  ? "ml-auto bg-secondary w-fit"
                  : "bg-muted w-fit")
              }
            >
              <Markdown skipHtml disallowedElements={["img"]}>
                {m.content}
              </Markdown>
            </div>
          ))}
          {isLoading && <small role="status">Responding…</small>}
          {stopped && !isLoading && (
            <p role="status">Stopped. Partial replies are not saved. You can edit and retry your message.</p>
          )}
          {error && <p role="alert">Request failed. Check Settings and retry.</p>}
          {!isLoading && messages.some((m) => m.role === "user") && (
            <div className="row">
              <Button
                variant="outline"
                onClick={() =>
                  setInput(
                    [...messages].reverse().find((m) => m.role === "user")!
                      .content,
                  )
                }
              >
                Edit and retry
              </Button>
              <Link href="/settings/providers">Switch provider</Link>
            </div>
          )}
          <div ref={end} />
        </div>
        {provider ? (
          <form
            className="flex gap-2 items-end"
            onSubmit={(e) => {
              if (offline && provider !== "OLLAMA" && provider !== "CUSTOM") {
                e.preventDefault();
                return;
              }
              e.preventDefault();
              if (!input.trim() || isLoading) return;
              setStopped(false);
              void sendMessage({ text: input });
              setInput("");
            }}
          >
            <Textarea
              aria-label="Message"
              placeholder="Ask Chitti…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  if (!isLoading) e.currentTarget.form?.requestSubmit();
                }
              }}
            />
            {isLoading ? (
              <Button type="button" onClick={() => void stop()}>
                Stop
              </Button>
            ) : (
              <Button aria-label="Send">
                <Send />
              </Button>
            )}
          </form>
        ) : (
          <Button asChild>
            <Link href="/settings/providers">Choose a default provider</Link>
          </Button>
        )}
      </Card>
    </div>
  );
}
