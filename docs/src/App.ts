import { SidebarProvider } from "#ui/sidebar"
import { AnchoredToastProvider, ToastProvider } from "#ui/toast"
import { Schema } from "effect"
import { Head, Router, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { DocsSidebar } from "./components/DocsSidebar.ts"
import { NotFoundPage } from "./components/NotFoundPage.ts"
import { SiteHeader } from "./components/SiteHeader.ts"
import { findPage } from "./lib/pages.ts"
import { defaultSettings, Installation, PackageManager, SaveSettings, Settings } from "./lib/settings.ts"
import { AppRoute, pagePath } from "./routes.ts"

const AppMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute },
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
  model: Schema.Struct({ route: AppRoute, settings: Settings }),
  message: AppMessage
}).make({
  init: ({ props }) => props,
  update: {
    ChangedRoute: ($, { route }) => $.evolve({ route }),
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
    Router.subscription(AppRoute, model.route, (route) => AppMessage.ChangedRoute({ route })),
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
  view: (h, { route, settings }) => {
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
              DocsSidebar(h, sidebar, { path }),
              h.div.class("h-full w-full").children(
                page(h, {
                  key: path,
                  props: { settings },
                  onEmit: {
                    SelectedInstallation: ({ installation }) => AppMessage.SelectedInstallation({ installation }),
                    SelectedPackageManager: ({ packageManager }) =>
                      AppMessage.SelectedPackageManager({ packageManager })
                  },
                  // Keeps the place of a page whose code is still on its way.
                  fallback: (result) =>
                    h.div.class("min-h-svh p-8 text-muted-foreground").children(
                      result._tag === "Failure" && "This page couldn’t be loaded. Reload to try again."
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
