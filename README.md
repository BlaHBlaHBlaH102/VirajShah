# Viraj Shah: Maker Portfolio

A scroll-driven portfolio of hardware, chip-design research and robotics work.

**Opening scene.** The 100 real macro blocks of the GSRC `n100` floorplanning benchmark start scattered and fall into
their legal, dense placement as you scroll. A live HUD recomputes half-perimeter wirelength (HPWL), dead space and
blocks placed every frame from the actual netlist.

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
