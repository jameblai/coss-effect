import { Effect, Layer } from "effect"
import { Router } from "effect/ui"
import { BrowserHost, BrowserRouter, HtmlScheduler } from "effect/ui/html"
import { App } from "./App.ts"
import { readSettings } from "./lib/settings.ts"
import { AppRoute } from "./routes.ts"

/** The site in a container, at the address of the document. */
export const mountSite = (container: Element) =>
  BrowserHost.mount(
    App,
    Router.currentRoute(AppRoute).pipe(Effect.map((route) => ({ route, settings: readSettings() }))),
    container
  ).pipe(
    Layer.provide([
      BrowserRouter.layer({ routes: AppRoute }),
      // What a component measures once it is drawn runs in fibers. A long page uses up the default budget of 5ms, and the
      // browser would paint it before they are done, and move it after.
      HtmlScheduler.layer({ budget: "200 millis" })
    ])
  )
