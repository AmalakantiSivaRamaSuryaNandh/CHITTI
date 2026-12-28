import "./globals.css";
import { daily } from "@/lib/recovery";
import Sidebar from "@/components/Sidebar";
import { active, profile } from "@/lib/edition";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "CHITTI · AI companion",
  description: "Your personal and study workspace",
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await profile();
  if (user) daily();
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Sidebar user={user} provider={(await active())?.model}>
          {children}
        </Sidebar>
      </body>
    </html>
  );
}
