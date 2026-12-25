import { SidebarProvider } from "#ui/sidebar"
import { AnchoredToastProvider, ToastProvider } from "#ui/toast"
import { Schema } from "effect"
import { Command, Head, Router, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { DocsSidebar } from "./components/DocsSidebar.ts"
import { NotFoundPage } from "./components/NotFoundPage.ts"
import { SiteHeader } from "./components/SiteHeader.ts"
import { findPage, isLoaded } from "./lib/pages.ts"
import { preloadNeighbours, ReloadDocument } from "./lib/preload.ts"
import { defaultSettings, Installation, PackageManager, SaveSettings, Settings } from "./lib/settings.ts"
import { AppRoute, pagePath } from "./routes.ts"

const AppMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute },
  /** The wait for a page is over. Without `loaded`, its code can't be had. */
  EndedLoad: { route: AppRoute, loaded: Schema.Boolean },
  SelectedInstallation: { installation: Installation },
  SelectedPackageManager: { packageManager: PackageManager }
})

const pageOf = (route: AppRoute) => {
  const page = findPage(pagePath(route))
  return page === undefined
    ? []
    : [Router.page(page, { settings: defaultSettings })]
}

export const App = Html.component({
  name: "App",
  props: Schema.Struct({ route: AppRoute, settings: Settings }),
  model: Schema.Struct({
    /** The page on screen. */
    route: AppRoute,
    /** The page the reader went to, while its code loads. The one on screen stays until then. */
    next: Schema.NullOr(AppRoute),
    settings: Settings
  }),
  message: AppMessage
}).make({
  init: ({ props }) => ({ ...props, next: null }),
  update: {
    ChangedRoute: ($, { route }) =>
      $.evolve({ next: () => route }).run(
        Router.awaitPrefetch(AppRoute, route).pipe(
          Command.map(() => AppMessage.EndedLoad({ loaded: isLoaded(pagePath(route)), route }))
        )
      ),
    EndedLoad: ($, { loaded, route }) => {
      if ($.model.next === null || pagePath($.model.next) !== pagePath(route)) return $.model
      return loaded ? $.evolve({ next: null, route }) : $.set($.model).run(ReloadDocument.make())
    },
    SelectedInstallation: ($, { installation }) => {
      const settings = { ...$.model.settings, installation }
      return $.evolve({ settings }).run(SaveSettings.make({ settings }))
    },
    SelectedPackageManager: ($, { packageManager }) => {
      const settings = { ...$.model.settings, packageManager }
      return $.evolve({ settings }).run(SaveSettings.make({ settings }))
    }
  },
  subscriptions: ({ model }) => [
    Router.subscription(AppRoute, model.next ?? model.route, (route) => AppMessage.ChangedRoute({ route })),
    // The scroll and the focus move with the page, not with the address.
    model.next !== null && Router.unsettled,
    preloadNeighbours(pagePath(model.route)),
    // Pointing at a link loads the code of its page.
    Router.prefetch(AppRoute, {
      Component: pageOf,
      Home: pageOf,
      Introduction: pageOf,
      NotFound: () => [],
      Overview: pageOf
    })
  ],
  head: () => [Head.titleTemplate((title) => `${title} - coss-effect`), HtmlHead.lang("en")],
  view: (h, { next, route, settings }) => {
    const path = pagePath(route)
    const page = findPage(path)
    const site = h.div.class("relative isolate flex min-h-svh flex-col overflow-clip [--header-height:4rem]").children(
      h.div
        .class(
          "container pointer-events-none absolute inset-0 z-45 before:absolute before:inset-y-0 before:-left-3 before:w-px before:bg-border/64 after:absolute after:inset-y-0 after:-right-3 after:w-px after:bg-border/64"
        )
        .attr("aria-hidden", "true"),
      h.div
        .class(
          "container pointer-events-none fixed inset-x-0 top-0 z-45 h-(--header-height) before:absolute before:top-[calc(var(--header-height)-4.5px)] before:-left-[11.5px] before:z-1 before:-ml-1 before:size-2 before:rounded-[2px] before:border before:border-border before:bg-popover before:bg-clip-padding before:shadow-xs/5 after:absolute after:top-[calc(var(--header-height)-4.5px)] after:-right-[11.5px] after:z-1 after:-mr-1 after:size-2 after:rounded-[2px] after:border after:border-border after:bg-background after:bg-clip-padding after:shadow-xs/5 dark:after:bg-clip-border dark:before:bg-clip-border"
        )
        .attr("aria-hidden", "true"),
      SiteHeader(h, { isDocs: page !== undefined }),
      h.main.class("flex flex-1 flex-col").children(
        page === undefined
          ? NotFoundPage(h, {})
          : SidebarProvider(h, {
            class:
              "container min-h-min flex-1 items-start px-0 [--sidebar-width:220px] [--top-spacing:0] lg:grid lg:grid-cols-[var(--sidebar-width)_minmax(0,1fr)] lg:[--sidebar-width:240px] lg:[--top-spacing:calc(var(--spacing)*4)]",
            children: (sidebar) => [
              // A link that is clicked answers at once.
              DocsSidebar(h, sidebar, { path: next === null ? path : pagePath(next) }),
              h.div.class("h-full w-full").children(
                page(h, {
                  key: path,
                  props: { settings },
                  onEmit: {
                    SelectedInstallation: ({ installation }) => AppMessage.SelectedInstallation({ installation }),
                    SelectedPackageManager: ({ packageManager }) =>
                      AppMessage.SelectedPackageManager({ packageManager })
                  },
                  // Only the page the document opened at is drawn without its code, when that can't be loaded.
                  fallback: () =>
                    h.div.class("min-h-svh p-8 text-muted-foreground").children(
                      "This page couldn’t be loaded. Reload to try again."
                    )
                })
              )
            ]
          })
      )
    )
    return ToastProvider(h, { children: [AnchoredToastProvider(h, { children: [site] })] })
  }
})
