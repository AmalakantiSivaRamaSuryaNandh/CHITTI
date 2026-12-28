import { requireUser, active } from "@/lib/edition";
import { db } from "@/lib/db";
import ChatUI from "@/components/ChatUI";
import { settings } from "@/lib/guard";
import { selectedExtra } from "@/lib/privacy";
import { randomUUID } from "crypto";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; extra?: string; prompt?: string }>;
}) {
  await requireUser();
  const q = await searchParams;
  const prefs = settings().privacy;
  const sessions = await db.chatSession.findMany({
    orderBy: { updatedAt: "desc" },
  });
  const id = sessions.find((s) => s.id === q.id)?.id || randomUUID();
  const history = await db.chatMessage.findMany({
    where: { sessionId: id },
    orderBy: { createdAt: "asc" },
  });
  return (
    <ChatUI
      key={id}
      session={id}
      sessions={sessions}
      initial={history.map((m) => ({
        id: m.id,
        content: m.content,
        role: m.role === "USER" ? "user" : "assistant",
      }))}
      provider={(await active())?.provider}
      extra={q.extra}
      historyEnabled={prefs.history}
      blockedExtra={!!q.extra && !selectedExtra(q.extra, prefs)}
      prompt={q.prompt}
    />
  );
}
