import { Button } from "#ui/button"
import { Separator } from "#ui/separator"
import type { Html } from "effect/ui/html"
import { GithubIcon } from "../lib/icons.ts"
import { CommandMenu } from "./CommandMenu.ts"
import { MobileNav } from "./MobileNav.ts"
import { ModeSwitcher } from "./ModeSwitcher.ts"
import { brand } from "./SiteFooter.ts"

export const SiteHeader = <Msg>(h: Html.H<Msg>, options: { readonly isDocs: boolean }) =>
  h.header
    .class(
      "sticky top-0 z-40 w-full bg-sidebar/80 backdrop-blur-sm before:absolute before:inset-x-0 before:bottom-0 before:h-px before:bg-border/64"
    )
    .children(
      h.div
        .class("container relative flex h-(--header-height) w-full items-center justify-between gap-2 px-4 sm:px-6")
        .children(
          MobileNav(h, {}),
          h.a.class("flex shrink-0 items-center gap-1.5", brand, "text-[1.375em] sm:text-2xl").attr("href", "/docs")
            .children("coss-effect"),
          h.div.class("ms-auto flex items-center gap-2 md:flex-1 md:justify-end").children(
            h.nav.class("items-center gap-2 hidden lg:flex").children(
              Button(h, {
                element: h.a.class(options.isDocs && "text-primary").attrs({
                  "aria-current": options.isDocs ? "page" : undefined,
                  "data-pressed": options.isDocs ? "" : undefined,
                  href: "/docs"
                }),
                variant: "ghost"
              }).children("Docs")
            ),
            CommandMenu(h, {}),
            Separator(h, { class: "h-5 max-md:hidden", props: { orientation: "vertical" } }),
            Button(h, {
              class: "relative h-8 shadow-none max-sm:w-8",
              element: h.a.attrs({
                href: "https://github.com/jameblai/coss-effect",
                rel: "noreferrer",
                target: "_blank"
              }),
              size: "sm",
              variant: "ghost"
            }).children(GithubIcon(h, { class: "size-4" }), h.span.class("sr-only").children("GitHub")),
            ModeSwitcher(h, {})
          )
        )
    )
