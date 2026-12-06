import { Reveal, Stat } from "../components/Reveal";

const DECKS = [
  "What is Click With Confidence?",
  "Tech support scams",
  "Grandparent scams",
  "Romance scams",
  "IRS scams",
  "DMV scams",
  "Charity scams",
  "Lottery & sweepstakes scams",
  "AI deepfakes",
  "QR code tampering",
];

const LEAD = [
  ["Troop 216, Boy Scouts", "Troop-wide Senior Patrol Leader for 300+ scouts, plus Assistant SPL, Troop Guide to 14 younger scouts, Summer-camp SPL for 200+ scouts at Durant (Honor Troop), and Court of Honor MC for 120+."],
  ["FBLA", "VP of Service; National Champion, 10th in Intro to Information Technology; 1st at Regionals, 3rd at States. Built the chapter’s Service Dashboard."],
  ["Student Council", "Class representative; raised $3,500+ for No Kid Hungry and organized schoolwide events."],
  ["TED-Ed Student Talks", "Mentored five new members through writing and delivering talks; gave an original TED talk, “The Language Bridge.”"],
  ["Mentoring", "Coached 22 FLL / FLL Jr. students to award-winning state seasons; lead math peer tutor for 20+ students; taught 50+ hours of robotics, AI and PC-building curriculum to 100+ students at PrePaze Academy."],
];

export default function Community() {
  return (
    <section className="sec" id="community">
      <div className="wrap">
        <div className="cwc">
          <Reveal className="cwc-copy">
            <p className="kicker">Why I build for people</p>
            <h2 className="display-serif">
              Click With <em>Confidence</em>
            </h2>
            <p className="lede">
              Most scam advice assumes you’re comfortable with technology. I started Click With Confidence for the
              people who aren’t—workshops, a website, a Chrome extension that scores an email 0–100 for fraud,
              and a 35-member student team to run it all. 2,500+ seniors and 50+ presentations later, HASS is its
              hardware arm, built under the name Click With Confidence SafeShield.
            </p>
            <a className="btn-dark" href="https://clickwithconfidence.org" target="_blank" rel="noopener noreferrer">
              clickwithconfidence.org <span aria-hidden="true">↗</span>
            </a>
          </Reveal>
          <Reveal delay={120} className="cwc-seal">
            <img src={`${import.meta.env.BASE_URL}img/spark-jr.png`} alt="BBB Spark Jr Awards 2026 winner" loading="lazy" />
            <span>Better Business Bureau Spark Jr, 2026: social impact &amp; entrepreneurship</span>
          </Reveal>
        </div>

        <div className="stat-row">
          <Stat value={2500} suffix="+" label="Seniors reached" />
          <Stat value={50} suffix="+" label="Community presentations" />
          <Stat value={2000} suffix="+" label="Volunteer hours" />
          <Stat value={35} suffix="+" label="Student members led" />
        </div>

        <Reveal>
          <h3 className="sub-h">The workshop library</h3>
          <p className="lede">
            Ten slide decks I built for Click With Confidence workshops, one per scam, plus an introduction to the
            organization.
          </p>
          <ul className="decks">
            {DECKS.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </Reveal>

        <Reveal>
          <h3 className="sub-h">Leadership</h3>
          <dl className="lead">
            {LEAD.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
