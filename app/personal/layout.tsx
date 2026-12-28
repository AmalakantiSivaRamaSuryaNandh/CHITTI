import { requireUser } from "@/lib/edition";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser("PERSONAL");
  return children;
}
