# AGENTS.md

> Agent instructions for **bambu-h2c** — Bambu Studio and OrcaSlicer H2C profile customizations

## Project Context

This repo tracks Bambu Studio filament and process profiles for the Bambu Lab H2C, mostly 3D-Fuel PCTG Pro. Vendor (3D Fuel) profiles are committed unmodified, and our tweaks are layered on as separate commits so a new vendor release can be synced and the tweaks re-applied. The OrcaSlicer set in `orca/` is generated from the Bambu Studio profiles by `scripts/to-orca.mjs`.

The former machine G-code customization (`machine-gcode/`) was retired; see git history before the `machine-gcode/` removal commit.

## Key Concepts

- **Extruder variant slots** — Per-nozzle settings are arrays whose positions follow `print_extruder_variant` (process) or `filament_extruder_variant` (filament), e.g. `Direct Drive Standard`, `Direct Drive High Flow`. Slot count changes between Bambu Studio versions (the 0.20mm process went from 4 to 5 slots), so map values by variant name, never by copying arrays.
- **`nil`** — The slot inherits the value from the `inherits` system profile.
- **Filament types** — `PCTG`, `PCTG-CF`, `PETG`, `PLA`, etc.

## File Conventions

| Path                 | Content                                             |
| -------------------- | --------------------------------------------------- |
| `filament-profiles/` | Filament preset JSON exported from Bambu Studio     |
| `process-profiles/`  | Process preset JSON exported from Bambu Studio      |
| `orca/overrides/`    | Orca-only settings, one file per profile (same file name) |
| `orca/*-profiles/`   | Generated Orca presets; never edit by hand          |
| `scripts/to-orca.mjs` | Generates `orca/*-profiles/` from the Bambu profiles and overrides |
| `docs/`              | Behavioral notes, tuning research                   |

Installed user presets live in `%APPDATA%\BambuStudio\user\<user_id>\{filament\base,process}\`; system parents in `%APPDATA%\BambuStudio\system\BBL\`.

## Workflow

- Sync a vendor release as its own commit ("latest official"), copying the installed JSON verbatim; then re-apply our tweaks in a separate commit.
- Note the reason for a tweak in the preset's notes field (`filament_notes` / `process_notes`) and in the commit message.
- After any change to `filament-profiles/`, `process-profiles/` or `orca/overrides/`, run `node scripts/to-orca.mjs` and commit the regenerated `orca/` files in the same commit.
- Tune in Bambu Studio. A setting that Orca lacks or keeps elsewhere goes in `orca/overrides/`, with its reason; the script appends the reason to the Orca preset's notes. Orca drops settings it does not recognize on import (confirmed with Orca 2.5.3), so check a vendor sync's diff for Bambu-only features that change prints (as `override_process_overhang_speed` did).
- Orca keeps a single `slow_down_min_speed` where Bambu Studio has one per nozzle (it keeps the first). Orca saves only values that differ from the parent preset, so `nil` in its saved copy means "same as parent".
- When Orca updates, check its H2C parent presets' variant slot layout (OrcaSlicer repo, `resources/profiles/BBL/process/`, at the release tag) before re-importing. Verified matching at Orca 2.5.3.
- Python is not installed; use `node` for JSON inspection.

## Do Not

- ❌ Write into the Bambu Studio or OrcaSlicer user folders — presets are cloud-synced. Have the user import via File → Import → Import Configs.
- ❌ Mix vendor syncs and our tweaks in one commit
- ❌ Copy a profile across Bambu Studio versions without checking the variant slot layout

## Safety

- ✅ **Can do**: Edit profiles in the repo, create documentation
- ⚠️ **Ask first**: Rebase operations, force-push, delete branches
- ⚠️ **Ask first**: Changes that affect print behavior for previously-working filaments

## See Also

- [README.md](README.md) — Project overview
