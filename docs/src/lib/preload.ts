import { Effect, Schema, Stream } from "effect"
import { Command, Component, Subscription } from "effect/ui"
import { findPage, pages } from "./pages.ts"

/** Loads the code of a page. A load that fails is tried again when the reader goes there. */
const load = (path: string) => Effect.promise(() => findPage(path)?.preload() ?? Promise.resolve())

/** Loads the code of a page that is highlighted in the search, once the reader stays on it. */
export const PreloadPage = Command.make(
  "PreloadPage",
  { args: { path: Schema.String }, mode: "switch" },
  ({ path }) => Effect.sleep("100 millis").pipe(Effect.andThen(load(path)), Effect.as(Component.noop))
)

/** Whether the reader asked for less data, or waits long for what they do ask for. Only Chromium tells. */
const isDataScarce = () => {
  const { connection } = navigator as Navigator & {
    readonly connection?: { readonly effectiveType?: string; readonly saveData?: boolean }
  }
  return connection?.saveData === true || /2g|3g/.test(connection?.effectiveType ?? "")
}

const idle = Effect.callback<void>((resume) => {
  const done = () => resume(Effect.void)
  // Safari has no `requestIdleCallback`.
  if (typeof requestIdleCallback === "undefined") setTimeout(done, 500)
  else requestIdleCallback(done, { timeout: 2000 })
})

/** Loads the code of the pages before and after the one that is read, when the browser has nothing else to do. */
export const preloadNeighbours = (path: string) =>
  Subscription.make("preloadNeighbours", [path], ([path]) =>
    Stream.fromEffectDrain(Effect.gen(function*() {
      yield* idle
      if (isDataScarce()) return
      const at = pages.findIndex((page) => page.path === path)
      if (at < 0) return
      for (const page of [pages[at + 1], pages[at - 1]]) if (page !== undefined) yield* load(page.path)
    })))

/** Opens the address again as a new document: a deploy replaces the files an open page would still ask for. */
export const ReloadDocument = Command.make(
  "ReloadDocument",
  {},
  () => Effect.sync(() => location.reload()).pipe(Effect.as(Component.noop))
)
