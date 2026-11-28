// Gobble Run hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json there with buildDossier from the
// kit's vendor library, so the gate can rebuild the same dossier
// byte for byte from the same files. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output.

import { cp, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = import.meta.dirname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The dossier's source text is capped at 160 KiB (163,840 UTF-8 bytes).
const CAPS = { text_max_bytes: 163840 };

async function main() {
  await mkdir(outDir, { recursive: true });
  await cp(join(repoRoot, "game"), join(outDir, "game"), { recursive: true });
  await cp(join(repoRoot, "screenshots"), join(outDir, "screenshots"), {
    recursive: true,
  });

  // buildDossier returns the dossier's exact bytes; write them as
  // they are so the gate's rebuild matches byte for byte
  const dossierBytes = await buildDossier(repoRoot, CAPS);
  await writeFile(join(outDir, "dossier.json"), dossierBytes);
  console.log(`dossier.json written (${dossierBytes.length} bytes)`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
