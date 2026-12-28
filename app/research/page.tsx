import { requireUser } from "@/lib/edition";
import { db } from "@/lib/db";
import Link from "next/link";
import Lab from "./lab";
export default async function Research() {
  await requireUser();
  const models = await db.providerConfig.findMany({
    select: { id: true, provider: true, model: true, isDefault: true },
    orderBy: { isDefault: "desc" },
  });
  return (
    <>
      <div className="stack gap-2">
        <h1>Research Lab</h1>
        <small>
          Ask questions about course notes or compare how two models answer the
          same test set.
        </small>
      </div>
      <Link href="/research/workbench" className="text-primary font-semibold">
        Open Research Workbench →
      </Link>
      <Lab models={models} />
    </>
  );
}
