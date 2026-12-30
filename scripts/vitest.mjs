/* On Windows a terminal can start in "c:\..." instead of "C:\...". Vitest then loads itself
   twice and every test file fails, so it is started from the folder's real path. */
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { join } from "node:path";

const cwd = realpathSync.native(process.cwd());
const { status } = spawnSync(
  process.execPath,
  [join(cwd, "node_modules/vitest/vitest.mjs"), ...process.argv.slice(2)],
  { cwd, stdio: "inherit" },
);
process.exit(status ?? 1);
