import Appearance from "@/components/Appearance";
import { Card } from "@/components/ui/card";
import Reset from "./reset";
export default function Settings() {
  return (
    <>
      <h1>Settings</h1>
      <Appearance />
      {[
        [
          "/settings/recovery",
          "Backup & recovery",
          "Restore local snapshots, import JSON and inspect events",
        ],
        [
          "/settings/edition",
          "Profile & edition",
          "Update your name or switch workspaces",
        ],
        [
          "/settings/providers",
          "AI providers",
          "Manage models, keys and connections",
        ],
        [
          "/api/export",
          "Export JSON",
          "Download your records and encrypted provider configurations",
        ],
        ["/settings/about", "About", "Version, author and dedication"],
      ].map(([href, title, info]) => (
        <Card className="panel hover:border-primary" key={href}>
          <a href={href} className="block">
            <h2>{title} →</h2>
            <small>{info}</small>
          </a>
        </Card>
      ))}
      <Reset />
    </>
  );
}
