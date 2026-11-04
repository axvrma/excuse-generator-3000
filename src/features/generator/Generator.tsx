import {
  ArrowDownToLine,
  ArrowUpRight,
  Bookmark,
  BriefcaseBusiness,
  Check,
  CircleHelp,
  Copy,
  Cpu,
  GraduationCap,
  House,
  RefreshCw,
  Share2,
  Shuffle,
  Sparkles,
  Users,
  Utensils,
  Wifi,
} from "lucide-react";
import {
  categories,
  categoryLabels,
  tones,
  toneLabels,
  type Category,
  type Excuse,
  type Tone,
} from "../../types";
const icons = {
  work: BriefcaseBusiness,
  meetings: Users,
  college: GraduationCap,
  family: House,
  social: Utensils,
  technology: Cpu,
  random: Shuffle,
};
interface Props {
  category: Category;
  tone: Tone;
  excuse: Excuse;
  saved: boolean;
  online: boolean;
  busy: boolean;
  serial: number;
  onCategory: (v: Category) => void;
  onTone: (v: Tone) => void;
  onGenerate: () => void;
  onSave: () => void;
  onCopy: () => void;
  onShare: () => void;
  onDownload: () => void;
  onOnline: (v: boolean) => void;
  onSurprise: () => void;
}
export function Generator(p: Props) {
  const number = p.excuse.legendary
    ? "????"
    : String(p.serial || 42).padStart(4, "0");
  return (
    <section className="lab shell" id="generator" aria-labelledby="lab-title">
      <div className="section-heading">
        <h2 className="eyebrow" id="lab-title">
          <span className="orange">01 /</span> THE EXCUSE LAB
        </h2>
        <span className="lab-status">
          <span className="status-dot" />
          READY WHEN YOU ARE
        </span>
      </div>
      <div className="generator-layout">
        <div className="controls">
          <fieldset>
            <legend>
              <span className="step-number">01</span> Pick your predicament
            </legend>
            <div className="category-grid">
              {categories.map((category) => {
                const Icon = icons[category];
                return (
                  <button
                    key={category}
                    className={`category-button ${p.category === category ? "selected" : ""}`}
                    aria-pressed={p.category === category}
                    onClick={() => p.onCategory(category)}
                  >
                    <Icon size={17} strokeWidth={1.6} />
                    <span>{categoryLabels[category]}</span>
                    {p.category === category && (
                      <span className="selected-dot" />
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <fieldset className="tone-field">
            <legend>
              <span className="step-number">02</span> Set the tone
            </legend>
            <div className="tone-options">
              {tones.map((tone) => (
                <button
                  key={tone}
                  className={`tone-button ${p.tone === tone ? "selected" : ""}`}
                  aria-pressed={p.tone === tone}
                  onClick={() => p.onTone(tone)}
                >
                  {p.tone === tone && <Check size={13} />}
                  {toneLabels[tone]}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="control-note">
            <CircleHelp size={15} />
            <p>For entertainment. A little honesty usually works too.</p>
          </div>
        </div>
        <div
          className={`result-panel ${p.excuse.legendary ? "legendary-panel" : ""}`}
        >
          <div className="result-top">
            <span>
              <span className="result-dot" />
              {p.excuse.legendary
                ? "LEGENDARY EXCUSE UNLOCKED"
                : "YOUR OFFICIAL UNOFFICIAL EXCUSE"}
            </span>
            <span>NO. {number}</span>
          </div>
          <div className="result-content" key={`${p.excuse.id}-${p.serial}`}>
            <div className="result-tags">
              <span>
                {p.excuse.source === "remote"
                  ? "ONLINE SURPRISE"
                  : categoryLabels[p.excuse.category]}
              </span>
              <span>
                {p.excuse.source === "remote"
                  ? "UNFILTERED BY CATEGORY / TONE"
                  : toneLabels[p.excuse.tone]}
              </span>
            </div>
            <blockquote>{p.excuse.text}</blockquote>
          </div>
          <div className="result-bottom">
            <span>
              <span className="small-asterisk">✳</span>{" "}
              {p.excuse.source === "local"
                ? "Locally crafted. Universally questionable."
                : "From the original Excuser service."}
            </span>
            <button
              className={`save-button ${p.saved ? "is-saved" : ""}`}
              aria-label={
                p.saved ? "Remove from favorites" : "Save to favorites"
              }
              aria-pressed={p.saved}
              onClick={p.onSave}
            >
              <Bookmark size={18} fill={p.saved ? "currentColor" : "none"} />
              {p.saved ? "Saved" : "Save"}
            </button>
          </div>
          <div className="result-actions">
            <button
              className="button button-primary generate-button"
              onClick={p.onGenerate}
            >
              <RefreshCw size={17} />
              Generate another
              <ArrowUpRight size={18} />
            </button>
            <button
              className="result-tool"
              aria-label="Copy excuse"
              onClick={p.onCopy}
            >
              <Copy size={17} />
              <span>Copy</span>
            </button>
            <button
              className="result-tool"
              aria-label="Share excuse"
              onClick={p.onShare}
            >
              <Share2 size={17} />
              <span>Share</span>
            </button>
            <button
              className="result-tool download-tool"
              aria-label="Download share card"
              title="Download share card"
              onClick={p.onDownload}
            >
              <ArrowDownToLine size={18} />
            </button>
          </div>
        </div>
      </div>
      <div className="lab-footer">
        <span>
          <Check size={14} /> No sign-up <span className="separator">/</span> No
          judgment <span className="separator">/</span> Works offline after
          loading
        </span>
        <details className="online-settings">
          <summary>
            <Wifi size={14} /> Optional online surprise
          </summary>
          <div className="online-popover">
            <p>
              The original API offers random humor only. Your category and tone
              apply to the local engine.
            </p>
            <label>
              <input
                type="checkbox"
                checked={p.online}
                onChange={(e) => p.onOnline(e.target.checked)}
              />{" "}
              Allow requests to the Excuser service
            </label>
            <p className="privacy-note">
              Only this button contacts excuser-three.vercel.app. It receives
              your IP address; we send no saved excuses. Local fallback is
              automatic.
            </p>
            <button
              className="button button-small"
              disabled={!p.online || p.busy}
              onClick={p.onSurprise}
            >
              <Sparkles size={15} />
              {p.busy ? "Trying the original…" : "Try an online surprise"}
            </button>
          </div>
        </details>
      </div>
    </section>
  );
}
