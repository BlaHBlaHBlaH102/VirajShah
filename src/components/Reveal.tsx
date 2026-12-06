import { CSSProperties, ReactNode } from "react";
import { useCountUp, useInView } from "../hooks";

export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "section" | "article" | "p" | "h2" | "h3";
}) {
  const [ref, seen] = useInView<HTMLElement>(0.15);
  const style = { "--d": `${delay}ms` } as CSSProperties;
  const Any = Tag as any;
  return (
    <Any ref={ref} style={style} className={`reveal ${seen ? "in" : ""} ${className}`}>
      {children}
    </Any>
  );
}

export function Stat({
  value,
  label,
  suffix = "",
  prefix = "",
  decimals = 0,
  tone = "",
  to,
}: {
  value: number;
  label: string;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  tone?: string;
  /** upper end of a range, e.g. 2.1–2.8 */
  to?: string;
}) {
  const [ref, seen] = useInView<HTMLDivElement>(0.4);
  const shown = useCountUp(value, seen, 1700, decimals);
  return (
    <div ref={ref} className={`stat ${tone}`}>
      <div className="stat-n">
        {prefix}
        {shown}
        {to ? `–${to}` : ""}
        <span className="stat-suf">{suffix}</span>
      </div>
      <div className="stat-l">{label}</div>
    </div>
  );
}
