"use client";
import Companion from "./Companion";
import { ThemeProvider } from "next-themes";
import { DesktopTheme, useChittiTheme } from "./DesktopTheme";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FlaskConical,
  BrainCircuit,
  House,
  MessagesSquare,
  ListChecks,
  Wallet,
  Target,
  NotebookPen,
  Settings,
  BookOpen,
  ChartSpline,
  Calculator,
  Layers,
  Timer,
  Sun,
  Moon,
  Menu,
  ChevronDown,
  Cpu,
  GraduationCap,
  UserRound,
} from "lucide-react";
import type { User } from "@prisma/client";
import { Button } from "./ui/button";
import { Sheet, SheetTitle, SheetContent, SheetTrigger } from "./ui/sheet";
import { useState } from "react";
export function Logo() {
  return (
    <div className="row text-xl font-extrabold tracking-[.14em]">
      <svg viewBox="0 0 40 40" width="36" fill="none">
        <rect width="40" height="40" rx="13" fill="#6854ef" />
        <path
          d="M29 25a11 11 0 1 1-8-16"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M28 5Q28 14 37 14Q28 14 28 23Q28 14 19 14Q28 14 28 5"
          fill="#c6ffde"
        />
      </svg>
      CHITTI
    </div>
  );
}
export function Theme() {
  const { resolvedTheme, setTheme } = useChittiTheme();
  return (
    <Button
      size="icon"
      variant="outline"
      aria-label="Switch theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
  );
}
export default function Sidebar({
  children,
  user,
  provider,
}: {
  children: React.ReactNode;
  user: User | null;
  provider?: string;
}) {
  const path = usePathname(),
    [open, setOpen] = useState(false);
  const student = user?.edition === "STUDENT",
    Edition = student ? GraduationCap : UserRound;
  const links: [string, string, typeof House][] = [
    ["Home", "/", House],
    ["Chat", "/chat", MessagesSquare],
    ["Tasks", "/tasks", ListChecks],
  ];
  if (student)
    links.push(
      ["Syllabus", "/student/syllabus", BookOpen],
      ["Marks", "/student/marks", ChartSpline],
      ["Predictor", "/student/predictor", Calculator],
      ["Material", "/student/material", Layers],
      ["Practice", "/student/practice", Timer],
    );
  else
    links.push(
      ["Finance", "/personal/finance", Wallet],
      ["Goals", "/personal/goals", Target],
      ["Journal", "/personal/journal", NotebookPen],
    );
  links.push(
    ["AI Studio", "/studio", BrainCircuit],
    ["Research Lab", "/research", FlaskConical],
    ["Settings", "/settings", Settings],
  );
  const nav = (
    <nav className="flex flex-col h-full gap-1 p-5 overflow-auto">
      <div className="mb-8 pl-2">
        <Logo />
      </div>
      {links.map(([name, url, Icon], i) => (
        <div
          key={url}
          className={i === links.length - 1 ? "mt-auto border-t pt-4" : ""}
        >
          {(i === 0 || i === 3) && (
            <div className="text-[11px] tracking-widest uppercase font-semibold text-muted-foreground m-3">
              {i === 0
                ? "Workspace"
                : student
                  ? "Study tools"
                  : "Personal tools"}
            </div>
          )}
          <Link
            onClick={() => setOpen(false)}
            className={
              "row px-3 py-3 rounded-md font-medium " +
              (path === url || (url === "/settings" && path.startsWith(url))
                ? "bg-secondary text-secondary-foreground"
                : "text-muted-foreground hover:bg-muted")
            }
            href={url}
          >
            <Icon size={19} />
            {name}
          </Link>
        </div>
      ))}
      <div className="row mt-3 px-2">
        <span className="grid place-items-center w-9 h-9 rounded-full bg-secondary text-secondary-foreground font-bold">
          {user?.name[0].toUpperCase()}
        </span>
        <span className="truncate max-w-32">{user?.name}</span>
      </div>
    </nav>
  );
  return (
    <ThemeProvider
      disableTransitionOnChange
      attribute="class"
      defaultTheme="system"
    >
      <DesktopTheme />
      {!user || path === "/onboarding" || path === "/companion" ? (
        children
      ) : (
        <>
          <aside className="fixed inset-y-0 w-60 border-r bg-card hidden md:block">
            {nav}
          </aside>
          <div className="md:ml-60">
            <header className="flex items-center gap-3 px-4 lg:px-9 h-[74px] bg-card border-b">
              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger className="md:hidden" aria-label="Menu">
                  <Menu />
                </SheetTrigger>
                <SheetContent side="left" className="p-0">
                  <SheetTitle className="sr-only">Menu</SheetTitle>
                  {nav}
                </SheetContent>
              </Sheet>
              <Link
                className="flex items-center gap-2 font-semibold"
                href="/settings/edition"
              >
                <Edition size={19} className="text-primary" />
                {student ? "Student" : "Personal"}
                <span className="hidden sm:inline">edition</span>
                <ChevronDown size={14} />
              </Link>
              <Link
                href="/settings/providers"
                className="ml-auto flex items-center gap-2 text-muted-foreground min-w-0"
              >
                <Cpu size={16} />
                <span className="truncate max-w-48">
                  {provider || "Set up AI"}
                </span>
              </Link>
              <Companion />
              <Theme />
            </header>
            <main className="stack max-w-7xl mx-auto p-4 sm:p-8 lg:p-10 gap-6">
              {children}
            </main>
          </div>
        </>
      )}
    </ThemeProvider>
  );
}
