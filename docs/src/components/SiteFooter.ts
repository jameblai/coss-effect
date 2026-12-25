import type { Html } from "effect/ui/html"

export const brand = "font-bold font-heading [font-variation-settings:'GEOM'_50,'opsz'_32]"

/** The foot of every page: the name of the site, and what it is made of. */
export const SiteFooter = <Msg>(h: Html.H<Msg>) => {
  const link = (href: string, label: string) =>
    h.a
      .class("font-medium underline-offset-4 hover:underline")
      .attrs({ href, rel: "noopener noreferrer", target: "_blank" })
      .children(label)
  return h.footer.class("flex flex-col gap-0.5").children(
    h.p.children(h.a.class(brand, "text-lg").attr("href", "/docs").children("coss-effect")),
    h.p.class("text-muted-foreground text-sm").children(
      "The design, and the docs these pages are ported from, are ",
      link("https://coss.com/ui", "coss ui"),
      "'s, under the MIT License."
    ),
    h.p.class("text-muted-foreground text-sm").children(
      "The components and this site are built with ",
      link("https://ui.effect.website", "Effect UI"),
      ". Not affiliated with either."
    )
  )
}
