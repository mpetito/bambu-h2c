// Generates the OrcaSlicer profile set in orca/ from the Bambu Studio profiles.
//
// Bambu Studio stays the source of truth. Each profile is copied as-is, plus process notes
// under Orca's "notes" key: Orca 2.5.3 drops settings it does not recognize when it loads
// a profile (PrintConfigDef::handle_legacy; confirmed on import).
// Orca-only differences live in orca/overrides/<profile file name>, applied after the copy:
//
//   { "reason": "why, appended to the profile's notes",
//     "settings": { "<orca key>": "<literal value or array>",
//                   "<orca key>": { "filament": "<filament file name without .json>",
//                                   "key": "<filament key>" } } }
//
// The second form copies a per-nozzle filament value into a process, matching slots by
// nozzle variant name; a nozzle the filament does not define gets "nil" (inherit).
//
// Usage: node scripts/to-orca.mjs   (rewrites orca/filament-profiles and orca/process-profiles)

import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const kinds = [
  { dir: "filament-profiles", notes: "filament_notes", variants: "filament_extruder_variant" },
  // Orca reads process notes from "notes" and drops Bambu's "process_notes".
  { dir: "process-profiles", notes: "process_notes", orcaNotes: "notes", variants: "print_extruder_variant" },
];
const overridesDir = path.join(root, "orca", "overrides");

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const filament = (name) => readJson(path.join(root, "filament-profiles", `${name}.json`));

function resolve(value, profileVariants) {
  if (typeof value !== "object" || Array.isArray(value)) return value;
  const source = filament(value.filament);
  const sourceVariants = source.filament_extruder_variant;
  return profileVariants.map((variant) => {
    const i = sourceVariants.indexOf(variant);
    return i < 0 ? "nil" : source[value.key][i];
  });
}

const used = new Set();
for (const kind of kinds) {
  const outDir = path.join(root, "orca", kind.dir);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  for (const file of fs.readdirSync(path.join(root, kind.dir)).filter((f) => f.endsWith(".json"))) {
    const profile = readJson(path.join(root, kind.dir, file));
    let notes = profile[kind.notes];
    const overrideFile = path.join(overridesDir, file);
    if (fs.existsSync(overrideFile)) {
      used.add(file);
      const { reason, settings } = readJson(overrideFile);
      for (const [key, value] of Object.entries(settings)) {
        // A key the Bambu profile already sets would hide later Bambu tweaks to it.
        if (key in profile) console.warn(`warning: ${file}: override replaces Bambu value of ${key}`);
        profile[key] = resolve(value, profile[kind.variants]);
      }
      notes = `${notes ?? ""}\n\nOrca: ${reason}`.trimStart();
    }
    if (notes !== undefined) profile[kind.orcaNotes ?? kind.notes] = notes;
    fs.writeFileSync(path.join(outDir, file), `${JSON.stringify(profile, null, 4)}\n`);
  }
}

for (const file of fs.existsSync(overridesDir) ? fs.readdirSync(overridesDir) : []) {
  if (!used.has(file)) console.warn(`warning: orca/overrides/${file} matches no Bambu profile`);
}
