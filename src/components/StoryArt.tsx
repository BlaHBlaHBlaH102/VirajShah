import { CSSProperties, useEffect, useState } from "react";
import { useInView } from "../hooks";

type Block = { w: number; h: number; x: number; y: number };
const FILLS = ["var(--accent)", "var(--blue)", "var(--mint)", "var(--hl)"];

/** The real GSRC n200 placement, dropping into place when it scrolls into view. */
export function MiniFloorplan() {
  const [ref, seen] = useInView<HTMLDivElement>(0.35);
  const [fp, setFp] = useState<{ W: number; H: number; blocks: Block[] } | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`${import.meta.env.BASE_URL}data/floorplan.json`)
      .then((r) => r.json())
      .then((d) => live && setFp(d))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return (
    <div ref={ref} className={`mini-fp ${seen && fp ? "in" : ""}`}>
      <svg viewBox={fp ? `-6 -6 ${fp.W + 12} ${fp.H + 12}` : "0 0 100 100"} role="img" aria-label="The 200 blocks of the GSRC n200 benchmark packed into a floorplan with no overlaps">
        {fp?.blocks.map((b, i) => {
          // a fixed pseudo-random scatter per block, so the start state is stable between renders
          const a = i * 2.4;
          const style = {
            "--sx": `${Math.cos(a) * fp.W * 0.35}px`,
            "--sy": `${Math.sin(a) * fp.H * 0.35}px`,
            "--sr": `${((i * 47) % 90) - 45}deg`,
            transitionDelay: `${(1 - (b.y + b.h) / fp.H) * 900}ms`,
          } as CSSProperties;
          return <rect key={i} x={b.x + 0.6} y={b.y + 0.6} width={b.w - 1.2} height={b.h - 1.2} fill={FILLS[(i * 7) % 4]} fillOpacity={0.35 + ((i * 13) % 10) / 16} style={style} />;
        })}
      </svg>
    </div>
  );
}

const PARTS: [string, string, number, number, number, number][] = [
  ["FPGA", "Artix-7, the same chip", 190, 120, 120, 120],
  ["SRAM", "blocklist", 352, 60, 112, 70],
  ["DDR3L", "firmware", 352, 230, 112, 70],
  ["Gigabit PHY", "router side", 40, 60, 112, 70],
  ["Gigabit PHY", "computer side", 40, 230, 112, 70],
];

/** The parts of the next board, dashed because the board does not exist yet. */
export function NextBoard() {
  return (
    <svg className="next-board" viewBox="0 0 504 360" role="img" aria-label="Sketch of the parts on the planned HASS board: an Artix-7 FPGA, SRAM, DDR3L memory and two gigabit Ethernet chips">
      <rect className="nb-edge" x="2" y="2" width="500" height="356" rx="12" />
      <path className="nb-wire" d="M152 95H170V150H190M152 265H170V210H190M310 150H331V95H352M310 210H331V265H352" />
      {PARTS.map(([t, d, x, y, w, h], i) => (
        <g key={i}>
          <rect className="nb-part" x={x} y={y} width={w} height={h} rx="3" />
          <text className="nb-t" x={x + w / 2} y={y + h / 2 - 2}>{t}</text>
          <text className="nb-s" x={x + w / 2} y={y + h / 2 + 16}>{d}</text>
        </g>
      ))}
    </svg>
  );
}
