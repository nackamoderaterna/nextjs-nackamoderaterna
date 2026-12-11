// Runs a command against another Sanity dataset, e.g.
//   node scripts/with-dataset.mjs development next dev
// Sets NEXT_PUBLIC_SANITY_DATASET (the site; it wins over .env.local) and
// SANITY_STUDIO_DATASET (the Studio and the Sanity CLI).
import { spawn } from "node:child_process";

const [dataset, ...command] = process.argv.slice(2);
if (!dataset || command.length === 0) {
  console.error("Usage: node scripts/with-dataset.mjs <dataset> <command...>");
  process.exit(1);
}

console.log(`Sanity dataset: ${dataset}`);
const child = spawn(command.join(" "), {
  stdio: "inherit",
  shell: true,
  env: {
    ...process.env,
    NEXT_PUBLIC_SANITY_DATASET: dataset,
    SANITY_STUDIO_DATASET: dataset,
  },
});
child.on("exit", (code, signal) => process.exit(signal ? 1 : (code ?? 0)));
