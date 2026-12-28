import { z } from "zod";

export const privacy = z.object({
  localOnly: z.boolean().default(false),
  redact: z.boolean().default(true),
  history: z.boolean().default(false),
  profile: z.boolean().default(false),
  tasks: z.boolean().default(false),
  goals: z.boolean().default(false),
  finance: z.boolean().default(false),
  journal: z.boolean().default(false),
  study: z.boolean().default(false),
});
export type Privacy = z.infer<typeof privacy>;
export const choices: Record<keyof Privacy, string> = {
  localOnly: "Limit model calls to loopback endpoints",
  redact: "Mask common email addresses and international phone numbers",
  history: "Earlier messages in this conversation",
  profile: "Your name",
  tasks: "Your five most recent tasks and due dates",
  goals: "Active goal titles, progress and selected goal details",
  finance: "Monthly totals and requested category breakdowns",
  journal: "Last seven days of entries when you request a journal reflection",
  study: "Subjects, progress, recent marks and upcoming exams",
};

export function mask(text: string) {
  return text
    .replace(/[\w.%+-]{1,128}@[\w.-]{1,253}\.[a-z]{2,63}\b/gi, "[email]")
    .replace(/\+\d(?:[ \-.()]?\d){7,14}(?!\d)/g, "[phone]");
}

export function selectedExtra(extra: string | undefined, prefs: Privacy) {
  if (extra === "finance" && prefs.finance) return extra;
  if (extra === "journal" && prefs.journal) return extra;
  if (extra?.startsWith("goal:") && prefs.goals) return extra;
  return undefined;
}

export function conversation<T>(messages: T[], prefs: Privacy) {
  return prefs.history ? messages : messages.slice(-1);
}
