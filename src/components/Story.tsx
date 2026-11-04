import { ArrowUpRight, Asterisk, Check, Code2, Trophy } from "lucide-react";
const original = [
  "Lightweight HTML, CSS & JavaScript",
  "One button. One random excuse.",
  "Third-party excuse API",
  "Built on-site during the hackathon",
];
const today = [
  "Responsive design, light & dark themes",
  "Categories, tones & a local engine",
  "Favorites, history & shareable excuses",
  "Accessibility & reliability built in",
];
export function Story() {
  return (
    <>
      <section
        className="story-section"
        id="story"
        aria-labelledby="story-title"
      >
        <div className="shell">
          <div className="section-heading">
            <span className="eyebrow">
              <span className="orange">03 /</span> SMALL IDEA. UNEXPECTEDLY GOOD
              ORIGIN STORY.
            </span>
            <Asterisk size={24} strokeWidth={1.5} />
          </div>
          <div className="story-grid">
            <div className="story-copy">
              <h2 id="story-title">
                Built in a hackathon.
                <br />
                <span className="serif-italic">Won the room.</span>
              </h2>
              <p>
                Excuse Generator 3000 began as a spontaneous hackathon project
                at GitTogether, a Microsoft Meetups event in Bengaluru. Built
                on-site, the original prototype took first place.
              </p>
              <p>
                What started as a simple, playful experiment has since evolved
                into this polished experience. Same wonderfully ridiculous idea.
                A lot more care in the execution.
              </p>
              <a
                className="text-link"
                href="https://github.com/axvrma/excuse-generator-3000"
                target="_blank"
                rel="noopener noreferrer"
              >
                See what’s under the hood <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="achievement">
              <span className="achievement-label">
                <Trophy size={18} />
                THE ORIGINAL HACKATHON PROJECT
              </span>
              <div className="achievement-number">
                01<span>/</span>
              </div>
              <div className="achievement-place">
                FIRST PLACE
                <Asterisk size={36} />
              </div>
              <div className="achievement-event">
                Microsoft Meetups Event Hackathon
                <span>GitTogether · Bengaluru, India</span>
              </div>
              <span className="achievement-note">
                A small idea that made quite an impression.
              </span>
            </div>
          </div>
          <div className="comparison">
            <div>
              <div className="comparison-title">
                <span className="eyebrow">THE ORIGINAL</span>
                <span className="muted small-text">Hackathon prototype</span>
              </div>
              <ul>
                {original.map((text) => (
                  <li key={text}>
                    <span className="comparison-dash">—</span>
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="comparison-title">
                <span className="eyebrow">THE REBUILD</span>
                <span className="new-badge">NEWLY IMPLEMENTED</span>
              </div>
              <ul>
                {today.map((text) => (
                  <li key={text}>
                    <Check size={15} />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="attribution">
            Event story and first-place result as recounted by creator Abhishek
            Verma. Independently built; no Microsoft affiliation or endorsement.
          </p>
        </div>
      </section>
      <section
        className="engineering shell"
        aria-labelledby="engineering-title"
      >
        <div className="section-heading">
          <span className="eyebrow">
            <span className="orange">04 /</span> OVERENGINEERED? JUST ENOUGH.
          </span>
          <Code2 size={22} strokeWidth={1.5} />
        </div>
        <div className="engineering-intro">
          <h2 id="engineering-title">
            Ridiculous on the surface.
            <br />
            Thoughtful underneath.
          </h2>
          <p>
            The original question: can one button get a laugh? The rebuild keeps
            that instant payoff, with the care a small tool deserves.
          </p>
        </div>
        <div className="engineering-grid">
          <article>
            <span className="engineering-number">01</span>
            <h3>Local first. Excuses always.</h3>
            <p>
              A curated local catalog makes generation instant and independent
              of an API. The original service is an opt-in extra, with a timeout
              and a local fallback.
            </p>
          </article>
          <article>
            <span className="engineering-number">02</span>
            <h3>Less friction. More intention.</h3>
            <p>
              No setup before the first excuse. Clear controls, keyboard access,
              visible focus, live announcements, and motion that respects your
              preferences.
            </p>
          </article>
          <article>
            <span className="engineering-number">03</span>
            <h3>Small by design.</h3>
            <p>
              A static React app, self-hosted fonts, and browser-local storage.
              No backend to maintain. Favorites stay on this device; shared
              links use stable catalog IDs.
            </p>
          </article>
        </div>
        <a
          className="text-link"
          href="https://github.com/axvrma/excuse-generator-3000"
          target="_blank"
          rel="noopener noreferrer"
        >
          Explore the code & the trade-offs <ArrowUpRight size={16} />
        </a>
      </section>
    </>
  );
}
