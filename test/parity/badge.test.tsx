import { Icon, XIcon } from "#lib/icons"
import { Badge, badgeVariants } from "#ui/badge"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Badge as CossBadge, badgeVariants as CossBadgeVariants } from "@coss/ui/components/badge"
import {
  Tooltip as CossTooltip,
  TooltipPopup as CossTooltipPopup,
  TooltipTrigger as CossTooltipTrigger
} from "@coss/ui/components/tooltip"
import type { Html } from "effect/ui/html"
import { Tooltip } from "effect/ui/kit"
import { CheckIcon as LucideCheckIcon, XIcon as LucideXIcon } from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { parity } from "../support/parity.tsx"

const variants = ["default", "destructive", "error", "info", "outline", "secondary", "success", "warning"] as const
const sizes = ["default", "lg", "sm"] as const

const CheckIcon = (h: Html.H<never>) => Icon(h, "check", [["path", { d: "M20 6 9 17l-5-5" }]])

describe("badge", () => {
  afterEach(async () => {
    document.documentElement.classList.remove("dark")
    await page.viewport(1280, 800)
  })

  it("default", async () => {
    const result = await parity({
      reference: <CossBadge>Badge</CossBadge>,
      effect: (h) => Badge(h).children("Badge")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const variant of variants) {
    it(`variant ${variant}`, async () => {
      const result = await parity({
        reference: <CossBadge variant={variant}>Badge</CossBadge>,
        effect: (h) => Badge(h, { variant }).children("Badge")
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  for (const size of sizes) {
    it(`size ${size}`, async () => {
      const result = await parity({
        reference: <CossBadge size={size}>Badge</CossBadge>,
        effect: (h) => Badge(h, { size }).children("Badge")
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  it.each(["light", "dark"])("every variant at every size, with an icon, %s", async (theme) => {
    document.documentElement.classList.toggle("dark", theme === "dark")
    const result = await parity({
      reference: (
        <div>
          {variants.flatMap((variant) =>
            sizes.map((size) => (
              <CossBadge key={`${variant}-${size}`} size={size} variant={variant}>
                <LucideCheckIcon aria-hidden="true" />
                Verified
              </CossBadge>
            ))
          )}
        </div>
      ),
      effect: (h) =>
        h.div.children(
          variants.flatMap((variant) =>
            sizes.map((size) => Badge(h, { size, variant }).children(CheckIcon(h), "Verified"))
          )
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("with icon", async () => {
    const result = await parity({
      reference: (
        <CossBadge variant="outline">
          <LucideCheckIcon aria-hidden="true" />
          Verified
        </CossBadge>
      ),
      effect: (h) => Badge(h, { variant: "outline" }).children(CheckIcon(h), "Verified")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("as a link", async () => {
    const result = await parity({
      reference: <CossBadge render={<a href="/" />}>Badge</CossBadge>,
      effect: (h) => Badge(h, { element: h.a.attr("href", "/") }).children("Badge")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  for (const theme of ["light", "dark"] as const) {
    for (const variant of ["default", "destructive", "outline", "secondary"] as const) {
      it(`as a hovered link, ${variant}, ${theme}`, async () => {
        document.documentElement.classList.toggle("dark", theme === "dark")
        const result = await parity({
          reference: <CossBadge render={<a href="/" />} variant={variant}>Badge</CossBadge>,
          effect: (h) => Badge(h, { element: h.a.attr("href", "/"), variant }).children("Badge"),
          interact: async (body) => {
            const target = body.querySelector("[data-slot=badge]")!
            await userEvent.hover(target)
            await expect.poll(() => target.matches(":hover")).toBe(true)
          }
        })
        expect(result.pixels).toEqual([])
        expect(result.rendered).toEqual([])
      })
    }

    it(`as a focused link, ${theme}`, async () => {
      document.documentElement.classList.toggle("dark", theme === "dark")
      const result = await parity({
        reference: (
          <div className="p-4">
            <CossBadge render={<a href="/" />} variant="outline">Badge</CossBadge>
          </div>
        ),
        effect: (h) =>
          h.div.class("p-4").children(
            Badge(h, { element: h.a.attr("href", "/"), variant: "outline" }).children("Badge")
          ),
        interact: async (body) => {
          await userEvent.tab()
          expect(body.querySelector("[data-slot=badge]")!.matches(":focus-visible")).toBe(true)
        }
      })
      expect(result.pixels).toEqual([])
      expect(result.rendered).toEqual([])
    })
  }

  it("as a disabled button", async () => {
    const result = await parity({
      reference: <CossBadge render={<button disabled type="button" />}>Badge</CossBadge>,
      effect: (h) => Badge(h, { element: h.button.attrs({ disabled: "", type: "button" }) }).children("Badge")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("as a button with classes on the element and the options", async () => {
    const result = await parity({
      reference: (
        <CossBadge className="rounded-full" render={<button className="px-3" type="button" />} variant="secondary">
          Badge
        </CossBadge>
      ),
      effect: (h) =>
        Badge(h, {
          class: "rounded-full",
          element: h.button.attr("type", "button").class("px-3"),
          variant: "secondary"
        })
          .children("Badge")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("an element's own data-slot stays", async () => {
    const result = await parity({
      reference: <CossBadge render={<span data-slot="custom" />}>Badge</CossBadge>,
      effect: (h) => Badge(h, { element: h.span.attr("data-slot", "custom") }).children("Badge")
    })
    expect(result.effectHtml).toContain(`data-slot="custom"`)
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("with count (rounded-full)", async () => {
    const result = await parity({
      reference: <CossBadge className="rounded-full">7</CossBadge>,
      effect: (h) => Badge(h, { class: "rounded-full" }).children("7")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("with a count inside", async () => {
    const result = await parity({
      reference: (
        <CossBadge variant="outline">
          Notifications
          <span className="ms-1 font-semibold text-primary">5</span>
        </CossBadge>
      ),
      effect: (h) =>
        Badge(h, { variant: "outline" }).children(
          "Notifications",
          h.span.class("ms-1 font-semibold text-primary").children("5")
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("with a status dot", async () => {
    const result = await parity({
      reference: (
        <CossBadge variant="outline">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-500" />
          Paid
        </CossBadge>
      ),
      effect: (h) =>
        Badge(h, { variant: "outline" }).children(
          h.span.attr("aria-hidden", "true").class("size-1.5 rounded-full bg-emerald-500"),
          "Paid"
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("removable", async () => {
    const buttonClass =
      "-my-px -ms-px -me-1.5 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-[inherit] p-0 text-primary-foreground/60 outline-none transition-[color,box-shadow] hover:text-primary-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
    const result = await parity({
      reference: (
        <CossBadge className="gap-0">
          Removable
          <button aria-label="Remove badge" className={buttonClass} type="button">
            <LucideXIcon aria-hidden="true" />
          </button>
        </CossBadge>
      ),
      effect: (h) =>
        Badge(h, { class: "gap-0" }).children(
          "Removable",
          h.button.attrs({ "aria-label": "Remove badge", type: "button" }).class(buttonClass).children(XIcon(h))
        )
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("every size on a small screen", async () => {
    await page.viewport(400, 800)
    const result = await parity({
      reference: (
        <div>
          {sizes.map((size) => (
            <CossBadge key={size} size={size} variant="outline">
              <LucideXIcon aria-hidden="true" />
              Verified
            </CossBadge>
          ))}
        </div>
      ),
      effect: (h) =>
        h.div.children(sizes.map((size) => Badge(h, { size, variant: "outline" }).children(XIcon(h), "Verified")))
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("badgeVariants on another element, with classes that conflict", async () => {
    const result = await parity({
      reference: (
        <a className={CossBadgeVariants({ className: "h-8 rounded-full", size: "sm", variant: "outline" })} href="/">
          Badge
        </a>
      ),
      effect: (h) =>
        h.a
          .attr("href", "/")
          .class(badgeVariants({ class: "h-8 rounded-full", size: "sm", variant: "outline" }))
          .children("Badge")
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  it("badgeVariants gives the same string, but for the icons of a popup in the badge", () => {
    for (const variant of variants) {
      for (const size of sizes) {
        expect(badgeVariants({ size, variant }).replaceAll(":not(:where(&_[popover]_*))", "")).toBe(
          CossBadgeVariants({ size, variant })
        )
      }
    }
  })

  it("a tooltip with an icon, on the button inside a badge", async () => {
    const result = await parity({
      // The bubble's own boxes and styles are the tooltip's test. Its icon isn't the badge's.
      scope: ["[data-slot=badge]", ".lucide-check"],
      reference: (
        <div className="flex h-96 items-center justify-center">
          <CossBadge>
            Removable
            <CossTooltip open>
              <CossTooltipTrigger aria-label="Remove badge">
                <LucideXIcon aria-hidden="true" />
              </CossTooltipTrigger>
              <CossTooltipPopup>
                <LucideCheckIcon aria-hidden="true" />Remove it
              </CossTooltipPopup>
            </CossTooltip>
          </CossBadge>
        </div>
      ),
      effect: (h) =>
        h.div.class("flex h-96 items-center justify-center").children(
          Tooltip(h, {
            props: { open: true, ...tooltipDefaults },
            onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined },
            view: (tooltip) =>
              Badge(h).children(
                "Removable",
                TooltipTrigger(h, tooltip).attr("aria-label", "Remove badge").children(XIcon(h)),
                TooltipPopup(h, tooltip).children(CheckIcon(h), "Remove it")
              )
          })
        )
    })
    expect(result.pixels).toEqual([])
    // Variables the design's tooltip sets on its popup, which every element in it inherits. The icon uses none.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div > svg: --popup-height, --popup-width "auto" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div > svg: --positioner-height "50px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div > svg: --positioner-width "72.0312px" is undefined",
        "div[2] > tooltip-positioner > tooltip-popup > tooltip-viewport > div > svg: --transform-origin "35.99999999999997px calc(100% + 4px)" is "36px calc(100% + 4px)"",
      ]
    `)
  })
})
