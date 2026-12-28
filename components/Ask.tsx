import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "./ui/button";
export default function Ask({
  extra,
  children,
  prompt,
}: {
  extra: string;
  children: string;
  prompt: string;
}) {
  return (
    <Button
      className="h-auto whitespace-normal py-3"
      variant="secondary"
      asChild
    >
      <Link href={{ pathname: "/chat", query: { extra, prompt } }}>
        <Sparkles />
        {children}
      </Link>
    </Button>
  );
}
