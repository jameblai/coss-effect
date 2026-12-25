import { Button } from "#ui/button"
import { Card, CardFrame, CardPanel } from "#ui/card"
import { ScrollArea } from "#ui/scroll-area"
import { Schema } from "effect"
import { Head, UiSchema } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import { LinkSquare02Icon } from "../lib/icons.ts"
import { markdownOf, type Page } from "../lib/page.ts"
import { Installation, PackageManager, Settings } from "../lib/settings.ts"
import { CopyPage } from "./CopyPage.ts"
import { PageContent } from "./PageContent.ts"
import { SiteFooter } from "./SiteFooter.ts"
import { TableOfContents } from "./TableOfContents.ts"

const DocsPageMessage = UiSchema.TaggedEnum({
  SelectedInstallation: { installation: Installation },
  SelectedPackageManager: { packageManager: PackageManager }
})

const DocsPageEvents = UiSchema.TaggedEnum({
  SelectedInstallation: { installation: Installation },
  SelectedPackageManager: { packageManager: PackageManager }
})

/** The component of one page: its frame, its content and its table of contents. */
export const makeDocsPage = (
  page: Page,
  neighbours: { readonly previous: string | undefined; readonly next: string | undefined }
) => {
  const markdown = markdownOf(page)
  return Html.component({
    name: "DocsPage",
    props: Schema.Struct({ settings: Settings }),
    model: Schema.Struct({}),
    message: DocsPageMessage,
    events: DocsPageEvents
  }).make({
    init: () => ({}),
    update: {
      SelectedInstallation: ($, { installation }) => $.emit(DocsPageEvents.SelectedInstallation({ installation })),
      SelectedPackageManager: ($, { packageManager }) =>
        $.emit(DocsPageEvents.SelectedPackageManager({ packageManager }))
    },
    head: () => [
      Head.title(page.title),
      HtmlHead.meta({ name: "description", content: page.description }),
      ...(neighbours.previous === undefined ? [] : [HtmlHead.link({ rel: "prev", href: neighbours.previous })]),
      ...(neighbours.next === undefined ? [] : [HtmlHead.link({ rel: "next", href: neighbours.next })])
    ],
    view: (h) => {
      const headings = page.headings.filter(({ id, level }) => id !== undefined && level <= 4)
      return h.div.class("flex items-stretch xl:w-full").attr("data-slot", "docs").children(
        h.div.class("relative flex w-full min-w-0 flex-1 flex-col lg:mt-8 lg:mr-4 lg:mb-8").children(
          CardFrame(h, {
            class: "border-sidebar-border shadow-lg/5 max-lg:border-none dark:bg-background"
          }).children(
            Card(h, { class: "max-lg:rounded-none! dark:bg-background max-lg:[clip-path:none]!" }).children(
              CardPanel(h, { class: "px-4 py-6 sm:px-6 lg:p-8" }).children(
                h.div.class("mx-auto w-full max-w-3xl").children(
                  h.div.class("flex min-w-0 flex-col gap-8").children(
                    h.div.class("flex flex-col gap-2").children(
                      h.div.class("flex flex-col gap-2").children(
                        h.h1.class("scroll-m-20 font-bold font-heading text-3xl xl:text-4xl").children(page.title),
                        h.p.class("text-muted-foreground sm:text-lg").children(page.description)
                      ),
                      h.div.class("flex items-center space-x-2 pt-4").children(
                        page.kitUrl !== undefined &&
                          Button(h, {
                            element: h.a.attrs({ href: page.kitUrl, rel: "noreferrer", target: "_blank" }),
                            size: "xs",
                            variant: "outline"
                          }).children(LinkSquare02Icon(h, { strokeWidth: 2.5 }), "API Reference"),
                        CopyPage(h, { props: { markdown } })
                      )
                    ),
                    h.div.class("w-full flex-1 *:data-[slot=alert]:first:mt-0").children(
                      PageContent(h, {
                        page,
                        settings: h.props.settings,
                        onSelectInstallation: (installation) => DocsPageMessage.SelectedInstallation({ installation }),
                        onSelectPackageManager: (packageManager) =>
                          DocsPageMessage.SelectedPackageManager({ packageManager })
                      })
                    )
                  )
                )
              )
            ),
            h.div.class("px-4 py-6 lg:rounded-b-2xl lg:px-8").children(SiteFooter(h))
          )
        ),
        h.div
          .class(
            "sticky top-(--header-height) z-30 ms-auto hidden h-[calc(100svh-var(--header-height))] w-72 flex-col overflow-hidden overscroll-none xl:flex"
          )
          .children(
            ScrollArea(h, {
              class: "**:data-[slot=scroll-area-scrollbar]:hidden",
              key: "table-of-contents",
              overscrollContain: true,
              scrollFade: true,
              children: [
                h.div.class("flex min-h-0 flex-col gap-2 py-2").children(
                  h.div.class("h-(--top-spacing) shrink-0"),
                  headings.length > 0 && TableOfContents(h, { props: { headings } })
                )
              ]
            })
          )
      )
    }
  })
}
