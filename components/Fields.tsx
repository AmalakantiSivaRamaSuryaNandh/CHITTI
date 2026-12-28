"use client";
import { Button } from "./ui/button";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "./ui/select";
import { useState } from "react";
import { Input } from "./ui/input";
import { today } from "@/lib/dates";
export function Pick({
  name,
  items,
  label,
  onChange,
  value,
}: {
  name: string;
  items: { id: string; name: string }[];
  label: string;
  onChange?: (v: string) => void;
  value?: string;
}) {
  return (
    <Select
      required
      name={name}
      value={value}
      onValueChange={onChange}
      disabled={!items.length}
    >
      <SelectTrigger aria-label={label}>
        <SelectValue placeholder={items.length ? label : "No options yet"} />
      </SelectTrigger>
      <SelectContent>
        {items.map((i) => (
          <SelectItem key={i.id} value={i.id}>
            {i.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
export function DateField({ label = "Date", name = "date", optional = false }) {
  return (
    <label>
      {label}
      <Input
        type="date"
        name={name}
        required={!optional}
        defaultValue={optional ? undefined : today()}
      />
    </label>
  );
}
export function Entry({
  action,
  children,
  title,
  disabled,
}: {
  action: (f: FormData) => Promise<void>;
  children?: React.ReactNode;
  title: string;
  disabled?: boolean;
}) {
  const [busy, set] = useState(false),
    [error, report] = useState(""),
    [key, reset] = useState(0);
  return (
    <form
      className="stack"
      key={key}
      onSubmit={async (e) => {
        e.preventDefault();
        set(true);
        report("");
        try {
          await action(new FormData(e.currentTarget));
          reset((k) => k + 1);
        } catch {
          report("Check the values and try again.");
        } finally {
          set(false);
        }
      }}
    >
      {children}
      <Button disabled={disabled || busy}>{busy ? "Saving…" : title}</Button>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}
