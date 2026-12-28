"use server";
import { db } from "@/lib/db";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
export async function choose(input: unknown) {
  const data = z
    .object({
      name: z.string().trim().min(1).max(60),
      edition: z.enum(["PERSONAL", "STUDENT"]),
    })
    .parse(input);
  await db.user.upsert({
    where: { id: "local" },
    create: { id: "local", ...data },
    update: data,
  });
  revalidatePath("/", "layout");
  redirect("/");
}
