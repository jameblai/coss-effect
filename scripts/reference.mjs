/**
 * Fetches coss ui's docs app, its pages and its examples, into `reference/`,
 * which git ignores, at the commit `package.json` pins `@coss/ui` to. Run it
 * once, and again after that commit changes.
 */
import { execFileSync } from "node:child_process"
import { mkdirSync, readFileSync, rmSync } from "node:fs"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("..", import.meta.url))
const folder = `${root}reference`
const { devDependencies } = JSON.parse(readFileSync(`${root}package.json`, "utf8"))
const [, repository, commit] = /^github:([^#]+)#([0-9a-f]{40})/.exec(devDependencies["@coss/ui"]) ?? []
if (commit === undefined) throw new Error("package.json doesn't pin @coss/ui to a commit of its repository")

const git = (...args) => execFileSync("git", args, { cwd: folder, stdio: "inherit" })

rmSync(folder, { force: true, recursive: true })
mkdirSync(folder)
git("init", "--quiet")
git("remote", "add", "origin", `https://github.com/${repository}.git`)
// The components themselves are in `node_modules/@coss/ui`. Its `tsconfig.json` extends a package that isn't fetched.
git("sparse-checkout", "set", "--no-cone", "/LICENSE", "/apps/ui/", "!tsconfig.json")
git("fetch", "--quiet", "--depth=1", "--filter=blob:none", "origin", commit)
git("-c", "advice.detachedHead=false", "checkout", "--quiet", commit)
