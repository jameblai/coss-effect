import { realpathSync } from "node:fs"
import { join } from "node:path"
import type { Plugin } from "vite"
import { repository } from "./files.ts"

/** The fonts that every page's first view is set in. The italic isn't one: no page has a line in it. */
const fonts = ["CalSansVF.woff2", "PaperMono-Regular.woff2"]

/**
 * Asks for the fonts in the page's head, before the scripts. The browser would
 * otherwise only ask once it has the stylesheet and has laid the text out.
 */
export const preloadFonts = (): Plugin => ({
  name: "docs-preload-fonts",
  transformIndexHtml: {
    order: "post",
    handler: (_, { bundle }) =>
      fonts.map((font) => {
        // The address has to be the stylesheet's, or the font is fetched twice.
        const href = bundle === undefined
          ? `/@fs${realpathSync(join(repository, "node_modules/@coss/ui/src/fonts", font))}`
          : Object.values(bundle)
            .filter((file) => file.type === "asset" && file.names.includes(font))
            .map((file) => `/${file.fileName}`)[0]
        if (href === undefined) throw new Error(`The stylesheet has no font ${font} to preload`)
        // `crossorigin`, because a stylesheet fetches its fonts that way, from its own site too.
        return {
          tag: "link",
          attrs: { rel: "preload", as: "font", type: "font/woff2", href, crossorigin: true },
          injectTo: "head-prepend"
        }
      })
  }
})
