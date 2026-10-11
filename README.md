# bambu-h2c

Bambu Studio profiles and notes for the Bambu Lab H2C, mainly 3D-Fuel PCTG Pro and PCTG Pro-CF.

## Purpose

This repo tracks:

- **Filament profiles** — 3D Fuel's official H2C presets, plus any local tweaks
- **Process profiles** — PCTG process presets, including High Flow nozzle limits
- **Behavioral documentation** — tuning research and notes on Bambu Studio quirks

## Repo Structure

```
filament-profiles/   # Filament presets (JSON, as exported by Bambu Studio)
process-profiles/    # Process presets
docs/                # Research and behavioral notes
```

## Workflow

Vendor profiles are committed unmodified ("latest official"), and local changes are separate commits on top. When 3D Fuel publishes an update:

1. Import the new bundle into Bambu Studio
2. Copy the installed presets into the repo and commit them as-is
3. Re-apply local tweaks as their own commits, then import the result back into Bambu Studio (File → Import → Import Configs)

## History

The repo originally carried a customized H2C machine start G-code (PCTG handling for the Textured PEI Z-offset and air-printing detection). It was retired in favor of Bambu's stock G-code; see git history for the patch and its rationale.
