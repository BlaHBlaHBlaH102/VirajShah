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

export default function Research() {
  return (
    <section className="sec" id="research">
      <div className="wrap">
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
              An IEEE Spectrum article argued that <em>AI alone isn’t ready for chip design</em>. Fair—but that
              leaves a better question than “can AI replace the floorplanner?” It’s <b>how should AI assist it?</b>
            </p>
            <p>
              So we kept three classical floorplanners exactly as they were and opened only two doors for
              learning: where the search <b>decides</b> what to try next (π), and where it <b>estimates</b> how
              good a candidate is before paying to evaluate it (Q). Representation, decoder, objective—all
              fixed. Any difference belongs to the learned part.
            </p>
            <p>
              Reading more than twenty prior studies is what exposed the shared skeleton underneath them:
              propose, evaluate, update. That split is the part we hope sticks—a common vocabulary for
              comparing AI-assisted floorplanners.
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
            ["Early, learning wins.", "When the evaluation budget is small, Q+π beats the baseline by wide margins. As the budget grows, classical search catches up and, for Parquet-1 and GAPE, matches Q+π with less."],
            ["π steers, Q saves.", "Q spends the same budget more selectively by skipping unpromising candidates. π changes the trajectory itself, and on sequence pairs it moved final quality more on five of eight benchmarks."],
            ["Not uniformly beneficial.", "GAPE traded 3.6–15.8% better HPWL for 13.7–41.9% worse area on the industrial circuits. The payoff depends on the algorithm, the metric and the budget, which is the point of the study."],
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
            The scroll animation on the home tab uses the same GSRC n100 benchmark our experiments run on.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
