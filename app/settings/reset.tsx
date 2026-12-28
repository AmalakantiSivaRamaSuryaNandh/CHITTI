"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
export default function Reset() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-fit" variant="destructive">
          Delete all data
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Erase both editions?</DialogTitle>
        <DialogDescription>
          All local recovery copies, records, chats and provider configurations will be permanently
          erased.
        </DialogDescription>
        <Button
          variant="destructive"
          onClick={async () => {
            if (
              (
                await fetch("/api/export", {
                  method: "DELETE",
                  headers: { "x-confirm": "erase" },
                })
              ).ok
            )
              location.assign("/onboarding");
            else alert("Reset failed");
          }}
        >
          Yes, delete everything
        </Button>
      </DialogContent>
    </Dialog>
  );
}
