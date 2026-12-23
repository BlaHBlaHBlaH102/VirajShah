# Viraj Shah: Maker Portfolio

My portfolio of hardware, chip-design research and robotics work, told as a story: one phishing email, and everything I
built after it.

**Opening scene.** The 200 real macro blocks of the GSRC `n200` floorplanning benchmark start scattered and fall into
their legal, dense placement as you scroll.

**The story.** The home tab continues into five chapters hung on a circuit trace that fills as you read. Each one links to
its project page, and each project page links on to the next.

**Projects.** HASS (FPGA network-security appliance, with an interactive packet simulator), the *How Should AI Assist
Chip Design?* floorplanning study, PhaseCore (3D-IC cooling), FRC robotics, FormaldeGone and other builds, Click With
Confidence, plus skills and background.

**Design.** Helvetica Neue LT Pro and Minion Pro, self-hosted. One palette with a light and a dark mode (toggle in the
nav; defaults to the OS setting).

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # outputs dist/
```

Deployed with Vercel (`vercel.json`, Vite framework preset).

## Regenerating assets

The committed files in `public/` were produced by the scripts in `scripts/`:

| Script | Produces |
|---|---|
| `scripts/prepare-floorplan.py <GSRC dir> <out.json>` | `public/data/floorplan.json` (blocks, nets, reference placement of GSRC n100) |
| `scripts/extract-figures.py <paper.pdf> <hass figure dir> <out dir>` | `public/figures/*.png` (paper figure crops, HASS diagrams) |
| `scripts/prepare-images.py <Downloads dir> <out dir>` | `public/img/*` (resized photos and badges) |

Fonts in `public/fonts/` are woff2 conversions of the installed Helvetica Neue LT Pro, Minion Pro and Minion Display
files.
