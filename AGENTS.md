# AGENTS.md

> Agent instructions for **bambu-h2c** — Bambu Studio H2C profile customizations

## Project Context

This repo tracks Bambu Studio filament and process profiles for the Bambu Lab H2C, mostly 3D-Fuel PCTG Pro. Vendor (3D Fuel) profiles are committed unmodified, and our tweaks are layered on as separate commits so a new vendor release can be synced and the tweaks re-applied.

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
| `docs/`              | Behavioral notes, tuning research                   |

Installed user presets live in `%APPDATA%\BambuStudio\user\<user_id>\{filament\base,process}\`; system parents in `%APPDATA%\BambuStudio\system\BBL\`.

## Workflow

- Sync a vendor release as its own commit ("latest official"), copying the installed JSON verbatim; then re-apply our tweaks in a separate commit.
- Note the reason for a tweak in the preset's notes field (`filament_notes` / `process_notes`) and in the commit message.
- Python is not installed; use `node` for JSON inspection.

## Do Not

- ❌ Write into the Bambu Studio user folder — presets are cloud-synced. Have the user import via File → Import → Import Configs.
- ❌ Mix vendor syncs and our tweaks in one commit
- ❌ Copy a profile across Bambu Studio versions without checking the variant slot layout

## Safety

- ✅ **Can do**: Edit profiles in the repo, create documentation
- ⚠️ **Ask first**: Rebase operations, force-push, delete branches
- ⚠️ **Ask first**: Changes that affect print behavior for previously-working filaments

## See Also

- [README.md](README.md) — Project overview
