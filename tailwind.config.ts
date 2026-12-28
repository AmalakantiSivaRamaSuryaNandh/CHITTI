import animate from "tailwindcss-animate";
import type { Config } from "tailwindcss";
const palette = [
  "border",
  "input",
  "ring",
  "background",
  "foreground",
  "primary",
  "secondary",
  "destructive",
  "muted",
  "accent",
  "popover",
  "card",
];
export default {
  darkMode: "class",
  content: ["./app/**/*.tsx", "./components/**/*.tsx"],
  theme: {
    extend: {
      colors: Object.fromEntries(
        palette.flatMap((k) =>
          [k, k + "-foreground"].map((n) => [n, "hsl(var(--" + n + "))"]),
        ),
      ),
      borderRadius: { lg: "1rem", md: ".7rem", sm: ".5rem" },
    },
  },
  plugins: [animate],
} satisfies Config;
