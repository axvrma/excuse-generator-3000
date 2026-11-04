import { ArrowUpRight, Asterisk } from "lucide-react";
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-main">
          <div>
            <div className="footer-tagline">
              Because reality
              <br />
              is overrated
              <Asterisk className="orange" size={44} strokeWidth={1.6} />.
            </div>
            <span className="small-text muted">
              A useful little tool for your least useful explanations.
            </span>
          </div>
          <div className="footer-credit">
            <span className="eyebrow muted">AN UNNECESSARILY GOOD IDEA BY</span>
            <a
              className="text-link"
              href="https://axvrma.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Abhishek Verma <ArrowUpRight size={16} />
            </a>
            <span className="small-text muted">
              Made with care. And a plausible excuse.
            </span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            EXCUSE GENERATOR 3000 <span className="orange">/</span> NO RIGHTS TO
            YOUR EXCUSES RESERVED.
          </span>
          <span
            title="A little secret: try the Konami code."
            aria-label="A little secret: up up down down left right left right B A"
          >
            ↑ ↑ ↓ ↓ ← → ← → B A
          </span>
          <a href="#generator">Back to making excuses ↑</a>
        </div>
      </div>
    </footer>
  );
}
