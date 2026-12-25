import { Option } from "effect"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import type { Plugin } from "vite"
import { content, particles, readGroups, repository } from "./files.ts"
import { compilePage } from "./page.ts"

const pagesModule = "virtual:docs-pages"
const resolvedPagesModule = `\0${pagesModule}`

const titleOf = (file: string): string => {
  const title = /^title: (.+)$/m.exec(readFileSync(file, "utf8"))?.[1]
  if (title === undefined) throw new Error(`${file} has no title`)
  return title
}

/**
 * Compiles the Markdown files of `docs/content` into the pages the site draws,
 * and lists the ones that exist in `virtual:docs-pages`. A page imports its
 * examples, so a name without a file fails the build, and each page is a chunk.
 */
export const docsContent = (): Plugin => ({
  name: "docs-content",
  enforce: "pre",
  resolveId: (id) => (id === pagesModule ? resolvedPagesModule : undefined),
  load(id) {
    if (id !== resolvedPagesModule) return undefined
    const groups = readGroups().map(({ pages, title }) => {
      const links = pages.map(({ file, path }) =>
        `{ title: ${JSON.stringify(titleOf(file))}, path: ${JSON.stringify(path)}, load: () => import(${
          JSON.stringify(file)
        }) }`
      )
      return `{ title: ${JSON.stringify(title)}, pages: [${links.join(", ")}] }`
    })
    return `export const groups = [${groups.join(", ")}]`
  },
  transform(source, id) {
    if (!id.startsWith(content) || !id.endsWith(".md")) return undefined
    const { examples, files, page } = compilePage(id, source)
    for (const file of files) this.addWatchFile(file)
    const names = Object.keys(examples)
    return {
      code: [
        `import { makeExample } from ${JSON.stringify(join(repository, "docs/src/lib/example.ts"))}`,
        ...names.map((name, index) =>
          `import { Particle as Particle${index} } from ${JSON.stringify(join(particles, `${name}.ts`))}`
        ),
        `const examples = {`,
        ...names.map((name, index) =>
          `  ${JSON.stringify(name)}: { example: makeExample(Particle${index}), code: ${
            JSON.stringify(examples[name])
          } },`
        ),
        `}`,
        `export const page = { ...${JSON.stringify(page)}, examples }`
      ].join("\n"),
      map: null
    }
  },
  configureServer(server) {
    // A page that is added, removed, moved or renamed changes the navigation.
    const onChange = (file: string) => {
      if (!file.startsWith(content)) return
      const module = Option.fromNullishOr(server.moduleGraph.getModuleById(resolvedPagesModule))
      if (Option.isSome(module)) server.moduleGraph.invalidateModule(module.value)
      server.ws.send({ type: "full-reload" })
    }
    for (const event of ["add", "change", "unlink"] as const) server.watcher.on(event, onChange)
  }
})
