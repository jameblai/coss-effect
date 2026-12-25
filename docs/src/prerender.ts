import { Effect, Logger, References } from "effect"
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

/** Notes what the page logs as an error: it is drawn without the part that failed. */
const noteErrors = (path: string, errors: Array<string>) =>
  Logger.make(({ message }) => {
    const text = [message].flat().join(" ")
    const example = /ComponentPreview\[(.+?)-\d+\]/.exec(text)?.[1]
    errors.push(`${path}${example === undefined ? "" : `, the example ${example}`}: ${text}`)
  })

const render = (path: string, errors: Array<string>) =>
  Router.currentRoute(AppRoute).pipe(
    Effect.flatMap((route) => HtmlServer.renderToHtml(App, { route, settings: defaultSettings })),
    Effect.map(({ head, html, htmlAttributes }): PrerenderedPage => ({ head, html, htmlAttributes, path })),
    Effect.provide(Router.static({ routes: AppRoute, url: path })),
    // The app mounts fresh in the browser, so notes about state it can't take over don't apply.
    Effect.provideService(References.MinimumLogLevel, "Error"),
    Effect.provide(Logger.layer([noteErrors(path, errors)], { mergeWithExisting: true }))
  )

/** Draws every page of the site, or fails when a part of one can't be drawn. `plugin/prerender.ts` writes them to files. */
export const prerender = (): Promise<ReadonlyArray<PrerenderedPage>> => {
  const errors: Array<string> = []
  return Effect.forEach(["/", ...pages.map((page) => page.path), "/404"], (path) => render(path, errors)).pipe(
    Effect.filterOrFail(
      () => errors.length === 0,
      () => new Error(`Not every page could be drawn:\n${errors.join("\n")}`)
    ),
    Effect.runPromise
  )
}
