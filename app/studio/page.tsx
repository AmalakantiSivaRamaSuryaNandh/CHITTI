import { requireUser } from "@/lib/edition";
import Studio from "./studio";
export default async function Page() {
  await requireUser();
  return (
    <>
      <h1>AI Studio</h1>
      <small>
        Train, retrieve, plan and evaluate. Sample inputs are editable. Model
        calls begin only when you run a tool.
      </small>
      <Studio />
    </>
  );
}
