import { Effect, Layer, Scheduler } from "effect"
import { Router } from "effect/ui"
import { BrowserHost, BrowserRouter, HtmlScheduler } from "effect/ui/html"
import { App } from "./App.ts"
import { readSettings } from "./lib/settings.ts"
import { AppRoute } from "./routes.ts"

/**
 * Runs the fibers of the site in tasks, as the default does, and those still waiting when a frame starts before it is
 * painted. What a component measures once it is drawn runs in a fiber: a click can be painted before its task, and the
 * page would move in the next frame.
 */
const makeScheduler = (): Scheduler.Scheduler => {
  const scheduler = HtmlScheduler.make()
  const dispatcher = scheduler.makeDispatcher()
  let requested = false
  const flush = () => {
    requested = false
    dispatcher.flush()
  }
  return {
    executionMode: scheduler.executionMode,
    makeDispatcher: () => ({
      flush: () => dispatcher.flush(),
      scheduleTask: (task, priority) => {
        dispatcher.scheduleTask(task, priority)
        if (requested) return
        requested = true
        requestAnimationFrame(flush)
      }
    }),
    shouldYield: (fiber) => scheduler.shouldYield(fiber)
  }
}

/** The site in a container, at the address of the document. */
export const mountSite = (container: Element) =>
  BrowserHost.mount(
    App,
    Router.currentRoute(AppRoute).pipe(Effect.map((route) => ({ route, settings: readSettings() }))),
    container
  ).pipe(
    Layer.provide([
      BrowserRouter.layer({ routes: AppRoute }),
      Layer.sync(Scheduler.Scheduler, makeScheduler)
    ])
  )
