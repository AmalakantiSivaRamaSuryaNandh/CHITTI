"use client";
import { useForm } from "react-hook-form";
import { Form } from "./ui/form";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { GraduationCap, ArrowRight, Check, UserRound } from "lucide-react";
import { choose } from "@/app/onboarding/action";
export default function EditionSwitcher({ name = "", edition = "" }) {
  const form = useForm({ defaultValues: { name, edition } });
  return (
    <Form {...form}>
      <form
        className="stack gap-6"
        onSubmit={form.handleSubmit((v) => choose(v))}
      >
        <label className="stack gap-2 font-medium">
          Your name
          <Input
            className="h-12 bg-card"
            placeholder="Enter your name"
            required
            maxLength={60}
            pattern=".*\S.*"
            {...form.register("name")}
          />
        </label>
        <fieldset className="stack gap-3">
          <legend className="font-medium mb-3">Choose your edition</legend>
          {["PERSONAL", "STUDENT"].map((v, i) => {
            const Icon = i ? GraduationCap : UserRound,
              selected = form.watch("edition") === v;
            return (
              <label
                key={v}
                className={
                  "flex items-center gap-4 border rounded-lg p-4 cursor-pointer hover:border-primary focus-within:ring-2 " +
                  (selected ? "bg-secondary border-primary" : "")
                }
              >
                <input
                  type="radio"
                  className="sr-only"
                  required
                  value={v}
                  {...form.register("edition")}
                />
                <span
                  className={
                    "p-3 rounded-md " +
                    (i
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-violet-100 text-violet-700")
                  }
                >
                  <Icon />
                </span>
                <span className="flex-1">
                  <strong className="block text-base">
                    {i ? "Student" : "Personal"}
                  </strong>
                  <small>
                    {i
                      ? "Syllabus, marks & exam practice"
                      : "Tasks, finances, goals & journal"}
                  </small>
                </span>
                <span
                  className={
                    "rounded-full border size-5 " +
                    (selected
                      ? "bg-primary text-white"
                      : "border-muted-foreground/50")
                  }
                >
                  {selected && <Check size={18} />}
                </span>
              </label>
            );
          })}
        </fieldset>
        <Button
          className="h-12 text-base"
          disabled={form.formState.isSubmitting}
        >
          {name ? "Save changes" : "Get started"}
          <ArrowRight size={18} />
        </Button>
        <small className="text-center text-xs">
          You can switch editions anytime in Settings.
        </small>
      </form>
    </Form>
  );
}
