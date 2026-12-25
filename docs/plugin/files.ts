import { existsSync, readdirSync, readFileSync } from "node:fs"
import { basename, dirname, join, relative } from "node:path"
import { fileURLToPath } from "node:url"

export const repository = fileURLToPath(new URL("../..", import.meta.url))
export const content = join(repository, "docs/content")
export const particles = join(repository, "docs/src/particles")
export const snippets = join(repository, "docs/src/snippets")

/** A page's file and its address. `(root)/get-started.md` is `/docs/get-started`, and an `index.md` its folder's. */
export interface PageFile {
  readonly file: string
  readonly path: string
}

export const pathOf = (file: string): string => {
  const segments = relative(content, file).replace(/\.md$/, "").split("/")
  return ["/docs", ...segments.filter((segment) => segment !== "(root)" && segment !== "index")].join("/")
}

const readMeta = (folder: string): { readonly title?: string; readonly pages: ReadonlyArray<string> } =>
  JSON.parse(readFileSync(join(folder, "meta.json"), "utf8"))

/**
 * The pages by group, in the order of the `meta.json` files. A name there with
 * no file yet is left out, and a file that isn't named fails the build.
 */
export const readGroups = (): ReadonlyArray<{ readonly title: string; readonly pages: ReadonlyArray<PageFile> }> =>
  readMeta(content).pages.map((name) => {
    const folder = join(content, name)
    const { pages, title } = readMeta(folder)
    const unlisted = readdirSync(folder)
      .filter((file) => file.endsWith(".md") && !pages.includes(basename(file, ".md")))
    if (unlisted.length > 0) {
      throw new Error(`${relative(repository, join(folder, "meta.json"))} doesn't list ${unlisted.join(", ")}`)
    }
    return {
      title: title ?? name,
      pages: pages
        .map((page) => join(folder, `${page}.md`))
        .filter((file) => existsSync(file))
        .map((file) => ({ file, path: pathOf(file) }))
    }
  })

/** The library's files that one of them imports, and the ones those import: `src/lib` first, then `src/ui`. */
export const importsOf = (file: string): ReadonlyArray<string> => {
  const found = new Set<string>()
  const visit = (path: string): void => {
    for (
      const [, folder, name] of readFileSync(join(repository, path), "utf8").matchAll(/from "#(ui|lib)\/([^"]+)"/g)
    ) {
      const imported = `src/${folder}/${name}.ts`
      if (imported === file || found.has(imported)) continue
      found.add(imported)
      visit(imported)
    }
  }
  visit(file)
  return [...found].sort((a, b) => dirname(a).localeCompare(dirname(b)) || a.localeCompare(b))
}

const regionStart = /^\s*\/\/ #region (.+?)\s*$/
const regionEnd = /^\s*\/\/ #endregion\b/

/** The lines of a snippet file, or of the region of it that is named, without the marks and the shared indent. */
export const readRegion = (source: string, region: string | undefined): string | undefined => {
  const open: Array<string> = []
  const lines: Array<string> = []
  let found = region === undefined
  for (const line of source.split("\n")) {
    const start = regionStart.exec(line)?.[1]
    if (start !== undefined) {
      open.push(start)
      found ||= start === region
    } else if (regionEnd.test(line)) open.pop()
    else if (region === undefined || open.includes(region)) lines.push(line)
  }
  if (!found) return undefined
  const indents = lines.filter((line) => line.trim() !== "").map((line) => line.length - line.trimStart().length)
  const indent = Math.min(...indents)
  return lines.map((line) => line.slice(indent)).join("\n").trim()
}
