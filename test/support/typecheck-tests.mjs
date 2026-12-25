/**
 * Type-checks the tests. They import the reference library's TypeScript
 * sources, which are written for looser compiler flags than this project's,
 * so diagnostics inside that package are left out. Anything else fails.
 */
import { spawnSync } from "node:child_process"

const result = spawnSync("pnpm", ["exec", "effect-tsgo", "tsc", "-p", "tsconfig.test.json", "--pretty", "false"], { encoding: "utf8" })
const diagnostics = []
for (const line of `${result.stdout}${result.stderr}`.split("\n")) {
  if (/^\S.*\(\d+,\d+\): error TS\d+/.test(line)) diagnostics.push([line])
  else if (line.trim() !== "" && diagnostics.length > 0) diagnostics.at(-1).push(line)
}
const ours = diagnostics.filter(([first]) => !first.startsWith("node_modules/"))
for (const lines of ours) console.error(lines.join("\n"))
if (ours.length > 0) {
  console.error(`\n${ours.length} type error${ours.length === 1 ? "" : "s"} in the tests.`)
  process.exit(1)
}
if (diagnostics.length === 0 && result.status !== 0) {
  console.error(result.stdout, result.stderr)
  process.exit(result.status ?? 1)
}
