import { Schema } from "effect"
import { Route } from "effect/ui"

const params = { slug: Schema.String }

export const AppRoute = Route.union({
  Home: Route.make("/"),
  Introduction: Route.make("/docs"),
  Overview: Route.make("/docs/:slug", { params }),
  Component: Route.make("/docs/components/:slug", { params }),
  NotFound: Route.make("/*")
})
export type AppRoute = typeof AppRoute.Type

/** The address of the page a route shows. The home page is the introduction. */
export const pagePath = (route: AppRoute): string => route._tag === "Home" ? "/docs" : AppRoute.printPath(route)
