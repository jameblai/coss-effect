import { Effect, Layer } from "effect"
import { Router } from "effect/ui"
import { BrowserHost, BrowserRouter } from "effect/ui/html"
import { App } from "./App.ts"
import { findPage } from "./lib/pages.ts"
import { readSettings } from "./lib/settings.ts"
import { AppRoute, pagePath } from "./routes.ts"
import "./styles.css"

// A deploy replaces the files an open page would still ask for.
window.addEventListener("vite:preloadError", () => location.reload())

const route = AppRoute.parse(location.pathname)
if (route._tag === "Some") await findPage(pagePath(route.value))?.preload()

const container = document.getElementById("app")!

const Main = BrowserHost.mount(
  App,
  Router.currentRoute(AppRoute).pipe(Effect.map((route) => ({ route, settings: readSettings() }))),
  container
).pipe(Layer.provide(BrowserRouter.layer({ routes: AppRoute })))

// The build wrote this page into the container, so it could be read before this script ran. The app draws the same
// page in the task that empties it, so no frame is without one.
container.textContent = ""
Layer.launch(Main).pipe(Effect.runFork)
