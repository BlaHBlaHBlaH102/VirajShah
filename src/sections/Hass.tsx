import { useState } from "react";
import PacketPipeline from "../components/PacketPipeline";
import { FigureTabs, Fig } from "../components/Plate";
import { NextBoard } from "../components/StoryArt";
import { Reveal, Stat } from "../components/Reveal";
import { useInView } from "../hooks";

const base = import.meta.env.BASE_URL;

const ENGINES = [
  ["Signature", "Aho-Corasick", "A hardware automaton walks every DNS name one byte per clock against a table compiled nightly from URLhaus, ThreatFox and Phishing.Database. A listed name is always found."],
  ["Entropy", "Shannon", "Random-looking names are a fingerprint of domain-generation algorithms. The engine scores the randomness of each name and flags the outliers."],
  ["DNS parser", "RFC 1035", "Decodes queries and replies, including compressed labels, and watches for NXDOMAIN floods and rebinding."],
  ["Rate limit", "SYN · ARP", "Per-source connection limits fitted on CIC-IDS2017 hold a flood to about five new connections a second."],
];

const FIGS: Fig[] = [
  { id: "bd", tab: "Block diagram", src: "hass_internals.png", title: "HASS Simplified Block Diagram.", caption: "Four engines inspect every inbound frame at once, and their verdict decides what reaches the computer.", source: "Figure by the author" },
  { id: "topo", tab: "Topology", src: "hass_pipeline.png", title: "HASS Network Topology Diagram.", caption: "HASS sits inline between the computer and the router, so all inbound traffic passes through it.", source: "Figure by the author" },
  { id: "phys", tab: "Wiring", src: "hass_physical_layout.png", title: "HASS Physical Layout Diagram.", caption: "Arty A7-100T to a 512K×16 SRAM on a DIP adapter, two LAN8720A Ethernet PHYs, and the WS2812B alert strip.", source: "Figure by the author" },
  { id: "upd", tab: "Update pipeline", src: "hass_update_pipeline.png", title: "HASS Update Pipeline Diagram.", caption: "A nightly signed manifest. Any failed check keeps the current table in use.", source: "Figure by the author" },
];

const BARS = [
  { l: "Listed hostnames hidden", v: [100, 100, 72.63] },
  { l: "NXDOMAIN-flood names dropped", v: [64.8, 0.4, 0.4] },
  { l: "DGA names dropped", v: [40.46, 0.67, 0.88] },
  { l: "SYN flood blocked, 100/s", v: [95.0, 97.0, 0] },
  { l: "SYN flood, all five attacks at once", v: [95.6, 96.65, 32.62] },
];
const SERIES = [
  ["HASS", "var(--blue)"],
  ["Firewall, HASS’s table", "var(--mint)"],
  ["Firewall, its own feeds", "color-mix(in srgb, var(--fg) 45%, transparent)"],
];

function Bars() {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  return (
    <div ref={ref} className={`bars ${seen ? "in" : ""}`}>
      <ul className="bars-legend">
        {SERIES.map(([n, c]) => (
          <li key={n}>
            <i style={{ background: c }} /> {n}
          </li>
        ))}
      </ul>
      {BARS.map((b, bi) => (
        <div className="bar-g" key={b.l}>
          <div className="bar-l">{b.l}</div>
          {b.v.map((v, i) => (
            <div className="bar" key={i}>
              <i style={{ width: `${v}%`, background: SERIES[i][1], transitionDelay: `${bi * 90 + i * 70}ms` }} />
              <span>{v < 1 && v > 0 ? v.toFixed(1) : v % 1 ? v.toFixed(1) : v}%</span>
            </div>
          ))}
        </div>
      ))}
      <p className="bars-note">
        Same laptop, same lists, same scripts; only the device changes. The comparison is against a <b>stock</b> OPNsense
        26.7 firewall in a VM, not a hardened one with resolver rate limiting.
      </p>
    </div>
  );
}

const BUGS: [string, string[]][] = [
  ["It wouldn’t even boot", [
    "The first time I loaded HASS onto the board, I expected it to work. My diagnostics said the FPGA was running, but it was stuck before boot. I suspected low power, so I applied more… to no avail.",
    "A single bit was keeping the FPGA from reaching the boot instructions it needed to follow.",
  ]],
  ["It passed simulation, then went blind", [
    "The parser dropped the first byte of every frame. All four engines saw nothing on real traffic while every simulated test passed.",
    "I found it by comparing the counters inside the FPGA, read over JTAG, with what my laptop predicted. Then I built a testbench from 150 frames of real captured traffic so it couldn’t hide again.",
  ]],
  ["One lookup in 1,600 slipped through", [
    "It would have been easy to call that random. Instead, I tested four theories in simulation. One reproduced the leak: the chip was reading memory before the signal had settled.",
    "To be sure, I built a monitor into the chip itself. More than half of the reads were still settling within 8 ns of the deadline. The fix was to wait one more clock cycle. After that, there were no leaks in about 40,000 lookups.",
  ]],
  ["My first sinkhole didn’t work", [
    "I dropped the DNS reply and forged one from firmware, but the forged answer came from the gateway’s address, not the router the client had asked. The fix was to rewrite the router’s own reply in flight.",
  ]],
  ["50 hostnames, then 3,000", [
    "A dense signature table fit only about 50 names in the board’s memory. I redesigned it as a compressed sparse double array, which holds more than 3,000.",
  ]],
];

export default function Hass() {
  return (
    <section className="sec sec-hass" id="hass">
      <div className="wrap">
        <div className="hass-head">
          <Reveal className="hass-head-copy">
            <p className="kicker">Flagship project · Submitted to NCISC / NCSMT</p>
            <h2 className="hass-title">
              HASS
              <small>Hardware Accelerated Security System</small>
            </h2>
            <p className="lede">
              A pop-up says your computer is infected and helpfully gives you a phone number to call. At Click With Confidence, I could teach seniors to spot that. I couldn’t teach them to see the malicious lookup behind it.
            </p>
            <p className="lede">
              So I built HASS, an FPGA that sits between the computer and the router and stops the bad lookup <b>before it resolves</b>. There’s nothing to install, and the warning page is written for older adults. I taught myself Verilog and built it on my own, from the first line of logic to the firmware.
            </p>
            <ul className="facts">
              <li><b>$7.7B</b> lost by seniors, as reported to the FBI IC3 alone</li>
              <li><b>up to $119.5B</b> FTC estimate for adults 60+ in 2025, after underreporting</li>
            </ul>
            <p className="stack-line">Next submissions: JSHS · NCSEF · NCSAS · iFORE</p>
          </Reveal>
          <Reveal delay={150} className="hass-photo">
            <div className="hass-shot">
              <img src={`${base}img/hass-board.jpg`} alt="The HASS prototype: an Arty A7 FPGA board wired to an SRAM adapter and two Ethernet PHY modules" />
              <img className="hass-logo" src={`${base}img/hass-logo.png`} alt="HASS logo" />
            </div>
          </Reveal>
        </div>

        <Reveal>
          <h3 className="sub-h">Try it: send traffic through the device</h3>
          <PacketPipeline />
        </Reveal>

        <div className="engines">
          {ENGINES.map(([t, s, d], i) => (
            <Reveal key={t} delay={i * 80} className="engine">
              <span className="engine-n">0{i + 1}</span>
              <h4>{t}</h4>
              <em>{s}</em>
              <p>{d}</p>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <h3 className="sub-h">Measured on the real board</h3>
        </Reveal>
        <div className="stat-row stat-row-4">
          <Stat value={3121} label="blocklisted hostnames: every one kept from a real address (3,121 of 3,121)" />
          <Stat value={0.005} decimals={3} suffix="%" label="of the Tranco top 100,000 redirected (5 names)" />
          <Stat value={94.1} decimals={1} suffix=" Mbit/s" label="bulk TCP upload; 93.5 down. Link ceiling is 94.9" />
          <Stat value={2.1} decimals={1} to="2.8" suffix=" ms" label="mean round trip through the device, incl. a Wi-Fi hop" />
        </div>
        <div className="stat-row stat-row-4">
          <Stat value={97.9} decimals={1} suffix="%" label="of simulated bot traffic flagged by the entropy engine on the board (0.8% false positives)" />
          <Stat value={23} suffix=" / 24" label="DGA families flagged on the board" />
          <Stat value={97.8} decimals={1} suffix="%" label="of CIC-IDS2017 SYN-attack flows caught (0.05% false positives)" />
          <Stat value={98.0} decimals={1} suffix="%" label="of 22,320 events matched the model with five attacks at once" />
        </div>

        <Reveal>
          <h3 className="sub-h">Against a firewall</h3>
          <Bars />
        </Reveal>

        <Reveal>
          <h3 className="sub-h">What broke, and how I found it</h3>
          <p className="lede log-intro">
            My engineering log for HASS has 21 bugs in it. These five taught me the most.
          </p>
        </Reveal>
        <ol className="buglog">
          {BUGS.map(([h, ps]) => (
            <Reveal key={h} as="li">
              <h4>{h}</h4>
              <div>
                {ps.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal>
          <h3 className="sub-h">Under the hood</h3>
          <FigureTabs figs={FIGS} wide />
          <p className="stack-line">
            Verilog · Icarus Verilog · 80 regression tests · Vivado / Vitis · MicroBlaze · lwIP · mbedTLS · Python · Vercel · HMAC-SHA256 · timing closed at 125 MHz
          </p>
        </Reveal>

        <Reveal className="limits">
          <h3>Limitations</h3>
          <p>
            HASS inspects DNS and connection rates, not encrypted contents, so DNS-over-HTTPS would bypass it.
            It holds about 3,000 hostnames, runs at 100 Mbit/s, and the entropy engine misses dictionary-word
            DGAs such as simda. I haven’t tested beaconing detection.
          </p>
        </Reveal>

        <Reveal>
          <h3 className="sub-h">What’s next</h3>
          <div className="scene-story">
            <div>
              <h3>
                From a prototype to something that can live in <em>a senior’s home</em>
              </h3>
              <p>
                A modern home network runs ten times faster than my prototype can. The next HASS is a single custom
                board with gigabit Ethernet and the same FPGA, so all four engines carry over. The schematic is
                finished and I’m working on the layout.
              </p>
              <p>
                After that come Wi-Fi, a way to catch lookups that browsers encrypt, and the test I care about most:
                volunteers over 60 looking at its warnings and telling me what they think just happened.
              </p>
            </div>
            <figure>
              <NextBoard />
              <figcaption>What the next board needs. A sketch, not the layout</figcaption>
            </figure>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
