import { db } from "./db";
import { redirect } from "next/navigation";
import { cache } from "react";
export const profile = cache(() => db.user.findFirst());
export async function requireUser(edition?: "PERSONAL" | "STUDENT") {
  const user = await profile();
  if (!user) redirect("/onboarding");
  if (edition && edition !== user.edition) redirect("/");
  return user;
}
export const active = cache(() =>
  db.providerConfig.findFirst({
    where: { isDefault: true },
    select: { model: true, provider: true },
  }),
);
