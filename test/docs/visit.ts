/**
 * Opens the docs site at an address of the test page, as `docs/src/main.ts`
 * does in a browser. The links, the search and the back button move the
 * address of the test page.
 */
import "../../docs/src/styles.css"
import { Effect, Exit, Layer, Option, Scope } from "effect"
import { Router } from "effect/ui"
import { BrowserHost, BrowserRouter } from "effect/ui/html"
import { expect } from "vitest"
import { commands } from "vitest/browser"
import { App } from "../../docs/src/App.ts"
import { findPage } from "../../docs/src/lib/pages.ts"
import { readSettings } from "../../docs/src/lib/settings.ts"
import { AppRoute, pagePath } from "../../docs/src/routes.ts"
import { parkPointer } from "../support/pointer.ts"

declare module "vitest/browser" {
  interface BrowserCommands {
    /** Answers the photos of the examples without the network. In `vitest.config.ts`. */
    readonly drawPhotos: () => Promise<void>
  }
}
await commands.drawPhotos()

const testAddress = location.href
let scope: Scope.Closeable | undefined

export const visit = async (path: string): Promise<void> => {
  document.body.innerHTML = ""
  document.body.className = "relative bg-sidebar font-sans text-foreground antialiased"
  await parkPointer()
  history.replaceState(null, "", path)
  await findPage(pagePath(Option.getOrThrow(AppRoute.parse(location.pathname))))?.preload()
  const container = document.createElement("div")
  document.body.append(container)
  scope = Effect.runSync(Scope.make())
  await Effect.runPromise(
    Layer.buildWithScope(
      BrowserHost.mount(
        App,
        Router.currentRoute(AppRoute).pipe(Effect.map((route) => ({ route, settings: readSettings() }))),
        container
      ).pipe(Layer.provide(BrowserRouter.layer({ routes: AppRoute }))),
      scope
    )
  )
  await expect.poll(() => document.querySelector("h1")).not.toBeNull()
}

/** Closes the site, and leaves the test page as it was. */
export const leave = async (): Promise<void> => {
  if (scope !== undefined) await Effect.runPromise(Scope.close(scope, Exit.void))
  scope = undefined
  localStorage.removeItem("theme")
  localStorage.removeItem("settings")
  document.documentElement.classList.remove("dark", "light")
  document.documentElement.removeAttribute("style")
  document.body.className = ""
  document.body.innerHTML = ""
  history.replaceState(null, "", testAddress)
}
