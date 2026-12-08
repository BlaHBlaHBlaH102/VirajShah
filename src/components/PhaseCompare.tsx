import { Reveal } from "./Reveal";
import PhaseStack, { solved } from "./PhaseStack";
import { coldPlatePeak } from "../sim/phasecore";
import { useInView } from "../hooks";

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");

export default function PhaseCompare({ scale, setScale }: { scale: number; setScale: (s: number) => void }) {
  const [ref, on] = useInView<HTMLDivElement>(0.05);
  const a = solved("v1", scale);
  const mid = solved("v2", scale, 1);
  const b = solved("v2", scale);
  const t0 = Math.round(a.hottest);
  const t1 = Math.round(mid.hottest);
  const t2 = Math.round(b.hottest);
  const heavy = (r: typeof a) => r.layers.reduce((x, y) => (y.Q > x.Q ? y : x));
  const dry = Math.round(coldPlatePeak(scale, 45));
  const wet = Math.round(coldPlatePeak(scale, 30));
  const rows: [string, string, string, string][] = [
    ["Hottest die", `${t0} °C`, `${t2} °C`, `${signed(t2 - t0)} °C`],
    ["Heaviest thermal layer", `${heavy(a).Q.toFixed(0)} W`, `${heavy(b).Q.toFixed(0)} W`, `${signed(Math.round((heavy(b).Q / heavy(a).Q - 1) * 100))}%`],
    ["Its pressure drop", `${(heavy(a).dp / 1000).toFixed(1)} kPa`, `${(heavy(b).dp / 1000).toFixed(1)} kPa`, `${signed(Math.round((heavy(b).dp / heavy(a).dp - 1) * 100))}%`],
    [`Against dry cold plate (${dry} °C)`, `${signed(t0 - dry)} °C`, `${signed(t2 - dry)} °C`, ""],
    [`Against tower cold plate (${wet} °C)`, `${signed(t0 - wet)} °C`, `${signed(t2 - wet)} °C`, ""],
  ];
  return (
    <div className="pc-next">
      <Reveal>
        <h3 className="sub-h">Next iteration, modelled</h3>
        <p className="lede">
          Two changes, tried in the model after the program. Neither has been built or tested, and neither was part of
          what the team submitted.
        </p>
      </Reveal>

      <ol className="pc-steps">
        <li>
          <b>{t0} °C</b>
          <span>The team design</span>
        </li>
        <li>
          <b>{t1} °C <i>{signed(t1 - t0)}°</i></b>
          <span>Move the AI die to the second tier, so a thermal layer sits on each side of it</span>
        </li>
        <li>
          <b>{t2} °C <i>{signed(t2 - t1)}°</i></b>
          <span>Add a porous coating to the channel walls, assumed to double boiling heat transfer</span>
        </li>
      </ol>

      <label className="pc-slider pc-next-slider">
        <span>Chip power <b>{scale.toFixed(1)}×</b></span>
        <input type="range" min="0.5" max="2" step="0.1" value={scale} onChange={(e) => setScale(Number(e.target.value))} />
      </label>

      <div ref={ref} className="pc-versus">
        <figure>
          <figcaption>Team design <b>{t0} °C</b></figcaption>
          <PhaseStack on={on} sim scale={scale} version="v1" />
        </figure>
        <figure className="next">
          <figcaption>Next iteration <b>{t2} °C</b></figcaption>
          <PhaseStack on={on} sim scale={scale} version="v2" against="v1" />
        </figure>
      </div>

      <table className="pc-table">
        <thead>
          <tr>
            <th scope="col">At {scale.toFixed(1)}× power</th>
            <th scope="col">Team</th>
            <th scope="col">Next</th>
            <th scope="col">Change</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([k, x, y, d]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              <td>{x}</td>
              <td>{y}</td>
              <td>{d}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="pc-fine">
        The coating’s 2× is an assumption, not something the model predicts; the reorder does most of the work without it.
        The cold plates got no upgrades here, and critical heat flux is still not modelled. Near 2× the team design’s
        pressure drop passes a fifth of the loop pressure, where these estimates get shaky.
      </p>
    </div>
  );
}
