import { Reveal, Stat } from "../components/Reveal";

const base = import.meta.env.BASE_URL;
const cwc = `${base}img/cwc/`;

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

type Logo = [file: string, name: string];
const RECOGNITION: Logo[] = [
  ["spark-jr.png", "BBB Spark Jr Awards, 2026 winner"],
  ["ncidea.svg", "NC IDEA Challenge award, 2026"],
  ["wral.svg", "Seen on WRAL"],
];
const PARTNERS: Logo[] = [
  ["bbb.svg", "Better Business Bureau"],
  ["overture-cary.svg", "Overture Cary"],
  ["acclaim-cary-pointe.svg", "Acclaim Cary Active Living"],
  ["raleigh.svg", "City of Raleigh"],
  ["wake-county.svg", "Wake County"],
  ["rlc.webp", "RLC Resort Lifestyle Communities, Brier Pointe"],
  ["dhs.svg", "U.S. Department of Homeland Security"],
  ["doj.svg", "U.S. Department of Justice"],
  ["elder-fraud-hotline.png", "National Elder Fraud Hotline"],
];

/** Places each logo evenly around a circle; radius is a percentage of the square. */
function Ring({ logos, radius, start, kind }: { logos: Logo[]; radius: number; start: number; kind: string }) {
  return (
    <>
      {logos.map(([file, name], i) => {
        const a = ((start + (i * 360) / logos.length) * Math.PI) / 180;
        return (
          <li key={file} className={`orbit-${kind}`} style={{ left: `${50 + radius * Math.sin(a)}%`, top: `${50 - radius * Math.cos(a)}%` }} title={name}>
            <img src={`${cwc}logos/${file}`} alt={name} loading="lazy" />
          </li>
        );
      })}
    </>
  );
}

const PHOTOS: [string, string][] = [
  ["talk", "Presenting “How to Shop Safely Online”"],
  ["teaching", "At a senior living community"],
  ["helping", "Working through it one person at a time"],
  ["team", "Our team after a talk on lottery and sweepstakes scams"],
];

const GOALS: [string, string][] = [
  ["Educate", "Teach thousands of people to spot scam calls, stay safe online and protect their data from hackers."],
  ["Prevent", "Stop scams before they happen by talking through digital security basics and smart habits online."],
  ["Support", "Help victims with advocacy, immediate help and peer support."],
];

const SHOTS: [string, string][] = [
  ["extension-manual", "Press one button to check the email you have open"],
  ["extension-result", "You get a risk score and a plain-language warning"],
  ["extension-automatic", "Or let it watch your inbox in the background"],
];

const LEAD = [
  ["Troop 216, Boy Scouts", "Troop-wide Senior Patrol Leader for 300+ scouts, plus Assistant SPL, Troop Guide to 14 younger scouts, Summer-camp SPL for 200+ scouts at Durant (Honor Troop), and Court of Honor MC for 120+."],
  ["FBLA", "VP of Service; 10th at Nationals in Intro to Information Technology; 1st at Regionals, 3rd at States. Built the chapter’s Service Dashboard."],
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
            <p className="kicker">Founder</p>
            <h2 className="display-serif">
              I have 2,500 <em>grandparents</em>
            </h2>
            <p className="lede">
              This starts with my actual grandfather. He was so excited to show off NAM Accounting, the business he had
              just started. Then a scammer posing as an Intuit QuickBooks representative sent him a phishing email. He
              clicked the link and watched his bank account drain. The next morning, he had to file for bankruptcy.
            </p>
            <p className="lede">
              I didn’t want that to happen to anyone else’s grandparents. I started with him, he recommended me to his
              friends, and since 2022 I’ve been giving talks at senior centers across the Triangle. That became{" "}
              <b>Click With Confidence</b>, a nonprofit where middle and high school students work as digital mentors.
            </p>
            <a className="btn-dark" href="https://clickwithconfidence.org" target="_blank" rel="noopener noreferrer">
              clickwithconfidence.org <span aria-hidden="true">↗</span>
            </a>
          </Reveal>
          <Reveal delay={120} className="cwc-seal">
            <img src={`${base}img/spark-jr.png`} alt="BBB Spark Jr Awards 2026 winner" loading="lazy" />
            <span>Better Business Bureau Spark Jr, 2026: social impact &amp; entrepreneurship</span>
          </Reveal>
        </div>

        <div className="stat-row">
          <Stat value={2500} suffix="+" label="Seniors reached" />
          <Stat value={50} suffix="+" label="Community presentations" />
          <Stat value={2000} suffix="+" label="Volunteer hours" />
          <Stat value={35} suffix="+" label="Student members, 13 of them leaders" />
        </div>

        <Reveal>
          <h3 className="sub-h">It almost didn’t happen</h3>
          <ol className="buglog">
            <li>
              <h4>The club that got denied</h4>
              <div>
                <p>
                  I ran Click With Confidence alone for three years. In 2025, after a solid month of asking anyone I could
                  to join, I had eight students and applied to become a club at my high school. The administration said
                  no. The plan was too ambitious.
                </p>
                <p>
                  I thought the story ended there. Instead, I went back to the lunch tables with pictures and thank-you
                  notes from seniors and asked again.
                </p>
              </div>
            </li>
            <li>
              <h4>The leaders who quit</h4>
              <div>
                <p>
                  At the start of my junior year, several of my student leaders left at once. I had talks booked at
                  center after center and no one to give them.
                </p>
                <p>
                  I could have tried to do them all myself. I trained new presenters instead, and wrote a library of
                  slides and cheat sheets so nothing depended on me. Many of the members who had left came back.
                </p>
              </div>
            </li>
          </ol>
        </Reveal>

        <Reveal>
          <h3 className="sub-h">In the room</h3>
          <div className="cwc-photos">
            {PHOTOS.map(([f, cap]) => (
              <figure key={f}>
                <img src={`${cwc}${f}.jpg`} alt={cap} loading="lazy" />
                <figcaption>{cap}</figcaption>
              </figure>
            ))}
          </div>
        </Reveal>

        <Reveal>
          <h3 className="sub-h">What we’re trying to do</h3>
          <dl className="lead cwc-goals">
            {GOALS.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal>
          <h3 className="sub-h">What we’ve built</h3>
          <p className="lede">
            Our free Chrome extension checks emails in Gmail or Outlook and scores how risky each one looks, so you
            know before you click. HASS is our hardware project, built under the name Click With Confidence SafeShield.
          </p>
          <p className="lede">
            Our talks happen once, but the scams keep coming after we leave. I was playing Krillion, a daily game, when I
            realized I kept coming back to it every day. So I made Scam Stopper: one new scam message a day, and you hunt
            for the red flags a bit like Minesweeper. It raised traffic to our site by 22%, and it’s how I look after
            my grandparents on the days I can’t be in the room.
          </p>
          <div className="cwc-shots">
            {SHOTS.map(([f, cap]) => (
              <figure key={f}>
                <img src={`${cwc}${f}.png`} alt={cap} loading="lazy" />
                <figcaption>{cap}</figcaption>
              </figure>
            ))}
          </div>
          <p className="cwc-links">
            <a href="https://chromewebstore.google.com/detail/click-with-confidence/oclpjnggcfcebbkmnifhocnaallljhpa" target="_blank" rel="noopener noreferrer">Get the extension ↗</a>
            <a href="https://clickwithconfidence.org" target="_blank" rel="noopener noreferrer">Play Scam Stopper ↗</a>
            <a href="#/hass">See HASS →</a>
          </p>
        </Reveal>

        <Reveal>
          <h3 className="sub-h">Recognition and collaborators</h3>
          <ul className="orbit">
            <li className="orbit-core">
              <img src={`${cwc}logo-shield.svg`} alt="Click With Confidence" />
            </li>
            <Ring logos={RECOGNITION} radius={20} start={0} kind="award" />
            <Ring logos={PARTNERS} radius={42} start={0} kind="partner" />
          </ul>
          <p className="orbit-key">Inner ring: awards and coverage. Outer ring: collaborators.</p>
        </Reveal>

        <Reveal>
          <h3 className="sub-h">The workshop library</h3>
          <p className="lede">I made ten slide decks for our workshops: one for each kind of scam, plus an introduction to who we are.</p>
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
