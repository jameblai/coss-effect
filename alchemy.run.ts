import * as Cloudflare from "@alchemy.run/cloudflare"
import * as Alchemy from "alchemy"
import { Effect } from "effect"

/** Alchemy stack for the docs site at coss-effect.blair.nz, which anyone can visit. */
export default Alchemy.Stack(
  "CossEffect",
  {
    providers: Cloudflare.providers(),
    state: Cloudflare.state()
  },
  Effect.gen(function*() {
    const website = yield* Cloudflare.Website.StaticSite("Website", {
      command: "pnpm docs:build",
      outdir: "docs/dist",
      domain: "coss-effect.blair.nz",
      assets: {
        // The site links to pages without a trailing slash.
        htmlHandling: "drop-trailing-slash",
        notFoundHandling: "404-page"
      }
    })

    return { url: website.url }
  })
)
