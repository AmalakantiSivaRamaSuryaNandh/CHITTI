import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import manifest from "@/package.json";

export default function About() {
  return (
    <div className="stack max-w-xl">
      <Link href="/settings" className="row w-fit text-muted-foreground hover:text-foreground">
        <ArrowLeft size={16} /> Settings
      </Link>
      <h1>About</h1>
      <Card className="panel">
        <div className="row">
          <img src="/icon.svg" width={44} height={44} alt="" />
          <div>
            <h2>Chitti v{manifest.version}</h2>
            <p>Built by Amalakanti Siva Rama Surya Nandh</p>
          </div>
        </div>
        <p className="border-t pt-4 italic leading-relaxed text-muted-foreground">
          Dedicated to a classmate who taught me that knowledge is for sharing.
        </p>
      </Card>
    </div>
  );
}
