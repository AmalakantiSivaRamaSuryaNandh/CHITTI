import { profile } from "@/lib/edition";
import Companion from "@/components/Companion";
import { redirect } from "next/navigation";
import EditionSwitcher from "@/components/EditionSwitcher";
import { Logo, Theme } from "@/components/Sidebar";
export default async function Welcome() {
  if (await profile()) redirect("/");
  return (
    <main className="min-h-screen grid grid-rows-[auto_1fr_auto] bg-[radial-gradient(ellipse_at_top_left,hsl(var(--secondary)),transparent_70%)]">
      <header className="flex justify-between items-center px-6 sm:px-[6%] py-6">
        <Logo />
        <div className="row">
          <Companion />
          <a href="/settings/recovery">Restore backup</a>
          <Theme />
        </div>
      </header>
      <div className="grid self-center mx-auto w-[92%] max-w-[990px] md:grid-cols-[42%_58%] bg-card border rounded-[28px] overflow-hidden shadow-[0_22px_80px_-35px_#3c327a55]">
        <div className="relative hidden md:block bg-[#191843] text-white overflow-hidden">
          <div className="absolute inset-x-0 top-0 p-10 z-10">
            <div className="text-xs uppercase font-bold tracking-[.2em] text-[#c4baff]">
              Your AI companion
            </div>
            <h2 className="text-[38px] leading-[1.14] mt-5">
              One space to
              <br />
              think, plan
              <br />& learn.
            </h2>
          </div>
          <svg
            className="absolute bottom-0 w-full"
            viewBox="0 0 420 530"
            fill="none"
          >
            <defs>
              <radialGradient id="sky">
                <stop stopColor="#9383ff" />
                <stop offset="1" stopColor="#191843" />
              </radialGradient>
              <linearGradient id="orb" x2=".4" y2="1">
                <stop stopColor="white" />
                <stop offset=".65" stopColor="#edeaff" />
                <stop offset="1" stopColor="#9380f6" />
              </linearGradient>
            </defs>
            <circle cx="220" cy="347" r="285" fill="url(#sky)" />
            {Array.from({ length: 64 }, (_, i) => (
              <circle
                key={i}
                cx={(i * 163) % 421}
                cy={((i * 97) % 365) + 90}
                r={i % 3 === 0 ? 1.5 : 0.7}
                fill="white"
                opacity=".65"
              />
            ))}
            <g transform="rotate(-20 210 320)" stroke="#c6bdff" opacity=".52">
              <ellipse cx="210" cy="320" rx="240" ry="79" />
              <ellipse cx="210" cy="320" rx="280" ry="112" />
              <circle cx="73" cy="255" r="9" fill="#86ffda" />
            </g>
            <path
              d="M0 405Q90 402 195 465Q300 397 420 370V530H0"
              fill="#8273ef"
            />
            <path d="M0 424Q146 380 420 510V530H0" fill="#5041b3" />
            <path d="M0 520Q236 455 420 416V530H0" fill="#342c82" />
            <ellipse
              cx="212"
              cy="434"
              rx="69"
              ry="9"
              fill="#2a2066"
              opacity=".4"
            />
            <g transform="rotate(-9 210 320)">
              <rect
                x="127"
                y="238"
                width="174"
                height="148"
                rx="72"
                fill="url(#orb)"
              />
              <rect
                x="155"
                y="270"
                width="130"
                height="80"
                rx="40"
                fill="#1b1b49"
              />
              <path
                d="M191 301v15m59-15v15"
                stroke="#87ffeb"
                strokeWidth="11"
                strokeLinecap="round"
              />
              <path
                d="M211 321q9 10 18 0"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>
            {[
              [98, 318, 1],
              [305, 196, 0.8],
              [329, 365, 0.5],
            ].map(([x, y, s]) => (
              <path
                key={x}
                transform={"translate(" + x + " " + y + ") scale(" + s + ")"}
                d="M0 -26Q1 0 22 0Q0 1 0 26Q-1 0 -22 0Q0 0 0 -26"
                fill="#fff4ac"
              />
            ))}
          </svg>
        </div>
        <div className="p-6 sm:p-12">
          <h1>Welcome to CHITTI</h1>
          <p className="mt-2 mb-8 text-muted-foreground">
            Let’s set up your workspace.
          </p>
          <EditionSwitcher edition={["STUDENT", "PERSONAL"].includes(process.env.CHITTI_EDITION ?? "") ? process.env.CHITTI_EDITION : ""} />
        </div>
      </div>
      <footer className="text-center text-muted-foreground text-xs py-6">
        Open source · Stored on this device
      </footer>
    </main>
  );
}
