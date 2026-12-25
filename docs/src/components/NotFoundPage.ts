import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { Schema } from "effect"
import { Head } from "effect/ui"
import { Html } from "effect/ui/html"
import { SiteFooter } from "./SiteFooter.ts"

export const NotFoundPage = Html.component({
  name: "NotFoundPage",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: () => [Head.title("Page Not Found")],
  view: (h) =>
    h.div.class("flex flex-1 flex-col").children(
      h.section
        .class(
          "container flex w-full flex-1 flex-col items-center justify-center gap-5 py-10 text-center md:py-14 lg:py-16"
        )
        .children(
          h.h1
            .class(
              "font-bold font-heading text-4xl lg:text-5xl text-balance leading-[1.08] [font-variation-settings:'GEOM'_50]"
            )
            .children("Page Not Found"),
          h.p.class("text-muted-foreground lg:text-lg max-w-md text-pretty").children(
            "The page you’re looking for doesn’t exist or may have been moved."
          ),
          h.div.class("mt-1").children(
            Button(h, { class: "group", element: h.a.attr("href", "/docs"), size: "lg" }).children(
              Icon(h, "arrow-left", [["path", { d: "m12 19-7-7 7-7" }], ["path", { d: "M19 12H5" }]], {
                class: "-ms-1 opacity-60 transition-transform group-hover:-translate-x-0.5"
              }),
              "Back to the Docs"
            )
          )
        ),
      h.div.class("container px-4 py-6 sm:px-6").children(SiteFooter(h))
    )
})
