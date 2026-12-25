import { Effect, References } from "effect"
import { Router } from "effect/ui"
import { HtmlServer } from "effect/ui/html"
import { App } from "./App.ts"
import { pages } from "./lib/pages.ts"
import { defaultSettings } from "./lib/settings.ts"
import { AppRoute } from "./routes.ts"

export interface PrerenderedPage {
  /** The route's path, and `/404` for the page of an address that has none. */
  readonly path: string
  readonly html: string
  readonly head: string
  readonly htmlAttributes: string
}

const render = (path: string) =>
  Router.currentRoute(AppRoute).pipe(
    Effect.flatMap((route) => HtmlServer.renderToHtml(App, { route, settings: defaultSettings })),
    Effect.map(({ head, html, htmlAttributes }): PrerenderedPage => ({ head, html, htmlAttributes, path })),
    Effect.provide(Router.static({ routes: AppRoute, url: path })),
    // The app mounts fresh in the browser, so notes about state it can't take over don't apply.
    Effect.provideService(References.MinimumLogLevel, "Error")
  )

/** Draws every page of the site. `plugin/prerender.ts` writes them to files. */
export const prerender = (): Promise<ReadonlyArray<PrerenderedPage>> =>
  Effect.runPromise(Effect.forEach(["/", ...pages.map((page) => page.path), "/404"], render))
