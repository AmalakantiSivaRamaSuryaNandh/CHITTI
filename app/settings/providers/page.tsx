import Install from "@/components/ModelInstall";
import Limits from "@/components/Limits";
import { settings } from "@/lib/guard";
import { db } from "@/lib/db";
import ProviderPicker from "@/components/ProviderPicker";
export default async function Page() {
  const configs = await db.providerConfig.findMany({
    select: { provider: true, model: true, endpoint: true, isDefault: true },
  });
  return (
    <>
      <h1>AI providers</h1>
      <small>
        Choose a default to enable AI. Only your chosen provider receives
        prompts and workspace context. A test sends a short greeting.
      </small>
      <ProviderPicker configs={configs} />
      <Install />
      <Limits initial={settings()} />
    </>
  );
}
