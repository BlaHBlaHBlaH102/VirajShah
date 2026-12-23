import { useState } from "react";
import { FigureTabs, Fig } from "../components/Plate";
import { Reveal, Stat } from "../components/Reveal";

const FIGS: Fig[] = [
  {
    id: "f3",
    tab: "Who benefits",
    src: "paper-fig3-results.png",
    title: "Fig. 3.",
    caption:
      "Q vs. π vs. Q+π: average change against each baseline across eight benchmarks (more negative is better). Q+π gives the largest gain on the GSRC circuits, with π much closer to it than Q.",
    source: "From the paper · average % vs. baseline",
  },
  {
    id: "f5",
    tab: "When it helps",
    src: "paper-fig5-efficiency.png",
    title: "Fig. 5.",
    caption:
      "Sample efficiency of Q+π: how much more budget the baseline needs to match it. Left of the chart, learning wins big; at the far right, the advantage is gone.",
    source: "From the paper · budget ratio ρ = evaluations ÷ module count",
  },
  {
    id: "f4",
    tab: "Why it helps",
    src: "paper-fig4-flex-rigid.png",
    title: "Fig. 4.",
    caption:
      "Re-running GSRC with rigid modules isolates a mechanism: π’s area gain comes from reshaping flexible modules, while Q’s gain does not depend on flexibility.",
    source: "From the paper · Parquet-1 on GSRC n50 / n100 / n200",
  },
  {
    id: "poster",
    tab: "The poster",
    src: "eda-poster.jpg",
    title: "Research poster.",
    caption: "The poster for the study: background, setup, the Q and π configurations, and results across data budgets.",
    source: "Viraj Shah, Fin Amin, Paul D. Franzon",
  },
  {
    id: "f1",
    tab: "Why now",
    src: "paper-fig1-growth.png",
    title: "Fig. 1.",
    caption: "arXiv papers per year applying AI/ML to chip design, by method: 19 in 2016 to 693 in 2026.",
    source: "From the paper",
  },
];

const ALGOS = [
  { n: "Parquet-1", d: "Sequence-pair simulated annealing" },
  { n: "GAPE", d: "Polish-expression genetic algorithm" },
  { n: "PSO", d: "B*-tree particle swarm" },
];
const CONFIGS = [
  ["Baseline", "The classical algorithm, untouched."],
  ["Q", "Estimation: predict a candidate’s outcome so bad ones skip the full decode."],
  ["π", "Decision: learn which move, parent, or edit to try next."],
  ["Q + π", "Both, sharing the same representation, decoder and objective."],
];

function Paper() {
  return (
    <>
        <Reveal>
          <p className="kicker">Research · Submitted to ISQED</p>
          <h2 className="paper-title">
            How Should AI Assist
            <br />
            <em>Chip Design?</em>
          </h2>
          <p className="paper-sub">A case study on floorplanning algorithms</p>
          <p className="paper-by">
            <b>Viraj Shah</b>, Fin Amin, Paul D. Franzon
            <span>Conducted with Dr. Paul Franzon (NC State ECE) and Dr. Fin Amin (MIT Lincoln Laboratory / Harvard SEAS)</span>
            <span>
              <a href={`${import.meta.env.BASE_URL}figures/eda-poster.jpg`} target="_blank" rel="noopener noreferrer">View the earlier symposium poster ↗</a>
            </span>
          </p>
        </Reveal>

        <div className="two-col">
          <Reveal className="prose">
            <p className="drop">
              As a joke, I once gave a floorplanning algorithm a “wildcard move” and let it go wherever it liked. I watched, amazed, as it outperformed the earlier versions.
            </p>
            <p>
              I also read an IEEE Spectrum article arguing that <em>AI alone isn’t ready for chip design</em>. I think that’s fair. It left me wondering <b>how AI should help</b> the floorplanners we already have.
            </p>
            <p>
              We took three classical floorplanners and let learning into only two places: where the search <b>decides</b> what to try next (π), and where it <b>estimates</b> how good a candidate is before paying to evaluate it (Q). We kept the representation, decoder and objective fixed, so any difference comes from the learned part.
            </p>
            <p>
              After reading more than twenty earlier studies, I noticed they all follow the same loop: propose, evaluate, update. We hope splitting it into π and Q gives people a shared way to compare AI-assisted floorplanners.
            </p>
          </Reveal>
          <Reveal delay={100} className="matrix" >
            <div className="mx-head">
              <span />
              {CONFIGS.map(([c]) => (
                <b key={c}>{c}</b>
              ))}
            </div>
            {ALGOS.map((a) => (
              <div className="mx-row" key={a.n}>
                <div className="mx-algo">
                  <b>{a.n}</b>
                  <span>{a.d}</span>
                </div>
                {CONFIGS.map(([c]) => (
                  <i key={c} className={c === "Baseline" ? "base" : c === "Q" ? "q" : c === "π" ? "pi" : "qpi"} />
                ))}
              </div>
            ))}
            <ul className="mx-legend">
              {CONFIGS.map(([c, d]) => (
                <li key={c}>
                  <b>{c}</b> {d}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="stat-row stat-row-3">
          <Stat value={36.2} decimals={1} suffix="%" label="Best single-run area reduction (16.6% HPWL), Parquet-1 Q+π on n200" />
          <Stat value={1.87} decimals={2} suffix="×" label="Budget the baseline needs to match Q+π at the lowest ratio…" />
          <Stat value={0.46} decimals={2} suffix="×" label="…and at the highest. The lead disappears." />
        </div>
        <div className="stat-row stat-row-3 stat-row-sm">
          <Stat value={20} suffix="+" label="Prior studies reviewed to build the taxonomy" />
          <Stat value={8} label="Benchmarks: GSRC n50/100/200, MCNC ami33/49, IBM ibm01/02/06" />
          <Stat value={12} label="Configurations: 3 algorithms × 4, each over 3 seeds and a budget sweep" />
        </div>

        <div className="findings">
          {[
            ["Learning helps most early on.", "When the evaluation budget is small, Q+π beats the baseline by wide margins. As the budget grows, classical search catches up and, for Parquet-1 and GAPE, matches Q+π with less."],
            ["Q and π do different jobs.", "Q spends the same budget more selectively by skipping unpromising candidates. π changes the trajectory itself, and on sequence pairs it moved final quality more on five of eight benchmarks."],
            ["It doesn’t always help.", "GAPE traded 3.6–15.8% better HPWL for 13.7–41.9% worse area on the industrial circuits. Whether learning pays off depends on the algorithm, the metric and the budget."],
          ].map(([h, p], i) => (
            <Reveal key={h} delay={i * 90} className="finding">
              <span className="finding-n">0{i + 1}</span>
              <h3>{h}</h3>
              <p>{p}</p>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="pipeline-fig">
            <img src={`${import.meta.env.BASE_URL}figures/paper-fig2-pipeline.png`} alt="Algorithmic pipeline for Parquet-1, GAPE and PSO, showing where the π decision and Q estimation are inserted" loading="lazy" />
            <p className="plate-cap">
              <b>Fig. 2.</b> Where learning enters. Each algorithm proposes, evaluates, then updates; π replaces a
              fixed rule in the proposal and Q predicts the outcome before the expensive decode.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <h3 className="sub-h">The evidence</h3>
          <FigureTabs figs={FIGS} />
        </Reveal>

        <Reveal className="mycontrib">
          <h3>What I did</h3>
          <p>
            I wrote code for the learned estimators (including the MLP estimator addition), built the scripts that
            average and compare Q, π and Q+π across seeds and budgets, and produced the analysis and figures.
            The scroll animation on the home tab uses the same GSRC n200 benchmark our experiments run on.
          </p>
        </Reveal>
    </>
  );
}

type Study = {
  n: string;
  title: string;
  evidence: string;
  level: "measured" | "benchmarked" | "modelled";
  question: string;
  rows: [string, string][];
  links: [string, string][];
};

const STUDIES: Study[] = [
  {
    n: "01",
    title: "HASS",
    evidence: "Measured on hardware",
    level: "measured",
    question: "Can a small FPGA between the computer and the router stop a scam lookup before it resolves, with nothing to install?",
    rows: [
      ["Testing", "Four hardware engines (signature, entropy, DNS parser, rate limit) on an Arty A7, run against the same traffic, lists and scripts as a stock OPNsense 26.7 firewall. Counters inside the FPGA were read over JTAG and checked against what my laptop predicted."],
      ["Results", "All 3,121 blocklisted hostnames were kept from a real address, and 5 of the Tranco top 100,000 names (0.005%) were redirected. Bulk TCP ran at 94.1 Mbit/s against a 94.9 link ceiling. 23 of 24 DGA families were flagged on the board."],
      ["Limitations", "The firewall I compared against was stock, not hardened with resolver rate limiting. The 97.9% figure for the entropy engine was measured on the board, but the bot traffic was generated on my laptop. I trust board numbers over simulation, since a parser bug once passed every simulated test and then failed on real traffic."],
      ["Next question", "Does the lead over a firewall survive when that firewall is hardened?"],
    ],
    links: [["Open HASS", "#/hass"]],
  },
  {
    n: "02",
    title: "How should AI assist chip design?",
    evidence: "Benchmarked, submitted to ISQED",
    level: "benchmarked",
    question: "Where should learning go inside the floorplanners we already have: in the decision about what to try next, or in the estimate of how good a candidate is?",
    rows: [
      ["Testing", "Three classical floorplanners, each in four configurations (baseline, Q, π, Q+π), over 8 benchmarks, 3 seeds and a sweep of evaluation budgets. The representation, decoder and objective stayed fixed so any change came from the learned part."],
      ["Results", "The best single run cut area 36.2% (16.6% HPWL). Learning helped most at small budgets: the baseline needed 1.87× the budget to match Q+π at the low end, and 0.46× at the high end, where the lead disappears."],
      ["Limitations", "GAPE traded 3.6–15.8% better HPWL for 13.7–41.9% worse area on the industrial circuits, so the gain depends on the algorithm, the metric and the budget. Three algorithms is a small sample of the field."],
      ["My role", "With Dr. Paul Franzon and Dr. Fin Amin. I wrote the learned estimators, built the scripts that compare configurations across seeds and budgets, and produced the analysis and figures."],
      ["Next question", "Why does π reshape flexible modules so well on area but not always on wirelength?"],
    ],
    links: [["Read the study", "paper"]],
  },
  {
    n: "03",
    title: "PhaseCore",
    evidence: "Modelled, not measured",
    level: "modelled",
    question: "Could the cooling live inside a 3D chip stack, in a sealed water loop that takes in and gives off no water?",
    rows: [
      ["Testing", "The team (four of us) proposed the architecture, built a 100 MW unit-economics model and made a cardboard prototype. After the program, a first-order thermal model was added: laminar channel flow, nucleate boiling, two-phase pressure drop and a conduction solve across each die, compared with a cold plate."],
      ["Results", "At design power the hottest die lands near 91 °C, about 2 °C hotter than a dry cold plate. Moving the AI die down a tier brings it to 76 °C, and an assumed 2× from a rougher channel wall to 71 °C."],
      ["Limitations", "Every input is an assumption, and the 2× wall effect is a guess. I haven’t modelled critical heat flux, flow instability, the manifolds or the condenser."],
      ["My role", "The architecture, economics and prototype came from the team of four (Luke Liu, Beckett Lim, Violet Sullivan and me). The thermal model is a later addition and was not part of what the team submitted."],
      ["Next question", "Does a heated, channeled copper block with two temperature sensors land near the model’s prediction for liquid-water cooling?"],
    ],
    links: [["Open PhaseCore", "#/phasecore"]],
  },
];

function Overview({ openPaper }: { openPaper: () => void }) {
  return (
    <>
      <Reveal>
        <p className="kicker">All research</p>
        <h2 className="rs-title">
          What I asked <br /> <em>and what I found</em>
        </h2>
        <p className="rs-lede">
          I’ve worked on three research questions. HASS was measured on a real board, the floorplanning study was benchmarked in software, and PhaseCore is still only a model, so trust them in that order. For each one, I explain how I tested it, what I found, its limitations and what I’d check next.
        </p>
      </Reveal>
      <div className="rs-list">
        {STUDIES.map((s, i) => (
          <Reveal key={s.n} delay={i * 70}>
            <article className={`rs-card rs-${s.level}`}>
              <header>
                <span className="rs-n">{s.n}</span>
                <h3>{s.title}</h3>
                <span className="rs-badge">{s.evidence}</span>
              </header>
              <p className="rs-q">{s.question}</p>
              <dl>
                {s.rows.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <footer>
                {s.links.map(([label, to]) =>
                  to === "paper" ? (
                    <button key={label} onClick={openPaper}>{label} →</button>
                  ) : (
                    <a key={label} href={to}>{label} →</a>
                  )
                )}
              </footer>
            </article>
          </Reveal>
        ))}
      </div>
    </>
  );
}

export default function Research() {
  const [view, setView] = useState<"overview" | "paper">("paper");
  const go = (v: "overview" | "paper") => {
    setView(v);
    window.scrollTo({ top: 0 });
  };
  return (
    <section className="sec" id="research">
      <div className="wrap">
        <div className="pc-toggle" role="group" aria-label="Research view">
          <button aria-pressed={view === "paper"} onClick={() => go("paper")}>Floorplanning paper</button>
          <button aria-pressed={view === "overview"} onClick={() => go("overview")}>All research</button>
        </div>
        {view === "overview" ? <Overview openPaper={() => go("paper")} /> : <Paper />}
      </div>
    </section>
  );
}
