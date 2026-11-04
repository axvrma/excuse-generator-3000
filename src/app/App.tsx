import { useEffect, useRef, useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { Header } from "../components/Header";
import { Hero } from "../components/Hero";
import { Story } from "../components/Story";
import { Footer } from "../components/Footer";
import { Dialog } from "../components/Dialog";
import { Generator } from "../features/generator/Generator";
import { Library } from "../features/library/Library";
import { generateExcuse } from "../features/generator/engine";
import { generateOnline } from "../features/generator/remote";
import { initialExcuse, legendary } from "../data/catalog";
import { useLocalData } from "../hooks/useLocalData";
import { addHistory, toggleFavorite } from "../lib/storage";
import {
  copyText,
  decodeShare,
  downloadCard,
  shareExcuse,
  shareUrl,
} from "../lib/sharing";
import type { Category, Excuse, Tone } from "../types";

const shared = decodeShare(location.href);
export function App() {
  const { data, update, clear, storageAvailable } = useLocalData();
  const [excuse, setExcuse] = useState(shared.excuse || initialExcuse);
  const [category, setCategory] = useState<Category>(
    shared.excuse?.category || "work",
  );
  const [tone, setTone] = useState<Tone>(shared.excuse?.tone || "ridiculous");
  const [serial, setSerial] = useState(0);
  const [tab, setTab] = useState<"favorites" | "history">("favorites");
  const [toast, setToast] = useState(
    shared.invalid
      ? "That share link is invalid. A fresh excuse is ready instead."
      : "",
  );
  const [dialog, setDialog] = useState<"data" | "history" | "manual" | null>(
    null,
  );
  const [manual, setManual] = useState("");
  const [busy, setBusy] = useState(false);
  const [systemDark, setSystemDark] = useState(
    () => matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const request = useRef(0);
  const dataRef = useRef(data);
  useEffect(() => {
    dataRef.current = data;
  }, [data]);
  const dark = data.theme === "dark" || (data.theme === "system" && systemDark);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const listener = () => setSystemDark(media.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", dark ? "#1b1b19" : "#f7f5f0");
  }, [dark]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    const sequence = [
      "ArrowUp",
      "ArrowUp",
      "ArrowDown",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "ArrowLeft",
      "ArrowRight",
      "b",
      "a",
    ];
    let step = 0;
    const listener = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLElement &&
        /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)
      )
        return;
      step =
        e.key.toLowerCase() === sequence[step].toLowerCase()
          ? step + 1
          : e.key === "ArrowUp"
            ? 1
            : 0;
      if (step === sequence.length) {
        step = 0;
        request.current++;
        setBusy(false);
        setExcuse(legendary);
        setCategory("technology");
        setTone("ridiculous");
        setSerial((s) => s + 1);
        update(addHistory(dataRef.current, legendary));
        setToast("Legendary excuse unlocked. Your developer alibi is ready.");
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
    // Persistence uses the latest data ref; installing the key listener once preserves its sequence.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function show(next: Excuse) {
    setExcuse(next);
    setSerial((s) => s + 1);
    update(addHistory(dataRef.current, next));
  }
  function generate(scroll = false) {
    request.current++;
    setBusy(false);
    show(generateExcuse(category, tone, excuse.id));
    // A copied URL represents one result; generating a new result leaves no stale shared ID.
    if (location.search)
      history.replaceState(null, "", location.pathname + location.hash);
    if (scroll)
      document.getElementById("generator")?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
      });
  }
  async function copy(value: Excuse) {
    if (await copyText(value.text)) setToast("Copied. Your story checks out.");
    else {
      setManual(value.text);
      setDialog("manual");
    }
  }
  async function share() {
    const result = await shareExcuse(excuse);
    if (result === "copied")
      setToast("Share link copied. Spread the implausibility.");
    if (result === "manual") {
      setManual(shareUrl(excuse));
      setDialog("manual");
    }
    if (result === "shared") setToast("Excuse shared. We know nothing.");
  }
  async function surprise() {
    if (!data.online || busy) return;
    const ticket = ++request.current;
    // An instant local result remains usable while the optional request runs.
    const interim = generateExcuse("random", "ridiculous", excuse.id);
    show(interim);
    setBusy(true);
    const next = await generateOnline(true, interim.id);
    if (ticket !== request.current) return;
    show(next);
    setBusy(false);
    setToast(
      next.source === "remote"
        ? "An original-service surprise. Category and tone do not apply."
        : "The online service took a rain check. Your local excuse is ready.",
    );
  }
  return (
    <>
      <a className="skip-link" href="#generator">
        Skip to the generator
      </a>
      <Header
        dark={dark}
        onTheme={() => update({ ...data, theme: dark ? "light" : "dark" })}
      />
      <main>
        <Hero onGenerate={() => generate(true)} />
        <Generator
          category={category}
          tone={tone}
          excuse={excuse}
          serial={serial}
          saved={data.favorites.some((e) => e.excuse.id === excuse.id)}
          online={data.online}
          busy={busy}
          onCategory={(value) => {
            request.current++;
            setBusy(false);
            setCategory(value);
          }}
          onTone={(value) => {
            request.current++;
            setBusy(false);
            setTone(value);
          }}
          onGenerate={() => generate()}
          onSave={() => {
            update(toggleFavorite(data, excuse));
            setToast(
              data.favorites.some((e) => e.excuse.id === excuse.id)
                ? "Removed from your back pocket."
                : "Saved. One for a questionable day.",
            );
          }}
          onCopy={() => void copy(excuse)}
          onShare={() => void share()}
          onDownload={() => {
            void downloadCard(excuse)
              .then(() => setToast("Your excuse card is ready."))
              .catch(() =>
                setToast(
                  "Card export is unavailable. Try copying or sharing instead.",
                ),
              );
          }}
          onOnline={(online) => {
            request.current++;
            setBusy(false);
            update({ ...data, online });
          }}
          onSurprise={() => void surprise()}
        />
        {!storageAvailable && (
          <p className="storage-warning shell" role="status">
            Browser storage is unavailable. You can keep generating; favorites
            and preferences will last for this visit only.
          </p>
        )}
        <Library
          data={data}
          tab={tab}
          onTab={setTab}
          onCopy={(value) => void copy(value)}
          onRemove={(value) => update(toggleFavorite(data, value))}
          onClearHistory={() => setDialog("history")}
          onClearAll={() => setDialog("data")}
          onGenerate={() => generate(true)}
        />
        <Story />
      </main>
      <Footer />
      <div
        className={`toast ${toast ? "visible" : ""}`}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {toast && (
          <>
            <Check size={17} />
            <span>{toast}</span>
          </>
        )}
      </div>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {serial > 0 ? `New excuse: ${excuse.text}` : ""}
      </div>
      {dialog && (
        <Dialog
          title={
            dialog === "manual"
              ? "A good old-fashioned copy."
              : dialog === "history"
                ? "Clear your paper trail?"
                : "Your browser. Your data."
          }
          onClose={() => setDialog(null)}
        >
          {dialog === "manual" ? (
            <>
              <p>
                Your browser could not copy automatically. Select the text below
                and use your device’s copy command.
              </p>
              <textarea
                readOnly
                value={manual}
                onFocus={(e) => e.target.select()}
                aria-label="Text to copy manually"
                rows={6}
                data-autofocus
              />
            </>
          ) : (
            <>
              <p>
                {dialog === "history"
                  ? "This removes your recent excuses from this browser. Your favorites stay saved."
                  : `Clear ${data.favorites.length} favorites, ${data.history.length} recent excuses, and your theme and online preferences from this browser. This cannot be undone.`}
              </p>
              <div className="dialog-actions">
                <button
                  className="button button-secondary"
                  onClick={() => setDialog(null)}
                  data-autofocus
                >
                  Keep my data
                </button>
                <button
                  className="button button-primary"
                  onClick={() => {
                    request.current++;
                    setBusy(false);
                    if (dialog === "history") update({ ...data, history: [] });
                    else {
                      clear();
                      history.replaceState(null, "", location.pathname);
                    }
                    setDialog(null);
                    setToast(
                      dialog === "history"
                        ? "History cleared. A fresh start."
                        : "Local data cleared. Clean slate.",
                    );
                  }}
                >
                  <Trash2 size={16} />
                  {dialog === "history"
                    ? "Clear history"
                    : "Clear all local data"}
                </button>
              </div>
            </>
          )}
        </Dialog>
      )}
    </>
  );
}
