import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  Asterisk,
  Trophy,
} from "lucide-react";
export function Hero({ onGenerate }: { onGenerate: () => void }) {
  return (
    <section className="hero shell" aria-labelledby="hero-title">
      <div className="hero-eyebrow">
        <span className="eyebrow">
          <span className="tiny-square" />
          THE INTERNET’S MOST UNNECESSARY NECESSITY
        </span>
        <span className="edition">A SMALL TOOL. A VERY BIG ALIBI.</span>
      </div>
      <div className="hero-grid">
        <div className="hero-copy">
          <h1 id="hero-title">
            Out of excuses?
            <br />
            We’ve got{" "}
            <span className="word-thousands">
              thousands
              <svg
                viewBox="0 0 440 15"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M3 10Q210 -3 435 7M40 13Q240 2 405 11" />
              </svg>
            </span>
            <span className="orange">.</span>
          </h1>
          <p>Meet your new favorite way to explain absolutely nothing.</p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={onGenerate}>
              Generate my excuse <ArrowDownRight size={19} />
            </button>
            <a className="text-link" href="#story">
              How this won a hackathon <ArrowUpRight size={15} />
            </a>
          </div>
          <a className="mobile-award" href="#story">
            <Trophy size={12} />
            01 / FIRST PLACE · GITTOGETHER, BENGALURU
            <ArrowUpRight size={12} />
          </a>
          <span className="hero-footnote">
            Professionally crafted excuses for gloriously inconvenient
            situations.
          </span>
        </div>
        <div
          className="hero-art"
          aria-label="First place at GitTogether, Bengaluru. A very serious tool for very unserious situations."
        >
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <Asterisk
            className="hero-asterisk"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <div className="award-ticket">
            <div className="ticket-top">
              <Trophy size={17} />
              HACKATHON WINNER
              <ArrowUpRight size={14} />
            </div>
            <div className="ticket-center">
              <span>01</span>
              <div>
                FIRST
                <br />
                PLACE<span className="ticket-star">✳</span>
              </div>
            </div>
            <div className="ticket-bottom">GITTOGETHER · BENGALURU</div>
          </div>
          <span className="art-caption">
            A VERY SERIOUS TOOL
            <br />
            FOR VERY UNSERIOUS SITUATIONS.
          </span>
          <ArrowDown className="art-arrow" size={29} strokeWidth={1.2} />
        </div>
      </div>
    </section>
  );
}
