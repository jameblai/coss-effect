import { existsSync, readFileSync, statSync } from "node:fs"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, join, resolve } from "node:path"
import { createServer, type Plugin, type ResolvedConfig } from "vite"
import type { PrerenderedPage } from "../src/prerender.ts"

const replaceOnce = (html: string, pattern: RegExp, replacement: string): string => {
  if (!pattern.test(html)) throw new Error(`The built index.html has nothing that matches ${pattern}`)
  return html.replace(pattern, () => replacement)
}

/**
 * Writes every route as HTML after `vite build`, so a page can be read before
 * its script runs: `docs/dist/<route>/index.html`, and `404.html` for an
 * address without a page. `vite preview` serves them as a static host does.
 */
export const prerender = (): Plugin => {
  let config: ResolvedConfig
  let written = false
  return {
    name: "docs-prerender",
    apply: (_, { command, isPreview }) => command === "build" || isPreview === true,
    configResolved(resolved) {
      config = resolved
    },
    configurePreviewServer(preview) {
      const dist = resolve(preview.config.root, preview.config.build.outDir)
      preview.middlewares.use((request, response, next) => {
        const path = decodeURIComponent((request.url ?? "/").split("?")[0]!).replace(/\/+$/, "")
        if (path.includes("..")) return next()
        if (existsSync(join(dist, path, "index.html"))) {
          request.url = `${path}/index.html`
          return next()
        }
        const file = join(dist, path)
        if (existsSync(file) && statSync(file).isFile()) return next()
        response.statusCode = 404
        response.setHeader("content-type", "text/html; charset=utf-8")
        response.end(readFileSync(join(dist, "404.html")))
      })
    },
    writeBundle() {
      written = true
    },
    async closeBundle() {
      // A build that failed gets here too, and its error is the one to show.
      if (!written) return
      const dist = resolve(config.root, config.build.outDir)
      const shell = await readFile(join(dist, "index.html"), "utf8")
      const server = await createServer({
        root: config.root,
        ...(config.configFile === undefined ? {} : { configFile: config.configFile }),
        appType: "custom",
        logLevel: "warn",
        optimizeDeps: { noDiscovery: true },
        server: { hmr: false, middlewareMode: true, watch: null, ws: false }
      })
      let pages: ReadonlyArray<PrerenderedPage>
      try {
        const module = await server.ssrLoadModule("/src/prerender.ts")
        pages = await module["prerender"]()
      } finally {
        await server.close()
      }
      for (const page of pages) {
        let html = replaceOnce(shell, /<html[^>]*>/, `<html ${page.htmlAttributes}>`)
        html = replaceOnce(html, /<title>[^<]*<\/title>/, page.head)
        html = replaceOnce(html, /<div id="app"><\/div>/, `<div id="app">${page.html}</div>`)
        const file = join(dist, page.path === "/404" ? "404.html" : join(page.path, "index.html"))
        await mkdir(dirname(file), { recursive: true })
        await writeFile(file, html)
      }
      config.logger.info(`prerendered ${pages.length} pages`)
    }
  }
}
