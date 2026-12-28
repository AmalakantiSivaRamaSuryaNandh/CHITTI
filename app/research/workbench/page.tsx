import { requireUser } from "@/lib/edition";
import Bench from "./bench";
export default async function Page() {
  const user = await requireUser();
  return <Bench name={user.name} />;
}
