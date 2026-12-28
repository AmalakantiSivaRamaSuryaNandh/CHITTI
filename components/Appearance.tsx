"use client";
import { useChittiTheme } from "./DesktopTheme";
import { useEffect, useState } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
export default function Appearance() {
  const { theme, setTheme } = useChittiTheme();
  const [ready, mount] = useState(false);
  useEffect(() => mount(true), []);
  return (
    <Card className="panel">
      <h2>Appearance</h2>
      <small>Choose a theme for this app and its floating panel.</small>
      <div className="row">
        {["system", "light", "dark"].map((mode, i) => {
          const Icon = [Monitor, Sun, Moon][i];
          return (
            <Button
              key={mode}
              variant={ready && theme === mode ? "default" : "outline"}
              aria-pressed={ready && theme === mode}
              onClick={() => setTheme(mode)}
            >
              <Icon />
              {["Use system", "Light", "Dark"][i]}
            </Button>
          );
        })}
      </div>
    </Card>
  );
}
