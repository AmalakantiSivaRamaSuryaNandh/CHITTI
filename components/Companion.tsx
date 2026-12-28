"use client";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  Bot,
  ArrowUp,
  Bell,
  Clock3,
  Play,
  Pause,
  RotateCcw,
  Check,
  CalendarDays,
  Lightbulb,
  Mic,
  X,
  Sparkles,
} from "lucide-react";
import { Button } from "./ui/button";
import { useChittiTheme } from "./DesktopTheme";
import { Sun, Moon } from "lucide-react";
import css from "./companion.module.css";

type Item = { id: string; title: string; completed: boolean };
type Pip = {
  requestWindow: (options: {
    width: number;
    height: number;
    preferInitialWindowPlacement: boolean;
  }) => Promise<Window>;
};
type Dictation = {
  processLocally: boolean;
  start: () => void;
  abort: () => void;
  onresult: (event: { results: { transcript: string }[][] }) => void;
  onend: () => void;
  onerror: () => void;
};
export default function Companion({ page = false }: { page?: boolean }) {
  const [popup, set] = useState<Window | null>(null);
  async function launch() {
    if ("chittiDesktopTheme" in window) {
      console.info("chitti:panel");
      return;
    }
    const api = (window as Window & { documentPictureInPicture?: Pip })
      .documentPictureInPicture;
    if (!api) {
      if (!page)
        window.open("/companion", "_blank", "popup,width=620,height=540");
      else alert("Open in desktop Edge or Chrome for always-on-top mode.");
      return;
    }
    try {
      const w = await api.requestWindow({
        width: 260,
        height: 286,
        preferInitialWindowPlacement: true,
      });
      const base = w.document.createElement("base");
      base.href = location.origin + "/";
      w.document.head.append(base);
      for (const sheet of Array.from(document.styleSheets)) {
        if (sheet.disabled) continue;
        try {
          const style = w.document.createElement("style");
          style.textContent = Array.from(
            sheet.cssRules,
            (rule) => rule.cssText,
          ).join("\n");
          w.document.head.append(style);
        } catch {
          if (sheet.href) {
            const link = w.document.createElement("link");
            link.rel = "stylesheet";
            link.href = sheet.href;
            w.document.head.append(link);
          }
        }
      }
      w.document.title = "Chitti";
      w.document.body.style.margin = "0";
      w.addEventListener("pagehide", () => set(null), { once: true });
      set(w);
    } catch {
      if (!page)
        window.open("/companion", "_blank", "popup,width=620,height=540");
    }
  }
  const trigger = (
    <Button
      onClick={launch}
      aria-label="Float Chitti"
      title="Float Chitti"
      variant="secondary"
    >
      <Bot />
      <span className="hidden sm:inline">Float Chitti</span>
    </Button>
  );
  return (
    <>
      {!page && trigger}
      {(page || popup) && (
        <Space
          trigger={popup ? undefined : trigger}
          host={popup || undefined}
        />
      )}
      {page && popup && (
        <div className="grid h-screen place-items-center">
          Chitti is floating. Keep this tab open.
        </div>
      )}
    </>
  );
}
function Space({
  trigger,
  host,
}: {
  trigger?: React.ReactNode;
  host?: Window;
}) {
  const { resolvedTheme, setTheme } = useChittiTheme();
  const [filter, setFilter] = useState("");
  const [duration, selectDuration] = useState(25);
  const [tasks, list] = useState<Item[]>([]),
    [error, report] = useState(""),
    [panel, open] = useState(false);
  const [all, showAll] = useState(false),
    [reply, setReply] = useState(""),
    [waiting, wait] = useState(false);
  const session = useRef("");
  async function ask() {
    if (waiting || !draft.trim()) return;
    if (!session.current) session.current = crypto.randomUUID();
    wait(true);
    setReply("Thinking…");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session: session.current,
          messages: [{ role: "user", content: draft.trim() }],
        }),
      });
      if (!response.ok || !response.body) {
        setReply(
          response.status === 400
            ? "Choose a default provider in CHITTI Settings to start chatting."
            : "Could not start chat. Please retry.",
        );
        return;
      }
      type("");
      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();
      let text = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        text += value;
        setReply(text);
      }
    } catch {
      setReply("Connection interrupted. Please try again.");
    } finally {
      wait(false);
    }
  }
  const [paused, setPaused] = useState(false);
  const [now, time] = useState(Date.now),
    [end, start] = useState(0),
    [left, pause] = useState(1500);
  const [note, write] = useState("Take a break"),
    [mins, minutes] = useState("15"),
    [due, schedule] = useState(0);
  const [event, announce] = useState({ mode: "", text: "", until: 0 }),
    [last, touch] = useState(Date.now);
  const [draft, type] = useState(""),
    [add, adding] = useState(false),
    [listening, listen] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    voice = useRef<Dictation|undefined>(undefined),
    sequence = useRef(0),
    busy = useRef(false);
  function say(mode: string, text: string) {
    announce({
      mode,
      text,
      until: Date.now() + (mode === "bell" ? 20000 : 4000),
    });
  }
  async function sync(data?: object) {
    if (!data && busy.current) return false;
    busy.current = true;
    const id = ++sequence.current;
    try {
      const r = await fetch("/api/companion", {
        method: data ? "POST" : "GET",
        headers: { "X-Chitti": "desktop", "Content-Type": "application/json" },
        body: data ? JSON.stringify(data) : undefined,
      });
      if (!r.ok) throw Error();
      const items = await r.json();
      if (sequence.current === id) {
        list(items);
        report("");
      }
      return true;
    } catch {
      if (sequence.current === id) report("Task sync failed. Try again.");
      return false;
    } finally {
      if (sequence.current === id) busy.current = false;
    }
  }
  useEffect(() => {
    open(false);
    const target = host || window;
    const tick = target.setInterval(() => time(Date.now()), 1000);
    const refresh = () => void sync();
    refresh();
    const poll = target.setInterval(refresh, 10000);
    target.addEventListener("focus", refresh);
    return () => {
      target.clearInterval(tick);
      target.clearInterval(poll);
      target.removeEventListener("focus", refresh);
      voice.current?.abort();
    };
  }, [host]);
  useEffect(() => {
    if (end && now >= end) {
      setPaused(false);
      start(0);
      pause(0);
      say("done", "Focus complete!");
    }
    if (due && now >= due) {
      schedule(0);
      say("bell", note);
    }
  }, [end, due, now, note]);
  const seconds = end ? Math.max(0, Math.ceil((end - now) / 1000)) : left;
  const clock = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  const live = event.until > now;
  const task = tasks.find((t) => !t.completed)?.title;
  const reminder = due
    ? new Date(due).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }) +
      " · " +
      note
    : "";
  const title = listening
    ? "Listening…"
    : live
      ? event.text
      : end
        ? "Focus  " + clock
        : paused
          ? "Paused  " + clock
          : waiting
            ? "Thinking…"
            : reminder || (task ? "Up next" : "Hi! I'm Chitti");
  const detail =
    live || listening
      ? end
        ? clock
        : ""
      : task || (end || paused ? reminder : "");
  const mood = listening
    ? "listen"
    : live
      ? event.mode
      : end
        ? "focus"
        : now - last > 120000
          ? "sleep"
          : "idle";
  function choose(task: boolean, value: string) {
    adding(task);
    type(value);
    input.current?.focus();
  }
  function dictate() {
    if (listening) {
      voice.current?.abort();
      return;
    }
    try {
      const Speech =
        (
          window as Window & {
            SpeechRecognition?: new () => Dictation;
            webkitSpeechRecognition?: new () => Dictation;
          }
        ).SpeechRecognition ||
        (window as Window & { webkitSpeechRecognition?: new () => Dictation })
          .webkitSpeechRecognition;
      if (!Speech) throw Error();
      const s = new Speech();
      if (!("processLocally" in s)) throw Error();
      s.processLocally = true;
      s.onresult = (e) => type(e.results[0][0].transcript);
      s.onend = () => listen(false);
      s.onerror = () => {
        listen(false);
        say("idle", "Use Win + H to dictate");
      };
      voice.current = s;
      s.start();
      listen(true);
    } catch {
      input.current?.focus();
      say("idle", "Use Win + H to dictate");
    }
  }
  function resize() {
    if (host) {
      try {
        host.resizeBy(
          (panel ? 260 : 610) - host.innerWidth,
          (panel ? 286 : 534) - host.innerHeight,
        );
      } catch {
        /* The compact layout also supports manual resizing. */
      }
    }
    open(!panel);
  }
  const space = (
    <div
      className={css.space}
      data-mood={mood}
      data-theme={resolvedTheme || "light"}
      onPointerDown={() => touch(Date.now())}
      onKeyDown={(e) => {
        touch(Date.now());
        if (e.key === "Escape" && panel) resize();
      }}
    >
      {trigger && <div className={css.launch}>{trigger}</div>}
      {panel && (
        <section className={css.panel}>
          <header>
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              aria-label="Chitti"
            >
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
            <div>
              <b>Chitti</b>
              <small>One space to think, plan &amp; learn</small>
            </div>
            <button
              className={css.theme}
              aria-label="Switch theme"
              title="Switch theme"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              {resolvedTheme === "dark" ? (
                <Sun size={17} />
              ) : (
                <Moon size={17} />
              )}
            </button>
            <button aria-label="Hide panel" onClick={resize}>
              <X size={17} />
            </button>
          </header>
          <div className={css.tools}>
            {reply ? (
              <article className={css.reply}>
                <div className={css.row}>
                  <strong>CHITTI CHAT</strong>
                  <button disabled={waiting} onClick={() => setReply("")}>
                    Back to tools
                  </button>
                </div>
                <div>{reply}</div>
              </article>
            ) : (
              <>
                <article className={all ? css.full : undefined}>
                  <div className={css.row}>
                    <strong>
                      TASKS · {tasks.filter((t) => !t.completed).length} OPEN
                    </strong>
                    <button onClick={() => showAll(!all)}>
                      {all ? "Back" : "See all"}
                    </button>
                  </div>
                  {all && (
                    <input
                      placeholder="Find a task"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                      className={css.find}
                    />
                  )}
                  {error ||
                    (!tasks.length && <p>Add your first task below.</p>)}
                  {tasks
                    .filter(
                      (t) =>
                        !all ||
                        t.title
                          .toLowerCase()
                          .includes(filter.trim().toLowerCase()),
                    )
                    .slice(0, all ? tasks.length : 3)
                    .map((t) => (
                      <label key={t.id}>
                        <input
                          type="checkbox"
                          checked={t.completed}
                          onChange={async (e) => {
                            const completed = e.target.checked;
                            if (
                              (await sync({ id: t.id, completed })) &&
                              completed
                            )
                              say("done", "Nice work!");
                          }}
                        />
                        <span>{t.title}</span>
                      </label>
                    ))}
                </article>
                {!all && (
                  <div className={css.cards}>
                    <article>
                      <strong>
                        <Bell /> REMINDER
                      </strong>
                      <input
                        aria-label="Reminder"
                        maxLength={50}
                        value={note}
                        disabled={!!due}
                        onChange={(e) => write(e.target.value)}
                      />
                      {due ? (
                        <small>
                          At{" "}
                          {new Date(due).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </small>
                      ) : (
                        <div className={css.row}>
                          <input
                            aria-label="Minutes"
                            type="number"
                            min="1"
                            max="1440"
                            value={mins}
                            onChange={(e) => minutes(e.target.value)}
                          />
                          min
                        </div>
                      )}
                      <div className={css.row}>
                        <button
                          disabled={
                            !note.trim() ||
                            (!due && !(+mins > 0 && +mins <= 1440))
                          }
                          onClick={() =>
                            schedule(
                              due ? 0 : Date.now() + 60000 * Number(mins),
                            )
                          }
                        >
                          {due ? "Clear" : "Set"}
                        </button>
                        <button
                          title="Snooze five minutes"
                          onClick={() => {
                            schedule(Date.now() + 300000);
                            say("idle", "Snoozed 5 min");
                          }}
                        >
                          +5 min
                        </button>
                      </div>
                    </article>
                    <article>
                      <strong>
                        <Clock3 /> FOCUS TIMER
                      </strong>
                      <div className={css.dial}>
                        {clock}
                        <small>
                          {end ? (
                            "Focusing"
                          ) : (
                            <select
                              aria-label="Focus duration"
                              value={duration}
                              onChange={(e) => {
                                setPaused(false);
                                selectDuration(+e.target.value);
                                pause(+e.target.value * 60);
                              }}
                            >
                              {[5, 15, 25, 45, 60].map((n) => (
                                <option key={n} value={n}>
                                  {n} min
                                </option>
                              ))}
                            </select>
                          )}
                        </small>
                      </div>
                      <div className={css.row}>
                        <button
                          aria-label="Reset"
                          onClick={() => {
                            start(0);
                            setPaused(false);
                            pause(duration * 60);
                          }}
                        >
                          <RotateCcw size={14} />
                        </button>
                        <button
                          aria-label={end ? "Pause" : "Start focus"}
                          onClick={() => {
                            if (end) {
                              setPaused(true);
                              pause(seconds);
                              start(0);
                            } else
                              start(
                                Date.now() + (left || duration * 60) * 1000,
                              );
                          }}
                        >
                          {end ? <Pause size={16} /> : <Play size={16} />}
                        </button>
                        <button
                          aria-label="Add five minutes"
                          onClick={() =>
                            end ? start(end + 300000) : pause(left + 300)
                          }
                        >
                          +
                        </button>
                      </div>
                    </article>
                  </div>
                )}
              </>
            )}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (add) {
                if (draft.trim() && (await sync({ title: draft }))) {
                  choose(false, "");
                  say("idle", "Task added!");
                }
              } else {
                await ask();
              }
            }}
          >
            <Sparkles size={16} />
            <input
              ref={input}
              placeholder={add ? "Task title" : "Ask Chitti anything..."}
              value={draft}
              maxLength={200}
              onChange={(e) => type(e.target.value)}
            />
            <button aria-label="Dictate" type="button" onClick={dictate}>
              <Mic size={15} />
            </button>
            <button aria-label="Submit">
              {add ? <Check size={18} /> : <ArrowUp size={18} />}
            </button>
          </form>
          <footer>
            <button
              disabled={waiting}
              onClick={() => {
                setReply("");
                choose(!add, "");
              }}
            >
              <Check />
              {add ? "Cancel" : "Add task"}
            </button>
            <button onClick={() => choose(false, "Help me plan ")}>
              <CalendarDays />
              Plan
            </button>
            <button onClick={() => choose(false, "Brainstorm ideas for ")}>
              <Lightbulb />
              Ideate
            </button>
          </footer>
        </section>
      )}
      <button
        className={css.bot}
        onClick={resize}
        aria-label="Toggle Chitti panel"
        aria-expanded={panel}
      >
        <span
          className={css.bubble}
          title={[title, detail].filter(Boolean).join(" · ")}
        >
          <span>{title}</span>
          {detail && <small>{detail}</small>}
        </span>
        <span className={css.orbit}>✦</span>
        {!panel && <span className={css.more}>••• More</span>}
        <span className={css.head}>
          <span className={css.face}>
            <i />
            <em />
            <i />
          </span>
        </span>
        <span className={css.effect}>
          {mood === "bell" ? (
            <Bell />
          ) : mood === "done" ? (
            "✦ ✧"
          ) : mood === "listen" ? (
            "∿"
          ) : (
            ""
          )}
        </span>
      </button>
    </div>
  );
  return host ? createPortal(space, host.document.body) : space;
}
