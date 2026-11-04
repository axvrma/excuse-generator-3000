import { ArrowUpRight, Asterisk, Code2, Moon, Sun } from "lucide-react";
export function Header({
  dark,
  onTheme,
}: {
  dark: boolean;
  onTheme: () => void;
}) {
  return (
    <header className="site-header shell">
      <a className="brand" href="#" title="Excuse Generator 3000 home">
        <span className="brand-symbol">
          <Asterisk size={29} strokeWidth={2.6} />
        </span>
        <span>
          EXCUSE GENERATOR
          <span className="brand-number">
            3000<span className="version">v2</span>
          </span>
        </span>
      </a>
      <nav aria-label="Main navigation">
        <a href="#story">
          The Story <ArrowUpRight size={14} />
        </a>
        <a
          className="github-link"
          aria-label="GitHub repository (opens in a new tab)"
          href="https://github.com/axvrma/excuse-generator-3000"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Code2 size={16} />
          <span>GitHub</span>
          <ArrowUpRight size={14} />
        </a>
        <span className="nav-divider" />
        <button
          className="icon-button"
          aria-label={`Switch to ${dark ? "light" : "dark"} theme`}
          onClick={onTheme}
        >
          {dark ? <Sun size={19} /> : <Moon size={19} />}
        </button>
      </nav>
    </header>
  );
}
