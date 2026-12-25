import { Effect, Layer } from "effect"
import { findPage } from "./lib/pages.ts"
import { mountSite } from "./mount.ts"
import { AppRoute, pagePath } from "./routes.ts"
import "./styles.css"

const route = AppRoute.parse(location.pathname)
if (route._tag === "Some") await findPage(pagePath(route.value))?.preload()

const container = document.getElementById("app")!
const Main = mountSite(container)

// The build wrote this page into the container, so it could be read before this script ran. The app draws the same
// page in the task that empties it, so no frame is without one.
container.textContent = ""
Layer.launch(Main).pipe(Effect.runFork)
