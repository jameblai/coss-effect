import { Badge as CossBadge, badgeVariants as CossBadgeVariants } from "@coss/ui/components/badge"
import { CheckIcon as LucideCheckIcon, XIcon as LucideXIcon } from "lucide-react"
import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { CheckIcon, XIcon } from "#lib/icons"
import { Badge, badgeVariants } from "#ui/badge"
import { parity } from "../support/parity.tsx"

const variants = ["default", "destructive", "error", "info", "outline", "secondary", "success", "warning"] as const
const sizes = ["default", "lg", "sm"] as const

describe("badge", () => {
  afterEach(() => page.viewport(1280, 800))

  it("default", async () => {
    const result = await parity({
      reference: <CossBadge>Badge</CossBadge>,
      effect: (h) => Badge(h).children("Badge")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  for (const variant of variants) {
    it(`variant ${variant}`, async () => {
      const result = await parity({
        reference: <CossBadge variant={variant}>Badge</CossBadge>,
        effect: (h) => Badge(h, { variant }).children("Badge")
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    })
  }

  for (const size of sizes) {
    it(`size ${size}`, async () => {
      const result = await parity({
        reference: <CossBadge size={size}>Badge</CossBadge>,
        effect: (h) => Badge(h, { size }).children("Badge")
      })
      expect(result.design).toEqual([])
      expect(result.rendered).toEqual([])
      expect(result.deviations).toEqual([])
    })
  }

  it("every variant at every size, with an icon", async () => {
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("as a link", async () => {
    const result = await parity({
      reference: <CossBadge render={<a href="/" />}>Badge</CossBadge>,
      effect: (h) => Badge(h, { element: h.a.attr("href", "/") }).children("Badge")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("as a hovered link, outline", async () => {
    const result = await parity({
      reference: <CossBadge render={<a href="/" />} variant="outline">Badge</CossBadge>,
      effect: (h) => Badge(h, { element: h.a.attr("href", "/"), variant: "outline" }).children("Badge"),
      interact: async (body) => {
        const target = body.querySelector("[data-slot=badge]")!
        await userEvent.hover(target)
        await expect.poll(() => target.matches(":hover")).toBe(true)
      }
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("as a button with classes on the element and the options", async () => {
    const result = await parity({
      reference: (
        <CossBadge className="rounded-full" render={<button className="px-3" type="button" />} variant="secondary">
          Badge
        </CossBadge>
      ),
      effect: (h) =>
        Badge(h, { class: "rounded-full", element: h.button.attr("type", "button").class("px-3"), variant: "secondary" })
          .children("Badge")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("an element's own data-slot stays", async () => {
    const result = await parity({
      reference: <CossBadge render={<span data-slot="custom" />}>Badge</CossBadge>,
      effect: (h) => Badge(h, { element: h.span.attr("data-slot", "custom") }).children("Badge")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("with count (rounded-full)", async () => {
    const result = await parity({
      reference: <CossBadge className="rounded-full">7</CossBadge>,
      effect: (h) => Badge(h, { class: "rounded-full" }).children("7")
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
        Badge(h, { variant: "outline" }).children("Notifications", h.span.class("ms-1 font-semibold text-primary").children("5"))
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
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
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("badgeVariants gives the same string", () => {
    for (const variant of variants) {
      for (const size of sizes) {
        expect(badgeVariants({ size, variant })).toBe(CossBadgeVariants({ size, variant }))
      }
    }
  })
})
