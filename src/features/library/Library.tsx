import { ArrowUpRight, Bookmark, Copy, History, Trash2 } from "lucide-react";
import { categoryLabels, type Excuse, type LocalData } from "../../types";
export function Library({
  data,
  tab,
  onTab,
  onCopy,
  onRemove,
  onClearHistory,
  onClearAll,
  onGenerate,
}: {
  data: LocalData;
  tab: "favorites" | "history";
  onTab: (tab: "favorites" | "history") => void;
  onCopy: (excuse: Excuse) => void;
  onRemove: (excuse: Excuse) => void;
  onClearHistory: () => void;
  onClearAll: () => void;
  onGenerate: () => void;
}) {
  const entries = tab === "favorites" ? data.favorites : data.history;
  return (
    <section className="library shell" aria-labelledby="library-title">
      <div className="library-header">
        <h2 className="eyebrow" id="library-title">
          <span className="orange">02 /</span> YOUR BACK POCKET
        </h2>
        <span className="muted small-text">Saved here. Just for you.</span>
      </div>
      <div className="library-toolbar">
        <div
          className="library-tabs"
          role="group"
          aria-label="Your excuse collection"
        >
          <button
            aria-pressed={tab === "favorites"}
            className={tab === "favorites" ? "active" : ""}
            onClick={() => onTab("favorites")}
          >
            <Bookmark size={16} />
            Favorites<span>{data.favorites.length}</span>
          </button>
          <button
            aria-pressed={tab === "history"}
            className={tab === "history" ? "active" : ""}
            onClick={() => onTab("history")}
          >
            <History size={17} />
            Recent history<span>{data.history.length}</span>
          </button>
        </div>
        <button
          className="quiet-button"
          onClick={
            tab === "history" && entries.length ? onClearHistory : onClearAll
          }
        >
          {tab === "history" && entries.length
            ? "Clear history"
            : "Manage local data"}
        </button>
      </div>
      {entries.length ? (
        <ul className="saved-grid">
          {entries.map(({ excuse }) => (
            <li key={excuse.id} className="saved-card">
              <span className="eyebrow muted">
                {categoryLabels[excuse.category]}{" "}
                {excuse.legendary ? " / LEGENDARY" : ""}
              </span>
              <p>{excuse.text}</p>
              <div>
                <button
                  className="quiet-button"
                  onClick={() => onCopy(excuse)}
                  aria-label={`Copy saved excuse: ${excuse.text}`}
                >
                  <Copy size={15} />
                  Copy
                </button>
                {tab === "favorites" && (
                  <button
                    className="icon-button"
                    onClick={() => onRemove(excuse)}
                    aria-label={`Remove favorite: ${excuse.text}`}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-state">
          <span className="empty-icon">
            {tab === "favorites" ? (
              <Bookmark size={24} strokeWidth={1.3} />
            ) : (
              <History size={25} strokeWidth={1.3} />
            )}
          </span>
          <div>
            <h3>
              {tab === "favorites"
                ? "Keep a good excuse up your sleeve."
                : "Your questionable paper trail starts here."}
            </h3>
            <p>
              {tab === "favorites"
                ? "Hit the bookmark on any excuse. Future you will thank you."
                : "Generate an excuse and your last 30 will appear here."}
            </p>
          </div>
          <button
            className="icon-button"
            aria-label="Generate an excuse"
            onClick={onGenerate}
          >
            <ArrowUpRight size={22} />
          </button>
        </div>
      )}
      <p className="storage-note">
        Lives in this browser, on this device. No accounts, tracking, or cloud
        storage.
      </p>
    </section>
  );
}
