import { db } from "@/lib/db";
import Studio from "./studio";
export default async function Page() {
  return (
    <>
      <h1>Study material</h1>
      <Studio
        subjects={await db.subject.findMany({ include: { topics: true } })}
        history={await db.material.findMany({ orderBy: { createdAt: "desc" } })}
      />
    </>
  );
}
