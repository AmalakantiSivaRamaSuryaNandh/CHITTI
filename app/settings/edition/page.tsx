import EditionSwitcher from "@/components/EditionSwitcher";
import { requireUser } from "@/lib/edition";
import { Card } from "@/components/ui/card";
export default async function Page() {
  const user = await requireUser();
  return (
    <>
      <h1>Profile & edition</h1>
      <Card className="panel max-w-xl">
        <EditionSwitcher name={user.name} edition={user.edition} />
      </Card>
    </>
  );
}
